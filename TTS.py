"""VoxForge Studio (Voice-to-Robot-Voice v2.0) entrypoint.

Run `python TTS.py` to launch the Modern Web Studio UI.
Run `python TTS.py --cli` to use the upgraded low-latency terminal microphone loop.
"""

from voxforge.cli import main

if __name__ == "__main__":
    main()