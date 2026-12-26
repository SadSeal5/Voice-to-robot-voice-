"""High-speed NumPy + PyAV audio decoding, normalization, and Robot/Voice DSP engine."""

from __future__ import annotations

import io
import time
import wave
from typing import Tuple

import av
import numpy as np

from voxforge.config import FX_PRESET_MAP


def decode_audio_to_float32(audio_bytes: bytes) -> Tuple[np.ndarray, int]:
    """Decode WAV/MP3/WebM/OGG/Opus bytes into mono float32 samples in [-1, 1]."""
    if len(audio_bytes) >= 12 and audio_bytes[:4] == b"RIFF" and audio_bytes[8:12] == b"WAVE":
        try:
            return _decode_pcm_wav(audio_bytes)
        except Exception:
            pass

    container = av.open(io.BytesIO(audio_bytes))
    try:
        audio_stream = next((s for s in container.streams if s.type == "audio"), None)
        if audio_stream is None:
            raise ValueError("No audio stream found in input buffer.")

        target_rate = audio_stream.rate or 24000
        resampler = av.AudioResampler(format="fltp", layout="mono", rate=target_rate)
        chunks = []
        for frame in container.decode(audio_stream):
            resampled_frames = resampler.resample(frame)
            if not isinstance(resampled_frames, list):
                resampled_frames = [resampled_frames]
            for resampled in resampled_frames:
                if resampled is None:
                    continue
                arr = resampled.to_ndarray()
                if arr.ndim == 2:
                    arr = arr[0]
                chunks.append(arr.astype(np.float32, copy=False))

        # Flush resampler
        flushed = resampler.resample(None)
        if flushed:
            if not isinstance(flushed, list):
                flushed = [flushed]
            for resampled in flushed:
                arr = resampled.to_ndarray()
                if arr.ndim == 2:
                    arr = arr[0]
                chunks.append(arr.astype(np.float32, copy=False))

        if not chunks:
            return np.zeros(0, dtype=np.float32), target_rate
        return np.concatenate(chunks), target_rate
    finally:
        container.close()


def _decode_pcm_wav(audio_bytes: bytes) -> Tuple[np.ndarray, int]:
    with wave.open(io.BytesIO(audio_bytes), "rb") as wf:
        channels = wf.getnchannels()
        sampwidth = wf.getsampwidth()
        sample_rate = wf.getframerate()
        raw = wf.readframes(wf.getnframes())

    if sampwidth == 2:
        data = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    elif sampwidth == 4:
        data = np.frombuffer(raw, dtype=np.int32).astype(np.float32) / 2147483648.0
    elif sampwidth == 1:
        data = (np.frombuffer(raw, dtype=np.uint8).astype(np.float32) - 128.0) / 128.0
    else:
        raise ValueError(f"Unsupported WAV sample width: {sampwidth}")

    if channels > 1:
        data = data.reshape(-1, channels).mean(axis=1)
    return data, sample_rate


