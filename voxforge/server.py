"""FastAPI backend, Virtual Microphone routing API, and WebSocket pipeline for VoxForge Studio."""

from __future__ import annotations

import asyncio
import base64
import logging
import time
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, File, Form, HTTPException, Query, UploadFile, WebSocket, WebSocketDisconnect
from fastapi.responses import FileResponse, JSONResponse, Response
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from voxforge import __app_name__, __version__
from voxforge.audio_router import VirtualMicRouter
from voxforge.config import (
    DEFAULT_STT_LANGUAGE,
    DEFAULT_VOICE,
    FX_PRESETS,
    MAX_TEXT_LENGTH,
    STT_LANGUAGES,
)
from voxforge.stt_engine import STTEngineManager
from voxforge.tts_engine import TTSEngineManager

logger = logging.getLogger(__name__)
STATIC_DIR = Path(__file__).resolve().parent / "static"


class TTSRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=MAX_TEXT_LENGTH)
    voice: str = Field(default=DEFAULT_VOICE)
    rate: int = Field(default=0, ge=-50, le=100)
    pitch: int = Field(default=0, ge=-50, le=50)
    volume: int = Field(default=0, ge=-50, le=50)
    engine: str = Field(default="auto")
    fx_preset: str = Field(default="none")
    fx_intensity: float = Field(default=0.78, ge=0.0, le=1.0)
    route_to_virtual_mic: Optional[bool] = Field(default=None)


class AudioRouteConfigRequest(BaseModel):
    enabled: Optional[bool] = None
    device_id: Optional[int] = None
    gain: Optional[float] = Field(default=None, ge=0.05, le=1.5)
    monitor_browser: Optional[bool] = None


class AudioTestRequest(BaseModel):
    device_id: Optional[int] = None


class ProviderKeyRequest(BaseModel):
    provider: str = Field(..., pattern="^(openai|elevenlabs)$")
    api_key: str = Field(default="")


