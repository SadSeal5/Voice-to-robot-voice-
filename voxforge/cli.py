"""CLI entrypoint: launches VoxForge Web Studio by default, or upgraded low-latency --cli mic loop with virtual mic output."""

from __future__ import annotations

import argparse
import asyncio
import os
import platform
import shutil
import subprocess
import tempfile
import threading
import time
import webbrowser
from typing import Optional

import uvicorn

from voxforge import __app_name__, __version__
from voxforge.audio_router import VirtualMicRouter
from voxforge.config import (
    DEFAULT_HOST,
    DEFAULT_PORT,
    DEFAULT_STT_LANGUAGE,
    DEFAULT_VOICE,
    FX_PRESET_MAP,
)
from voxforge.tts_engine import TTSEngineManager


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="TTS.py",
        description=f"{__app_name__} v{__version__} — Modern Voice-to-TTS, HD Voices & Virtual Microphone Studio",
    )
    parser.add_argument(
        "--cli",
        action="store_true",
        help="Run directly in terminal microphone-to-TTS mode instead of starting the Web Studio.",
    )
    parser.add_argument("--host", default=DEFAULT_HOST, help=f"Server host (default: {DEFAULT_HOST})")
    parser.add_argument("--port", type=int, default=DEFAULT_PORT, help=f"Server port (default: {DEFAULT_PORT})")
    parser.add_argument("--no-browser", action="store_true", help="Do not automatically open the browser.")
    parser.add_argument("--voice", default=DEFAULT_VOICE, help=f"CLI TTS voice ID (default: {DEFAULT_VOICE})")
    parser.add_argument(
        "--fx",
        default="studio",
        choices=list(FX_PRESET_MAP.keys()),
        help="CLI Robot/Voice DSP preset (default: studio)",
    )
    parser.add_argument("--intensity", type=float, default=0.78, help="FX intensity 0.0-1.0 (default: 0.78)")
    parser.add_argument("--lang", default=DEFAULT_STT_LANGUAGE, help=f"CLI STT language (default: {DEFAULT_STT_LANGUAGE})")
    parser.add_argument("--rate", type=int, default=0, help="Speech speed percentage -50..100")
    parser.add_argument("--pitch", type=int, default=0, help="Speech pitch offset in Hz -50..50")
    parser.add_argument(
        "--output-device",
        default=None,
        help="CLI audio output device ID or name substring (e.g. 'CABLE Input', 'BlackHole', 'VoxForge').",
    )
    parser.add_argument("--list-voices", action="store_true", help="Print available neural/HD voices and exit.")
    parser.add_argument("--list-devices", action="store_true", help="List available audio output / virtual mic devices and exit.")
    return parser


def _open_browser_later(url: str, delay: float = 0.9) -> None:
    def _runner() -> None:
        time.sleep(delay)
        try:
            webbrowser.open(url)
        except Exception:
            pass

    threading.Thread(target=_runner, daemon=True).start()


def _resolve_output_device(router: VirtualMicRouter, spec: Optional[str]) -> Optional[int]:
    if not spec:
        return None
    devices = router.list_output_devices(refresh=False)
    if spec.isdigit():
        idx = int(spec)
        if any(d.id == idx for d in devices):
            return idx
    needle = spec.lower()
    for d in devices:
        if needle in d.name.lower():
            return d.id
    print(f"[VoxForge CLI] Warning: Output device '{spec}' not found. Using default output.")
    return None


def _play_audio_bytes_fallback(audio_bytes: bytes, media_type: str) -> None:
    ext = ".mp3" if "mpeg" in media_type else ".wav"
    fd, tmp_path = tempfile.mkstemp(prefix="voxforge_play_", suffix=ext)
    os.close(fd)
    try:
        with open(tmp_path, "wb") as fh:
            fh.write(audio_bytes)
        system = platform.system()
        if system == "Darwin" and shutil.which("afplay"):
            subprocess.run(["afplay", tmp_path], check=False)
        elif system == "Windows" and ext == ".wav":
            import winsound

            winsound.PlaySound(tmp_path, winsound.SND_FILENAME)
        elif shutil.which("ffplay"):
            subprocess.run(
                ["ffplay", "-nodisp", "-autoexit", "-loglevel", "quiet", tmp_path],
                check=False,
            )
        elif ext == ".wav" and shutil.which("aplay"):
            subprocess.run(["aplay", "-q", tmp_path], check=False)
    finally:
        if os.path.exists(tmp_path):
            try:
                os.remove(tmp_path)
            except OSError:
                pass


