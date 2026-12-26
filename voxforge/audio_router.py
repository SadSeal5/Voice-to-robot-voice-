"""Virtual Microphone / Dedicated Voice Input audio router (VB-Cable, VoiceMeeter, BlackHole, PipeWire/PulseAudio)."""

from __future__ import annotations

import logging
import platform
import queue
import shutil
import subprocess
import threading
from dataclasses import dataclass
from typing import Any, Dict, List, Optional, Tuple

import numpy as np

from voxforge.audio_fx import decode_audio_to_float32, encode_float32_to_wav

logger = logging.getLogger(__name__)

VIRTUAL_MIC_KEYWORDS: List[Tuple[str, str]] = [
    ("voxforge", "VoxForge Sanal Mikrofon"),
    ("cable input", "VB-Audio Virtual Cable (Windows)"),
    ("vb-audio", "VB-Audio Virtual Cable"),
    ("vbcable", "VB-Audio Virtual Cable"),
    ("voicemeeter", "VoiceMeeter Virtual Input"),
    ("blackhole", "BlackHole Virtual Audio (macOS)"),
    ("loopback", "Loopback Virtual Audio"),
    ("soundflower", "Soundflower Virtual Audio"),
    ("virtual audio", "Virtual Audio Cable"),
    ("virtual_mic", "Virtual Microphone"),
    ("virtmic", "Virtual Microphone"),
    ("hi-fi cable", "VB-Audio Hi-Fi Cable"),
    ("sonar - microphone", "SteelSeries Sonar Mic"),
    ("wave link", "Elgato Wave Link"),
]


@dataclass
class AudioDeviceInfo:
    id: int
    name: str
    hostapi: str
    max_output_channels: int
    default_samplerate: int
    is_virtual_mic: bool
    virtual_hint: str
    is_default: bool

    def to_dict(self) -> Dict[str, Any]:
        return {
            "id": self.id,
            "name": self.name,
            "hostapi": self.hostapi,
            "max_output_channels": self.max_output_channels,
            "default_samplerate": self.default_samplerate,
            "is_virtual_mic": self.is_virtual_mic,
            "virtual_hint": self.virtual_hint,
            "is_default": self.is_default,
        }


def _detect_virtual_mic(name: str) -> Tuple[bool, str]:
    lower = name.lower()
    for kw, label in VIRTUAL_MIC_KEYWORDS:
        if kw in lower:
            return True, label
    return False, ""


def _resample_audio(samples: np.ndarray, src_sr: int, dst_sr: int) -> np.ndarray:
    if src_sr == dst_sr or samples.size == 0:
        return samples
    ratio = float(dst_sr) / float(src_sr)
    new_len = max(1, int(round(samples.size * ratio)))
    idx = np.linspace(0.0, samples.size - 1, new_len, dtype=np.float32)
    return np.interp(idx, np.arange(samples.size, dtype=np.float32), samples).astype(
        np.float32
    )


