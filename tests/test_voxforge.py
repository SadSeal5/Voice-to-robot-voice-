"""Unit and integration tests for VoxForge Studio v2.0 (HD Voices, DSP, Virtual Mic Router)."""

from __future__ import annotations

import base64

import numpy as np
import pytest
from fastapi.testclient import TestClient

from voxforge.audio_fx import (
    apply_fx,
    convert_to_stt_wav,
    decode_audio_to_float32,
    encode_float32_to_wav,
)
from voxforge.audio_router import _detect_virtual_mic
from voxforge.cache import AudioLRUCache, CachedAudio
from voxforge.server import create_app


def _make_sine_wav(
    freq_hz: float = 220.0, duration_s: float = 0.6, sr: int = 24000, amp: float = 0.5
) -> bytes:
    t = np.arange(int(sr * duration_s), dtype=np.float32) / float(sr)
    samples = (amp * np.sin(2.0 * np.pi * freq_hz * t)).astype(np.float32)
    return encode_float32_to_wav(samples, sr)


def _make_silence_wav(duration_s: float = 0.5, sr: int = 16000) -> bytes:
    samples = np.zeros(int(sr * duration_s), dtype=np.float32)
    return encode_float32_to_wav(samples, sr)


def test_lru_cache_eviction_and_stats():
    cache = AudioLRUCache(max_entries=2, max_bytes=1024)
    k1 = cache.build_key("hello", "v1", 0, 0, 0, "auto", "robot", 0.8)
    k2 = cache.build_key("world", "v1", 0, 0, 0, "auto", "robot", 0.8)
    k3 = cache.build_key("again", "v1", 0, 0, 0, "auto", "robot", 0.8)

    assert cache.get(k1) is None
    cache.set(k1, CachedAudio(b"a" * 100, "audio/wav", "edge", "v1"))
    cache.set(k2, CachedAudio(b"b" * 100, "audio/wav", "edge", "v1"))
    assert cache.get(k1) is not None
    cache.set(k3, CachedAudio(b"c" * 100, "audio/wav", "edge", "v1"))

    assert cache.get(k2) is None
    assert cache.get(k1) is not None
    assert cache.get(k3) is not None
    stats = cache.stats()
    assert stats["entries"] == 2
    assert stats["hits"] == 3


@pytest.mark.parametrize(
    "preset", ["none", "studio", "robot", "cyber", "radio", "titan", "chipmunk", "echo"]
)
def test_audio_fx_presets_produce_valid_audio(preset: str):
    wav_in = _make_sine_wav(freq_hz=260.0, duration_s=0.45, sr=24000)
    out_bytes, media_type, dsp_ms = apply_fx(
        wav_in, "audio/wav", preset=preset, intensity=0.8
    )

    if preset == "none":
        assert out_bytes == wav_in
        assert dsp_ms == 0.0
    else:
        assert media_type == "audio/wav"
        assert out_bytes[:4] == b"RIFF"
        assert dsp_ms >= 0.0
        decoded, sr = decode_audio_to_float32(out_bytes)
        assert sr == 24000
        assert decoded.size > 0
        assert np.isfinite(decoded).all()
        assert float(np.max(np.abs(decoded))) <= 1.0


def test_virtual_mic_detection_patterns():
    assert _detect_virtual_mic("CABLE Input (VB-Audio Virtual Cable)")[0] is True
    assert _detect_virtual_mic("BlackHole 2ch")[0] is True
    assert _detect_virtual_mic("VoiceMeeter Aux Input (VB-Audio)")[0] is True
    assert _detect_virtual_mic("VoxForge_Virtual_Output")[0] is True
    assert _detect_virtual_mic("Realtek High Definition Audio")[0] is False


def test_convert_to_stt_wav_resamples_and_measures_rms():
    wav_44k = _make_sine_wav(freq_hz=440.0, duration_s=0.5, sr=44100, amp=0.4)
    out_wav, duration_s, rms = convert_to_stt_wav(wav_44k, target_rate=16000)
    samples, sr = decode_audio_to_float32(out_wav)
    assert sr == 16000
    assert 0.4 <= duration_s <= 0.6
    assert rms > 0.1
    assert samples.size > 0


