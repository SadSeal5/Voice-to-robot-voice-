"""Application configuration, voice catalog metadata, and DSP preset registry."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Dict, List


@dataclass(frozen=True)
class VoicePreset:
    id: str
    name: str
    locale: str
    language: str
    gender: str
    engine: str
    style_tag: str
    sample_text: str
    featured: bool = True


@dataclass(frozen=True)
class FxPreset:
    id: str
    label_tr: str
    label_en: str
    description_tr: str
    description_en: str
    default_intensity: float = 0.78


FEATURED_VOICES: List[VoicePreset] = [
    VoicePreset(
        id="tr-TR-AhmetNeural",
        name="Ahmet (Neural)",
        locale="tr-TR",
        language="Türkçe",
        gender="Male",
        engine="edge",
        style_tag="Net · Doğal",
        sample_text="Merhaba! VoxForge stüdyosuna hoş geldiniz. Ses sistemleri aktif.",
    ),
    VoicePreset(
        id="tr-TR-EmelNeural",
        name="Emel (Neural)",
        locale="tr-TR",
        language="Türkçe",
        gender="Female",
        engine="edge",
        style_tag="Akıcı · Stüdyo",
        sample_text="Merhaba! Konuşmanız anında yapay zeka sesine dönüştürülüyor.",
    ),
    VoicePreset(
        id="en-US-ChristopherNeural",
        name="Christopher (Neural)",
        locale="en-US",
        language="English (US)",
        gender="Male",
        engine="edge",
        style_tag="Deep · Broadcast",
        sample_text="Welcome to VoxForge Studio. Neural voice synthesis is online.",
    ),
    VoicePreset(
        id="en-US-AriaNeural",
        name="Aria (Neural)",
        locale="en-US",
        language="English (US)",
        gender="Female",
        engine="edge",
        style_tag="Expressive · Warm",
        sample_text="Hello! Speak naturally and hear your voice transformed in real time.",
    ),
    VoicePreset(
        id="en-US-GuyNeural",
        name="Guy (Neural)",
        locale="en-US",
        language="English (US)",
        gender="Male",
        engine="edge",
        style_tag="Clear · Conversational",
        sample_text="Real-time voice to speech synthesis with custom robot acoustics.",
    ),
    VoicePreset(
        id="en-US-JennyNeural",
        name="Jenny (Neural)",
        locale="en-US",
        language="English (US)",
        gender="Female",
        engine="edge",
        style_tag="Crisp · Assistant",
        sample_text="Voice pipeline calibrated and ready for low latency synthesis.",
    ),
    VoicePreset(
        id="en-GB-RyanNeural",
        name="Ryan (Neural)",
        locale="en-GB",
        language="English (UK)",
        gender="Male",
        engine="edge",
        style_tag="British · Calm",
        sample_text="All neural telemetry and robotic filters are operating within tolerance.",
    ),
    VoicePreset(
        id="en-GB-SoniaNeural",
        name="Sonia (Neural)",
        locale="en-GB",
        language="English (UK)",
        gender="Female",
        engine="edge",
        style_tag="British · Clear",
        sample_text="Good day. Choose any neural voice or robotic effect to begin.",
    ),
    VoicePreset(
        id="de-DE-ConradNeural",
        name="Conrad (Neural)",
        locale="de-DE",
        language="Deutsch",
        gender="Male",
        engine="edge",
        style_tag="Klar · Studio",
        sample_text="Willkommen im VoxForge Studio. Die Sprachsynthese ist bereit.",
    ),
    VoicePreset(
        id="de-DE-KatjaNeural",
        name="Katja (Neural)",
        locale="de-DE",
        language="Deutsch",
        gender="Female",
        engine="edge",
        style_tag="Natürlich",
        sample_text="Hallo! Deine Stimme wird in Echtzeit umgewandelt.",
    ),
    VoicePreset(
        id="fr-FR-HenriNeural",
        name="Henri (Neural)",
        locale="fr-FR",
        language="Français",
        gender="Male",
        engine="edge",
        style_tag="Posé · Clair",
        sample_text="Bienvenue dans VoxForge Studio. La synthèse vocale est prête.",
    ),
    VoicePreset(
        id="es-ES-AlvaroNeural",
        name="Alvaro (Neural)",
        locale="es-ES",
        language="Español",
        gender="Male",
        engine="edge",
        style_tag="Natural",
        sample_text="Bienvenido a VoxForge Studio. Síntesis neuronal en tiempo real.",
    ),
    VoicePreset(
        id="ja-JP-NanamiNeural",
        name="Nanami (Neural)",
        locale="ja-JP",
        language="日本語",
        gender="Female",
        engine="edge",
        style_tag="クリア · 自然",
        sample_text="こんにちは。リアルタイム音声合成スタジオへようこそ。",
    ),
    VoicePreset(
        id="ja-JP-KeitaNeural",
        name="Keita (Neural)",
        locale="ja-JP",
        language="日本語",
        gender="Male",
        engine="edge",
        style_tag="落ち着いた声",
        sample_text="音声変換システムが起動しました。お話しください。",
    ),
]


FX_PRESETS: List[FxPreset] = [
    FxPreset(
        id="none",
        label_tr="Doğal",
        label_en="Natural",
        description_tr="Saf nöral ses, efekt uygulanmaz.",
        description_en="Pure neural voice without DSP coloration.",
        default_intensity=0.0,
    ),
    FxPreset(
        id="robot",
        label_tr="Klasik Robot",
        label_en="Classic Robot",
        description_tr="Ring modülasyon ve metalik rezonatör.",
        description_en="Ring modulation with metallic comb resonance.",
        default_intensity=0.78,
    ),
    FxPreset(
        id="cyber",
        label_tr="Siber Android",
        label_en="Cyber Droid",
        description_tr="Çift taşıyıcılı vokoder ve keskin dijital doku.",
        description_en="Dual-carrier vocoder sheen and crisp bit texture.",
        default_intensity=0.75,
    ),
    FxPreset(
        id="radio",
        label_tr="Telsiz",
        label_en="Tactical Radio",
        description_tr="Dar bant iletişim filtresi ve sıcak doygunluk.",
        description_en="Bandpass comms filter with warm overdrive.",
        default_intensity=0.82,
    ),
    FxPreset(
        id="titan",
        label_tr="Derin Titan",
        label_en="Deep Titan",
        description_tr="Kalınlaştırılmış mekanik perde ve derin yankı.",
        description_en="Lowered mechanical pitch with heavy chamber resonance.",
        default_intensity=0.80,
    ),
    FxPreset(
        id="chipmunk",
        label_tr="Hiper Bot",
        label_en="Hyper Bot",
        description_tr="Yüksek perdeli enerjik yardımcı bot sesi.",
        description_en="High-pitched energetic companion droid voice.",
        default_intensity=0.75,
    ),
    FxPreset(
        id="echo",
        label_tr="Uzay Yankısı",
        label_en="Orbital Echo",
        description_tr="Çoklu gecikmeli uzay istasyonu anons akustiği.",
        description_en="Multi-tap damped intercom delay.",
        default_intensity=0.70,
    ),
]

FX_PRESET_MAP: Dict[str, FxPreset] = {preset.id: preset for preset in FX_PRESETS}


STT_LANGUAGES: List[Dict[str, str]] = [
    {"code": "tr-TR", "label": "Türkçe (TR)"},
    {"code": "en-US", "label": "English (US)"},
    {"code": "en-GB", "label": "English (UK)"},
    {"code": "de-DE", "label": "Deutsch (DE)"},
    {"code": "fr-FR", "label": "Français (FR)"},
    {"code": "es-ES", "label": "Español (ES)"},
    {"code": "ja-JP", "label": "日本語 (JP)"},
]

DEFAULT_VOICE = "tr-TR-AhmetNeural"
DEFAULT_STT_LANGUAGE = "tr-TR"
MAX_TEXT_LENGTH = 2000
DEFAULT_HOST = "127.0.0.1"
DEFAULT_PORT = 8000