def run_cli_loop(args: argparse.Namespace) -> None:
    """Upgraded low-latency terminal Voice-to-TTS loop with Virtual Microphone output."""
    import speech_recognition as sr

    tts = TTSEngineManager()
    router = VirtualMicRouter()
    target_dev_id = _resolve_output_device(router, args.output_device)
    if target_dev_id is not None:
        router.configure(enabled=True, device_id=target_dev_id)

    recognizer = sr.Recognizer()
    recognizer.dynamic_energy_threshold = True
    recognizer.pause_threshold = 0.65
    recognizer.non_speaking_duration = 0.35

    print(f"\n=== {__app_name__} v{__version__} (CLI Mode) ===")
    print(f"Voice: {args.voice} | FX: {args.fx} ({int(args.intensity * 100)}%) | Lang: {args.lang}")
    if target_dev_id is not None:
        print(f"Virtual Mic Output Device: #{target_dev_id} ({router.status().get('device_name')})")
    print("Press Ctrl+C to exit.\n")

    try:
        with sr.Microphone() as mic:
            print("Calibrating microphone ambient noise (0.5s)...")
            recognizer.adjust_for_ambient_noise(mic, duration=0.5)
            print("Ready! Speak into your microphone.\n")

            while True:
                try:
                    audio = recognizer.listen(mic, timeout=6, phrase_time_limit=12)
                    t0 = time.perf_counter()
                    text = recognizer.recognize_google(audio, language=args.lang)
                    stt_ms = round((time.perf_counter() - t0) * 1000.0, 1)
                    if not text.strip():
                        continue
                    print(f"[STT {stt_ms}ms] {text}")

                    res = asyncio.run(
                        tts.synthesize(
                            text=text,
                            voice=args.voice,
                            rate=args.rate,
                            pitch=args.pitch,
                            fx_preset=args.fx,
                            fx_intensity=args.intensity,
                        )
                    )
                    tag = "CACHE" if res.cache_hit else f"TTS {res.tts_ms}ms + DSP {res.dsp_ms}ms"
                    print(f"[{res.engine_used} · {tag}] Routing audio...")
                    if router.is_enabled:
                        router.enqueue_audio(res.audio_bytes, interrupt=True)
                    else:
                        _play_audio_bytes_fallback(res.audio_bytes, res.media_type)
                except sr.WaitTimeoutError:
                    continue
                except sr.UnknownValueError:
                    continue
                except sr.RequestError as exc:
                    print(f"[STT Network Error] {exc}")
                except KeyboardInterrupt:
                    raise
                except Exception as exc:
                    print(f"[Error] {exc}")
    except KeyboardInterrupt:
        print("\nShutting down VoxForge CLI...")
    finally:
        router.shutdown()
        tts.shutdown()


def run_web_studio(args: argparse.Namespace) -> None:
    url = f"http://{args.host}:{args.port}"
    print(f"\n=== {__app_name__} v{__version__} ===")
    print(f"Web Studio: {url}")
    print("Press Ctrl+C to stop.\n")
    if not args.no_browser:
        _open_browser_later(url)
    uvicorn.run("voxforge.server:app", host=args.host, port=args.port, log_level="info")


def main(argv: Optional[list[str]] = None) -> None:
    parser = build_parser()
    args = parser.parse_args(argv)

    if args.list_voices:
        tts = TTSEngineManager()
        voices = asyncio.run(tts.list_voices())
        for v in voices:
            tier = "HD" if v.get("quality_tier") == "hd" else ("ST" if v.get("featured") else "  ")
            print(f"[{tier}] {v['id']:35s} | {v['language']:22s} | {v['gender']:7s} | {v['engine']}")
        print(f"\nTotal voices: {len(voices)}")
        tts.shutdown()
        return

    if args.list_devices:
        router = VirtualMicRouter()
        devices = router.list_output_devices(refresh=True)
        if not devices:
            print("No output audio devices found.")
        for d in devices:
            badge = "[VIRTUAL MIC]" if d.is_virtual_mic else (" [DEFAULT]   " if d.is_default else "             ")
            print(f"#{d.id:<3d} {badge} {d.name} ({d.default_samplerate} Hz · {d.hostapi})")
        router.shutdown()
        return

    if args.cli:
        run_cli_loop(args)
    else:
        run_web_studio(args)


if __name__ == "__main__":
    main()
