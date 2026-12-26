"""Hybrid low-latency TTS engine: Edge Neural TTS + persistent offline pyttsx3 + DSP + LRU cache."""

from __future__ import annotations

import asyncio
import logging
import os
import queue
import tempfile
import threading
import time
from dataclasses import dataclass
from typing import Any, Dict, List, Optional

import edge_tts

from voxforge.audio_fx import apply_fx
from voxforge.cache import AudioLRUCache, CachedAudio
from voxforge.config import DEFAULT_VOICE, FEATURED_VOICES, MAX_TEXT_LENGTH

logger = logging.getLogger(__name__)


@dataclass
class SynthesisResult:
    audio_bytes: bytes
    media_type: str
    engine_used: str
    voice_used: str
    fx_preset: str
    tts_ms: float
    dsp_ms: float
    total_ms: float
    cache_hit: bool


class _PersistentPyttsx3Worker:
    """Runs pyttsx3 on a single dedicated thread to avoid repeated init() stalls and deadlocks."""

    def __init__(self) -> None:
        self._tasks: "queue.Queue[Optional[tuple]]" = queue.Queue()
        self._thread: Optional[threading.Thread] = None
        self._available: Optional[bool] = None
        self._voices_cache: List[Dict[str, Any]] = []
        self._lock = threading.Lock()
        self._ready_event = threading.Event()

    def _ensure_started(self) -> bool:
        with self._lock:
            if self._available is not None:
                return self._available
            self._thread = threading.Thread(
                target=self._run_loop, name="voxforge-pyttsx3", daemon=True
            )
            self._thread.start()
        self._ready_event.wait(timeout=4.0)
        return bool(self._available)

    def _run_loop(self) -> None:
        engine = None
        try:
            import pyttsx3

            engine = pyttsx3.init()
            raw_voices = engine.getProperty("voices") or []
            parsed = []
            for v in raw_voices:
                vid = getattr(v, "id", "")
                name = getattr(v, "name", vid)
                langs = getattr(v, "languages", []) or []
                locale = "en-US"
                if langs:
                    first = langs[0]
                    locale = (
                        first.decode("utf-8", errors="ignore")
                        if isinstance(first, bytes)
                        else str(first)
                    ).replace("_", "-")
                parsed.append(
                    {
                        "id": f"local::{vid}",
                        "raw_id": vid,
                        "name": f"{name} (Offline)",
                        "locale": locale,
                        "language": locale,
                        "gender": "Neutral",
                        "engine": "pyttsx3",
                        "style_tag": "Çevrimdışı",
                        "featured": False,
                    }
                )
            self._voices_cache = parsed
            self._available = True
        except Exception as exc:
            logger.info("Offline pyttsx3 engine unavailable on this host: %s", exc)
            self._available = False
        finally:
            self._ready_event.set()

        if not self._available or engine is None:
            return

        while True:
            item = self._tasks.get()
            if item is None:
                break
            text, voice_id, rate_pct, volume_pct, done_q = item
            tmp_path = None
            try:
                base_rate = 185
                target_rate = max(80, min(360, int(base_rate * (1.0 + rate_pct / 100.0))))
                engine.setProperty("rate", target_rate)
                engine.setProperty(
                    "volume", max(0.05, min(1.0, 1.0 + volume_pct / 100.0))
                )
                if voice_id and voice_id.startswith("local::"):
                    raw_vid = voice_id.split("local::", 1)[1]
                    try:
                        engine.setProperty("voice", raw_vid)
                    except Exception:
                        pass

                fd, tmp_path = tempfile.mkstemp(prefix="voxforge_", suffix=".wav")
                os.close(fd)
                engine.save_to_file(text, tmp_path)
                engine.runAndWait()

                with open(tmp_path, "rb") as fh:
                    audio_bytes = fh.read()
                if not audio_bytes:
                    raise RuntimeError("pyttsx3 produced empty audio buffer.")
                done_q.put((audio_bytes, None))
            except Exception as exc:
                done_q.put((None, exc))
            finally:
                if tmp_path and os.path.exists(tmp_path):
                    try:
                        os.remove(tmp_path)
                    except OSError:
                        pass

    def is_available(self) -> bool:
        return self._ensure_started()

    def list_voices(self) -> List[Dict[str, Any]]:
        if not self._ensure_started():
            return []
        return list(self._voices_cache)

    def synthesize_sync(
        self, text: str, voice_id: str, rate_pct: int, volume_pct: int, timeout: float = 12.0
    ) -> bytes:
        if not self._ensure_started():
            raise RuntimeError("Offline pyttsx3 TTS engine is not available on this system.")
        done_q: "queue.Queue[tuple]" = queue.Queue(maxsize=1)
        self._tasks.put((text, voice_id, rate_pct, volume_pct, done_q))
        try:
            audio_bytes, err = done_q.get(timeout=timeout)
        except queue.Empty as exc:
            raise TimeoutError("Offline pyttsx3 synthesis timed out.") from exc
        if err is not None:
            raise err
        return audio_bytes

    def shutdown(self) -> None:
        if self._thread and self._thread.is_alive():
            self._tasks.put(None)


