/* ==========================================================================
   VoxForge Studio — Frontend Controller
   Real-time Voice-to-TTS, 300+ HD Multilingual & Studio Neural Voices,
   8 DSP FX Presets, and Virtual Microphone (Voice Input) Routing.
   ========================================================================== */

(() => {
  "use strict";

  const I18N = {
    tr: {
      modeVoice: "Sesten TTS'e",
      modeText: "Metinden Sese",
      signalMonitor: "SİNYAL MONİTÖRÜ",
      metricTotal: "TOPLAM",
      voicePipeline: "SESTEN TTS'E CANLI HAT",
      sttMethod: "Tanıma",
      sttBrowser: "Canlı Akış (Tarayıcı · En Hızlı)",
      sttServerAuto: "Stüdyo Kayıt (Sunucu · Otomatik)",
      sttServerGoogle: "Stüdyo Kayıt (Google STT)",
      sttServerWhisper: "Stüdyo Kayıt (Yerel Whisper)",
      speechLang: "Dil",
      startListening: "Mikrofonu Başlat",
      startListeningSub: "Konuştuğunuz anda seçili TTS sesine dönüşür",
      stopListening: "Dinlemeyi Durdur",
      stopListeningSub: "Kaydı bitirip seçili sese dönüştürmek için tıklayın",
      recordingLive: "Dinleniyor · Konuşabilirsiniz",
      autoSpeak: "Otomatik Seslendir",
      continuousMode: "Sürekli Dinle",
      uploadAudio: "Ses Dosyası Çevir",
      liveCaption: "CANLI ALGILAMA",
      interimPlaceholder: "Konuşmaya başladığınızda canlı döküm burada görünür...",
      textBuffer: "METİN & DÖKÜM ALANI",
      clear: "Temizle",
      stop: "Durdur",
      synthesizeSpeak: "Seslendir",
      synthesizing: "Üretiliyor...",
      noAudioYet: "Henüz ses üretilmedi",
      download: "İndir",
      recentTakes: "SON KAYITLAR",
      clearCache: "Önbelleği Temizle",
      historyEmpty: "Üretilen TTS ve robot sesleri burada listelenir.",
      dspEffects: "ROBOT & SES EFEKTLERİ (DSP)",
      fxIntensity: "Efekt Yoğunluğu",
      voiceTuning: "SES AYARLARI",
      reset: "Sıfırla",
      speed: "Hız",
      pitch: "Perde (Pitch)",
      volume: "Ses Düzeyi",
      ttsEngine: "TTS Motoru",
      engineAuto: "Otomatik (Hibrit · Önerilen)",
      engineEdge: "Edge Neural TTS (300+ Ses)",
      engineOffline: "Çevrimdışı (pyttsx3)",
      voiceLibrary: "TTS SES KATALOĞU",
      filterHd: "HD · Çok Dilli",
      filterFeatured: "Stüdyo (30+)",
      filterAll: "Tümü (300+)",
      genderAll: "Tümü",
      genderMale: "Erkek",
      genderFemale: "Kadın",
      loadingVoices: "Ses kataloğu yükleniyor...",
      preview: "Önizle",
      stateReady: "HAZIR",
      stateListening: "MİKROFON AKTİF",
      stateSynthesizing: "SENTEZLENİYOR",
      statePlaying: "OYNATILIYOR",
      stateVirtualMic: "SANAL MİKROFONA GÖNDERİLDİ",
      connectedWS: "Canlı WS · Hazır",
      connectedHTTP: "HTTP · Hazır",
      offlineErr: "Sunucu bağlantısı yok",
      emptyTextErr: "Seslendirmek için önce metin girin veya mikrofona konuşun.",
      noSpeechDetected: "Konuşma algılanamadı. Mikrofon seviyesini kontrol edip tekrar deneyin.",
      cacheCleared: "Ses önbelleği temizlendi.",
      browserSttUnsupported: "Tarayıcı canlı STT desteklemiyor; Stüdyo Kayıt (Sunucu) moduna geçildi.",
      vmicTitle: "SANAL MİKROFON · VOICE INPUT ÇIKIŞI",
      vmicInactive: "KAPALI",
      vmicActive: "AKTİF",
      vmicEnableLabel: "Bilgisayara Voice Input Gönder",
      vmicTest: "Test Sinyali",
      vmicCreateLinux: "+ Sanal Mikrofon Oluştur",
      vmicGain: "Voice Input Kazancı",
      vmicMonitor: "Kulaklıktan da Dinle",
      vmicGuideSummary: "Discord / OBS / Oyun için Voice Input Kurulum Rehberi",
      vmicTestSent: "Test sinyali seçili ses çıkışına gönderildi.",
      vmicCreated: "VoxForge_Virtual_Mic oluşturuldu ve aktif edildi.",
      proProvidersTitle: "Opsiyonel Pro HD Motorlar (OpenAI HD / ElevenLabs)",
      proProvidersNote: "Anahtarlar yalnızca bu oturumda RAM'de tutulur, diske yazılmaz.",
      connect: "Bağla",
      providerUpdated: "Pro ses motoru güncellendi.",
    },
    en: {
      modeVoice: "Voice to TTS",
      modeText: "Text to Speech",
      signalMonitor: "SIGNAL MONITOR",
      metricTotal: "TOTAL",
      voicePipeline: "LIVE VOICE-TO-TTS PIPELINE",
      sttMethod: "Capture",
      sttBrowser: "Live Stream (Browser · Fastest)",
      sttServerAuto: "Studio Record (Server · Auto)",
      sttServerGoogle: "Studio Record (Google STT)",
      sttServerWhisper: "Studio Record (Local Whisper)",
      speechLang: "Language",
      startListening: "Start Microphone",
      startListeningSub: "Speak and hear your words transformed into TTS",
      stopListening: "Stop Listening",
      stopListeningSub: "Click to finish capture and synthesize",
      recordingLive: "Listening · Speak now",
      autoSpeak: "Auto-Speak",
      continuousMode: "Continuous",
      uploadAudio: "Convert Audio File",
      liveCaption: "LIVE CAPTION",
      interimPlaceholder: "Live speech transcript will appear here as you speak...",
      textBuffer: "TEXT & TRANSCRIPT BUFFER",
      clear: "Clear",
      stop: "Stop",
      synthesizeSpeak: "Speak",
      synthesizing: "Synthesizing...",
      noAudioYet: "No audio generated yet",
      download: "Download",
      recentTakes: "RECENT TAKES",
      clearCache: "Clear Cache",
      historyEmpty: "Generated TTS and robot takes appear here.",
      dspEffects: "ROBOT & VOICE FX (DSP)",
      fxIntensity: "FX Intensity",
      voiceTuning: "VOICE TUNING",
      reset: "Reset",
      speed: "Speed",
      pitch: "Pitch",
      volume: "Volume",
      ttsEngine: "TTS Engine",
      engineAuto: "Auto (Hybrid · Recommended)",
      engineEdge: "Edge Neural TTS (300+ Voices)",
      engineOffline: "Offline (pyttsx3)",
      voiceLibrary: "TTS VOICE CATALOG",
      filterHd: "HD · Multilingual",
      filterFeatured: "Studio (30+)",
      filterAll: "All (300+)",
      genderAll: "All",
      genderMale: "Male",
      genderFemale: "Female",
      loadingVoices: "Loading voice catalog...",
      preview: "Preview",
      stateReady: "READY",
      stateListening: "MIC LIVE",
      stateSynthesizing: "SYNTHESIZING",
      statePlaying: "PLAYING",
      stateVirtualMic: "SENT TO VIRTUAL MIC",
      connectedWS: "Live WS · Ready",
      connectedHTTP: "HTTP · Ready",
      offlineErr: "Server unreachable",
      emptyTextErr: "Type text or speak into the microphone first.",
      noSpeechDetected: "No speech detected. Check your microphone and try again.",
      cacheCleared: "Audio cache cleared.",
      browserSttUnsupported: "Browser SpeechRecognition unavailable; switched to Server Studio mode.",
      vmicTitle: "VIRTUAL MICROPHONE · VOICE INPUT OUTPUT",
      vmicInactive: "OFF",
      vmicActive: "LIVE",
      vmicEnableLabel: "Send to Computer Voice Input",
      vmicTest: "Test Chime",
      vmicCreateLinux: "+ Create Virtual Mic",
      vmicGain: "Voice Input Gain",
      vmicMonitor: "Also Monitor in Browser",
      vmicGuideSummary: "Setup Guide for Discord / OBS / Games Voice Input",
      vmicTestSent: "Test chime sent to selected output device.",
      vmicCreated: "VoxForge_Virtual_Mic created and enabled.",
      proProvidersTitle: "Optional Pro HD Engines (OpenAI HD / ElevenLabs)",
      proProvidersNote: "Keys stay in memory for this session only and are never saved to disk.",
      connect: "Connect",
      providerUpdated: "Pro voice provider updated.",
    },
  };

  const SAMPLES = {
    tr1: "Sistemler çevrimiçi. VoxForge yüksek kaliteli ses motoru ve sanal mikrofon hattı aktif.",
    tr2: "Merhaba! Konuşmanız artık anında yüksek çözünürlüklü stüdyo seslerine veya robot efektlerine dönüşüyor.",
    en1: "All acoustic modules are online. High-definition neural voice synthesis and virtual microphone engaged.",
  };

  const STORAGE_KEY = "voxforge_studio_prefs_v21";

  const state = {
    uiLang: "tr",
    mode: "voice",
    voices: [],
    fxPresets: [],
    sttLanguages: [],
    selectedVoice: "en-US-AndrewMultilingualNeural",
    selectedFx: "studio",
    fxIntensity: 0.78,
    rate: 0,
    pitch: 0,
    volume: 0,
    ttsEngine: "auto",
    sttMethod: "browser",
    sttLanguage: "tr-TR",
    autoSpeak: true,
    continuous: true,
    localeFilter: "hd",
    genderFilter: "all",
    voiceQuery: "",
    isListening: false,
    isSynthesizing: false,
    wsConnected: false,
    currentTake: null,
    history: [],
    audioDevices: [],
    vmicStatus: null,
    vmicMonitorBrowser: true,
  };

  let ws = null;
  let wsPending = new Map();
  let reqSeq = 0;

  const audioEl = new Audio();
  audioEl.crossOrigin = "anonymous";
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
  let recTimerId = null;
  let recStartTime = 0;

  const dom = {};

  function cacheDom() {
    const ids = [
      "tab-voice", "tab-text", "connection-status", "status-dot", "status-text",
      "ui-lang-toggle", "active-voice-label", "metric-stt", "metric-tts",
      "metric-dsp", "metric-total", "metric-cache", "waveform-canvas",
      "signal-state", "vu-readout", "voice-capture-deck", "stt-method-select",
      "stt-lang-select", "mic-toggle-btn", "mic-btn-title", "mic-btn-sub",
      "rec-timer", "auto-speak-toggle", "continuous-toggle", "audio-file-input",
      "interim-text", "text-input", "char-counter", "clear-text-btn",
      "stop-audio-btn", "speak-btn", "speak-btn-label", "play-pause-btn",
      "play-icon", "pause-icon", "audio-scrubber", "time-current", "time-total",
      "current-take-meta", "download-btn", "history-list", "clear-cache-btn",
      "fx-grid", "fx-description", "fx-intensity-slider", "fx-intensity-val",
      "rate-slider", "rate-val", "pitch-slider", "pitch-val", "volume-slider",
      "volume-val", "tts-engine-select", "reset-tuning-btn", "voice-count-badge",
      "voice-search-input", "locale-filter-pills", "voice-list", "toast-container",
      "vmic-status-badge", "vmic-enable-toggle", "vmic-device-select",
      "vmic-refresh-btn", "vmic-test-btn", "vmic-create-linux-btn",
      "vmic-gain-slider", "vmic-gain-val", "vmic-monitor-toggle", "vmic-guide-body",
      "openai-key-input", "save-openai-key-btn", "elevenlabs-key-input",
      "save-elevenlabs-key-btn",
    ];
    ids.forEach((id) => {
      dom[id] = document.getElementById(id);
    });
  }

  function t(key) {
    return (I18N[state.uiLang] && I18N[state.uiLang][key]) || I18N.tr[key] || key;
  }

  function loadPrefs() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      if (saved.uiLang === "tr" || saved.uiLang === "en") state.uiLang = saved.uiLang;
      if (saved.selectedVoice) state.selectedVoice = saved.selectedVoice;
      if (saved.selectedFx) state.selectedFx = saved.selectedFx;
      if (typeof saved.fxIntensity === "number") state.fxIntensity = saved.fxIntensity;
      if (typeof saved.rate === "number") state.rate = saved.rate;
      if (typeof saved.pitch === "number") state.pitch = saved.pitch;
      if (typeof saved.volume === "number") state.volume = saved.volume;
      if (saved.ttsEngine) state.ttsEngine = saved.ttsEngine;
      if (saved.sttMethod) state.sttMethod = saved.sttMethod;
      if (saved.sttLanguage) state.sttLanguage = saved.sttLanguage;
      if (typeof saved.autoSpeak === "boolean") state.autoSpeak = saved.autoSpeak;
      if (typeof saved.continuous === "boolean") state.continuous = saved.continuous;
      if (typeof saved.vmicMonitorBrowser === "boolean") {
        state.vmicMonitorBrowser = saved.vmicMonitorBrowser;
      }
    } catch {
      // Ignore storage errors
    }
  }

  function savePrefs() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          uiLang: state.uiLang,
          selectedVoice: state.selectedVoice,
          selectedFx: state.selectedFx,
          fxIntensity: state.fxIntensity,
          rate: state.rate,
          pitch: state.pitch,
          volume: state.volume,
          ttsEngine: state.ttsEngine,
          sttMethod: state.sttMethod,
          sttLanguage: state.sttLanguage,
          autoSpeak: state.autoSpeak,
          continuous: state.continuous,
          vmicMonitorBrowser: state.vmicMonitorBrowser,
        })
      );
    } catch {
      // Ignore storage errors
    }
  }

  function showToast(message, isError = false) {
    const el = document.createElement("div");
    el.className = "toast" + (isError ? " is-error" : "");
    el.setAttribute("role", isError ? "alert" : "status");
    el.textContent = message;
    dom["toast-container"].appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transition = "opacity 220ms ease";
      setTimeout(() => el.remove(), 240);
    }, 3600);
  }

  function applyI18n() {
    document.documentElement.lang = state.uiLang;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      if (el.id === "current-take-meta" && state.currentTake) return;
      if (el.id === "vmic-status-badge" && state.vmicStatus) return;
      const key = el.getAttribute("data-i18n");
      if (key) el.textContent = t(key);
    });
    renderFxGrid();
    renderVirtualMicUI();
    updateActiveVoiceBanner();
    updateMicButtonUI();
    updateConnectionUI();
    if (!state.isListening && !state.isSynthesizing && audioEl.paused) {
      setSignalState(t("stateReady"));
    }
  }

  function setSignalState(label, modeClass = "") {
    const el = dom["signal-state"];
    el.textContent = label;
    el.className = "signal-state" + (modeClass ? " " + modeClass : "");
  }

  // =========================================================================
  // WebSocket Low-Latency Synthesis Pipeline
  // =========================================================================

  function connectWebSocket() {
    const proto = window.location.protocol === "https:" ? "wss:" : "ws:";
    const url = `${proto}//${window.location.host}/ws/live`;
    try {
      ws = new WebSocket(url);
    } catch {
      state.wsConnected = false;
      updateConnectionUI();
      return;
    }

    ws.addEventListener("open", () => {
      state.wsConnected = true;
      updateConnectionUI();
    });

    ws.addEventListener("message", (event) => {
      try {
        const payload = JSON.parse(event.data);
        if (payload.type === "pong") return;
        const reqId = payload.request_id;
        const pending = wsPending.get(reqId);
        if (!pending) return;
        wsPending.delete(reqId);
        if (payload.type === "audio") {
          pending.resolve(payload);
        } else {
          pending.reject(new Error(payload.detail || "WebSocket synthesis error"));
        }
      } catch (err) {
        console.error("WS parse error", err);
      }
    });

    ws.addEventListener("close", () => {
      state.wsConnected = false;
      updateConnectionUI();
      wsPending.forEach((p) => p.reject(new Error("WebSocket disconnected")));
      wsPending.clear();
      setTimeout(connectWebSocket, 3000);
    });

    ws.addEventListener("error", () => {
      state.wsConnected = false;
      updateConnectionUI();
    });
  }

  function updateConnectionUI() {
    const dot = dom["status-dot"];
    const text = dom["status-text"];
    if (state.wsConnected) {
      dot.className = "status-dot is-ready";
      text.textContent = t("connectedWS");
    } else {
      dot.className = "status-dot";
      text.textContent = t("connectedHTTP");
    }
  }

  // =========================================================================
  // Virtual Microphone / Voice Input Routing
  // =========================================================================

  async function loadAudioDevices(refresh = false) {
    try {
      const resp = await fetch(`/api/audio/devices?refresh=${refresh ? "true" : "false"}`);
      const data = await resp.json();
      state.audioDevices = data.devices || [];
      state.vmicStatus = data.status || null;
      renderVirtualMicUI();
    } catch (err) {
      console.warn("Audio devices fetch error:", err);
    }
  }

  function renderVirtualMicUI() {
    const select = dom["vmic-device-select"];
    const status = state.vmicStatus;
    if (!select) return;

    select.innerHTML = "";
    if (!state.audioDevices.length) {
      const opt = document.createElement("option");
      opt.value = "";
      opt.textContent =
        state.uiLang === "en"
          ? "No output audio devices detected on host"
          : "Bu cihazda ses çıkış aygıtı bulunamadı";
      select.appendChild(opt);
    } else {
      state.audioDevices.forEach((dev) => {
        const opt = document.createElement("option");
        opt.value = String(dev.id);
        const prefix = dev.is_virtual_mic ? "★ [VOICE INPUT] " : dev.is_default ? "• " : "";
        opt.textContent = `${prefix}${dev.name} (${dev.default_samplerate} Hz)`;
        select.appendChild(opt);
      });
      if (status && status.device_id !== null && status.device_id !== undefined) {
        select.value = String(status.device_id);
      }
    }

    if (status) {
      dom["vmic-enable-toggle"].checked = Boolean(status.enabled);
      const badge = dom["vmic-status-badge"];
      if (status.enabled) {
        badge.className = "vmic-badge is-active";
        badge.textContent = `${t("vmicActive")} · ${status.device_name || "Output"}`;
      } else {
        badge.className = "vmic-badge";
        badge.textContent = t("vmicInactive");
      }

      const gainPct = Math.round((status.gain || 1.0) * 100);
      dom["vmic-gain-slider"].value = gainPct;
      dom["vmic-gain-val"].textContent = `${gainPct}%`;
      dom["vmic-monitor-toggle"].checked =
        typeof status.monitor_browser === "boolean"
          ? status.monitor_browser
          : state.vmicMonitorBrowser;
      state.vmicMonitorBrowser = dom["vmic-monitor-toggle"].checked;

      const guide = status.guide || {};
      dom["vmic-create-linux-btn"].hidden = !guide.can_auto_create;
      const steps = state.uiLang === "en" ? guide.steps_en || [] : guide.steps_tr || [];
      const driverHtml = guide.driver_url
        ? `<div><strong>${escapeHtml(guide.os || "")}:</strong> <a class="vmic-driver-link" href="${escapeHtml(guide.driver_url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(guide.recommended_driver || "")}</a></div>`
        : "";
      dom["vmic-guide-body"].innerHTML =
        driverHtml +
        `<ol>${steps.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}</ol>`;
    }
  }

  async function updateVirtualMicConfig(patch) {
    try {
      const resp = await fetch("/api/audio/route", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.detail || `HTTP ${resp.status}`);
      }
      state.vmicStatus = data.status;
      renderVirtualMicUI();
    } catch (err) {
      showToast(err.message, true);
      await loadAudioDevices(false);
    }
  }

  // =========================================================================
  // Initialization & Backend Discovery
  // =========================================================================

  async function bootstrap() {
    loadPrefs();
    syncControlsFromState();

    try {
      const [presetsRes, voicesRes, healthRes, audioRes] = await Promise.all([
        fetch("/api/presets").then((r) => r.json()),
        fetch("/api/voices").then((r) => r.json()),
        fetch("/api/health").then((r) => r.json()),
        fetch("/api/audio/devices").then((r) => r.json()),
      ]);

      state.fxPresets = presetsRes.fx_presets || [];
      state.sttLanguages = presetsRes.stt_languages || [];
      state.voices = voicesRes.voices || [];
      state.audioDevices = audioRes.devices || [];
      state.vmicStatus = audioRes.status || null;

      populateSttLanguages();
      renderFxGrid();
      renderVoiceList();
      renderVirtualMicUI();
      updateActiveVoiceBanner();

      if (healthRes && healthRes.stt && !healthRes.stt.whisper_available) {
        const opt = dom["stt-method-select"].querySelector('option[value="server-whisper"]');
        if (opt) opt.textContent += " (pip install faster-whisper)";
      }
    } catch (err) {
      dom["status-dot"].className = "status-dot is-error";
      dom["status-text"].textContent = t("offlineErr");
      showToast(`${t("offlineErr")}: ${err.message}`, true);
    }

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec && state.sttMethod === "browser") {
      state.sttMethod = "server-auto";
      dom["stt-method-select"].value = "server-auto";
    }

    applyI18n();
    connectWebSocket();
    startVisualizerLoop();
  }

  function syncControlsFromState() {
    dom["fx-intensity-slider"].value = Math.round(state.fxIntensity * 100);
    dom["fx-intensity-val"].textContent = `${Math.round(state.fxIntensity * 100)}%`;

    dom["rate-slider"].value = state.rate;
    dom["rate-val"].textContent = formatSigned(state.rate, "%");

    dom["pitch-slider"].value = state.pitch;
    dom["pitch-val"].textContent = formatSigned(state.pitch, " Hz");

    dom["volume-slider"].value = state.volume;
    dom["volume-val"].textContent = formatSigned(state.volume, "%");

    dom["tts-engine-select"].value = state.ttsEngine;
    dom["stt-method-select"].value = state.sttMethod;
    dom["auto-speak-toggle"].checked = state.autoSpeak;
    dom["continuous-toggle"].checked = state.continuous;
    dom["vmic-monitor-toggle"].checked = state.vmicMonitorBrowser;
  }

  function populateSttLanguages() {
    const select = dom["stt-lang-select"];
    select.innerHTML = "";
    state.sttLanguages.forEach((lang) => {
      const opt = document.createElement("option");
      opt.value = lang.code;
      opt.textContent = lang.label;
      select.appendChild(opt);
    });
    select.value = state.sttLanguage;
  }

  function renderFxGrid() {
    const grid = dom["fx-grid"];
    grid.innerHTML = "";
    state.fxPresets.forEach((preset) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "fx-btn" + (state.selectedFx === preset.id ? " is-active" : "");
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", String(state.selectedFx === preset.id));
      btn.dataset.fx = preset.id;

      const label = state.uiLang === "en" ? preset.label_en : preset.label_tr;
      btn.innerHTML = `<span class="fx-btn-name">${escapeHtml(label)}</span><span class="fx-btn-led"></span>`;
      btn.addEventListener("click", () => {
        state.selectedFx = preset.id;
        if (preset.id !== "none" && state.fxIntensity < 0.15) {
          state.fxIntensity = preset.default_intensity || 0.78;
          dom["fx-intensity-slider"].value = Math.round(state.fxIntensity * 100);
          dom["fx-intensity-val"].textContent = `${Math.round(state.fxIntensity * 100)}%`;
        }
        savePrefs();
        renderFxGrid();
        updateActiveVoiceBanner();
      });
      grid.appendChild(btn);
    });

    const active = state.fxPresets.find((p) => p.id === state.selectedFx);
    if (active) {
      dom["fx-description"].textContent =
        state.uiLang === "en" ? active.description_en : active.description_tr;
    }
  }

  function renderVoiceList() {
    const container = dom["voice-list"];
    const q = state.voiceQuery.trim().toLowerCase();

    const filtered = state.voices.filter((v) => {
      if (state.localeFilter === "hd") {
        if (v.quality_tier !== "hd" && !v.multilingual) return false;
      } else if (state.localeFilter === "featured") {
        if (!v.featured) return false;
      } else if (state.localeFilter !== "all") {
        const locales = String(v.locale || "").toLowerCase().split(",");
        if (!locales.some((part) => part.trim().startsWith(state.localeFilter))) {
          return false;
        }
      }

      if (state.genderFilter !== "all" && v.gender !== state.genderFilter) return false;
      if (q) {
        const hay = `${v.name} ${v.language} ${v.id} ${v.locale} ${v.style_tag || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    dom["voice-count-badge"].textContent = `${filtered.length} / ${state.voices.length}`;

    if (!filtered.length) {
      container.innerHTML = `<div class="voice-loading">Sonuç bulunamadı</div>`;
      return;
    }

    const fragment = document.createDocumentFragment();
    filtered.slice(0, 120).forEach((v) => {
      const row = document.createElement("div");
      row.className = "voice-row" + (v.id === state.selectedVoice ? " is-selected" : "");
      row.setAttribute("role", "option");
      row.setAttribute("aria-selected", String(v.id === state.selectedVoice));

      const genderTag = v.gender === "Male" ? "M" : v.gender === "Female" ? "F" : "N";
      const hdBadge =
        v.quality_tier === "hd" ? `<span class="hd-tag">HD</span>` : "";
      row.innerHTML = `
        <div class="voice-row-main">
          <div class="voice-row-name">${escapeHtml(v.name)} ${hdBadge}</div>
          <div class="voice-row-sub">${escapeHtml(v.language)} · ${genderTag} · ${escapeHtml(v.style_tag || v.engine)}</div>
        </div>
        <button class="preview-voice-btn" type="button">${escapeHtml(t("preview"))}</button>
      `;

      row.addEventListener("click", (e) => {
        if (e.target.closest(".preview-voice-btn")) return;
        state.selectedVoice = v.id;
        savePrefs();
        renderVoiceList();
        updateActiveVoiceBanner();
      });

      row.querySelector(".preview-voice-btn").addEventListener("click", (e) => {
        e.stopPropagation();
        state.selectedVoice = v.id;
        savePrefs();
        renderVoiceList();
        updateActiveVoiceBanner();
        const sampleText =
          v.sample_text ||
          (String(v.locale).includes("tr")
            ? "Merhaba, bu yüksek kaliteli sesin önizlemesini dinliyorsunuz."
            : "Hello, you are listening to a preview of this neural voice.");
        synthesizeAndPlay(sampleText, { isPreview: true });
      });

      fragment.appendChild(row);
    });

    container.innerHTML = "";
    container.appendChild(fragment);
  }

  function updateActiveVoiceBanner() {
    const voiceObj = state.voices.find((v) => v.id === state.selectedVoice);
    const fxObj = state.fxPresets.find((f) => f.id === state.selectedFx);
    const voiceName = voiceObj ? voiceObj.name : state.selectedVoice;
    const fxName = fxObj
      ? state.uiLang === "en"
        ? fxObj.label_en
        : fxObj.label_tr
      : state.selectedFx;
    dom["active-voice-label"].textContent = `${voiceName} · ${fxName}`;
  }

  // =========================================================================
  // Synthesis (WebSocket primary, REST fallback, Virtual Mic dual-bus)
  // =========================================================================

  async function synthesizeAndPlay(text, options = {}) {
    const cleanText = (text || "").trim();
    if (!cleanText) {
      showToast(t("emptyTextErr"), true);
      return;
    }

    state.isSynthesizing = true;
    dom["speak-btn"].disabled = true;
    dom["speak-btn-label"].textContent = t("synthesizing");
    setSignalState(t("stateSynthesizing"), "is-live");

    const vmicActive = Boolean(state.vmicStatus && state.vmicStatus.enabled);
    const params = {
      text: cleanText,
      voice: state.selectedVoice,
      rate: state.rate,
      pitch: state.pitch,
      volume: state.volume,
      engine: state.ttsEngine,
      fx_preset: state.selectedFx,
      fx_intensity: state.fxIntensity,
      route_to_virtual_mic: vmicActive,
    };

    try {
      let blob;
      let mediaType;
      let telemetry;

      if (state.wsConnected && ws && ws.readyState === WebSocket.OPEN) {
        const res = await synthesizeViaWS(params);
        blob = base64ToBlob(res.audio_b64, res.media_type);
        mediaType = res.media_type;
        telemetry = res.telemetry;
      } else {
        const res = await synthesizeViaHTTP(params);
        blob = res.blob;
        mediaType = res.mediaType;
        telemetry = res.telemetry;
      }

      if (typeof options.sttMs === "number") {
        telemetry.stt_ms = options.sttMs;
      }

      updateTelemetry(telemetry);
      const shouldPlayLocally = !telemetry.virtual_mic_routed || state.vmicMonitorBrowser;
      await loadAndPlayBlob(
        blob,
        mediaType,
        cleanText,
        telemetry,
        !options.isPreview,
        shouldPlayLocally
      );
      if (telemetry.virtual_mic_routed && !shouldPlayLocally) {
        setSignalState(t("stateVirtualMic"), "is-playing");
      }
    } catch (err) {
      if ("speechSynthesis" in window && !options.noBrowserFallback) {
        showToast(`Sunucu TTS hatası (${err.message}); tarayıcı sesi kullanılıyor.`, true);
        const utter = new SpeechSynthesisUtterance(cleanText);
        utter.lang = state.sttLanguage;
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utter);
      } else {
        showToast(err.message, true);
      }
      setSignalState(t("stateReady"));
    } finally {
      state.isSynthesizing = false;
      dom["speak-btn"].disabled = false;
      dom["speak-btn-label"].textContent = t("synthesizeSpeak");
    }
  }

  function synthesizeViaWS(params) {
    return new Promise((resolve, reject) => {
      const requestId = `req_${++reqSeq}_${Date.now()}`;
      const timer = setTimeout(() => {
        wsPending.delete(requestId);
        reject(new Error("WebSocket timeout"));
      }, 20000);

      wsPending.set(requestId, {
        resolve: (data) => {
          clearTimeout(timer);
          resolve(data);
        },
        reject: (err) => {
          clearTimeout(timer);
          reject(err);
        },
      });

      ws.send(JSON.stringify({ type: "synthesize", request_id: requestId, ...params }));
    });
  }

  async function synthesizeViaHTTP(params) {
    const resp = await fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });

    if (!resp.ok) {
      let detail = `HTTP ${resp.status}`;
      try {
        const body = await resp.json();
        detail = body.detail || detail;
      } catch {
        // ignore
      }
      throw new Error(detail);
    }

    const blob = await resp.blob();
    const mediaType = resp.headers.get("content-type") || "audio/wav";
    const telemetry = {
      engine: resp.headers.get("x-engine") || "edge",
      voice: resp.headers.get("x-voice") || params.voice,
      fx_preset: resp.headers.get("x-fx") || params.fx_preset,
      tts_ms: parseFloat(resp.headers.get("x-tts-ms") || "0"),
      dsp_ms: parseFloat(resp.headers.get("x-dsp-ms") || "0"),
      total_ms: parseFloat(resp.headers.get("x-total-ms") || "0"),
      cache_hit: resp.headers.get("x-cache-hit") === "1",
      virtual_mic_routed: resp.headers.get("x-virtual-mic-routed") === "1",
    };
    return { blob, mediaType, telemetry };
  }

  function updateTelemetry(tel) {
    dom["metric-stt"].textContent =
      typeof tel.stt_ms === "number" ? `${Math.round(tel.stt_ms)}ms` : "—";
    dom["metric-tts"].textContent =
      typeof tel.tts_ms === "number" ? `${Math.round(tel.tts_ms)}ms` : "—";
    dom["metric-dsp"].textContent =
      typeof tel.dsp_ms === "number" ? `${Math.round(tel.dsp_ms)}ms` : "—";
    dom["metric-total"].textContent =
      typeof tel.total_ms === "number" ? `${Math.round(tel.total_ms)}ms` : "—";
    dom["metric-cache"].hidden = !tel.cache_hit;
  }

  // =========================================================================
  // Audio Playback, Web Audio Analyser & History
  // =========================================================================

  function ensurePlaybackAudioGraph() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audioCtx = new Ctx();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    if (!playbackAnalyser) {
      playbackAnalyser = audioCtx.createAnalyser();
      playbackAnalyser.fftSize = 256;
      playbackAnalyser.smoothingTimeConstant = 0.78;
    }
    if (!playbackSourceNode) {
      playbackSourceNode = audioCtx.createMediaElementSource(audioEl);
      playbackSourceNode.connect(playbackAnalyser);
      playbackAnalyser.connect(audioCtx.destination);
    }
  }

  async function loadAndPlayBlob(
    blob,
    mediaType,
    text,
    telemetry,
    saveToHistory = true,
    autoPlayLocally = true
  ) {
    const objectUrl = URL.createObjectURL(blob);
    const ext = mediaType.includes("mpeg") ? "mp3" : "wav";
    const take = {
      id: Date.now(),
      url: objectUrl,
      ext,
      text,
      voice: telemetry.voice || state.selectedVoice,
      fx: telemetry.fx_preset || state.selectedFx,
      totalMs: Math.round(telemetry.total_ms || 0),
      engine: telemetry.engine || telemetry.tts_engine || "edge",
      routed: Boolean(telemetry.virtual_mic_routed),
    };

    state.currentTake = take;
    if (saveToHistory) {
      state.history.unshift(take);
      if (state.history.length > 15) {
        const removed = state.history.pop();
        if (removed && removed.url) URL.revokeObjectURL(removed.url);
      }
      renderHistory();
    }

    playTake(take, autoPlayLocally);
  }

  function playTake(take, autoPlay = true) {
    ensurePlaybackAudioGraph();
    activeAnalyser = playbackAnalyser;
    audioEl.src = take.url;
    dom["play-pause-btn"].disabled = false;
    dom["audio-scrubber"].disabled = false;
    dom["download-btn"].disabled = false;
    const routedSuffix = take.routed ? " · Voice Input" : "";
    dom["current-take-meta"].textContent =
      `${take.voice} · ${take.fx} (${take.totalMs}ms${routedSuffix})`;
    state.currentTake = take;

    if (autoPlay) {
      audioEl.play().catch((err) => {
        showToast(`Oynatma başlatılamadı: ${err.message}`, true);
      });
    }
  }

  function stopPlayback() {
    audioEl.pause();
    audioEl.currentTime = 0;
    fetch("/api/audio/stop", { method: "POST" }).catch(() => {});
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    updatePlayPauseIcon(false);
    if (!state.isListening) {
      setSignalState(t("stateReady"));
    }
  }

  function updatePlayPauseIcon(isPlaying) {
    dom["play-icon"].hidden = isPlaying;
    dom["pause-icon"].hidden = !isPlaying;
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
          <div class="history-text">${escapeHtml(item.text)}</div>
          <div class="history-meta">${escapeHtml(item.voice)} · ${escapeHtml(item.fx)} · ${item.totalMs}ms${item.routed ? " · MIC" : ""}</div>
        </div>
        <div class="history-actions">
          <button class="mini-action-btn" data-act="play" type="button">▶</button>
          <button class="mini-action-btn" data-act="dl" type="button">↓</button>
        </div>
      `;
      li.querySelector('[data-act="play"]').addEventListener("click", () => playTake(item, true));
      li.querySelector('[data-act="dl"]').addEventListener("click", () => downloadTake(item));
      list.appendChild(li);
    });
  }

  function downloadTake(take) {
    if (!take || !take.url) return;
    const a = document.createElement("a");
    a.href = take.url;
    a.download = `voxforge_${take.fx}_${take.id}.${take.ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  // =========================================================================
  // Voice-to-TTS Capture (Browser Streaming STT + Server MediaRecorder STT)
  // =========================================================================

  async function toggleMicrophone() {
    if (state.isListening) {
      stopListening();
    } else {
      await startListening();
    }
  }

  async function startListening() {
    if (state.sttMethod === "browser") {
      const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRec) {
        showToast(t("browserSttUnsupported"));
        state.sttMethod = "server-auto";
        dom["stt-method-select"].value = "server-auto";
        savePrefs();
        await startServerRecording();
        return;
      }
      await startBrowserStreamingSTT(SpeechRec);
    } else {
      await startServerRecording();
    }
  }

  async function attachMicVisualizer() {
    try {
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        audioCtx = new Ctx();
      }
      if (audioCtx.state === "suspended") await audioCtx.resume();
      micStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      micAnalyser = audioCtx.createAnalyser();
      micAnalyser.fftSize = 256;
      micAnalyser.smoothingTimeConstant = 0.72;
      micSourceNode = audioCtx.createMediaStreamSource(micStream);
      micSourceNode.connect(micAnalyser);
      activeAnalyser = micAnalyser;
      return micStream;
    } catch (err) {
      throw new Error(`Mikrofon erişimi alınamadı: ${err.message}`);
    }
  }

  function detachMicVisualizer() {
    if (micSourceNode) {
      try { micSourceNode.disconnect(); } catch {}
      micSourceNode = null;
    }
    if (micStream) {
      micStream.getTracks().forEach((track) => track.stop());
      micStream = null;
    }
    if (activeAnalyser === micAnalyser) {
      activeAnalyser = playbackAnalyser;
    }
  }

  async function startBrowserStreamingSTT(SpeechRec) {
    try {
      await attachMicVisualizer();
    } catch (err) {
      showToast(err.message, true);
      return;
    }

    const recognition = new SpeechRec();
    recognition.lang = state.sttLanguage;
    recognition.interimResults = true;
    recognition.continuous = state.continuous;
    recognition.maxAlternatives = 1;

    let utteranceStart = performance.now();

    recognition.onstart = () => {
      state.isListening = true;
      utteranceStart = performance.now();
      startRecTimer();
      updateMicButtonUI();
      setSignalState(t("stateListening"), "is-live");
    };

    recognition.onresult = (event) => {
      let interim = "";
      let finalChunk = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalChunk += transcript + " ";
        } else {
          interim += transcript;
        }
      }

      if (interim) {
        dom["interim-text"].textContent = interim;
      }

      if (finalChunk.trim()) {
        const recognized = finalChunk.trim();
        const sttElapsed = Math.round(performance.now() - utteranceStart);
        utteranceStart = performance.now();
        dom["interim-text"].textContent = recognized;
        dom["text-input"].value = recognized;
        updateCharCounter();

        if (state.autoSpeak) {
          synthesizeAndPlay(recognized, { sttMs: sttElapsed });
        }
      }
    };

    recognition.onerror = (event) => {
      if (event.error !== "no-speech" && event.error !== "aborted") {
        showToast(`STT Hatası: ${event.error}`, true);
      }
    };

    recognition.onend = () => {
      if (state.isListening && state.continuous && state.sttMethod === "browser") {
        try {
          recognition.start();
          return;
        } catch {
          // fall through
        }
      }
      state.isListening = false;
      stopRecTimer();
      detachMicVisualizer();
      updateMicButtonUI();
      if (audioEl.paused) setSignalState(t("stateReady"));
    };

    browserRecognition = recognition;
    recognition.start();
  }

  async function startServerRecording() {
    let stream;
    try {
      stream = await attachMicVisualizer();
    } catch (err) {
      showToast(err.message, true);
      return;
    }

    recordedChunks = [];
    const mimeCandidates = ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus"];
    const mimeType =
      mimeCandidates.find((m) => window.MediaRecorder && MediaRecorder.isTypeSupported(m)) || "";

    mediaRecorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
    mediaRecorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) recordedChunks.push(e.data);
    };

    mediaRecorder.onstop = async () => {
      const blob = new Blob(recordedChunks, { type: mediaRecorder.mimeType || "audio/webm" });
      detachMicVisualizer();
      stopRecTimer();
      state.isListening = false;
      updateMicButtonUI();
      if (blob.size > 400) {
        await sendAudioToVoiceToTTS(blob, "recording.webm");
      } else {
        setSignalState(t("stateReady"));
      }
    };

    mediaRecorder.start(200);
    state.isListening = true;
    startRecTimer();
    updateMicButtonUI();
    setSignalState(t("stateListening"), "is-live");
  }

  function stopListening() {
    state.isListening = false;
    if (browserRecognition) {
      try { browserRecognition.stop(); } catch {}
      browserRecognition = null;
    }
    if (mediaRecorder && mediaRecorder.state !== "inactive") {
      mediaRecorder.stop();
    } else {
      detachMicVisualizer();
      stopRecTimer();
      updateMicButtonUI();
      if (audioEl.paused) setSignalState(t("stateReady"));
    }
  }

  async function sendAudioToVoiceToTTS(fileOrBlob, filename = "audio.webm") {
    setSignalState(t("stateSynthesizing"), "is-live");
    dom["interim-text"].textContent = "...";

    const sttEngineMap = {
      "server-auto": "auto",
      "server-google": "google",
      "server-whisper": "whisper",
      browser: "auto",
    };

    const form = new FormData();
    form.append("audio", fileOrBlob, filename);
    form.append("language", state.sttLanguage);
    form.append("stt_engine", sttEngineMap[state.sttMethod] || "auto");
    form.append("voice", state.selectedVoice);
    form.append("rate", String(state.rate));
    form.append("pitch", String(state.pitch));
    form.append("volume", String(state.volume));
    form.append("tts_engine", state.ttsEngine);
    form.append("fx_preset", state.selectedFx);
    form.append("fx_intensity", String(state.fxIntensity));
    form.append(
      "route_to_virtual_mic",
      String(Boolean(state.vmicStatus && state.vmicStatus.enabled))
    );

    try {
      const resp = await fetch("/api/voice-to-tts", { method: "POST", body: form });
      if (!resp.ok) {
        let msg = `HTTP ${resp.status}`;
        try {
          const errJson = await resp.json();
          msg = errJson.detail || msg;
        } catch {}
        throw new Error(msg);
      }

      const data = await resp.json();
      updateTelemetry(data.telemetry || {});

      if (!data.text) {
        dom["interim-text"].textContent = t("noSpeechDetected");
        showToast(t("noSpeechDetected"), true);
        setSignalState(t("stateReady"));
        return;
      }

      dom["interim-text"].textContent = data.text;
      dom["text-input"].value = data.text;
      updateCharCounter();

      if (data.audio_b64 && state.autoSpeak) {
        const blob = base64ToBlob(data.audio_b64, data.media_type || "audio/wav");
        const routed = Boolean(data.telemetry && data.telemetry.virtual_mic_routed);
        const playLocally = !routed || state.vmicMonitorBrowser;
        await loadAndPlayBlob(
          blob,
          data.media_type || "audio/wav",
          data.text,
          data.telemetry || {},
          true,
          playLocally
        );
        if (routed && !playLocally) setSignalState(t("stateVirtualMic"), "is-playing");
      } else {
        setSignalState(t("stateReady"));
      }
    } catch (err) {
      showToast(err.message, true);
      setSignalState(t("stateReady"));
    }
  }

  function updateMicButtonUI() {
    const btn = dom["mic-toggle-btn"];
    if (state.isListening) {
      btn.classList.add("is-recording");
      dom["mic-btn-title"].textContent = t("stopListening");
      dom["mic-btn-sub"].textContent =
        state.sttMethod === "browser" ? t("recordingLive") : t("stopListeningSub");
    } else {
      btn.classList.remove("is-recording");
      dom["mic-btn-title"].textContent = t("startListening");
      dom["mic-btn-sub"].textContent = t("startListeningSub");
    }
  }

  function startRecTimer() {
    recStartTime = Date.now();
    dom["rec-timer"].textContent = "00:00";
    clearInterval(recTimerId);
    recTimerId = setInterval(() => {
      const secs = Math.floor((Date.now() - recStartTime) / 1000);
      const m = String(Math.floor(secs / 60)).padStart(2, "0");
      const s = String(secs % 60).padStart(2, "0");
      dom["rec-timer"].textContent = `${m}:${s}`;
    }, 250);
  }

  function stopRecTimer() {
    clearInterval(recTimerId);
    recTimerId = null;
    dom["rec-timer"].textContent = "00:00";
  }

  // =========================================================================
  // Real-Time Canvas Acoustic Visualizer
  // =========================================================================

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

      const hasLiveSignal =
        activeAnalyser && (state.isListening || !audioEl.paused);

      const barCount = 56;
      const padX = 16 * dpr;
      const usableW = width - padX * 2;
      const gap = 4 * dpr;
      const barW = Math.max(2 * dpr, (usableW - gap * (barCount - 1)) / barCount);

      if (hasLiveSignal) {
        activeAnalyser.getByteFrequencyData(freqData);
        let energySum = 0;

        for (let i = 0; i < barCount; i++) {
          const bin = Math.floor((i / barCount) * 72);
          const norm = freqData[bin] / 255;
          energySum += norm * norm;
          const barH = Math.max(3 * dpr, norm * (height * 0.62));
          const x = padX + i * (barW + gap);
          const y = midY - barH / 2;

          ctx.fillStyle = state.isListening
            ? `rgba(232, 93, 42, ${0.42 + norm * 0.58})`
            : `rgba(56, 183, 128, ${0.38 + norm * 0.62})`;
          roundRect(ctx, x, y, barW, barH, barW / 2);
          ctx.fill();
        }

        const rms = Math.sqrt(energySum / barCount);
        const db = rms > 0.0005 ? Math.max(-60, Math.round(20 * Math.log10(rms))) : -60;
        dom["vu-readout"].textContent = `${db} dB`;
      } else {
        phase += 0.032;
        for (let i = 0; i < barCount; i++) {
          const wave =
            Math.sin(i * 0.24 + phase) * 0.5 +
            Math.sin(i * 0.11 - phase * 0.6) * 0.5;
          const barH = (4 + Math.abs(wave) * 10) * dpr;
          const x = padX + i * (barW + gap);
          const y = midY - barH / 2;
          ctx.fillStyle = "rgba(242, 238, 230, 0.14)";
          roundRect(ctx, x, y, barW, barH, barW / 2);
          ctx.fill();
        }
        dom["vu-readout"].textContent = "-∞ dB";
      }

      requestAnimationFrame(draw);
    }

    requestAnimationFrame(draw);
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // =========================================================================
  // Event Binding
  // =========================================================================

  function bindEvents() {
    [dom["tab-voice"], dom["tab-text"]].forEach((btn) => {
      btn.addEventListener("click", () => {
        state.mode = btn.dataset.mode;
        dom["tab-voice"].classList.toggle("is-active", state.mode === "voice");
        dom["tab-text"].classList.toggle("is-active", state.mode === "text");
        dom["tab-voice"].setAttribute("aria-selected", String(state.mode === "voice"));
        dom["tab-text"].setAttribute("aria-selected", String(state.mode === "text"));
        dom["voice-capture-deck"].classList.toggle("is-collapsed", state.mode === "text");
      });
    });

    dom["ui-lang-toggle"].addEventListener("click", () => {
      state.uiLang = state.uiLang === "tr" ? "en" : "tr";
      savePrefs();
      applyI18n();
      renderVoiceList();
      renderHistory();
    });

    dom["mic-toggle-btn"].addEventListener("click", toggleMicrophone);

    dom["stt-method-select"].addEventListener("change", (e) => {
      if (state.isListening) stopListening();
      state.sttMethod = e.target.value;
      savePrefs();
    });

    dom["stt-lang-select"].addEventListener("change", (e) => {
      state.sttLanguage = e.target.value;
      savePrefs();
    });

    dom["auto-speak-toggle"].addEventListener("change", (e) => {
      state.autoSpeak = e.target.checked;
      savePrefs();
    });

    dom["continuous-toggle"].addEventListener("change", (e) => {
      state.continuous = e.target.checked;
      savePrefs();
    });

    dom["audio-file-input"].addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      sendAudioToVoiceToTTS(file, file.name);
      e.target.value = "";
    });

    // Virtual Mic controls
    dom["vmic-enable-toggle"].addEventListener("change", (e) => {
      const devId = dom["vmic-device-select"].value;
      updateVirtualMicConfig({
        enabled: e.target.checked,
        device_id: devId !== "" ? Number(devId) : undefined,
      });
    });

    dom["vmic-device-select"].addEventListener("change", (e) => {
      if (e.target.value !== "") {
        updateVirtualMicConfig({ device_id: Number(e.target.value) });
      }
    });

    dom["vmic-refresh-btn"].addEventListener("click", () => loadAudioDevices(true));

    dom["vmic-gain-slider"].addEventListener("input", (e) => {
      dom["vmic-gain-val"].textContent = `${e.target.value}%`;
    });
    dom["vmic-gain-slider"].addEventListener("change", (e) => {
      updateVirtualMicConfig({ gain: Number(e.target.value) / 100 });
    });

    dom["vmic-monitor-toggle"].addEventListener("change", (e) => {
      state.vmicMonitorBrowser = e.target.checked;
      savePrefs();
      updateVirtualMicConfig({ monitor_browser: e.target.checked });
    });

    dom["vmic-test-btn"].addEventListener("click", async () => {
      const devId = dom["vmic-device-select"].value;
      try {
        const resp = await fetch("/api/audio/test", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ device_id: devId !== "" ? Number(devId) : null }),
        });
        const data = await resp.json();
        if (!resp.ok) throw new Error(data.detail || `HTTP ${resp.status}`);
        showToast(t("vmicTestSent"));
      } catch (err) {
        showToast(err.message, true);
      }
    });

    dom["vmic-create-linux-btn"].addEventListener("click", async () => {
      try {
        const resp = await fetch("/api/audio/virtual-mic/create", { method: "POST" });
        const data = await resp.json();
        if (!resp.ok) throw new Error(data.detail || `HTTP ${resp.status}`);
        state.audioDevices = data.devices || [];
        state.vmicStatus = data.status || null;
        renderVirtualMicUI();
        showToast(t("vmicCreated"));
      } catch (err) {
        showToast(err.message, true);
      }
    });

    // Optional Pro HD Engine session keys
    dom["save-openai-key-btn"].addEventListener("click", () =>
      saveProviderKey("openai", dom["openai-key-input"])
    );
    dom["save-elevenlabs-key-btn"].addEventListener("click", () =>
      saveProviderKey("elevenlabs", dom["elevenlabs-key-input"])
    );

    // Sample phrase chips
    document.querySelectorAll(".chip-btn[data-sample]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.sample;
        dom["text-input"].value = SAMPLES[key] || "";
        updateCharCounter();
        dom["text-input"].focus();
      });
    });

    dom["text-input"].addEventListener("input", updateCharCounter);
    dom["text-input"].addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        synthesizeAndPlay(dom["text-input"].value);
      }
    });

    dom["clear-text-btn"].addEventListener("click", () => {
      dom["text-input"].value = "";
      updateCharCounter();
    });

    dom["stop-audio-btn"].addEventListener("click", () => {
      stopPlayback();
      if (state.isListening) stopListening();
    });

    dom["speak-btn"].addEventListener("click", () => {
      synthesizeAndPlay(dom["text-input"].value);
    });

    dom["play-pause-btn"].addEventListener("click", () => {
      if (!state.currentTake) return;
      if (audioEl.paused) {
        ensurePlaybackAudioGraph();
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

    dom["clear-cache-btn"].addEventListener("click", async () => {
      try {
        await fetch("/api/cache/clear", { method: "POST" });
        showToast(t("cacheCleared"));
      } catch (err) {
        showToast(err.message, true);
      }
    });

    audioEl.addEventListener("play", () => {
      updatePlayPauseIcon(true);
      setSignalState(t("statePlaying"), "is-playing");
    });

    audioEl.addEventListener("pause", () => {
      updatePlayPauseIcon(false);
      if (!state.isListening) setSignalState(t("stateReady"));
    });

    audioEl.addEventListener("ended", () => {
      updatePlayPauseIcon(false);
      dom["audio-scrubber"].value = 0;
      dom["time-current"].textContent = "0:00";
      if (!state.isListening) setSignalState(t("stateReady"));
    });

    audioEl.addEventListener("timeupdate", () => {
      if (audioEl.duration && isFinite(audioEl.duration)) {
        dom["audio-scrubber"].value = Math.round(
          (audioEl.currentTime / audioEl.duration) * 1000
        );
        dom["time-current"].textContent = formatTime(audioEl.currentTime);
        dom["time-total"].textContent = formatTime(audioEl.duration);
      }
    });

    dom["fx-intensity-slider"].addEventListener("input", (e) => {
      const pct = Number(e.target.value);
      state.fxIntensity = pct / 100;
      dom["fx-intensity-val"].textContent = `${pct}%`;
      savePrefs();
    });

    dom["rate-slider"].addEventListener("input", (e) => {
      state.rate = Number(e.target.value);
      dom["rate-val"].textContent = formatSigned(state.rate, "%");
      savePrefs();
    });

    dom["pitch-slider"].addEventListener("input", (e) => {
      state.pitch = Number(e.target.value);
      dom["pitch-val"].textContent = formatSigned(state.pitch, " Hz");
      savePrefs();
    });

    dom["volume-slider"].addEventListener("input", (e) => {
      state.volume = Number(e.target.value);
      dom["volume-val"].textContent = formatSigned(state.volume, "%");
      savePrefs();
    });

    dom["tts-engine-select"].addEventListener("change", (e) => {
      state.ttsEngine = e.target.value;
      savePrefs();
    });

    dom["reset-tuning-btn"].addEventListener("click", () => {
      state.rate = 0;
      state.pitch = 0;
      state.volume = 0;
      state.fxIntensity = 0.78;
      state.ttsEngine = "auto";
      syncControlsFromState();
      savePrefs();
    });

    dom["voice-search-input"].addEventListener("input", (e) => {
      state.voiceQuery = e.target.value;
      if (state.voiceQuery.trim() && (state.localeFilter === "hd" || state.localeFilter === "featured")) {
        state.localeFilter = "all";
        updateLocalePills();
      }
      renderVoiceList();
    });

    dom["locale-filter-pills"].querySelectorAll(".pill-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.localeFilter = btn.dataset.locale;
        updateLocalePills();
        renderVoiceList();
      });
    });

    document.querySelectorAll(".gender-filter-row .mini-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.genderFilter = btn.dataset.gender;
        document.querySelectorAll(".gender-filter-row .mini-pill").forEach((b) => {
          b.classList.toggle("is-active", b === btn);
        });
        renderVoiceList();
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        stopPlayback();
        if (state.isListening) stopListening();
      }
    });
  }

  async function saveProviderKey(provider, inputEl) {
    try {
      const resp = await fetch("/api/providers/key", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider, api_key: inputEl.value.trim() }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.detail || `HTTP ${resp.status}`);
      inputEl.value = "";
      const voicesResp = await fetch("/api/voices?refresh=true").then((r) => r.json());
      state.voices = voicesResp.voices || [];
      renderVoiceList();
      showToast(t("providerUpdated"));
    } catch (err) {
      showToast(err.message, true);
    }
  }

  function updateLocalePills() {
    dom["locale-filter-pills"].querySelectorAll(".pill-btn").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.locale === state.localeFilter);
    });
  }

  function updateCharCounter() {
    dom["char-counter"].textContent = `${dom["text-input"].value.length} / 2000`;
  }

  function formatSigned(val, suffix) {
    return `${val >= 0 ? "+" : ""}${val}${suffix}`;
  }

  function formatTime(sec) {
    if (!isFinite(sec) || sec < 0) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, "0")}`;
  }

  function base64ToBlob(b64, mimeType) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    return new Blob([bytes], { type: mimeType });
  }

  function escapeHtml(str) {
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  document.addEventListener("DOMContentLoaded", () => {
    cacheDom();
    bindEvents();
    bootstrap();
  });
})();