def create_app(
    tts_manager: Optional[TTSEngineManager] = None,
    stt_manager: Optional[STTEngineManager] = None,
    audio_router: Optional[VirtualMicRouter] = None,
) -> FastAPI:
    tts = tts_manager or TTSEngineManager()
    stt = stt_manager or STTEngineManager()
    router = audio_router or VirtualMicRouter()

    @asynccontextmanager
    async def lifespan(_app: FastAPI):
        warm_task = asyncio.create_task(_warm_voice_catalog(tts))
        try:
            yield
        finally:
            warm_task.cancel()
            router.shutdown()
            tts.shutdown()

    app = FastAPI(
        title=__app_name__,
        version=__version__,
        description="Modern low-latency Voice-to-TTS, HD Neural Voices, Robot DSP, and Virtual Microphone Studio.",
        lifespan=lifespan,
    )
    app.state.tts = tts
    app.state.stt = stt
    app.state.router = router

    if STATIC_DIR.exists():
        app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")

    @app.get("/", include_in_schema=False)
    async def index() -> FileResponse:
        index_path = STATIC_DIR / "index.html"
        if not index_path.exists():
            raise HTTPException(status_code=404, detail="Web UI assets not found.")
        return FileResponse(index_path)

    @app.get("/api/health")
    async def health() -> dict:
        return {
            "status": "ok",
            "app": __app_name__,
            "version": __version__,
            "tts": tts.status(),
            "stt": stt.status(),
            "audio_router": router.status(),
        }

    @app.get("/api/presets")
    async def get_presets() -> dict:
        return {
            "fx_presets": [
                {
                    "id": p.id,
                    "label_tr": p.label_tr,
                    "label_en": p.label_en,
                    "description_tr": p.description_tr,
                    "description_en": p.description_en,
                    "default_intensity": p.default_intensity,
                }
                for p in FX_PRESETS
            ],
            "stt_languages": STT_LANGUAGES,
            "defaults": {
                "voice": DEFAULT_VOICE,
                "stt_language": DEFAULT_STT_LANGUAGE,
                "fx_preset": "studio",
                "fx_intensity": 0.78,
            },
        }

    @app.get("/api/voices")
    async def list_voices(
        locale: Optional[str] = Query(default=None),
        gender: Optional[str] = Query(default=None),
        quality: Optional[str] = Query(default=None),
        q: Optional[str] = Query(default=None),
        featured_only: bool = Query(default=False),
        refresh: bool = Query(default=False),
    ) -> dict:
        voices = await tts.list_voices(force_refresh=refresh)

        filtered = voices
        if featured_only:
            filtered = [v for v in filtered if v.get("featured")]
        if quality and quality.lower() != "all":
            qual = quality.lower()
            filtered = [
                v for v in filtered if str(v.get("quality_tier", "")).lower() == qual
            ]
        if locale and locale.lower() != "all":
            loc = locale.lower()
            filtered = [
                v
                for v in filtered
                if any(
                    part.strip().lower().startswith(loc)
                    for part in str(v.get("locale", "")).split(",")
                )
            ]
        if gender and gender.lower() != "all":
            g = gender.lower()
            filtered = [v for v in filtered if str(v.get("gender", "")).lower() == g]
        if q:
            needle = q.strip().lower()
            filtered = [
                v
                for v in filtered
                if needle in str(v.get("name", "")).lower()
                or needle in str(v.get("language", "")).lower()
                or needle in str(v.get("id", "")).lower()
                or needle in str(v.get("locale", "")).lower()
                or needle in str(v.get("style_tag", "")).lower()
            ]

        return {
            "count": len(filtered),
            "total": len(voices),
            "voices": filtered,
        }

    @app.post("/api/providers/key")
    async def set_provider_key(req: ProviderKeyRequest) -> dict:
        """Configure optional in-memory API key for OpenAI HD or ElevenLabs voices."""
        try:
            tts.set_provider_key(req.provider, req.api_key)
            voices = await tts.list_voices(force_refresh=True)
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc
        return {
            "status": "updated",
            "tts": tts.status(),
            "total_voices": len(voices),
        }

    # -----------------------------------------------------------------------
    # Virtual Microphone / Dedicated Voice Input Routing Endpoints
    # -----------------------------------------------------------------------

    @app.get("/api/audio/devices")
    async def list_audio_devices(refresh: bool = Query(default=False)) -> dict:
        devices = await asyncio.to_thread(router.list_output_devices, refresh)
        return {
            "devices": [d.to_dict() for d in devices],
            "status": router.status(),
        }

    @app.post("/api/audio/route")
    async def configure_audio_route(req: AudioRouteConfigRequest) -> dict:
        try:
            status = await asyncio.to_thread(
                router.configure,
                req.enabled,
                req.device_id,
                req.gain,
                req.monitor_browser,
            )
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc
        except RuntimeError as exc:
            raise HTTPException(status_code=422, detail=str(exc)) from exc
        return {"status": status}

    @app.post("/api/audio/test")
    async def test_virtual_mic(req: AudioTestRequest) -> dict:
        ok = await asyncio.to_thread(router.play_test_chime, req.device_id)
        if not ok:
            raise HTTPException(
                status_code=422,
                detail="Test sinyali gönderilemedi. Önce geçerli bir ses çıkış / sanal mikrofon cihazı seçin.",
            )
        return {"status": "playing", "router": router.status()}

    @app.post("/api/audio/stop")
    async def stop_virtual_mic() -> dict:
        router.stop()
        return {"status": "stopped"}

    @app.post("/api/audio/virtual-mic/create")
    async def create_virtual_mic() -> dict:
        try:
            res = await asyncio.to_thread(router.create_linux_virtual_mic)
        except RuntimeError as exc:
            raise HTTPException(status_code=422, detail=str(exc)) from exc
        return res

    # -----------------------------------------------------------------------
    # TTS, STT & Voice-to-TTS Pipeline
    # -----------------------------------------------------------------------

    @app.post("/api/tts")
    async def synthesize_tts(req: TTSRequest) -> Response:
        try:
            result = await tts.synthesize(
                text=req.text,
                voice=req.voice,
                rate=req.rate,
                pitch=req.pitch,
                volume=req.volume,
                engine=req.engine,
                fx_preset=req.fx_preset,
                fx_intensity=req.fx_intensity,
            )
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc
        except Exception as exc:
            logger.exception("TTS synthesis failed")
            raise HTTPException(status_code=502, detail=str(exc)) from exc

        should_route = (
            req.route_to_virtual_mic
            if req.route_to_virtual_mic is not None
            else router.is_enabled
        )
        routed = False
        if should_route and router.is_enabled:
            routed = router.enqueue_audio(result.audio_bytes, interrupt=True)

        headers = {
            "X-Engine": result.engine_used,
            "X-Voice": result.voice_used,
            "X-FX": result.fx_preset,
            "X-TTS-Ms": str(result.tts_ms),
            "X-DSP-Ms": str(result.dsp_ms),
            "X-Total-Ms": str(result.total_ms),
            "X-Cache-Hit": "1" if result.cache_hit else "0",
            "X-Virtual-Mic-Routed": "1" if routed else "0",
            "Cache-Control": "no-store",
        }
        return Response(
            content=result.audio_bytes,
            media_type=result.media_type,
            headers=headers,
        )

    @app.post("/api/stt")
    async def transcribe_stt(
        audio: UploadFile = File(...),
        language: str = Form(default=DEFAULT_STT_LANGUAGE),
        engine: str = Form(default="auto"),
    ) -> JSONResponse:
        audio_bytes = await audio.read()
        if not audio_bytes:
            raise HTTPException(status_code=400, detail="Empty audio upload.")
        if len(audio_bytes) > 25 * 1024 * 1024:
            raise HTTPException(status_code=413, detail="Audio file exceeds 25 MB limit.")

        try:
            res = await stt.transcribe_bytes(
                audio_bytes=audio_bytes, language=language, engine=engine
            )
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc
        except Exception as exc:
            logger.exception("STT failed")
            raise HTTPException(status_code=502, detail=str(exc)) from exc

        return JSONResponse(
            {
                "text": res.text,
                "engine_used": res.engine_used,
                "language": res.language,
                "duration_s": res.duration_s,
                "stt_ms": res.stt_ms,
                "rms": res.rms,
            }
        )

    @app.post("/api/voice-to-tts")
    async def voice_to_tts(
        audio: UploadFile = File(...),
        language: str = Form(default=DEFAULT_STT_LANGUAGE),
        stt_engine: str = Form(default="auto"),
        voice: str = Form(default=DEFAULT_VOICE),
        rate: int = Form(default=0),
        pitch: int = Form(default=0),
        volume: int = Form(default=0),
        tts_engine: str = Form(default="auto"),
        fx_preset: str = Form(default="studio"),
        fx_intensity: float = Form(default=0.78),
        route_to_virtual_mic: Optional[bool] = Form(default=None),
    ) -> JSONResponse:
        """Single-round-trip Voice -> STT -> HD Neural TTS + DSP -> Optional Virtual Mic output."""
        pipeline_start = time.perf_counter()
        audio_bytes = await audio.read()
        if not audio_bytes:
            raise HTTPException(status_code=400, detail="Empty audio upload.")
        if len(audio_bytes) > 25 * 1024 * 1024:
            raise HTTPException(status_code=413, detail="Audio file exceeds 25 MB limit.")

        try:
            stt_res = await stt.transcribe_bytes(
                audio_bytes=audio_bytes, language=language, engine=stt_engine
            )
        except Exception as exc:
            logger.exception("Voice-to-TTS STT stage failed")
            raise HTTPException(status_code=502, detail=f"STT error: {exc}") from exc

        if not stt_res.text:
            total_ms = round((time.perf_counter() - pipeline_start) * 1000.0, 2)
            return JSONResponse(
                {
                    "text": "",
                    "audio_b64": None,
                    "media_type": None,
                    "telemetry": {
                        "stt_engine": stt_res.engine_used,
                        "stt_ms": stt_res.stt_ms,
                        "tts_ms": 0.0,
                        "dsp_ms": 0.0,
                        "total_ms": total_ms,
                        "cache_hit": False,
                        "virtual_mic_routed": False,
                        "duration_s": stt_res.duration_s,
                    },
                }
            )

        try:
            tts_res = await tts.synthesize(
                text=stt_res.text,
                voice=voice,
                rate=rate,
                pitch=pitch,
                volume=volume,
                engine=tts_engine,
                fx_preset=fx_preset,
                fx_intensity=fx_intensity,
            )
        except Exception as exc:
            logger.exception("Voice-to-TTS synthesis stage failed")
            raise HTTPException(status_code=502, detail=f"TTS error: {exc}") from exc

        should_route = (
            route_to_virtual_mic
            if route_to_virtual_mic is not None
            else router.is_enabled
        )
        routed = False
        if should_route and router.is_enabled:
            routed = router.enqueue_audio(tts_res.audio_bytes, interrupt=True)

        total_ms = round((time.perf_counter() - pipeline_start) * 1000.0, 2)
        return JSONResponse(
            {
                "text": stt_res.text,
                "audio_b64": base64.b64encode(tts_res.audio_bytes).decode("ascii"),
                "media_type": tts_res.media_type,
                "telemetry": {
                    "stt_engine": stt_res.engine_used,
                    "tts_engine": tts_res.engine_used,
                    "voice": tts_res.voice_used,
                    "fx_preset": tts_res.fx_preset,
                    "stt_ms": stt_res.stt_ms,
                    "tts_ms": tts_res.tts_ms,
                    "dsp_ms": tts_res.dsp_ms,
                    "total_ms": total_ms,
                    "cache_hit": tts_res.cache_hit,
                    "virtual_mic_routed": routed,
                    "duration_s": stt_res.duration_s,
                },
            }
        )

    @app.post("/api/cache/clear")
    async def clear_cache() -> dict:
        tts.cache.clear()
        return {"status": "cleared", "cache": tts.cache.stats()}

    @app.websocket("/ws/live")
    async def live_websocket(ws: WebSocket) -> None:
        await ws.accept()
        try:
            while True:
                msg = await ws.receive_json()
                msg_type = msg.get("type", "")

                if msg_type == "ping":
                    await ws.send_json({"type": "pong", "ts": time.time()})
                    continue

                if msg_type == "synthesize":
                    req_id = msg.get("request_id", "")
                    text = str(msg.get("text", "")).strip()
                    if not text:
                        await ws.send_json(
                            {
                                "type": "error",
                                "request_id": req_id,
                                "detail": "Text cannot be empty.",
                            }
                        )
                        continue
                    try:
                        res = await tts.synthesize(
                            text=text,
                            voice=str(msg.get("voice", DEFAULT_VOICE)),
                            rate=int(msg.get("rate", 0)),
                            pitch=int(msg.get("pitch", 0)),
                            volume=int(msg.get("volume", 0)),
                            engine=str(msg.get("engine", "auto")),
                            fx_preset=str(msg.get("fx_preset", "none")),
                            fx_intensity=float(msg.get("fx_intensity", 0.78)),
                        )
                        req_route = msg.get("route_to_virtual_mic")
                        should_route = (
                            bool(req_route)
                            if req_route is not None
                            else router.is_enabled
                        )
                        routed = False
                        if should_route and router.is_enabled:
                            routed = router.enqueue_audio(res.audio_bytes, interrupt=True)

                        await ws.send_json(
                            {
                                "type": "audio",
                                "request_id": req_id,
                                "text": text,
                                "audio_b64": base64.b64encode(res.audio_bytes).decode(
                                    "ascii"
                                ),
                                "media_type": res.media_type,
                                "telemetry": {
                                    "engine": res.engine_used,
                                    "voice": res.voice_used,
                                    "fx_preset": res.fx_preset,
                                    "tts_ms": res.tts_ms,
                                    "dsp_ms": res.dsp_ms,
                                    "total_ms": res.total_ms,
                                    "cache_hit": res.cache_hit,
                                    "virtual_mic_routed": routed,
                                },
                            }
                        )
                    except Exception as exc:
                        await ws.send_json(
                            {
                                "type": "error",
                                "request_id": req_id,
                                "detail": str(exc),
                            }
                        )
                else:
                    await ws.send_json(
                        {"type": "error", "detail": f"Unknown message type: {msg_type}"}
                    )
        except WebSocketDisconnect:
            return
        except Exception as exc:
            logger.debug("WebSocket session ended: %s", exc)

    return app


async def _warm_voice_catalog(tts: TTSEngineManager) -> None:
    try:
        await tts.list_voices()
    except Exception:
        pass


app = create_app()