def encode_float32_to_wav(samples: np.ndarray, sample_rate: int) -> bytes:
    """Encode mono float32 audio in [-1, 1] to 16-bit PCM WAV bytes."""
    if samples.size == 0:
        pcm = np.zeros(0, dtype=np.int16)
    else:
        limited = _soft_limit(samples)
        pcm = np.clip(limited * 32767.0, -32768.0, 32767.0).astype(np.int16)

    buf = io.BytesIO()
    with wave.open(buf, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(int(sample_rate))
        wf.writeframes(pcm.tobytes())
    return buf.getvalue()


def convert_to_stt_wav(
    audio_bytes: bytes, target_rate: int = 16000
) -> Tuple[bytes, float, float]:
    """Decode any audio container, resample to 16kHz mono WAV, trim dead silence, return (wav, duration_s, rms)."""
    samples, sample_rate = decode_audio_to_float32(audio_bytes)
    if samples.size == 0:
        return encode_float32_to_wav(samples, target_rate), 0.0, 0.0

    if sample_rate != target_rate:
        samples = _resample_linear(samples, sample_rate, target_rate)
        sample_rate = target_rate

    # Remove DC offset
    samples = samples - float(np.mean(samples))

    # Measure RMS before trimming
    rms = float(np.sqrt(np.mean(samples * samples))) if samples.size else 0.0

    # Trim leading/trailing dead silence while keeping a 120ms safety pad
    trimmed = _trim_silence(samples, sample_rate, threshold=0.008, pad_ms=120)
    if trimmed.size > 0:
        peak = float(np.max(np.abs(trimmed)))
        if 0.005 < peak < 0.85:
            trimmed = trimmed * min(0.85 / peak, 8.0)

    duration_s = float(trimmed.size) / float(sample_rate)
    return encode_float32_to_wav(trimmed, sample_rate), duration_s, rms


def apply_fx(
    audio_bytes: bytes,
    media_type: str,
    preset: str = "none",
    intensity: float = 0.78,
) -> Tuple[bytes, str, float]:
    """Apply a voice DSP preset. Returns (output_bytes, output_media_type, dsp_ms)."""
    preset_id = (preset or "none").strip().lower()
    if preset_id not in FX_PRESET_MAP:
        preset_id = "none"

    clamped_mix = float(np.clip(intensity, 0.0, 1.0))
    if preset_id == "none" or clamped_mix <= 0.01:
        return audio_bytes, media_type, 0.0

    start = time.perf_counter()
    samples, sr = decode_audio_to_float32(audio_bytes)
    if samples.size == 0:
        return audio_bytes, media_type, 0.0

    if preset_id == "studio":
        wet = _fx_studio_broadcast(samples, sr)
    elif preset_id == "robot":
        wet = _fx_classic_robot(samples, sr)
    elif preset_id == "cyber":
        wet = _fx_cyber_droid(samples, sr)
    elif preset_id == "radio":
        wet = _fx_tactical_radio(samples, sr)
    elif preset_id == "titan":
        wet = _fx_deep_titan(samples, sr)
    elif preset_id == "chipmunk":
        wet = _fx_hyper_bot(samples, sr)
    elif preset_id == "echo":
        wet = _fx_orbital_echo(samples, sr)
    else:
        wet = samples

    # Match length if pitch/echo changed buffer length slightly
    if wet.size != samples.size:
        dry = np.zeros_like(wet)
        copy_len = min(samples.size, wet.size)
        dry[:copy_len] = samples[:copy_len]
    else:
        dry = samples

    # Loudness-matched dry/wet blend
    out = (1.0 - clamped_mix) * dry + clamped_mix * wet
    out = _normalize_rms(out, target_peak=0.92)
    wav_bytes = encode_float32_to_wav(out, sr)
    dsp_ms = (time.perf_counter() - start) * 1000.0
    return wav_bytes, "audio/wav", round(dsp_ms, 2)


# ---------------------------------------------------------------------------
# DSP Building Blocks & Presets
# ---------------------------------------------------------------------------


def _soft_limit(x: np.ndarray) -> np.ndarray:
    peak = float(np.max(np.abs(x))) if x.size else 0.0
    if peak <= 0.95:
        return x
    return np.tanh(x * 1.15) / np.tanh(1.15)


def _normalize_rms(x: np.ndarray, target_peak: float = 0.90) -> np.ndarray:
    peak = float(np.max(np.abs(x))) if x.size else 0.0
    if peak < 1e-6:
        return x
    return (x / peak) * target_peak


def _resample_linear(samples: np.ndarray, src_rate: int, dst_rate: int) -> np.ndarray:
    if src_rate == dst_rate or samples.size == 0:
        return samples
    ratio = float(dst_rate) / float(src_rate)
    new_len = max(1, int(round(samples.size * ratio)))
    old_idx = np.linspace(0.0, samples.size - 1, new_len, dtype=np.float32)
    return np.interp(old_idx, np.arange(samples.size, dtype=np.float32), samples).astype(
        np.float32
    )


def _trim_silence(
    samples: np.ndarray, sample_rate: int, threshold: float = 0.008, pad_ms: int = 120
) -> np.ndarray:
    above = np.flatnonzero(np.abs(samples) > threshold)
    if above.size == 0:
        return samples
    pad = int(sample_rate * pad_ms / 1000.0)
    start = max(0, int(above[0]) - pad)
    end = min(samples.size, int(above[-1]) + pad)
    return samples[start:end]


def _fft_bandpass(
    samples: np.ndarray, sr: int, low_hz: float, high_hz: float
) -> np.ndarray:
    n = samples.size
    if n < 16:
        return samples
    freqs = np.fft.rfftfreq(n, d=1.0 / sr)
    spec = np.fft.rfft(samples)

    # Smooth rolloff mask to prevent ringing
    low_mask = 1.0 / (1.0 + (low_hz / np.maximum(freqs, 1.0)) ** 4)
    high_mask = 1.0 / (1.0 + (freqs / max(high_hz, 1.0)) ** 4)
    mask = low_mask * high_mask
    mask[0] = 0.0
    filtered = np.fft.irfft(spec * mask, n=n)
    return filtered.astype(np.float32)


def _metallic_comb(
    samples: np.ndarray, sr: int, delay_ms: float = 6.5, feedback: float = 0.52
) -> np.ndarray:
    """Fast feed-forward + multi-tap metallic resonator (vectorized, zero Python sample loop)."""
    delay_samples = max(1, int(sr * delay_ms / 1000.0))
    out = samples.copy()
    gain = feedback
    for tap in range(1, 6):
        shift = delay_samples * tap
        if shift >= samples.size:
            break
        out[shift:] += samples[:-shift] * gain
        gain *= feedback
    return out


def _pitch_shift_preserve_duration(
    samples: np.ndarray, sr: int, semitone_ratio: float
) -> np.ndarray:
    """Time-preserving overlap-add pitch shifter (vectorized NumPy, fast & intelligible)."""
    if samples.size < 512 or abs(semitone_ratio - 1.0) < 0.01:
        return samples

    # Step 1: Time-stretch by semitone_ratio using Hann OLA
    frame_size = max(256, int(sr * 0.032))  # 32 ms frames
    if frame_size % 2 == 1:
        frame_size += 1
    hop_in = frame_size // 4
    hop_out = max(16, int(round(hop_in * semitone_ratio)))

    window = np.hanning(frame_size).astype(np.float32)
    num_frames = max(1, (samples.size - frame_size) // hop_in)
    stretched_len = (num_frames - 1) * hop_out + frame_size
    stretched = np.zeros(stretched_len, dtype=np.float32)
    norm = np.zeros(stretched_len, dtype=np.float32)

    for i in range(num_frames):
        src_start = i * hop_in
        dst_start = i * hop_out
        frame = samples[src_start : src_start + frame_size] * window
        stretched[dst_start : dst_start + frame_size] += frame
        norm[dst_start : dst_start + frame_size] += window * window

    stretched = stretched / np.maximum(norm, 1e-4)

    # Step 2: Resample back to original length -> changes pitch while keeping original tempo!
    idx = np.linspace(0.0, stretched.size - 1, samples.size, dtype=np.float32)
    return np.interp(idx, np.arange(stretched.size, dtype=np.float32), stretched).astype(
        np.float32
    )


def _fx_studio_broadcast(samples: np.ndarray, sr: int) -> np.ndarray:
    """Broadcast podcast mic shaping: clean 75Hz HPF, warm low-shelf, 3.2kHz vocal clarity, soft compression."""
    n = samples.size
    if n < 16:
        return samples
    freqs = np.fft.rfftfreq(n, d=1.0 / sr)
    spec = np.fft.rfft(samples)

    # Rumble high-pass (75 Hz) + warm chest boost (150 Hz) + clarity presence (3.2 kHz)
    hpf = 1.0 / (1.0 + (75.0 / np.maximum(freqs, 1.0)) ** 4)
    warmth = 1.0 + 0.24 * np.exp(-0.5 * ((freqs - 150.0) / 85.0) ** 2)
    presence = 1.0 + 0.22 * np.exp(-0.5 * ((freqs - 3200.0) / 1100.0) ** 2)
    eq_mask = hpf * warmth * presence
    eq_mask[0] = 0.0
    shaped = np.fft.irfft(spec * eq_mask, n=n).astype(np.float32)

    # Smooth broadcast dynamics compression
    compressed = np.tanh(shaped * 1.65) / np.tanh(1.65)
    return compressed.astype(np.float32)


def _fx_classic_robot(samples: np.ndarray, sr: int) -> np.ndarray:
    t = np.arange(samples.size, dtype=np.float32) / float(sr)
    carrier = 0.65 * np.sin(2.0 * np.pi * 55.0 * t) + 0.35 * np.sin(
        2.0 * np.pi * 110.0 * t
    )
    ring = samples * (0.45 + 0.55 * carrier)
    metallic = _metallic_comb(ring, sr, delay_ms=6.8, feedback=0.50)
    focused = _fft_bandpass(metallic, sr, low_hz=140.0, high_hz=4800.0)
    return np.tanh(focused * 1.45).astype(np.float32)


def _fx_cyber_droid(samples: np.ndarray, sr: int) -> np.ndarray:
    t = np.arange(samples.size, dtype=np.float32) / float(sr)
    carrier = 0.55 * np.sin(2.0 * np.pi * 92.0 * t) + 0.45 * np.sign(
        np.sin(2.0 * np.pi * 184.0 * t)
    )
    modulated = samples * (0.50 + 0.50 * carrier)
    # Soft bitcrusher texture (5.5-bit style quantization)
    levels = 24.0
    crushed = np.round(modulated * levels) / levels
    comb = _metallic_comb(crushed, sr, delay_ms=4.3, feedback=0.45)
    sheen = _fft_bandpass(comb, sr, low_hz=220.0, high_hz=6800.0)
    return np.tanh(sheen * 1.35).astype(np.float32)


def _fx_tactical_radio(samples: np.ndarray, sr: int) -> np.ndarray:
    band = _fft_bandpass(samples, sr, low_hz=320.0, high_hz=3100.0)
    driven = np.tanh(band * 2.8) * 0.72
    # Deterministic subtle static noise (seeded for consistent caching/tests)
    rng = np.random.default_rng(42)
    noise = rng.normal(0.0, 0.012, size=samples.size).astype(np.float32)
    noise = _fft_bandpass(noise, sr, low_hz=500.0, high_hz=2800.0)
    # Gate static lightly with speech envelope
    env = np.minimum(1.0, np.abs(band) * 6.0 + 0.18)
    return (driven + noise * env).astype(np.float32)


def _fx_deep_titan(samples: np.ndarray, sr: int) -> np.ndarray:
    lowered = _pitch_shift_preserve_duration(samples, sr, semitone_ratio=0.76)
    t = np.arange(lowered.size, dtype=np.float32) / float(sr)
    sub_mod = lowered * (0.78 + 0.22 * np.sin(2.0 * np.pi * 36.0 * t))
    chamber = _metallic_comb(sub_mod, sr, delay_ms=14.0, feedback=0.40)
    # Add short heavy slapback echo
    slap_delay = int(sr * 0.042)
    if slap_delay < chamber.size:
        chamber[slap_delay:] += chamber[:-slap_delay] * 0.25
    return np.tanh(chamber * 1.3).astype(np.float32)


def _fx_hyper_bot(samples: np.ndarray, sr: int) -> np.ndarray:
    raised = _pitch_shift_preserve_duration(samples, sr, semitone_ratio=1.30)
    t = np.arange(raised.size, dtype=np.float32) / float(sr)
    sparkle = raised * (0.85 + 0.15 * np.sin(2.0 * np.pi * 140.0 * t))
    return _fft_bandpass(sparkle, sr, low_hz=180.0, high_hz=7600.0)


def _fx_orbital_echo(samples: np.ndarray, sr: int) -> np.ndarray:
    tail_samples = int(sr * 0.45)
    out = np.zeros(samples.size + tail_samples, dtype=np.float32)
    out[: samples.size] = samples
    damped = _fft_bandpass(samples, sr, low_hz=280.0, high_hz=3600.0)

    taps = [(0.14, 0.42), (0.28, 0.24), (0.42, 0.12)]
    for delay_s, gain in taps:
        shift = int(sr * delay_s)
        end = min(out.size, shift + damped.size)
        out[shift:end] += damped[: end - shift] * gain
    return out