class VirtualMicRouter:
    """Routes synthesized TTS/Robot audio directly to a computer Virtual Microphone / Voice Input device."""

    def __init__(self) -> None:
        self._sd = None
        self._sd_error: Optional[str] = None
        self._enabled: bool = False
        self._device_id: Optional[int] = None
        self._device_name: Optional[str] = None
        self._gain: float = 1.0
        self._monitor_browser: bool = True
        self._lock = threading.RLock()
        self._play_queue: "queue.Queue[Optional[Tuple[bytes, int, float]]]" = queue.Queue()
        self._stop_event = threading.Event()
        self._is_playing = False
        self._linux_module_ids: List[str] = []
        self._worker: Optional[threading.Thread] = None

        self._try_load_sounddevice()
        self._auto_select_virtual_device()
        self._start_worker()

    def _try_load_sounddevice(self) -> bool:
        try:
            import sounddevice as sd

            self._sd = sd
            self._sd_error = None
            return True
        except Exception as exc:
            self._sd = None
            self._sd_error = str(exc)
            logger.info("sounddevice unavailable: %s", exc)
            return False

    def _start_worker(self) -> None:
        if self._worker is not None and self._worker.is_alive():
            return
        self._worker = threading.Thread(
            target=self._playback_loop, name="voxforge-virtual-mic", daemon=True
        )
        self._worker.start()

    def _auto_select_virtual_device(self) -> None:
        devices = self.list_output_devices(refresh=False)
        for dev in devices:
            if dev.is_virtual_mic:
                self._device_id = dev.id
                self._device_name = dev.name
                return

    def list_output_devices(self, refresh: bool = False) -> List[AudioDeviceInfo]:
        if self._sd is None:
            return []

        if refresh:
            try:
                self._sd._terminate()
                self._sd._initialize()
            except Exception:
                pass

        try:
            raw_devices = self._sd.query_devices()
            hostapis = self._sd.query_hostapis()
            default_out = None
            try:
                default_pair = self._sd.default.device
                if isinstance(default_pair, (list, tuple)) and len(default_pair) >= 2:
                    default_out = default_pair[1]
            except Exception:
                pass
        except Exception as exc:
            logger.warning("Failed to query audio devices: %s", exc)
            return []

        result: List[AudioDeviceInfo] = []
        for idx, dev in enumerate(raw_devices):
            max_out = int(dev.get("max_output_channels", 0) or 0)
            if max_out <= 0:
                continue
            name = str(dev.get("name", f"Device {idx}"))
            api_idx = int(dev.get("hostapi", 0) or 0)
            api_name = (
                str(hostapis[api_idx].get("name", ""))
                if 0 <= api_idx < len(hostapis)
                else ""
            )
            sr = int(round(float(dev.get("default_samplerate", 48000) or 48000)))
            is_virt, hint = _detect_virtual_mic(name)
            result.append(
                AudioDeviceInfo(
                    id=idx,
                    name=name,
                    hostapi=api_name,
                    max_output_channels=max_out,
                    default_samplerate=sr,
                    is_virtual_mic=is_virt,
                    virtual_hint=hint,
                    is_default=(idx == default_out),
                )
            )

        # Put detected virtual microphone cables first, then default output, then others
        result.sort(key=lambda d: (0 if d.is_virtual_mic else 1, 0 if d.is_default else 1, d.name.lower()))
        return result

    def configure(
        self,
        enabled: Optional[bool] = None,
        device_id: Optional[int] = None,
        gain: Optional[float] = None,
        monitor_browser: Optional[bool] = None,
    ) -> Dict[str, Any]:
        with self._lock:
            if device_id is not None:
                devices = self.list_output_devices(refresh=False)
                match = next((d for d in devices if d.id == int(device_id)), None)
                if match is None:
                    raise ValueError(f"Output audio device id={device_id} not found.")
                self._device_id = match.id
                self._device_name = match.name
            if gain is not None:
                self._gain = float(np.clip(gain, 0.05, 1.5))
            if monitor_browser is not None:
                self._monitor_browser = bool(monitor_browser)
            if enabled is not None:
                if enabled and self._sd is None:
                    raise RuntimeError(
                        f"Ses çıkış motoru (PortAudio) kullanılamıyor: {self._sd_error}"
                    )
                if enabled and self._device_id is None:
                    devices = self.list_output_devices(refresh=False)
                    if devices:
                        self._device_id = devices[0].id
                        self._device_name = devices[0].name
                    else:
                        raise RuntimeError(
                            "Kullanılabilir ses çıkış cihazı bulunamadı. Sanal mikrofon sürücüsü (VB-Cable / BlackHole / PipeWire) kurulu olmalı."
                        )
                self._enabled = bool(enabled)
        return self.status()

    @property
    def is_enabled(self) -> bool:
        with self._lock:
            return self._enabled and self._device_id is not None and self._sd is not None

    def enqueue_audio(
        self,
        audio_bytes: bytes,
        device_id: Optional[int] = None,
        gain: Optional[float] = None,
        interrupt: bool = False,
    ) -> bool:
        """Queue audio bytes to play into the selected virtual microphone output device."""
        with self._lock:
            target_dev = device_id if device_id is not None else self._device_id
            target_gain = gain if gain is not None else self._gain
            if self._sd is None or target_dev is None:
                return False

        if interrupt:
            self.stop()

        self._stop_event.clear()
        self._play_queue.put((audio_bytes, int(target_dev), float(target_gain)))
        return True

    def play_test_chime(self, device_id: Optional[int] = None) -> bool:
        """Play a clean dual-tone acoustic verification chime directly into the virtual mic."""
        sr = 48000
        dur = 0.52
        t = np.arange(int(sr * dur), dtype=np.float32) / float(sr)
        half = t.size // 2
        tone = np.zeros_like(t)

        # Warm two-note studio chime (523.25 Hz C5 -> 659.25 Hz E5)
        t1 = t[:half]
        env1 = np.exp(-t1 * 6.5) * np.minimum(1.0, t1 * 60.0)
        tone[:half] = 0.45 * np.sin(2.0 * np.pi * 523.25 * t1) * env1

        t2 = t[half:] - t[half]
        env2 = np.exp(-t2 * 5.5) * np.minimum(1.0, t2 * 60.0)
        tone[half:] = 0.48 * np.sin(2.0 * np.pi * 659.25 * t2) * env2

        wav_bytes = encode_float32_to_wav(tone, sr)
        return self.enqueue_audio(wav_bytes, device_id=device_id, interrupt=True)

    def stop(self) -> None:
        """Immediately halt virtual microphone playback and clear queued audio."""
        self._stop_event.set()
        while not self._play_queue.empty():
            try:
                self._play_queue.get_nowait()
            except queue.Empty:
                break

    def _playback_loop(self) -> None:
        while True:
            item = self._play_queue.get()
            if item is None:
                break
            audio_bytes, device_id, gain = item
            try:
                self._stream_to_device(audio_bytes, device_id, gain)
            except Exception as exc:
                logger.warning("Virtual mic playback error on device %s: %s", device_id, exc)

    def _stream_to_device(self, audio_bytes: bytes, device_id: int, gain: float) -> None:
        if self._sd is None:
            return
        samples, src_sr = decode_audio_to_float32(audio_bytes)
        if samples.size == 0:
            return

        dev_info = self._sd.query_devices(device_id)
        target_sr = int(round(float(dev_info.get("default_samplerate", 48000) or 48000)))
        max_out = max(1, int(dev_info.get("max_output_channels", 1) or 1))
        channels = 2 if max_out >= 2 else 1

        if src_sr != target_sr:
            samples = _resample_audio(samples, src_sr, target_sr)

        # Apply gain with soft peak protection
        scaled = samples * float(np.clip(gain, 0.05, 1.5))
        peak = float(np.max(np.abs(scaled))) if scaled.size else 0.0
        if peak > 0.96:
            scaled = np.tanh(scaled * 1.1) / np.tanh(1.1)

        if channels == 2:
            frame_data = np.column_stack([scaled, scaled]).astype(np.float32)
        else:
            frame_data = scaled.reshape(-1, 1).astype(np.float32)

        block_size = 2048
        self._is_playing = True
        try:
            with self._sd.OutputStream(
                device=device_id,
                samplerate=target_sr,
                channels=channels,
                dtype="float32",
                blocksize=block_size,
            ) as stream:
                pos = 0
                total = frame_data.shape[0]
                while pos < total and not self._stop_event.is_set():
                    chunk = frame_data[pos : pos + block_size]
                    stream.write(chunk)
                    pos += block_size
        finally:
            self._is_playing = False

    def create_linux_virtual_mic(self) -> Dict[str, Any]:
        """On Linux (PipeWire / PulseAudio), create a dedicated OS microphone named 'VoxForge Virtual Mic'."""
        if platform.system() != "Linux":
            raise RuntimeError("Otomatik sanal mikrofon oluşturma yalnızca Linux (PipeWire/PulseAudio) üzerinde desteklenir.")
        if not shutil.which("pactl"):
            raise RuntimeError("'pactl' bulunamadı. PipeWire/PulseAudio kurulu olmalı (sudo apt install pulseaudio-utils).")

        # Create null sink for VoxForge output
        sink_cmd = [
            "pactl",
            "load-module",
            "module-null-sink",
            "sink_name=voxforge_virtual_sink",
            'sink_properties=device.description="VoxForge_Virtual_Output"',
        ]
        sink_proc = subprocess.run(sink_cmd, capture_output=True, text=True, check=False)
        if sink_proc.returncode != 0:
            raise RuntimeError(f"Sanal çıkış oluşturulamadı: {sink_proc.stderr.strip()}")
        sink_mod_id = sink_proc.stdout.strip()
        self._linux_module_ids.append(sink_mod_id)

        # Remap its monitor as a true OS Voice Input (Microphone) visible to Discord/Zoom/OBS
        src_cmd = [
            "pactl",
            "load-module",
            "module-remap-source",
            "master=voxforge_virtual_sink.monitor",
            "source_name=voxforge_virtual_mic",
            'source_properties=device.description="VoxForge_Virtual_Mic"',
        ]
        src_proc = subprocess.run(src_cmd, capture_output=True, text=True, check=False)
        if src_proc.returncode == 0 and src_proc.stdout.strip():
            self._linux_module_ids.append(src_proc.stdout.strip())

        devices = self.list_output_devices(refresh=True)
        for dev in devices:
            if "voxforge" in dev.name.lower() or dev.is_virtual_mic:
                with self._lock:
                    self._device_id = dev.id
                    self._device_name = dev.name
                    self._enabled = True
                break

        return {
            "created": True,
            "module_ids": list(self._linux_module_ids),
            "status": self.status(),
            "devices": [d.to_dict() for d in devices],
        }

    def remove_linux_virtual_mic(self) -> None:
        if not self._linux_module_ids or not shutil.which("pactl"):
            return
        for mod_id in reversed(self._linux_module_ids):
            subprocess.run(["pactl", "unload-module", mod_id], check=False, capture_output=True)
        self._linux_module_ids.clear()

    def setup_guide(self) -> Dict[str, Any]:
        sys_name = platform.system()
        if sys_name == "Windows":
            return {
                "os": "Windows",
                "can_auto_create": False,
                "recommended_driver": "VB-Audio Virtual Cable (Ücretsiz)",
                "driver_url": "https://vb-audio.com/Cable/",
                "steps_tr": [
                    "VB-Audio Virtual Cable sürücüsünü kurun (ücretsiz, 1 dk).",
                    "Bu panelde çıkış cihazı olarak 'CABLE Input (VB-Audio Virtual Cable)' seçip Sanal Mikrofonu aktif edin.",
                    "Discord, OBS, Zoom veya oyunda Mikrofon (Voice Input) olarak 'CABLE Output (VB-Audio Virtual Cable)' seçin.",
                ],
                "steps_en": [
                    "Install VB-Audio Virtual Cable (free).",
                    "Select 'CABLE Input (VB-Audio Virtual Cable)' here and enable Virtual Mic.",
                    "In Discord, OBS, Zoom, or games, pick 'CABLE Output (VB-Audio Virtual Cable)' as your Microphone input.",
                ],
            }
        if sys_name == "Darwin":
            return {
                "os": "macOS",
                "can_auto_create": False,
                "recommended_driver": "BlackHole 2ch (Ücretsiz / Homebrew)",
                "driver_url": "https://existential.audio/blackhole/",
                "steps_tr": [
                    "Terminalde 'brew install blackhole-2ch' ile BlackHole kurun.",
                    "Bu panelde çıkış cihazı olarak 'BlackHole 2ch' seçip Sanal Mikrofonu aktif edin.",
                    "Discord, Zoom veya OBS mikrofon girişi olarak 'BlackHole 2ch' seçin.",
                ],
                "steps_en": [
                    "Install BlackHole via 'brew install blackhole-2ch'.",
                    "Select 'BlackHole 2ch' here and enable Virtual Mic.",
                    "Set 'BlackHole 2ch' as Microphone input in Discord, Zoom, or OBS.",
                ],
            }
        return {
            "os": "Linux",
            "can_auto_create": bool(shutil.which("pactl")),
            "recommended_driver": "PipeWire / PulseAudio Sanal Mikrofon",
            "driver_url": "https://pipewire.org/",
            "steps_tr": [
                "'Sanal Mikrofon Oluştur' butonuna tıklayın (VoxForge_Virtual_Mic otomatik oluşturulur).",
                "Sanal Mikrofon çıkışını aktif edin.",
                "Discord, OBS veya tarayıcıda Mikrofon (Voice Input) olarak 'VoxForge_Virtual_Mic' seçin.",
            ],
            "steps_en": [
                "Click 'Create Virtual Mic' to spawn 'VoxForge_Virtual_Mic' via PipeWire/PulseAudio.",
                "Enable Virtual Mic routing.",
                "Select 'VoxForge_Virtual_Mic' as your Microphone input in Discord, OBS, or apps.",
            ],
        }

    def status(self) -> Dict[str, Any]:
        devices = self.list_output_devices(refresh=False)
        virtual_devices = [d for d in devices if d.is_virtual_mic]
        with self._lock:
            return {
                "available": self._sd is not None,
                "error": self._sd_error,
                "enabled": self._enabled,
                "device_id": self._device_id,
                "device_name": self._device_name,
                "gain": round(self._gain, 2),
                "monitor_browser": self._monitor_browser,
                "is_playing": self._is_playing,
                "device_count": len(devices),
                "virtual_mic_detected": len(virtual_devices) > 0,
                "guide": self.setup_guide(),
            }

    def shutdown(self) -> None:
        self.stop()
        self._play_queue.put(None)
        self.remove_linux_virtual_mic()
