# VoxForge Studio — Voice-to-Robot-Voice v2.0

**Canlı Demo (GitHub Pages):** https://sadseal5.github.io/Voice-to-robot-voice-/

Modern, düşük gecikmeli **Sesten TTS'e (Voice-to-TTS)**, **HD Çok Dilli Nöral Sesler**, **Robot DSP Efektleri** ve **Bilgisayara Özel Sanal Mikrofon (Voice Input) Çıkışı** sunan yeni nesil ses stüdyosu.

## Neler Yenilendi?

- **Yüksek Kaliteli HD & Çok Dilli Sesler (300+ Ses)**:
  - **6 Ultra-HD Çok Dilli Nöral Ses (Ücretsiz, API anahtarsız)**: `Andrew HD`, `Ava HD`, `Brian HD`, `Emma HD`, `William HD`, `Hyunsu HD` — hem **Türkçe** hem **İngilizce** dahil 40+ dilde stüdyo gerçekliğinde konuşur.
  - **30+ Öne Çıkan Stüdyo Sesi**: Türkçe (`AhmetNeural`, `EmelNeural`), İngilizce (US/UK), Almanca, Fransızca, İtalyanca, İspanyolca, Japonca, Korece, Rusça, Portekizce, Çince dahil 300+ nöral ses.
  - **Opsiyonel Pro HD Motorlar**: `OPENAI_API_KEY` (OpenAI `gpt-4o-mini-tts` HD sesler: Onyx, Nova, Alloy, Ash, Coral, Echo, Sage, Shimmer) veya `ELEVENLABS_API_KEY` (ElevenLabs Multilingual v2) girilerek anında açılır.
  - **Çevrimdışı Yedek (`pyttsx3`)**: Tek iş parçacığında kalıcı (persistent) çalışan yedek motor.
- **Bilgisayara Özel Voice Input (Sanal Mikrofon Çıkışı)**:
  - Üretilen tüm TTS ve robot seslerini doğrudan bilgisayarınızdaki **Sanal Mikrofon** girişine yönlendirerek **Discord, OBS, Zoom, Teams veya oyun içi sesli sohbetlerde** kendi mikrofonunuz gibi kullanabilirsiniz!
  - Otomatik sanal mikrofon algılama (`VB-Audio Virtual Cable`, `VoiceMeeter`, `BlackHole 2ch`, `PipeWire/PulseAudio`), örnek hızı (48 kHz) otomatik eşleştirme, bağımsız kazanç (Gain), **Kulaklıktan da Dinle (Monitor)** anahtarı ve **Test Sinyali**.
  - **Linux (PipeWire / PulseAudio)** üzerinde tek tıkla gerçek OS mikrofonu (`VoxForge_Virtual_Mic`) otomatik oluşturma!
- **8 Gerçek Zamanlı DSP Ses Efekti (NumPy + PyAV)**:
  - `Doğal`, `Stüdyo Yayın (Broadcast Mic)`, `Klasik Robot`, `Siber Android`, `Telsiz`, `Derin Titan`, `Hiper Bot`, `Uzay Yankısı` + ayarlanabilir **Efekt Yoğunluğu (0–100%)**.
- **Hız ve Tutarlılık**:
  - **LRU Ses Önbelleği** (`< 2 ms` önbellek dönüşü), **kalıcı WebSocket (`/ws/live`)** hattı, **RMS sessizlik kapısı**, çoklu STT (Tarayıcı Web Speech API + Google STT + opsiyonel yerel `faster-whisper`).

---

## Kurulum (Installation)

Python 3.10+ gereklidir.

```bash
pip install -r requirements.txt
```

*(Linux kullanıcıları için PortAudio kütüphanesi)*:
```bash
sudo apt install libportaudio2
```

*(Opsiyonel)* Tamamen çevrimdışı yerel Whisper STT için:
```bash
pip install faster-whisper
```

---

## Bilgisayara Özel Voice Input (Sanal Mikrofon) Kurulumu

Discord, OBS veya oyunlarda VoxForge sesini **mikrofon girişi (Voice Input)** olarak göndermek için:

- **Windows**:
  1. Ücretsiz [VB-Audio Virtual Cable](https://vb-audio.com/Cable/) sürücüsünü kurun.
  2. VoxForge Stüdyo'daki **SANAL MİKROFON · VOICE INPUT ÇIKIŞI** panelinde `CABLE Input (VB-Audio Virtual Cable)` seçip anahtarı aktif edin.
  3. Discord / OBS / oyun ses ayarlarında **Giriş Cihazı (Microphone)** olarak `CABLE Output (VB-Audio Virtual Cable)` seçin.
- **macOS**:
  1. `brew install blackhole-2ch` ile BlackHole kurun.
  2. VoxForge'da çıkış olarak ve Discord/OBS'de mikrofon olarak `BlackHole 2ch` seçin.
- **Linux (PipeWire / PulseAudio)**:
  1. Stüdyo arayüzünde **`+ Sanal Mikrofon Oluştur`** butonuna tıklayın (`VoxForge_Virtual_Mic` otomatik oluşur).
  2. Uygulamalarınızda mikrofon girişi olarak `VoxForge_Virtual_Mic` seçin.

---

## Çalıştırma (Usage)

### 1. Modern Web Stüdyosu (Varsayılan)

```bash
python TTS.py
```

Sunucu `http://127.0.0.1:8000` adresinde başlar ve tarayıcınızı otomatik açar.

### 2. Terminal Mikrofon + Sanal Mikrofon Modu (`--cli`)

```bash
python TTS.py --list-devices
python TTS.py --cli --voice en-US-AndrewMultilingualNeural --fx studio --output-device "CABLE Input"
```

Mevcut tüm HD ve nöral sesleri listelemek için:
```bash
python TTS.py --list-voices
```

---

## Testleri Çalıştırma

```bash
pytest -v
```