class TTSEngineManager:
    """Orchestrates Edge Neural TTS, persistent pyttsx3 fallback, DSP FX, and LRU caching."""

    def __init__(self, cache: Optional[AudioLRUCache] = None) -> None:
        self.cache = cache or AudioLRUCache()
        self._offline = _PersistentPyttsx3Worker()
        self._voices_cache: Optional[List[Dict[str, Any]]] = None
        self._voices_fetched_at: float = 0.0
        self._voices_lock = asyncio.Lock()
        self._edge_online: Optional[bool] = None

    async def synthesize(
        self,
        text: str,
        voice: str = DEFAULT_VOICE,
        rate: int = 0,
        pitch: int = 0,
        volume: int = 0,
        engine: str = "auto",
        fx_preset: str = "none",
        fx_intensity: float = 0.78,
    ) -> SynthesisResult:
        cleaned_text = " ".join((text or "").strip().split())
        if not cleaned_text:
            raise ValueError("Text to synthesize cannot be empty.")
        if len(cleaned_text) > MAX_TEXT_LENGTH:
            cleaned_text = cleaned_text[:MAX_TEXT_LENGTH]

        rate = max(-50, min(100, int(rate)))
        pitch = max(-50, min(50, int(pitch)))
        volume = max(-50, min(50, int(volume)))
        fx_intensity = max(0.0, min(1.0, float(fx_intensity)))
        engine_pref = (engine or "auto").strip().lower()
        voice = (voice or DEFAULT_VOICE).strip()

        if voice.startswith("local::"):
            engine_pref = "pyttsx3"

        total_start = time.perf_counter()
        cache_key = self.cache.build_key(
            cleaned_text,
            voice,
            rate,
            pitch,
            volume,
            engine_pref,
            fx_preset,
            fx_intensity,
        )
        cached = self.cache.get(cache_key)
        if cached is not None:
            total_ms = round((time.perf_counter() - total_start) * 1000.0, 2)
            return SynthesisResult(
                audio_bytes=cached.audio_bytes,
                media_type=cached.media_type,
                engine_used=cached.engine_used,
                voice_used=cached.voice_used,
                fx_preset=fx_preset,
                tts_ms=0.0,
                dsp_ms=0.0,
                total_ms=total_ms,
                cache_hit=True,
            )

        tts_start = time.perf_counter()
        raw_audio: bytes
        raw_media_type: str
        engine_used: str
        voice_used = voice

        if engine_pref == "pyttsx3":
            raw_audio = await asyncio.to_thread(
                self._offline.synthesize_sync, cleaned_text, voice, rate, volume
            )
            raw_media_type = "audio/wav"
            engine_used = "pyttsx3"
        else:
            try:
                raw_audio = await self._synthesize_edge_with_retry(
                    cleaned_text, voice, rate, pitch, volume
                )
                raw_media_type = "audio/mpeg"
                engine_used = "edge"
                self._edge_online = True
            except Exception as edge_err:
                self._edge_online = False
                if engine_pref == "edge":
                    raise RuntimeError(f"Edge Neural TTS failed: {edge_err}") from edge_err
                logger.warning(
                    "Edge TTS failed (%s); falling back to offline pyttsx3.", edge_err
                )
                raw_audio = await asyncio.to_thread(
                    self._offline.synthesize_sync, cleaned_text, "", rate, volume
                )
                raw_media_type = "audio/wav"
                engine_used = "pyttsx3"
                voice_used = "local::default"

        tts_ms = round((time.perf_counter() - tts_start) * 1000.0, 2)

        final_audio, final_media_type, dsp_ms = await asyncio.to_thread(
            apply_fx, raw_audio, raw_media_type, fx_preset, fx_intensity
        )

        self.cache.set(
            cache_key,
            CachedAudio(
                audio_bytes=final_audio,
                media_type=final_media_type,
                engine_used=engine_used,
                voice_used=voice_used,
            ),
        )

        total_ms = round((time.perf_counter() - total_start) * 1000.0, 2)
        return SynthesisResult(
            audio_bytes=final_audio,
            media_type=final_media_type,
            engine_used=engine_used,
            voice_used=voice_used,
            fx_preset=fx_preset,
            tts_ms=tts_ms,
            dsp_ms=dsp_ms,
            total_ms=total_ms,
            cache_hit=False,
        )

    async def _synthesize_edge_with_retry(
        self,
        text: str,
        voice: str,
        rate: int,
        pitch: int,
        volume: int,
        retries: int = 2,
    ) -> bytes:
        rate_str = f"{rate:+d}%"
        pitch_str = f"{pitch:+d}Hz"
        volume_str = f"{volume:+d}%"

        last_exc: Optional[Exception] = None
        for attempt in range(retries + 1):
            try:
                communicate = edge_tts.Communicate(
                    text=text,
                    voice=voice,
                    rate=rate_str,
                    pitch=pitch_str,
                    volume=volume_str,
                )
                chunks: List[bytes] = []

                async def _collect() -> bytes:
                    async for chunk in communicate.stream():
                        if chunk.get("type") == "audio":
                            chunks.append(chunk["data"])
                    return b"".join(chunks)

                data = await asyncio.wait_for(_collect(), timeout=15.0)
                if not data:
                    raise RuntimeError("Edge TTS returned empty audio stream.")
                return data
            except Exception as exc:
                last_exc = exc
                if attempt < retries:
                    await asyncio.sleep(0.25 * (attempt + 1))

        raise RuntimeError(str(last_exc) if last_exc else "Edge TTS synthesis error")

    async def list_voices(self, force_refresh: bool = False) -> List[Dict[str, Any]]:
        """Return featured + full Edge Neural voice catalog + local offline voices (cached 1 hour)."""
        now = time.monotonic()
        if (
            not force_refresh
            and self._voices_cache is not None
            and (now - self._voices_fetched_at) < 3600.0
        ):
            return self._voices_cache

        async with self._voices_lock:
            now = time.monotonic()
            if (
                not force_refresh
                and self._voices_cache is not None
                and (now - self._voices_fetched_at) < 3600.0
            ):
                return self._voices_cache

            featured_map = {v.id: v for v in FEATURED_VOICES}
            result: List[Dict[str, Any]] = []
            seen_ids = set()

            # Always include featured voices first in curated order
            for v in FEATURED_VOICES:
                seen_ids.add(v.id)
                result.append(
                    {
                        "id": v.id,
                        "name": v.name,
                        "locale": v.locale,
                        "language": v.language,
                        "gender": v.gender,
                        "engine": v.engine,
                        "style_tag": v.style_tag,
                        "sample_text": v.sample_text,
                        "featured": True,
                    }
                )

            # Merge live Edge Neural TTS catalog
            try:
                edge_voices = await asyncio.wait_for(edge_tts.list_voices(), timeout=6.0)
                self._edge_online = True
                for ev in edge_voices:
                    short_name = ev.get("ShortName", "")
                    if not short_name or short_name in seen_ids:
                        continue
                    seen_ids.add(short_name)
                    locale = ev.get("Locale", "")
                    gender = ev.get("Gender", "Neutral")
                    friendly = ev.get("FriendlyName", short_name)
                    # Extract short clean display name (e.g. "Microsoft Emel Online (Natural) - Turkish" -> "Emel")
                    short_label = short_name.split("-")[-1].replace("Neural", "")
                    lang_label = _friendly_language_name(locale, friendly)
                    result.append(
                        {
                            "id": short_name,
                            "name": f"{short_label} ({locale})",
                            "locale": locale,
                            "language": lang_label,
                            "gender": gender,
                            "engine": "edge",
                            "style_tag": "Neural",
                            "sample_text": featured_map[short_name].sample_text
                            if short_name in featured_map
                            else "",
                            "featured": False,
                        }
                    )
            except Exception as exc:
                self._edge_online = False
                logger.info("Could not refresh full Edge voice catalog: %s", exc)

            # Append local offline pyttsx3 voices if available
            offline_voices = await asyncio.to_thread(self._offline.list_voices)
            for ov in offline_voices:
                if ov["id"] not in seen_ids:
                    seen_ids.add(ov["id"])
                    result.append(ov)

            self._voices_cache = result
            self._voices_fetched_at = time.monotonic()
            return result

    def status(self) -> Dict[str, Any]:
        return {
            "edge_online": self._edge_online,
            "offline_pyttsx3": self._offline.is_available(),
            "cache": self.cache.stats(),
        }

    def shutdown(self) -> None:
        self._offline.shutdown()


def _friendly_language_name(locale: str, friendly_name: str) -> str:
    prefix = locale.lower()
    mapping = {
        "tr-tr": "Türkçe",
        "en-us": "English (US)",
        "en-gb": "English (UK)",
        "en-au": "English (AU)",
        "de-de": "Deutsch",
        "fr-fr": "Français",
        "es-es": "Español",
        "es-mx": "Español (MX)",
        "ja-jp": "日本語",
        "ko-kr": "한국어",
        "it-it": "Italiano",
        "pt-br": "Português (BR)",
        "ru-ru": "Русский",
        "ar-sa": "العربية",
        "zh-cn": "中文 (CN)",
    }
    if prefix in mapping:
        return mapping[prefix]
    if " - " in friendly_name:
        return friendly_name.split(" - ", 1)[1].strip()
    return locale or "Other"
