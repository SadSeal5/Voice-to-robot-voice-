"""Multi-engine Speech-to-Text (STT) manager with audio normalization, silence gating, Whisper & Google STT."""

from __future__ import annotations

import asyncio
import importlib.util
import io
import logging
import os
import tempfile
import threading
import time
from dataclasses import dataclass
from typing import Any, Dict, Optional

import speech_recognition as sr

from voxforge.audio_fx import convert_to_stt_wav
from voxforge.config import DEFAULT_STT_LANGUAGE

logger = logging.getLogger(__name__)


@dataclass
class TranscriptionResult:
    text: str
    engine_used: str
    language: str
    duration_s: float
    stt_ms: float
    rms: float


class STTEngineManager:
    """Fast, consistent speech recognition with PyAV normalization, silence gating, Whisper & Google."""

    def __init__(self, whisper_model_size: str = "base") -> None:
        self._recognizer = sr.Recognizer()
        self._whisper_model_size = os.environ.get(
            "VOXFORGE_WHISPER_MODEL", whisper_model_size
        )
        self._whisper_model = None
        self._whisper_lock = threading.Lock()
        self._whisper_available = importlib.util.find_spec("faster_whisper") is not None

    @property
    def whisper_available(self) -> bool:
        return self._whisper_available

    async def transcribe_bytes(
        self,
        audio_bytes: bytes,
        language: str = DEFAULT_STT_LANGUAGE,
        engine: str = "auto",
    ) -> TranscriptionResult:
        if not audio_bytes:
            raise ValueError("Uploaded audio is empty.")

        start = time.perf_counter()
        wav_bytes, duration_s, rms = await asyncio.to_thread(
            convert_to_stt_wav, audio_bytes, 16000
        )

        # Fast-fail on dead silence or ultra-short clicks so we don't waste an API round-trip
        if duration_s < 0.12 or rms < 0.0025:
            stt_ms = round((time.perf_counter() - start) * 1000.0, 2)
            return TranscriptionResult(
                text="",
                engine_used="silence-gate",
                language=language,
                duration_s=round(duration_s, 2),
                stt_ms=stt_ms,
                rms=round(rms, 5),
            )

        engine_pref = (engine or "auto").strip().lower()
        lang_code = (language or DEFAULT_STT_LANGUAGE).strip()

        if engine_pref == "whisper" or (engine_pref == "auto" and self._whisper_available):
            if self._whisper_available:
                text = await asyncio.to_thread(
                    self._transcribe_whisper_sync, wav_bytes, lang_code
                )
                engine_used = f"whisper-{self._whisper_model_size}"
            elif engine_pref == "whisper":
                raise RuntimeError(
                    "faster-whisper is not installed. Run: pip install faster-whisper"
                )
            else:
                text = await asyncio.to_thread(
                    self._transcribe_google_sync, wav_bytes, lang_code
                )
                engine_used = "google"
        else:
            text = await asyncio.to_thread(
                self._transcribe_google_sync, wav_bytes, lang_code
            )
            engine_used = "google"

        stt_ms = round((time.perf_counter() - start) * 1000.0, 2)
        return TranscriptionResult(
            text=text.strip(),
            engine_used=engine_used,
            language=lang_code,
            duration_s=round(duration_s, 2),
            stt_ms=stt_ms,
            rms=round(rms, 5),
        )

    def _transcribe_google_sync(self, wav_bytes: bytes, language: str) -> str:
        with sr.AudioFile(io.BytesIO(wav_bytes)) as source:
            audio = self._recognizer.record(source)
        try:
            return self._recognizer.recognize_google(audio, language=language)
        except sr.UnknownValueError:
            return ""
        except sr.RequestError as exc:
            raise RuntimeError(f"Google Speech Recognition error: {exc}") from exc

    def _get_whisper_model(self):
        with self._whisper_lock:
            if self._whisper_model is None:
                from faster_whisper import WhisperModel

                self._whisper_model = WhisperModel(
                    self._whisper_model_size,
                    device="auto",
                    compute_type="int8",
                )
            return self._whisper_model

    def _transcribe_whisper_sync(self, wav_bytes: bytes, language: str) -> str:
        model = self._get_whisper_model()
        short_lang = language.split("-")[0].lower() if language else None
        fd, tmp_path = tempfile.mkstemp(prefix="voxforge_stt_", suffix=".wav")
        os.close(fd)
        try:
            with open(tmp_path, "wb") as fh:
                fh.write(wav_bytes)
            segments, _ = model.transcribe(
                tmp_path,
                language=short_lang,
                beam_size=1,
                vad_filter=True,
            )
            return " ".join(seg.text.strip() for seg in segments if seg.text.strip())
        finally:
            if os.path.exists(tmp_path):
                try:
                    os.remove(tmp_path)
                except OSError:
                    pass

    def status(self) -> Dict[str, Any]:
        return {
            "google_available": True,
            "whisper_available": self._whisper_available,
            "whisper_model": self._whisper_model_size if self._whisper_available else None,
        }