def test_api_endpoints_hd_voices_and_virtual_mic_router():
    app = create_app()
    with TestClient(app) as client:
        # Web Studio HTML
        home = client.get("/")
        assert home.status_code == 200
        assert "VoxForge Studio" in home.text

        # Health & presets (now 8 symmetrical DSP presets)
        health = client.get("/api/health").json()
        assert health["status"] == "ok"
        assert "tts" in health and "stt" in health and "audio_router" in health

        presets = client.get("/api/presets").json()
        assert len(presets["fx_presets"]) == 8
        assert len(presets["stt_languages"]) >= 5

        # HD Multilingual voices catalog & TR filter includes HD multilingual voices
        voices_hd = client.get("/api/voices", params={"quality": "hd"}).json()
        assert voices_hd["count"] >= 6
        voices_tr = client.get("/api/voices", params={"locale": "tr"}).json()
        assert voices_tr["count"] >= 8  # 6 HD Multilingual + Ahmet + Emel

        # Audio devices & virtual mic status endpoint
        audio_devs = client.get("/api/audio/devices").json()
        assert "devices" in audio_devs
        assert "status" in audio_devs
        assert "guide" in audio_devs["status"]

        # Optional Pro Provider key endpoint (set and clear safely in memory)
        pk_set = client.post(
            "/api/providers/key",
            json={"provider": "openai", "api_key": "sk-test-session-only"},
        )
        assert pk_set.status_code == 200
        assert pk_set.json()["tts"]["openai_configured"] is True
        voices_with_openai = client.get("/api/voices", params={"quality": "hd"}).json()
        assert any(v["id"] == "openai::onyx" for v in voices_with_openai["voices"])

        pk_clear = client.post(
            "/api/providers/key", json={"provider": "openai", "api_key": ""}
        )
        assert pk_clear.status_code == 200
        assert pk_clear.json()["tts"]["openai_configured"] is False

        # Live synthesis with HD Multilingual Turkish voice + Broadcast Mic DSP
        payload = {
            "text": "Merhaba yüksek kaliteli sesler ve sanal mikrofon hazır.",
            "voice": "en-US-AndrewMultilingualNeural",
            "rate": 0,
            "pitch": 0,
            "volume": 0,
            "engine": "auto",
            "fx_preset": "studio",
            "fx_intensity": 0.78,
        }
        r1 = client.post("/api/tts", json=payload)
        assert r1.status_code == 200
        assert r1.headers["content-type"].startswith("audio/wav")
        assert r1.headers["x-cache-hit"] == "0"
        assert r1.content[:4] == b"RIFF"
        assert len(r1.content) > 2000

        # Second identical request hits LRU cache
        r2 = client.post("/api/tts", json=payload)
        assert r2.status_code == 200
        assert r2.headers["x-cache-hit"] == "1"
        assert r2.content == r1.content

        # Silence gate on STT and voice-to-tts
        silent = _make_silence_wav()
        stt_res = client.post(
            "/api/stt",
            files={"audio": ("silence.wav", silent, "audio/wav")},
            data={"language": "tr-TR", "engine": "auto"},
        )
        assert stt_res.status_code == 200
        assert stt_res.json()["text"] == ""
        assert stt_res.json()["engine_used"] == "silence-gate"

        v2t_res = client.post(
            "/api/voice-to-tts",
            files={"audio": ("silence.wav", silent, "audio/wav")},
            data={
                "language": "tr-TR",
                "voice": "en-US-AndrewMultilingualNeural",
                "fx_preset": "studio",
            },
        )
        assert v2t_res.status_code == 200
        assert v2t_res.json()["text"] == ""
        assert v2t_res.json()["audio_b64"] is None

        # WebSocket live synthesis & ping/pong
        with client.websocket_connect("/ws/live") as ws:
            ws.send_json({"type": "ping"})
            assert ws.receive_json()["type"] == "pong"

            ws.send_json(
                {
                    "type": "synthesize",
                    "request_id": "test-hd-1",
                    "text": "Merhaba yüksek kaliteli sesler ve sanal mikrofon hazır.",
                    "voice": "en-US-AndrewMultilingualNeural",
                    "fx_preset": "studio",
                    "fx_intensity": 0.78,
                }
            )
            msg = ws.receive_json()
            assert msg["type"] == "audio"
            assert msg["request_id"] == "test-hd-1"
            assert msg["telemetry"]["cache_hit"] is True
            decoded = base64.b64decode(msg["audio_b64"])
            assert decoded[:4] == b"RIFF"

        # Cache clear
        cleared = client.post("/api/cache/clear").json()
        assert cleared["status"] == "cleared"
        assert cleared["cache"]["entries"] == 0
