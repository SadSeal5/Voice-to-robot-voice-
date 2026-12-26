"""Thread-safe bounded LRU cache for synthesized audio buffers."""

from __future__ import annotations

import hashlib
import threading
from collections import OrderedDict
from dataclasses import dataclass
from typing import Optional


@dataclass(frozen=True)
class CachedAudio:
    audio_bytes: bytes
    media_type: str
    engine_used: str
    voice_used: str


class AudioLRUCache:
    """In-memory LRU cache bounded by entry count and total memory footprint."""

    def __init__(self, max_entries: int = 128, max_bytes: int = 40 * 1024 * 1024) -> None:
        self._max_entries = max(1, max_entries)
        self._max_bytes = max(1024, max_bytes)
        self._store: OrderedDict[str, CachedAudio] = OrderedDict()
        self._total_bytes = 0
        self._hits = 0
        self._misses = 0
        self._lock = threading.RLock()

    @staticmethod
    def build_key(
        text: str,
        voice: str,
        rate: int,
        pitch: int,
        volume: int,
        engine: str,
        fx_preset: str,
        fx_intensity: float,
    ) -> str:
        raw = (
            f"{text.strip()}|{voice}|{rate}|{pitch}|{volume}|"
            f"{engine}|{fx_preset}|{round(fx_intensity, 2)}"
        )
        return hashlib.sha256(raw.encode("utf-8")).hexdigest()

    def get(self, key: str) -> Optional[CachedAudio]:
        with self._lock:
            item = self._store.get(key)
            if item is None:
                self._misses += 1
                return None
            self._store.move_to_end(key)
            self._hits += 1
            return item

    def set(self, key: str, value: CachedAudio) -> None:
        size = len(value.audio_bytes)
        if size > self._max_bytes:
            return

        with self._lock:
            existing = self._store.pop(key, None)
            if existing is not None:
                self._total_bytes -= len(existing.audio_bytes)

            while self._store and (
                len(self._store) >= self._max_entries
                or self._total_bytes + size > self._max_bytes
            ):
                _, evicted = self._store.popitem(last=False)
                self._total_bytes -= len(evicted.audio_bytes)

            self._store[key] = value
            self._total_bytes += size

    def clear(self) -> None:
        with self._lock:
            self._store.clear()
            self._total_bytes = 0

    def stats(self) -> dict:
        with self._lock:
            total_requests = self._hits + self._misses
            hit_rate = (self._hits / total_requests) if total_requests else 0.0
            return {
                "entries": len(self._store),
                "max_entries": self._max_entries,
                "bytes": self._total_bytes,
                "max_bytes": self._max_bytes,
                "hits": self._hits,
                "misses": self._misses,
                "hit_rate": round(hit_rate, 3),
            }
