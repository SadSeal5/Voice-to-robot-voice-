/* ==========================================================================
   VoxForge Studio — GitHub Pages Live Browser Edition
   100% client-side Voice-to-TTS (Web Speech API) + Real-Time Web Audio DSP
   Robot Voice Processor (7 presets + 16-bit PCM WAV export).
   ========================================================================== */

(() => {
  "use strict";

  const FX_PRESETS = [
    {
      id: "none",
      label_tr: "Doğal",
      label_en: "Natural",
      desc_tr: "Saf ses, efekt uygulanmaz.",
      desc_en: "Clean voice without DSP coloration.",
    },
    {
      id: "studio",
      label_tr: "Stüdyo Yayın",
      label_en: "Broadcast Mic",
      desc_tr: "Podcast sıcaklığı ve yayın kompresörü.",
      desc_en: "Warm broadcast EQ and smooth compression.",
    },
    {
      id: "robot",
      label_tr: "Klasik Robot",
      label_en: "Classic Robot",
      desc_tr: "Ring modülasyon (55/110 Hz) ve metalik rezonatör.",
      desc_en: "Ring modulation (55/110 Hz) with metallic comb resonance.",
    },
    {
      id: "cyber",
      label_tr: "Siber Android",
      label_en: "Cyber Droid",
      desc_tr: "Çift taşıyıcılı vokoder ve keskin dijital doku.",
      desc_en: "Dual-carrier vocoder sheen and crisp bit texture.",
    },
    {
      id: "radio",
      label_tr: "Telsiz",
      label_en: "Tactical Radio",
      desc_tr: "Dar bant iletişim filtresi ve sıcak doygunluk.",
      desc_en: "Bandpass comms filter with warm overdrive.",
    },
    {
      id: "titan",
      label_tr: "Derin Titan",
      label_en: "Deep Titan",
      desc_tr: "Kalınlaştırılmış mekanik perde ve derin yankı.",
      desc_en: "Lowered mechanical pitch with heavy chamber echo.",
    },
    {
      id: "chipmunk",
      label_tr: "Hiper Bot",
      label_en: "Hyper Bot",
      desc_tr: "Yüksek perdeli enerjik yardımcı bot sesi.",
      desc_en: "High-pitched energetic companion droid voice.",
    },
    {
      id: "echo",
      label_tr: "Uzay Yankısı",
      label_en: "Orbital Echo",
      desc_tr: "Çoklu gecikmeli uzay istasyonu anons akustiği.",
      desc_en: "Multi-tap damped intercom delay.",
    },
  ];

  const I18N = {
    tr: {
      modeVoiceTts: "Sesten TTS'e",
      modeRobotDsp: "Robot Ses DSP",
      browserReady: "Tarayıcı Motoru · Hazır",
      signalMonitor: "SİNYAL MONİTÖRÜ",
      metricEngine: "MOTOR",
      voiceTtsPipeline: "SESTEN TTS'E CANLI HAT",
      speechLang: "Konuşma Dili",
      startVoiceTts: "Mikrofonla Konuş (Sesten TTS'e)",
      startVoiceTtsSub: "Konuştuğunuz anda metne çevrilir ve seçili TTS sesiyle okunur",
      stopListening: "Dinlemeyi Durdur",
      stopListeningSub: "Canlı dinleme aktif · Durdurmak için tıklayın",
      autoSpeak: "Otomatik Seslendir",
      continuousMode: "Sürekli Dinle",
      liveCaption: "CANLI ALGILAMA",
      interimPlaceholder: "Konuşmaya başladığınızda canlı döküm burada görünür...",
      textBuffer: "METİN & DÖKÜM ALANI",
      clear: "Temizle",
      stop: "Durdur",
      synthesizeSpeak: "Seslendir",
      robotStudioTitle: "CANLI ROBOT SES DÖNÜŞTÜRÜCÜ (WEB AUDIO DSP)",
      robotStudioSub: "Kendi sesinizi kaydedin veya ses dosyası yükleyin — seçili robot DSP filtresiyle anında WAV üretin.",
      recordRobotStart: "Sesini Kaydet & Robota Çevir",
      recordRobotSub: "Kaydı bitirdiğinizde seçili DSP efekti otomatik uygulanır",
      recordRobotStop: "Kaydı Bitir & Efekt Uygula",
      recordRobotStopSub: "Kayıt sürüyor · İşlemek için tıklayın",
      reapplyFx: "Son Kayda Yeni Efekti Uygula",
      uploadAudioDsp: "Ses Dosyası Yükle",
      noAudioYet: "Robot DSP kaydı burada oynatılır",
      downloadWav: "WAV İndir",
      recentTakes: "SON ROBOT KAYITLARI",
      historyEmpty: "Robot DSP sekmesinde kaydedilen veya yüklenen sesler burada listelenir.",
      dspEffects: "ROBOT & SES EFEKTLERİ (DSP)",
      fxIntensity: "Efekt Yoğunluğu",
      voiceTuning: "TTS SES AYARLARI",
      reset: "Sıfırla",
      speed: "Hız",
      pitch: "Perde (Pitch)",
      volume: "Ses Düzeyi",
      voiceLibrary: "TARAYICI TTS SESLERİ",
      filterAll: "Tümü",
      loadingVoices: "Tarayıcı sesleri yükleniyor...",
      noVoicesFound: "Bu filtrede tarayıcı sesi bulunamadı.",
      preview: "Önizle",
      fullEditionTitle: "300+ Edge Neural Ses & Yerel Whisper için Tam Sürüm",
      fullEditionDesc: "Python FastAPI stüdyosunu bilgisayarınızda çalıştırarak nöral ses + robot DSP birleşimini kullanabilirsiniz.",
      copy: "Kopyala",
      copied: "Komut panoya kopyalandı.",
      stateReady: "HAZIR",
      stateListening: "MİKROFON AKTİF",
      stateSpeaking: "TTS OKUNUYOR",
      stateProcessing: "DSP İŞLENİYOR",
      statePlaying: "OYNATILIYOR",
      emptyTextErr: "Seslendirmek için önce metin girin veya mikrofona konuşun.",
      sttUnsupported: "Bu tarayıcı Web Speech API STT desteklemiyor (Chrome/Edge önerilir). Robot DSP sekmesi tüm tarayıcılarda çalışır.",
      vmicTitle: "SANAL MİKROFON · VOICE INPUT ÇIKIŞI",
      sinkDefault: "VARSAYILAN",
      scanDevices: "Cihazları Tara",
      vmicTest: "Test Sinyali",
      vmicGuideSummary: "Discord / OBS / Oyun için Voice Input Kurulum Rehberi",
    },
    en: {
      modeVoiceTts: "Voice to TTS",
      modeRobotDsp: "Robot Voice DSP",
      browserReady: "Browser Engine · Ready",
      signalMonitor: "SIGNAL MONITOR",
      metricEngine: "ENGINE",
      voiceTtsPipeline: "LIVE VOICE-TO-TTS PIPELINE",
      speechLang: "Speech Lang",
      startVoiceTts: "Speak with Mic (Voice to TTS)",
      startVoiceTtsSub: "Live speech is transcribed and spoken with your selected TTS voice",
      stopListening: "Stop Listening",
      stopListeningSub: "Live listening active · Click to stop",
      autoSpeak: "Auto-Speak",
      continuousMode: "Continuous",
      liveCaption: "LIVE CAPTION",
      interimPlaceholder: "Live transcript appears here as you speak...",
      textBuffer: "TEXT & TRANSCRIPT BUFFER",
      clear: "Clear",
      stop: "Stop",
      synthesizeSpeak: "Speak",
      robotStudioTitle: "LIVE ROBOT VOICE PROCESSOR (WEB AUDIO DSP)",
      robotStudioSub: "Record your mic or upload an audio clip — apply any Robot DSP filter and export WAV.",
      recordRobotStart: "Record Voice & Robotize",
      recordRobotSub: "Selected DSP effect is applied automatically when recording stops",
      recordRobotStop: "Stop & Process Robot FX",
      recordRobotStopSub: "Recording · Click to apply DSP",
      reapplyFx: "Re-apply FX to Last Recording",
      uploadAudioDsp: "Upload Audio File",
      noAudioYet: "Processed Robot DSP audio plays here",
      downloadWav: "Download WAV",
      recentTakes: "RECENT ROBOT TAKES",
      historyEmpty: "Recorded or uploaded Robot DSP takes appear here.",
      dspEffects: "ROBOT & VOICE FX (DSP)",
      fxIntensity: "FX Intensity",
      voiceTuning: "TTS VOICE TUNING",
      reset: "Reset",
      speed: "Speed",
      pitch: "Pitch",
      volume: "Volume",
      voiceLibrary: "BROWSER TTS VOICES",
      filterAll: "All",
      loadingVoices: "Loading browser voices...",
      noVoicesFound: "No browser voices matched this filter.",
      preview: "Preview",
      fullEditionTitle: "Full Edition with 300+ Edge Neural Voices & Local Whisper",
      fullEditionDesc: "Run the Python FastAPI studio locally for combined Neural TTS + Robot DSP.",
      copy: "Copy",
      copied: "Command copied to clipboard.",
      stateReady: "READY",
      stateListening: "MIC LIVE",
      stateSpeaking: "TTS SPEAKING",
      stateProcessing: "PROCESSING DSP",
      statePlaying: "PLAYING",
      emptyTextErr: "Enter text or speak into the microphone first.",
      sttUnsupported: "Web Speech STT is unavailable in this browser (try Chrome/Edge). Robot DSP works everywhere.",
      vmicTitle: "VIRTUAL MICROPHONE · VOICE INPUT OUTPUT",
      sinkDefault: "DEFAULT",
      scanDevices: "Scan Devices",
      vmicTest: "Test Chime",
      vmicGuideSummary: "Setup Guide for Discord / OBS / Games Voice Input",
    },
  };

  const SAMPLES = {
    tr1: "Sistemler çevrimiçi. VoxForge yapay zeka ses motoru tarayıcıda anında çalışıyor.",
    tr2: "Merhaba! Konuşmanız anında metne dönüştürülüp seçili sesle okunuyor.",
    en1: "All acoustic modules are online. Real-time browser voice synthesis and robot filters ready.",
  };

  const state = {
    uiLang: "tr",
    mode: "tts",
    voices: [],
    selectedVoiceURI: "",
    selectedFx: "robot",
    fxIntensity: 0.8,
    rate: 1.0,
    pitch: 1.0,
    volume: 1.0,
    sttLanguage: "tr-TR",
    autoSpeak: true,
    continuous: true,
    localeFilter: "all",
    voiceQuery: "",
    isSttListening: false,
    isDspRecording: false,
    lastRawAudioBuffer: null,
    currentTake: null,
    history: [],
  };

  const audioEl = new Audio();
  let audioCtx = null;
  let playbackAnalyser = null;
  let playbackSourceNode = null;
  let micStream = null;
  let micAnalyser = null;
  let micSourceNode = null;
  let activeAnalyser = null;

  let browserRecognition = null;
  let mediaRecorder = null;
  let recordedChunks = [];
  let timerId = null;
  let timerStart = 0;

  const dom = {};

  function cacheDom() {
    const ids = [
      "tab-tts", "tab-robot", "status-text", "ui-lang-toggle", "active-status-banner",
      "metric-engine", "metric-dsp", "waveform-canvas", "signal-state", "vu-readout",
      "tts-capture-deck", "tts-editor-deck", "robot-dsp-deck", "stt-lang-select",
      "stt-mic-btn", "stt-mic-title", "stt-mic-sub", "stt-timer", "auto-speak-toggle",
      "continuous-toggle", "interim-text", "text-input", "char-counter", "clear-text-btn",
      "stop-tts-btn", "speak-btn", "dsp-rec-btn", "dsp-rec-title", "dsp-rec-sub",
      "dsp-timer", "reprocess-btn", "dsp-file-input", "play-pause-btn", "play-icon",
      "pause-icon", "audio-scrubber", "time-current", "time-total", "current-take-meta",
      "download-btn", "history-list", "fx-grid", "fx-description", "fx-intensity-slider",
      "fx-intensity-val", "rate-slider", "rate-val", "pitch-slider", "pitch-val",
      "volume-slider", "volume-val", "reset-tuning-btn", "voice-count-badge",
      "voice-search-input", "locale-filter-pills", "voice-list", "copy-cmd-btn",
      "toast-container", "sink-badge", "scan-sinks-btn", "sink-select", "sink-test-btn",
    ];
    ids.forEach((id) => { dom[id] = document.getElementById(id); });
  }

  function isHighQualityBrowserVoice(v) {
    const n = `${v.name} ${v.voiceURI}`.toLowerCase();
    return !v.localService || n.includes("natural") || n.includes("neural") || n.includes("online") || n.includes("google");
  }

  function t(key) {
    return (I18N[state.uiLang] && I18N[state.uiLang][key]) || I18N.tr[key] || key;
  }

  function showToast(msg, isError = false) {
    const el = document.createElement("div");
    el.className = "toast" + (isError ? " is-error" : "");
    el.setAttribute("role", isError ? "alert" : "status");
    el.textContent = msg;
    dom["toast-container"].appendChild(el);
    setTimeout(() => el.remove(), 3500);
  }

  function setSignalState(label, cls = "") {
    dom["signal-state"].textContent = label;
    dom["signal-state"].className = "signal-state" + (cls ? " " + cls : "");
  }

  function applyI18n() {
    document.documentElement.lang = state.uiLang;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      if (el.id === "current-take-meta" && state.currentTake) return;
      if (el.id === "sink-badge" && dom["sink-select"] && dom["sink-select"].value) return;
      const key = el.getAttribute("data-i18n");
      if (key) el.textContent = t(key);
    });
    renderFxGrid();
    renderVoiceList();
    updateBanner();
    updateMicButtons();
    if (!state.isSttListening && !state.isDspRecording && audioEl.paused) {
      setSignalState(t("stateReady"));
    }
  }

  // =========================================================================
  // Browser SpeechSynthesis Voices
  // =========================================================================

  function loadBrowserVoices() {
    if (!("speechSynthesis" in window)) {
      dom["voice-list"].innerHTML = `<div class="voice-loading">SpeechSynthesis unavailable</div>`;
      return;
    }
    const raw = window.speechSynthesis.getVoices() || [];
    state.voices = raw.slice().sort((a, b) => {
      const aHq = isHighQualityBrowserVoice(a) ? 0 : 1;
      const bHq = isHighQualityBrowserVoice(b) ? 0 : 1;
      const aTr = a.lang.toLowerCase().startsWith("tr") ? 0 : 1;
      const bTr = b.lang.toLowerCase().startsWith("tr") ? 0 : 1;
      if (aTr !== bTr) return aTr - bTr;
      if (aHq !== bHq) return aHq - bHq;
      return a.name.localeCompare(b.name);
    });

    if (!state.selectedVoiceURI && state.voices.length) {
      const preferred =
        state.voices.find((v) => v.lang.toLowerCase().startsWith("tr") && isHighQualityBrowserVoice(v)) ||
        state.voices.find((v) => v.lang.toLowerCase().startsWith("tr")) ||
        state.voices.find((v) => isHighQualityBrowserVoice(v)) ||
        state.voices[0];
      state.selectedVoiceURI = preferred.voiceURI;
    }

    renderVoiceList();
    updateBanner();
  }

  function renderVoiceList() {
    const container = dom["voice-list"];
    const q = state.voiceQuery.trim().toLowerCase();
    const filtered = state.voices.filter((v) => {
      if (state.localeFilter === "hd") {
        if (!isHighQualityBrowserVoice(v)) return false;
      } else if (state.localeFilter !== "all" && !v.lang.toLowerCase().startsWith(state.localeFilter)) {
        return false;
      }
      if (q && !`${v.name} ${v.lang}`.toLowerCase().includes(q)) return false;
      return true;
    });

    dom["voice-count-badge"].textContent = `${filtered.length} / ${state.voices.length}`;

    if (!filtered.length) {
      container.innerHTML = `<div class="voice-loading">${escapeHtml(t("noVoicesFound"))}</div>`;
      return;
    }

    const frag = document.createDocumentFragment();
    filtered.slice(0, 120).forEach((v) => {
      const row = document.createElement("div");
      row.className = "voice-row" + (v.voiceURI === state.selectedVoiceURI ? " is-selected" : "");
      row.setAttribute("role", "option");
      row.setAttribute("aria-selected", String(v.voiceURI === state.selectedVoiceURI));
      const hdTag = isHighQualityBrowserVoice(v) ? `<span class="hd-tag">HD</span>` : "";
      row.innerHTML = `
        <div class="voice-row-main">
          <div class="voice-row-name">${escapeHtml(v.name)}${hdTag}</div>
          <div class="voice-row-sub">${escapeHtml(v.lang)} · ${v.localService ? "Offline" : "Online HD"}</div>
        </div>
        <button class="preview-voice-btn" type="button">${escapeHtml(t("preview"))}</button>
      `;

      row.addEventListener("click", (e) => {
        if (e.target.closest(".preview-voice-btn")) return;
        state.selectedVoiceURI = v.voiceURI;
        renderVoiceList();
        updateBanner();
      });

      row.querySelector(".preview-voice-btn").addEventListener("click", (e) => {
        e.stopPropagation();
        state.selectedVoiceURI = v.voiceURI;
        renderVoiceList();
        updateBanner();
        const sample = v.lang.toLowerCase().startsWith("tr")
          ? "Merhaba, bu sesin önizlemesini dinliyorsunuz."
          : "Hello, you are listening to a preview of this voice.";
        speakTTS(sample);
      });

      frag.appendChild(row);
    });

    container.innerHTML = "";
    container.appendChild(frag);
  }

  function speakTTS(text) {
    const clean = (text || "").trim();
    if (!clean) {
      showToast(t("emptyTextErr"), true);
      return;
    }
    if (!("speechSynthesis" in window)) {
      showToast("SpeechSynthesis not supported in this browser.", true);
      return;
    }

    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(clean);
    const chosen = state.voices.find((v) => v.voiceURI === state.selectedVoiceURI);
    if (chosen) {
      utter.voice = chosen;
      utter.lang = chosen.lang;
    } else {
      utter.lang = state.sttLanguage;
    }

    // Apply subtle pitch coloration if robot/titan/chipmunk preset selected
    let pitch = state.pitch;
    if (state.selectedFx === "titan") pitch = Math.max(0.2, pitch * 0.55);
    else if (state.selectedFx === "chipmunk") pitch = Math.min(2.0, pitch * 1.45);
    else if (state.selectedFx === "robot" || state.selectedFx === "cyber") pitch = Math.max(0.4, pitch * 0.8);

    utter.rate = state.rate;
    utter.pitch = pitch;
    utter.volume = state.volume;

    utter.onstart = () => setSignalState(t("stateSpeaking"), "is-playing");
    utter.onend = () => {
      if (!state.isSttListening && !state.isDspRecording) setSignalState(t("stateReady"));
    };
    utter.onerror = () => setSignalState(t("stateReady"));

    dom["metric-engine"].textContent = "Web Speech";
    window.speechSynthesis.speak(utter);
  }

  // =========================================================================
  // Live Voice-to-TTS via Web Speech Recognition
  // =========================================================================

  async function toggleSttMic() {
    if (state.isSttListening) {
      stopSttMic();
      return;
    }

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      showToast(t("sttUnsupported"), true);
      return;
    }

    try {
      await attachMicVisualizer();
    } catch (err) {
      showToast(err.message, true);
      return;
    }

    const rec = new SpeechRec();
    rec.lang = state.sttLanguage;
    rec.interimResults = true;
    rec.continuous = state.continuous;

    rec.onstart = () => {
      state.isSttListening = true;
      startTimer(dom["stt-timer"]);
      updateMicButtons();
      setSignalState(t("stateListening"), "is-live");
    };

    rec.onresult = (event) => {
      let interim = "";
      let finalChunk = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const text = event.results[i][0].transcript;
        if (event.results[i].isFinal) finalChunk += text + " ";
        else interim += text;
      }
      if (interim) dom["interim-text"].textContent = interim;
      if (finalChunk.trim()) {
        const recognized = finalChunk.trim();
        dom["interim-text"].textContent = recognized;
        dom["text-input"].value = recognized;
        updateCharCounter();
        if (state.autoSpeak) speakTTS(recognized);
      }
    };

    rec.onerror = (e) => {
      if (e.error !== "no-speech" && e.error !== "aborted") {
        showToast(`STT: ${e.error}`, true);
      }
    };

    rec.onend = () => {
      if (state.isSttListening && state.continuous) {
        try { rec.start(); return; } catch {}
      }
      state.isSttListening = false;
      stopTimer(dom["stt-timer"]);
      detachMicVisualizer();
      updateMicButtons();
      setSignalState(t("stateReady"));
    };

    browserRecognition = rec;
    rec.start();
  }

  function stopSttMic() {
    state.isSttListening = false;
    if (browserRecognition) {
      try { browserRecognition.stop(); } catch {}
      browserRecognition = null;
    }
    stopTimer(dom["stt-timer"]);
    detachMicVisualizer();
    updateMicButtons();
    setSignalState(t("stateReady"));
  }

  // =========================================================================
  // Real-Time Web Audio Robot DSP Processor + 16-bit PCM WAV Export
  // =========================================================================

  function ensureAudioContext() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      audioCtx = new Ctx();
    }
    if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  async function attachMicVisualizer() {
    const ctx = ensureAudioContext();
    micStream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
    });
    micAnalyser = ctx.createAnalyser();
    micAnalyser.fftSize = 256;
    micAnalyser.smoothingTimeConstant = 0.72;
    micSourceNode = ctx.createMediaStreamSource(micStream);
    micSourceNode.connect(micAnalyser);
    activeAnalyser = micAnalyser;
    return micStream;
  }

  function detachMicVisualizer() {
    if (micSourceNode) {
      try { micSourceNode.disconnect(); } catch {}
      micSourceNode = null;
    }
    if (micStream) {
      micStream.getTracks().forEach((tr) => tr.stop());
      micStream = null;
    }
    if (activeAnalyser === micAnalyser) activeAnalyser = playbackAnalyser;
  }

  async function toggleDspRecording() {
    if (state.isDspRecording) {
      if (mediaRecorder && mediaRecorder.state !== "inactive") mediaRecorder.stop();
      return;
    }

    let stream;
    try {
      stream = await attachMicVisualizer();
    } catch (err) {
      showToast(err.message, true);
      return;
    }

    recordedChunks = [];
    mediaRecorder = new MediaRecorder(stream);
    mediaRecorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) recordedChunks.push(e.data);
    };
    mediaRecorder.onstop = async () => {
      const blob = new Blob(recordedChunks, { type: mediaRecorder.mimeType || "audio/webm" });
      detachMicVisualizer();
      stopTimer(dom["dsp-timer"]);
      state.isDspRecording = false;
      updateMicButtons();
      if (blob.size > 400) {
        await decodeAndProcessRobot(blob, "Mikrofon Kaydı");
      } else {
        setSignalState(t("stateReady"));
      }
    };

    mediaRecorder.start(150);
    state.isDspRecording = true;
    startTimer(dom["dsp-timer"]);
    updateMicButtons();
    setSignalState(t("stateListening"), "is-live");
  }

  async function decodeAndProcessRobot(blobOrFile, label) {
    setSignalState(t("stateProcessing"), "is-live");
    try {
      const ctx = ensureAudioContext();
      const arrayBuf = await blobOrFile.arrayBuffer();
      const decoded = await ctx.decodeAudioData(arrayBuf.slice(0));
      state.lastRawAudioBuffer = { buffer: decoded, label };
      dom["reprocess-btn"].disabled = false;
      await applyRobotDspAndPlay(decoded, label);
    } catch (err) {
      showToast(`Ses çözümlenemedi: ${err.message}`, true);
      setSignalState(t("stateReady"));
    }
  }

  async function applyRobotDspAndPlay(audioBuffer, label) {
    const t0 = performance.now();
    const sr = audioBuffer.sampleRate;
    const mono = mixToMono(audioBuffer);
    const mix = state.fxIntensity;
    const fx = state.selectedFx;

    let wet;
    if (fx === "none" || mix <= 0.01) {
      wet = mono;
    } else if (fx === "studio") {
      wet = fxStudioBroadcast(mono, sr);
    } else if (fx === "robot") {
      wet = fxClassicRobot(mono, sr);
    } else if (fx === "cyber") {
      wet = fxCyberDroid(mono, sr);
    } else if (fx === "radio") {
      wet = fxTacticalRadio(mono, sr);
    } else if (fx === "titan") {
      wet = fxDeepTitan(mono, sr);
    } else if (fx === "chipmunk") {
      wet = fxHyperBot(mono, sr);
    } else if (fx === "echo") {
      wet = fxOrbitalEcho(mono, sr);
    } else {
      wet = mono;
    }

    const out = new Float32Array(wet.length);
    for (let i = 0; i < wet.length; i++) {
      const dryVal = i < mono.length ? mono[i] : 0;
      out[i] = (1 - mix) * dryVal + mix * wet[i];
    }
    normalizeSoftLimit(out);

    const wavBlob = encodeMonoWav(out, sr);
    const dspMs = Math.round(performance.now() - t0);
    dom["metric-engine"].textContent = "Web Audio DSP";
    dom["metric-dsp"].textContent = `${dspMs}ms`;

    const take = {
      id: Date.now(),
      url: URL.createObjectURL(wavBlob),
      label,
      fx,
      dspMs,
    };

    state.currentTake = take;
    state.history.unshift(take);
    if (state.history.length > 12) {
      const old = state.history.pop();
      if (old) URL.revokeObjectURL(old.url);
    }
    renderHistory();
    playTake(take);
  }

  function mixToMono(buf) {
    const len = buf.length;
    const out = new Float32Array(len);
    const chCount = buf.numberOfChannels;
    for (let c = 0; c < chCount; c++) {
      const data = buf.getChannelData(c);
      for (let i = 0; i < len; i++) out[i] += data[i] / chCount;
    }
    return out;
  }

  function metallicComb(samples, sr, delayMs, feedback) {
    const d = Math.max(1, Math.floor((sr * delayMs) / 1000));
    const out = new Float32Array(samples);
    let gain = feedback;
    for (let tap = 1; tap <= 5; tap++) {
      const shift = d * tap;
      if (shift >= samples.length) break;
      for (let i = shift; i < samples.length; i++) {
        out[i] += samples[i - shift] * gain;
      }
      gain *= feedback;
    }
    return out;
  }

  function fxStudioBroadcast(samples, sr) {
    const out = new Float32Array(samples.length);
    const rcHp = 1 / (2 * Math.PI * 80);
    const dt = 1 / sr;
    const alphaHp = rcHp / (rcHp + dt);
    let prevIn = 0, hp = 0;
    for (let i = 0; i < samples.length; i++) {
      hp = alphaHp * (hp + samples[i] - prevIn);
      prevIn = samples[i];
      out[i] = Math.tanh(hp * 1.65) / Math.tanh(1.65);
    }
    return out;
  }

  function fxClassicRobot(samples, sr) {
    const ring = new Float32Array(samples.length);
    for (let i = 0; i < samples.length; i++) {
      const tSec = i / sr;
      const carrier = 0.65 * Math.sin(2 * Math.PI * 55 * tSec) + 0.35 * Math.sin(2 * Math.PI * 110 * tSec);
      ring[i] = samples[i] * (0.45 + 0.55 * carrier);
    }
    const comb = metallicComb(ring, sr, 6.8, 0.5);
    for (let i = 0; i < comb.length; i++) comb[i] = Math.tanh(comb[i] * 1.45);
    return comb;
  }

  function fxCyberDroid(samples, sr) {
    const mod = new Float32Array(samples.length);
    for (let i = 0; i < samples.length; i++) {
      const tSec = i / sr;
      const c = 0.55 * Math.sin(2 * Math.PI * 92 * tSec) + 0.45 * Math.sign(Math.sin(2 * Math.PI * 184 * tSec));
      const v = samples[i] * (0.5 + 0.5 * c);
      mod[i] = Math.round(v * 24) / 24;
    }
    const comb = metallicComb(mod, sr, 4.3, 0.45);
    for (let i = 0; i < comb.length; i++) comb[i] = Math.tanh(comb[i] * 1.35);
    return comb;
  }

  function fxTacticalRadio(samples, sr) {
    // Simple 1-pole HP (320Hz) + LP (3000Hz) + overdrive + gentle static
    const out = new Float32Array(samples.length);
    const rcHp = 1 / (2 * Math.PI * 320);
    const dt = 1 / sr;
    const alphaHp = rcHp / (rcHp + dt);
    const rcLp = 1 / (2 * Math.PI * 3000);
    const alphaLp = dt / (rcLp + dt);

    let prevIn = 0, hp = 0, lp = 0;
    for (let i = 0; i < samples.length; i++) {
      hp = alphaHp * (hp + samples[i] - prevIn);
      prevIn = samples[i];
      lp = lp + alphaLp * (hp - lp);
      const driven = Math.tanh(lp * 2.8) * 0.72;
      const staticNoise = (Math.random() * 2 - 1) * 0.012 * Math.min(1, Math.abs(lp) * 6 + 0.18);
      out[i] = driven + staticNoise;
    }
    return out;
  }

  function pitchShiftSimple(samples, ratio) {
    const outLen = Math.max(1, Math.floor(samples.length / ratio));
    const out = new Float32Array(outLen);
    for (let i = 0; i < outLen; i++) {
      const pos = i * ratio;
      const idx = Math.floor(pos);
      const frac = pos - idx;
      const a = samples[idx] || 0;
      const b = samples[idx + 1] || a;
      out[i] = a + (b - a) * frac;
    }
    return out;
  }

  function fxDeepTitan(samples, sr) {
    const deep = pitchShiftSimple(samples, 0.76);
    for (let i = 0; i < deep.length; i++) {
      deep[i] *= 0.78 + 0.22 * Math.sin(2 * Math.PI * 36 * (i / sr));
    }
    return metallicComb(deep, sr, 14.0, 0.38);
  }

  function fxHyperBot(samples, sr) {
    const high = pitchShiftSimple(samples, 1.3);
    for (let i = 0; i < high.length; i++) {
      high[i] *= 0.85 + 0.15 * Math.sin(2 * Math.PI * 140 * (i / sr));
    }
    return high;
  }

  function fxOrbitalEcho(samples, sr) {
    const tail = Math.floor(sr * 0.45);
    const out = new Float32Array(samples.length + tail);
    out.set(samples, 0);
    const taps = [[0.14, 0.42], [0.28, 0.24], [0.42, 0.12]];
    taps.forEach(([sec, gain]) => {
      const shift = Math.floor(sr * sec);
      for (let i = 0; i < samples.length && i + shift < out.length; i++) {
        out[i + shift] += samples[i] * gain;
      }
    });
    return out;
  }

  function normalizeSoftLimit(arr) {
    let peak = 0;
    for (let i = 0; i < arr.length; i++) {
      const a = Math.abs(arr[i]);
      if (a > peak) peak = a;
    }
    if (peak < 1e-6) return;
    const scale = 0.9 / peak;
    for (let i = 0; i < arr.length; i++) {
      arr[i] = Math.tanh(arr[i] * scale * 1.1) / Math.tanh(1.1);
    }
  }

  function encodeMonoWav(samples, sampleRate) {
    const buffer = new ArrayBuffer(44 + samples.length * 2);
    const view = new DataView(buffer);
    const writeStr = (off, s) => { for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i)); };

    writeStr(0, "RIFF");
    view.setUint32(4, 36 + samples.length * 2, true);
    writeStr(8, "WAVE");
    writeStr(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, "data");
    view.setUint32(40, samples.length * 2, true);

    let offset = 44;
    for (let i = 0; i < samples.length; i++) {
      const s = Math.max(-1, Math.min(1, samples[i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      offset += 2;
    }
    return new Blob([buffer], { type: "audio/wav" });
  }

  // =========================================================================
  // Audio Transport & History
  // =========================================================================

  function ensurePlaybackGraph() {
    const ctx = ensureAudioContext();
    if (!playbackAnalyser) {
      playbackAnalyser = ctx.createAnalyser();
      playbackAnalyser.fftSize = 256;
      playbackAnalyser.smoothingTimeConstant = 0.78;
    }
    if (!playbackSourceNode) {
      playbackSourceNode = ctx.createMediaElementSource(audioEl);
      playbackSourceNode.connect(playbackAnalyser);
      playbackAnalyser.connect(ctx.destination);
    }
  }

  function playTake(take) {
    ensurePlaybackGraph();
    activeAnalyser = playbackAnalyser;
    audioEl.src = take.url;
    dom["play-pause-btn"].disabled = false;
    dom["audio-scrubber"].disabled = false;
    dom["download-btn"].disabled = false;
    dom["current-take-meta"].textContent = `${take.label} · ${take.fx} (${take.dspMs}ms)`;
    state.currentTake = take;
    audioEl.play().catch(() => {});
  }

  function downloadTake(take) {
    if (!take || !take.url) return;
    const a = document.createElement("a");
    a.href = take.url;
    a.download = `voxforge_${take.fx}_${take.id}.wav`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function renderHistory() {
    const list = dom["history-list"];
    if (!state.history.length) {
      list.innerHTML = `<li class="history-empty">${escapeHtml(t("historyEmpty"))}</li>`;
      return;
    }
    list.innerHTML = "";
    state.history.forEach((item) => {
      const li = document.createElement("li");
      li.className = "history-item";
      li.innerHTML = `
        <div class="history-info">
          <div class="history-text">${escapeHtml(item.label)}</div>
          <div class="history-meta">${escapeHtml(item.fx)} · DSP ${item.dspMs}ms</div>
        </div>
        <div class="history-actions">
          <button class="mini-action-btn" data-act="play" type="button">▶</button>
          <button class="mini-action-btn" data-act="dl" type="button">↓</button>
        </div>
      `;
      li.querySelector('[data-act="play"]').addEventListener("click", () => playTake(item));
      li.querySelector('[data-act="dl"]').addEventListener("click", () => downloadTake(item));
      list.appendChild(li);
    });
  }

  // =========================================================================
  // UI Rendering Helpers & Visualizer
  // =========================================================================

  function renderFxGrid() {
    const grid = dom["fx-grid"];
    grid.innerHTML = "";
    FX_PRESETS.forEach((preset) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "fx-btn" + (state.selectedFx === preset.id ? " is-active" : "");
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", String(state.selectedFx === preset.id));
      const label = state.uiLang === "en" ? preset.label_en : preset.label_tr;
      btn.innerHTML = `<span class="fx-btn-name">${escapeHtml(label)}</span><span class="fx-btn-led"></span>`;
      btn.addEventListener("click", () => {
        state.selectedFx = preset.id;
        renderFxGrid();
        updateBanner();
      });
      grid.appendChild(btn);
    });

    const active = FX_PRESETS.find((p) => p.id === state.selectedFx);
    if (active) {
      dom["fx-description"].textContent = state.uiLang === "en" ? active.desc_en : active.desc_tr;
    }
  }

  function updateBanner() {
    const voice = state.voices.find((v) => v.voiceURI === state.selectedVoiceURI);
    const fx = FX_PRESETS.find((f) => f.id === state.selectedFx);
    const voiceLabel = voice ? voice.name : "Tarayıcı TTS";
    const fxLabel = fx ? (state.uiLang === "en" ? fx.label_en : fx.label_tr) : state.selectedFx;
    dom["active-status-banner"].textContent = `${voiceLabel} · ${fxLabel}`;
  }

  function updateMicButtons() {
    dom["stt-mic-btn"].classList.toggle("is-recording", state.isSttListening);
    dom["stt-mic-title"].textContent = state.isSttListening ? t("stopListening") : t("startVoiceTts");
    dom["stt-mic-sub"].textContent = state.isSttListening ? t("stopListeningSub") : t("startVoiceTtsSub");

    dom["dsp-rec-btn"].classList.toggle("is-recording", state.isDspRecording);
    dom["dsp-rec-title"].textContent = state.isDspRecording ? t("recordRobotStop") : t("recordRobotStart");
    dom["dsp-rec-sub"].textContent = state.isDspRecording ? t("recordRobotStopSub") : t("recordRobotSub");
  }

  function startTimer(el) {
    timerStart = Date.now();
    el.textContent = "00:00";
    clearInterval(timerId);
    timerId = setInterval(() => {
      const secs = Math.floor((Date.now() - timerStart) / 1000);
      el.textContent = `${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;
    }, 250);
  }

  function stopTimer(el) {
    clearInterval(timerId);
    el.textContent = "00:00";
  }

  function startVisualizerLoop() {
    const canvas = dom["waveform-canvas"];
    const ctx = canvas.getContext("2d");
    const freqData = new Uint8Array(128);
    let phase = 0;

    function draw() {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(200, Math.floor(rect.width * dpr));
      const height = Math.max(80, Math.floor(rect.height * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }

      ctx.clearRect(0, 0, width, height);
      const midY = height * 0.56;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.06)";
      ctx.lineWidth = Math.max(1, dpr);
      ctx.beginPath();
      ctx.moveTo(0, midY);
      ctx.lineTo(width, midY);
      ctx.stroke();

      const barCount = 56;
      const padX = 16 * dpr;
      const gap = 4 * dpr;
      const barW = Math.max(2 * dpr, (width - padX * 2 - gap * (barCount - 1)) / barCount);
      const liveSignal = activeAnalyser && (state.isSttListening || state.isDspRecording || !audioEl.paused);

      if (liveSignal) {
        activeAnalyser.getByteFrequencyData(freqData);
        let sum = 0;
        for (let i = 0; i < barCount; i++) {
          const norm = freqData[Math.floor((i / barCount) * 72)] / 255;
          sum += norm * norm;
          const barH = Math.max(3 * dpr, norm * (height * 0.62));
          const x = padX + i * (barW + gap);
          ctx.fillStyle = (state.isSttListening || state.isDspRecording)
            ? `rgba(232, 93, 42, ${0.42 + norm * 0.58})`
            : `rgba(56, 183, 128, ${0.38 + norm * 0.62})`;
          ctx.fillRect(x, midY - barH / 2, barW, barH);
        }
        const rms = Math.sqrt(sum / barCount);
        const db = rms > 0.0005 ? Math.max(-60, Math.round(20 * Math.log10(rms))) : -60;
        dom["vu-readout"].textContent = `${db} dB`;
      } else {
        phase += 0.032;
        for (let i = 0; i < barCount; i++) {
          const wave = Math.sin(i * 0.24 + phase) * 0.5 + Math.sin(i * 0.11 - phase * 0.6) * 0.5;
          const barH = (4 + Math.abs(wave) * 10) * dpr;
          const x = padX + i * (barW + gap);
          ctx.fillStyle = "rgba(242, 238, 230, 0.14)";
          ctx.fillRect(x, midY - barH / 2, barW, barH);
        }
        dom["vu-readout"].textContent = "-∞ dB";
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }

  function updateCharCounter() {
    dom["char-counter"].textContent = `${dom["text-input"].value.length} / 2000`;
  }

  function formatTime(sec) {
    if (!isFinite(sec) || sec < 0) return "0:00";
    return `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;
  }

  function escapeHtml(str) {
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  function bindEvents() {
    [dom["tab-tts"], dom["tab-robot"]].forEach((btn) => {
      btn.addEventListener("click", () => {
        state.mode = btn.dataset.mode;
        dom["tab-tts"].classList.toggle("is-active", state.mode === "tts");
        dom["tab-robot"].classList.toggle("is-active", state.mode === "robot");
        dom["tab-tts"].setAttribute("aria-selected", String(state.mode === "tts"));
        dom["tab-robot"].setAttribute("aria-selected", String(state.mode === "robot"));
        dom["tts-capture-deck"].classList.toggle("is-hidden", state.mode !== "tts");
        dom["tts-editor-deck"].classList.toggle("is-hidden", state.mode !== "tts");
        dom["robot-dsp-deck"].classList.toggle("is-hidden", state.mode !== "robot");
      });
    });

    dom["ui-lang-toggle"].addEventListener("click", () => {
      state.uiLang = state.uiLang === "tr" ? "en" : "tr";
      applyI18n();
    });

    dom["stt-mic-btn"].addEventListener("click", toggleSttMic);
    dom["stt-lang-select"].addEventListener("change", (e) => { state.sttLanguage = e.target.value; });
    dom["auto-speak-toggle"].addEventListener("change", (e) => { state.autoSpeak = e.target.checked; });
    dom["continuous-toggle"].addEventListener("change", (e) => { state.continuous = e.target.checked; });

    document.querySelectorAll(".chip-btn[data-sample]").forEach((btn) => {
      btn.addEventListener("click", () => {
        dom["text-input"].value = SAMPLES[btn.dataset.sample] || "";
        updateCharCounter();
      });
    });

    dom["text-input"].addEventListener("input", updateCharCounter);
    dom["text-input"].addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        speakTTS(dom["text-input"].value);
      }
    });

    dom["clear-text-btn"].addEventListener("click", () => {
      dom["text-input"].value = "";
      updateCharCounter();
    });
    dom["stop-tts-btn"].addEventListener("click", () => {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      audioEl.pause();
      if (state.isSttListening) stopSttMic();
      setSignalState(t("stateReady"));
    });
    dom["speak-btn"].addEventListener("click", () => speakTTS(dom["text-input"].value));

    // Robot DSP recorder & file upload
    dom["dsp-rec-btn"].addEventListener("click", toggleDspRecording);
    dom["reprocess-btn"].addEventListener("click", () => {
      if (state.lastRawAudioBuffer) {
        applyRobotDspAndPlay(state.lastRawAudioBuffer.buffer, state.lastRawAudioBuffer.label);
      }
    });
    dom["dsp-file-input"].addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (file) decodeAndProcessRobot(file, file.name);
      e.target.value = "";
    });

    // Transport
    dom["play-pause-btn"].addEventListener("click", () => {
      if (!state.currentTake) return;
      if (audioEl.paused) {
        ensurePlaybackGraph();
        activeAnalyser = playbackAnalyser;
        audioEl.play().catch(() => {});
      } else {
        audioEl.pause();
      }
    });
    dom["audio-scrubber"].addEventListener("input", (e) => {
      if (audioEl.duration && isFinite(audioEl.duration)) {
        audioEl.currentTime = (Number(e.target.value) / 1000) * audioEl.duration;
      }
    });
    dom["download-btn"].addEventListener("click", () => {
      if (state.currentTake) downloadTake(state.currentTake);
    });

    audioEl.addEventListener("play", () => {
      dom["play-icon"].hidden = true;
      dom["pause-icon"].hidden = false;
      setSignalState(t("statePlaying"), "is-playing");
    });
    audioEl.addEventListener("pause", () => {
      dom["play-icon"].hidden = false;
      dom["pause-icon"].hidden = true;
      setSignalState(t("stateReady"));
    });
    audioEl.addEventListener("ended", () => {
      dom["play-icon"].hidden = false;
      dom["pause-icon"].hidden = true;
      dom["audio-scrubber"].value = 0;
      dom["time-current"].textContent = "0:00";
      setSignalState(t("stateReady"));
    });
    audioEl.addEventListener("timeupdate", () => {
      if (audioEl.duration && isFinite(audioEl.duration)) {
        dom["audio-scrubber"].value = Math.round((audioEl.currentTime / audioEl.duration) * 1000);
        dom["time-current"].textContent = formatTime(audioEl.currentTime);
        dom["time-total"].textContent = formatTime(audioEl.duration);
      }
    });

    // Sliders
    dom["fx-intensity-slider"].addEventListener("input", (e) => {
      state.fxIntensity = Number(e.target.value) / 100;
      dom["fx-intensity-val"].textContent = `${e.target.value}%`;
    });
    dom["rate-slider"].addEventListener("input", (e) => {
      state.rate = Number(e.target.value) / 100;
      dom["rate-val"].textContent = `${state.rate.toFixed(2)}x`;
    });
    dom["pitch-slider"].addEventListener("input", (e) => {
      state.pitch = Number(e.target.value) / 100;
      dom["pitch-val"].textContent = `${state.pitch.toFixed(2)}x`;
    });
    dom["volume-slider"].addEventListener("input", (e) => {
      state.volume = Number(e.target.value) / 100;
      dom["volume-val"].textContent = `${e.target.value}%`;
    });
    dom["reset-tuning-btn"].addEventListener("click", () => {
      state.rate = 1.0; state.pitch = 1.0; state.volume = 1.0; state.fxIntensity = 0.8;
      dom["rate-slider"].value = 100; dom["rate-val"].textContent = "1.00x";
      dom["pitch-slider"].value = 100; dom["pitch-val"].textContent = "1.00x";
      dom["volume-slider"].value = 100; dom["volume-val"].textContent = "100%";
      dom["fx-intensity-slider"].value = 80; dom["fx-intensity-val"].textContent = "80%";
    });

    // Voice filters
    dom["voice-search-input"].addEventListener("input", (e) => {
      state.voiceQuery = e.target.value;
      renderVoiceList();
    });
    dom["locale-filter-pills"].querySelectorAll(".pill-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.localeFilter = btn.dataset.locale;
        dom["locale-filter-pills"].querySelectorAll(".pill-btn").forEach((b) => {
          b.classList.toggle("is-active", b === btn);
        });
        renderVoiceList();
      });
    });

    // Browser Audio Output / Virtual Microphone (setSinkId)
    dom["scan-sinks-btn"].addEventListener("click", scanAudioOutputs);
    dom["sink-select"].addEventListener("change", (e) => applySinkDevice(e.target.value));
    dom["sink-test-btn"].addEventListener("click", playSinkTestChime);

    dom["copy-cmd-btn"].addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText("pip install -r requirements.txt && python TTS.py");
        showToast(t("copied"));
      } catch {
        showToast("pip install -r requirements.txt && python TTS.py");
      }
    });
  }

  async function scanAudioOutputs() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
      showToast("Bu tarayıcı çıkış cihazı seçimi desteklemiyor (Chrome/Edge önerilir).", true);
      return;
    }
    try {
      // Request brief permission so device labels (VB-Cable / BlackHole) are revealed
      const tmp = await navigator.mediaDevices.getUserMedia({ audio: true });
      tmp.getTracks().forEach((tr) => tr.stop());
    } catch {
      // Continue with available labels
    }

    const devices = await navigator.mediaDevices.enumerateDevices();
    const outputs = devices.filter((d) => d.kind === "audiooutput");
    const sel = dom["sink-select"];
    sel.innerHTML = `<option value="">Varsayılan Hoparlör / Tarayıcı Çıkışı</option>`;

    const isVirt = (lbl) => /cable|voicemeeter|blackhole|virtual|voxforge|loopback|soundflower/i.test(lbl);
    outputs.sort((a, b) => (isVirt(a.label) ? 0 : 1) - (isVirt(b.label) ? 0 : 1));
    outputs.forEach((d, idx) => {
      const opt = document.createElement("option");
      opt.value = d.deviceId;
      const label = d.label || `Ses Çıkışı #${idx + 1}`;
      opt.textContent = (isVirt(label) ? "★ [VOICE INPUT] " : "") + label;
      sel.appendChild(opt);
    });

    const firstVirt = outputs.find((d) => isVirt(d.label));
    if (firstVirt) {
      sel.value = firstVirt.deviceId;
      await applySinkDevice(firstVirt.deviceId);
    }
    showToast(`${outputs.length} ses çıkış cihazı listelendi.`);
  }

  async function applySinkDevice(sinkId) {
    if (typeof audioEl.setSinkId !== "function") {
      showToast("Tarayıcınız setSinkId desteklemiyor (Chrome/Edge veya yerel Python uygulaması kullanın).", true);
      return;
    }
    try {
      await audioEl.setSinkId(sinkId || "");
      const badge = dom["sink-badge"];
      if (sinkId) {
        const label = dom["sink-select"].selectedOptions[0]?.textContent || "Voice Input";
        badge.className = "vmic-badge is-active";
        badge.textContent = label.replace("★ [VOICE INPUT] ", "");
      } else {
        badge.className = "vmic-badge";
        badge.textContent = t("sinkDefault");
      }
    } catch (err) {
      showToast(`Çıkış cihazı ayarlanamadı: ${err.message}`, true);
    }
  }

  function playSinkTestChime() {
    const sr = 48000;
    const len = Math.floor(sr * 0.5);
    const out = new Float32Array(len);
    const half = Math.floor(len / 2);
    for (let i = 0; i < half; i++) {
      const tSec = i / sr;
      out[i] = 0.42 * Math.sin(2 * Math.PI * 523.25 * tSec) * Math.exp(-tSec * 6.5);
    }
    for (let i = half; i < len; i++) {
      const tSec = (i - half) / sr;
      out[i] = 0.45 * Math.sin(2 * Math.PI * 659.25 * tSec) * Math.exp(-tSec * 5.5);
    }
    const blob = encodeMonoWav(out, sr);
    ensurePlaybackGraph();
    activeAnalyser = playbackAnalyser;
    audioEl.src = URL.createObjectURL(blob);
    audioEl.play().catch(() => {});
  }

  document.addEventListener("DOMContentLoaded", () => {
    cacheDom();
    bindEvents();
    renderFxGrid();
    loadBrowserVoices();
    if ("speechSynthesis" in window) {
      window.speechSynthesis.onvoiceschanged = loadBrowserVoices;
    }
    applyI18n();
    startVisualizerLoop();
  });
})();
