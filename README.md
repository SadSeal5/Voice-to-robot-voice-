# VoxForge Studio — Voice-to-Robot-Voice v2.0

**Canlı Demo (GitHub Pages):** https://sadseal5.github.io/Voice-to-robot-voice-/

Modern, düşük gecikmeli **Sesten TTS'e (Voice-to-TTS)** ve **Robot / Nöral Ses Stüdyosu**.  
Eski tek döngülü `pyttsx3 + speech_recognition` betiğinin tamamen yenilenmiş, asenkron, çok motorlu ve modern arayüzlü sürümüdür.

## Neler Yenilendi?

- **Modern Web Stüdyosu (FastAPI + WebSocket + Web Audio API)**:
  - Tarayıcıda otomatik açılan şık pro-audio stüdyo arayüzü (TR / EN dil desteği).
  - 60 FPS canlı ses dalgası göstergesi (`AnalyserNode`) ve anlık gecikme telemetrisi (`STT · TTS · DSP · Toplam ms`).
  - Hem **Sesten TTS'e (Canlı Mikrofon)** hem **Metinden Sese (Stüdyo)** hem de **Ses Dosyası Yükleyip Çevirme** desteği.
  - Son 15 kaydı saklayan geçmiş listesi ve tek tıkla `.wav` / `.mp3` indirme.
- **300+ Farklı TTS Sesi (Hibrit Motor)**:
  - **Microsoft Edge Neural TTS (`edge-tts`)**: Türkçe (`AhmetNeural`, `EmelNeural`), İngilizce (`ChristopherNeural`, `AriaNeural`, `GuyNeural`, `RyanNeural`, ...), Almanca, Japonca, Fransızca, İspanyolca dahil 300+ gerçekçi nöral ses (API anahtarı gerektirmez).
  - **Hız (`-50%..+100%`), Perde (`-50Hz..+50Hz`) ve Ses Düzeyi** kontrolleri + tek tıkla ses önizleme.
  - **Çevrimdışı Yedek (`pyttsx3`)**: Tek iş parçacığında kalıcı (persistent) çalışan motor — eski sürümdeki her cümlede yeniden `init()` yapma yavaşlığı ve donma sorunları giderildi.
- **7 Gerçek Zamanlı Robot & Ses Efekti (NumPy + PyAV DSP)**:
  - `Doğal`, `Klasik Robot`, `Siber Android`, `Telsiz`, `Derin Titan`, `Hiper Bot`, `Uzay Yankısı` + ayarlanabilir **Efekt Yoğunluğu (0–100%)**.
- **Daha Yüksek Hız ve Tutarlılık**:
  - **LRU Ses Önbelleği**: Tekrarlanan cümle ve önizlemeler `< 2 ms` içinde döner.
  - **Kalıcı WebSocket Hattı (`/ws/live`)**: Canlı konuşmada HTTP el sıkışma gecikmesini ortadan kaldırır.
  - **Çoklu STT**: Tarayıcı canlı Web Speech API akışı + Sunucu `MediaRecorder` (sessizlik filtresi / RMS gate + Google STT + opsiyonel yerel `faster-whisper`).
  - **Yenilenmiş `--cli` Modu**: Ortam gürültüsünü her cümlede değil yalnızca başlangıçta bir kez kalibre eder.

---

## Kurulum (Installation)

Python 3.10+ gereklidir.

```bash
pip install -r requirements.txt
```

*(Opsiyonel)* Tamamen çevrimdışı, yüksek doğruluklu yerel Whisper STT için:

```bash
pip install faster-whisper
```

*(Opsiyonel)* `--cli` terminal mikrofon modu için:

```bash
pip install PyAudio sounddevice
```

---

## Çalıştırma (Usage)

### 1. Modern Web Stüdyosu (Varsayılan)

```bash
python TTS.py
```

Sunucu `http://127.0.0.1:8000` adresinde başlar ve tarayıcınızı otomatik açar.  
Tarayıcı açmadan çalıştırmak veya farklı port kullanmak için:

```bash
python TTS.py --port 8080 --no-browser
```

### 2. Geliştirilmiş Terminal Mikrofon Modu (`--cli`)

```bash
python TTS.py --cli --voice tr-TR-AhmetNeural --fx robot --lang tr-TR
```

Mevcut tüm sesleri listelemek için:

```bash
python TTS.py --list-voices
```

---

## Proje Mimarisi

```text
├── TTS.py                  # Ana giriş noktası (Web Stüdyosu veya --cli)
├── voxforge/
│   ├── server.py           # FastAPI REST + WebSocket (/ws/live) sunucusu
│   ├── tts_engine.py       # Hibrit TTS (Edge Neural + kalıcı pyttsx3 + önbellek)
│   ├── audio_fx.py         # NumPy + PyAV 7 ön ayarlı Robot/Ses DSP motoru
│   ├── stt_engine.py       # Çoklu STT (PyAV normalizasyon, RMS gate, Whisper, Google)
│   ├── cache.py            # Bellek sınırlı thread-safe LRU ses önbelleği
│   ├── config.py           # Öne çıkan sesler, DSP ön ayarları ve dil listesi
│   ├── cli.py              # Sunucu ve yükseltilmiş terminal modu başlatıcı
│   └── static/             # Modern Web Stüdyosu (index.html, styles.css, app.js)
└── tests/
    └── test_voxforge.py    # Birim ve API entegrasyon testleri
```

## Testleri Çalıştırma

```bash
pytest -v
```
