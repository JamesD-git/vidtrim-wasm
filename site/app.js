/* VidTrim WASM — 100% Client-Side Video & Audio Studio ($0 COGS) */
(function () {
  "use strict";

  const Core = window.VidTrimCore;
  if (!Core) {
    console.error("VidTrimCore missing: ensure core.js loads before app.js");
    return;
  }

  const PRO_CHECKOUT_URL = Core.PRO_CHECKOUT_URL;
  const PRO_STORAGE_KEY = "vidtrim_pro_key";

  const APP_BASE_URL = (document.currentScript && document.currentScript.src)
    ? new URL("./", document.currentScript.src).href
    : new URL("./", window.location.href).href;

  const FFMPEG_UMD_URL = new URL("vendor/ffmpeg/ffmpeg.js", APP_BASE_URL).href;
  const FFMPEG_WORKER_URL = new URL("vendor/ffmpeg/814.ffmpeg.js", APP_BASE_URL).href;
  const CORE_JS_URL = "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/esm/ffmpeg-core.js";
  const CORE_WASM_URL = "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/esm/ffmpeg-core.wasm";

  const root = document.getElementById("vidtrim-app");
  if (!root) return;

  const defaultMode = root.dataset.defaultMode || "compress";
  const defaultPresetMb = parseFloat(root.dataset.defaultMb || "10");
  const defaultAudio = root.dataset.defaultAudio || "mute";
  const defaultConvert = root.dataset.defaultConvert || "mp4";

  let activeMode = defaultMode;
  let currentFile = null;
  let batchFiles = [];
  let currentDuration = 3;
  let ffmpegInstance = null;
  let ffmpegLoading = false;
  let previewUrl = null;
  let outputUrls = [];
  let isProActive = false;
  let activeProKey = "";
  let activeLogCollector = null;
  let currentStepIndex = 0;
  let totalStepCount = 1;

  const modeTabs = Array.from(root.querySelectorAll("[data-mode]"));
  const modePanels = Array.from(root.querySelectorAll("[data-panel]"));
  const fileInput = document.getElementById("vtFileInput");
  const dropzone = document.getElementById("vtDropzone");
  const sampleBtn = document.getElementById("vtSampleBtn");
  const previewBox = document.getElementById("vtPreviewBox");
  const previewVideo = document.getElementById("vtPreviewVideo");
  const fileMeta = document.getElementById("vtFileMeta");
  const batchWrap = document.getElementById("vtBatchWrap");
  const batchList = document.getElementById("vtBatchList");
  const runBtn = document.getElementById("vtRunBtn");

  // Compress controls
  const targetMbInput = document.getElementById("vtTargetMb");
  const includeAudioInput = document.getElementById("vtIncludeAudio");
  const maxHeightSelect = document.getElementById("vtMaxHeight");
  const twoPassInput = document.getElementById("vtTwoPass");

  // Trim controls
  const trimStartInput = document.getElementById("vtTrimStart");
  const trimEndInput = document.getElementById("vtTrimEnd");
  const setStartBtn = document.getElementById("vtSetStartBtn");
  const setEndBtn = document.getElementById("vtSetEndBtn");
  const trimReencodeInput = document.getElementById("vtTrimReencode");

  // Convert controls
  const convertFormatSelect = document.getElementById("vtConvertFormat");
  const convertQualitySelect = document.getElementById("vtConvertQuality");

  // GIF controls
  const gifFpsInput = document.getElementById("vtGifFps");
  const gifWidthInput = document.getElementById("vtGifWidth");
  const gifDitherSelect = document.getElementById("vtGifDither");
  const gifPaletteModeSelect = document.getElementById("vtGifPaletteMode");

  // Audio controls
  const audioModeSelect = document.getElementById("vtAudioMode");

  // Status & output
  const estimateBox = document.getElementById("vtEstimateBox");
  const proUpsellHint = document.getElementById("vtProHint");
  const progressWrap = document.getElementById("vtProgressWrap");
  const progressFill = document.getElementById("vtProgressFill");
  const statusText = document.getElementById("vtStatusText");
  const outputBox = document.getElementById("vtOutputBox");
  const outputMeta = document.getElementById("vtOutputMeta");
  const outputSavings = document.getElementById("vtOutputSavings");
  const outputPreview = document.getElementById("vtOutputPreview");
  const downloadBtn = document.getElementById("vtDownloadBtn");
  const batchDownloads = document.getElementById("vtBatchDownloads");

  // Pro Modal controls
  const proBtns = Array.from(document.querySelectorAll("[data-open-pro]"));
  const proModal = document.getElementById("vtProModal");
  const closeProBtn = document.getElementById("vtCloseProBtn");
  const proCheckoutBtn = document.getElementById("vtProCheckoutBtn");
  const proCheckoutHint = document.getElementById("vtProCheckoutHint");
  const proCopyKeyBtn = document.getElementById("vtProCopyKeyBtn");
  const proNote = document.getElementById("vtProNote");
  const proActiveBanner = document.getElementById("vtProActiveBanner");
  const proKeyForm = document.getElementById("vtProKeyForm");
  const proKeyInput = document.getElementById("vtProKeyInput");
  const proKeyFeedback = document.getElementById("vtProKeyFeedback");
  const proDeactivateBtn = document.getElementById("vtProDeactivateBtn");

  if (targetMbInput && !Number.isNaN(defaultPresetMb)) {
    targetMbInput.value = String(defaultPresetMb);
  }
  if (audioModeSelect && defaultAudio) {
    audioModeSelect.value = defaultAudio;
  }
  if (convertFormatSelect && defaultConvert) {
    convertFormatSelect.value = defaultConvert;
  }

  function clearOutputUrls() {
    outputUrls.forEach((u) => {
      try { URL.revokeObjectURL(u); } catch (_) {}
    });
    outputUrls = [];
  }

  function showHint(text) {
    if (!proUpsellHint) return;
    if (!text) {
      proUpsellHint.textContent = "";
      proUpsellHint.style.display = "none";
      return;
    }
    proUpsellHint.textContent = text;
    proUpsellHint.style.display = "block";
  }

  function syncProUI() {
    proBtns.forEach((btn) => {
      if (btn.classList.contains("nav-pro-btn")) {
        btn.textContent = isProActive ? "Pro Active ✓" : "Pro ($15)";
      } else if (btn.dataset.defaultLabel) {
        btn.textContent = isProActive
          ? "Pro Pass Active — 4K, Batch & 2-Pass Unlocked ✓"
          : btn.dataset.defaultLabel;
      }
      btn.classList.toggle("is-pro-active", isProActive);
    });

    if (proActiveBanner) {
      proActiveBanner.style.display = isProActive ? "block" : "none";
      if (isProActive) {
        proActiveBanner.textContent = "Pro Pass Active (" + activeProKey + ") — 4K/Original exports, 2-pass exact-MB targeting, batch queue & custom GIF dithering unlocked.";
      }
    }
    if (proCopyKeyBtn) {
      proCopyKeyBtn.style.display = isProActive ? "inline-flex" : "none";
    }
    if (proDeactivateBtn) {
      proDeactivateBtn.style.display = isProActive ? "inline-flex" : "none";
    }
    if (proCheckoutHint) {
      proCheckoutHint.style.display = !isProActive && PRO_CHECKOUT_URL ? "block" : "none";
    }

    // Unlock / mark Pro controls visually
    root.querySelectorAll("[data-pro-option]").forEach((el) => {
      if (el.tagName === "OPTION") {
        if (!el.dataset.origText) el.dataset.origText = el.textContent;
        el.textContent = isProActive
          ? el.dataset.origText.replace(/\s*\(Pro\)$/, "")
          : el.dataset.origText;
      }
    });
  }

  function initProState() {
    let unlockedFromUrl = false;
    try {
      const params = new URLSearchParams(window.location.search);
      let urlKey = params.get("pro");
      let fromHash = false;
      if (!urlKey && window.location.hash) {
        const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
        urlKey = hashParams.get("pro");
        fromHash = Boolean(urlKey);
      }
      if (urlKey) {
        const res = Core.validateProKey(urlKey);
        if (res.valid) {
          isProActive = true;
          activeProKey = res.normalized;
          unlockedFromUrl = true;
          try { localStorage.setItem(PRO_STORAGE_KEY, res.normalized); } catch (_) {}
          if (fromHash) {
            window.history.replaceState({}, "", window.location.pathname + window.location.search);
          } else {
            params.delete("pro");
            const cleanQuery = params.toString();
            const nextUrl = window.location.pathname + (cleanQuery ? "?" + cleanQuery : "") + window.location.hash;
            window.history.replaceState({}, "", nextUrl);
          }
        }
      }
      if (!isProActive) {
        const saved = localStorage.getItem(PRO_STORAGE_KEY);
        if (saved) {
          const res = Core.validateProKey(saved);
          if (res.valid) {
            isProActive = true;
            activeProKey = res.normalized;
          } else {
            localStorage.removeItem(PRO_STORAGE_KEY);
          }
        }
      }
    } catch (_) {}
    syncProUI();
    if (unlockedFromUrl) {
      openProModal();
      if (proKeyFeedback) {
        proKeyFeedback.textContent = "Payment confirmed — your VidTrim Pro Pass (" + activeProKey + ") is active in this browser! Copy your key above to save a backup.";
        proKeyFeedback.className = "key-feedback ok";
      }
    }
  }

  function enforceFreeSelectionOrHint(control, isProChoice, label) {
    if (isProActive || !isProChoice) {
      showHint("");
      return false;
    }
    showHint(label + " requires VidTrim Pro ($15 one-time). Using Free 720p setting — click Unlock Pro to activate.");
    return true;
  }

  function setMode(mode) {
    activeMode = mode;
    modeTabs.forEach((t) => {
      const active = t.dataset.mode === mode;
      t.classList.toggle("active", active);
      t.setAttribute("aria-selected", active ? "true" : "false");
    });
    modePanels.forEach((p) => {
      p.style.display = p.dataset.panel === mode ? "flex" : "none";
    });
    if (runBtn) {
      const labelMap = {
        compress: "Compress Video Locally",
        trim: "Trim Clip Locally",
        convert: "Convert Video Locally",
        gif: "Create GIF Locally",
        audio: audioModeSelect && audioModeSelect.value === "mp3" ? "Extract MP3 Locally" : "Strip Audio Locally",
      };
      runBtn.textContent = labelMap[mode] || "Process Video Locally";
    }
    updateEstimate();
  }

  function updateEstimate() {
    if (!estimateBox) return;
    if (!currentFile) {
      estimateBox.textContent = "Load a video or click 'Load 3s Sample Video' to preview bitrate & size estimates.";
      return;
    }

    let msg = "";
    if (activeMode === "compress") {
      const mb = Math.max(0.5, parseFloat(targetMbInput ? targetMbInput.value : "10") || 10);
      const includeAudio = includeAudioInput ? includeAudioInput.checked : true;
      const requestedH = maxHeightSelect ? parseInt(maxHeightSelect.value, 10) : 720;
      const effectiveH = isProActive ? requestedH : (requestedH > 0 && requestedH <= 720 ? requestedH : 720);
      const twoPass = isProActive && twoPassInput && twoPassInput.checked;
      const plan = Core.calculateCompressionPlan({
        targetMb: mb,
        durationSec: currentDuration || 3,
        includeAudio,
        maxHeight: effectiveH,
        twoPass,
      });
      const resLabel = effectiveH > 0 ? effectiveH + "p" : "Original";
      const passLabel = twoPass ? " · 2-Pass" : "";
      const audioLabel = includeAudio ? plan.audioKbps + "k AAC" : "Muted";
      msg = "Target: " + plan.targetMb + " MB · Video ~" + plan.videoKbps + " kbps (" + audioLabel + ", " + resLabel + passLabel + ") over " + Core.formatTime(plan.durationSec);
      if (plan.advisory) msg += " · " + plan.advisory;
    } else if (activeMode === "trim") {
      const s = Math.max(0, parseFloat(trimStartInput ? trimStartInput.value : "0") || 0);
      const e = Math.max(s + 0.2, parseFloat(trimEndInput ? trimEndInput.value : String(currentDuration)) || currentDuration);
      const modeLabel = trimReencodeInput && trimReencodeInput.checked ? "frame-accurate MP4 re-encode" : "fast stream copy";
      msg = "Trim window: " + Core.formatTime(s) + " → " + Core.formatTime(e) + " (" + Math.max(0.2, e - s).toFixed(1) + "s, " + modeLabel + ")";
    } else if (activeMode === "convert") {
      const fmt = convertFormatSelect ? convertFormatSelect.value : "mp4";
      const qual = convertQualitySelect ? convertQualitySelect.value : "balanced";
      msg = "Convert locally to " + fmt.toUpperCase() + " (" + qual + " quality preset, zero server upload).";
    } else if (activeMode === "gif") {
      const fps = gifFpsInput ? gifFpsInput.value : "12";
      const w = gifWidthInput ? gifWidthInput.value : "480";
      const dither = isProActive && gifDitherSelect ? gifDitherSelect.value : "bayer";
      msg = "GIF output: " + w + "px wide @ " + fps + " fps (2-stage palettegen + " + dither + " dither)";
    } else {
      const am = audioModeSelect ? audioModeSelect.value : "mute";
      msg = am === "mute"
        ? "Strip audio track without re-encoding video (instant stream copy)."
        : "Extract audio track locally to high-quality VBR MP3.";
    }

    if (batchFiles.length > 1) {
      msg += " · Batch Queue: " + batchFiles.length + " files queued sequentially.";
    } else if (currentFile.size > 200 * 1024 * 1024 && activeMode !== "trim") {
      msg += " · Large file (" + Core.formatBytes(currentFile.size) + "): full re-encoding in WASM can hit browser memory limits — consider Trim Clip first.";
    }
    estimateBox.textContent = msg;
  }

  function renderBatchQueue(statuses) {
    if (!batchWrap || !batchList) return;
    if (batchFiles.length <= 1) {
      batchWrap.style.display = "none";
      batchList.innerHTML = "";
      return;
    }
    batchWrap.style.display = "block";
    batchList.innerHTML = "";
    batchFiles.forEach((f, idx) => {
      const li = document.createElement("li");
      li.className = "batch-item";
      const nameSpan = document.createElement("span");
      nameSpan.textContent = (idx + 1) + ". " + f.name + " (" + Core.formatBytes(f.size) + ")";
      const stSpan = document.createElement("span");
      stSpan.className = "batch-status";
      stSpan.textContent = (statuses && statuses[idx]) ? statuses[idx] : "Queued";
      li.appendChild(nameSpan);
      li.appendChild(stSpan);
      batchList.appendChild(li);
    });
  }

  function readVideoDuration(file) {
    return new Promise((resolve) => {
      const tempUrl = URL.createObjectURL(file);
      const vid = document.createElement("video");
      vid.preload = "metadata";
      vid.muted = true;
      const done = (dur) => {
        try { URL.revokeObjectURL(tempUrl); } catch (_) {}
        resolve(Number.isFinite(dur) && dur > 0 ? dur : 3);
      };
      vid.onloadedmetadata = () => done(vid.duration);
      vid.onerror = () => done(3);
      vid.src = tempUrl;
    });
  }

  function loadFiles(fileList) {
    const files = Array.from(fileList || []).filter(Boolean);
    if (!files.length) return;

    if (files.length > 1 && !isProActive) {
      batchFiles = [files[0]];
      showHint("Multi-file batch queue requires VidTrim Pro ($15 one-time). Loaded first file (" + files[0].name + ") on Free tier.");
    } else {
      batchFiles = files;
      if (files.length > 1) showHint("");
    }

    const primary = batchFiles[0];
    currentFile = primary;
    if (previewUrl) {
      try { URL.revokeObjectURL(previewUrl); } catch (_) {}
    }
    previewUrl = URL.createObjectURL(primary);
    previewVideo.src = previewUrl;
    previewBox.classList.add("visible");
    outputBox.classList.remove("visible");
    clearOutputUrls();
    if (outputPreview) outputPreview.innerHTML = "";
    if (batchDownloads) batchDownloads.innerHTML = "";
    runBtn.disabled = false;

    previewVideo.onloadedmetadata = function () {
      currentDuration = Number.isFinite(previewVideo.duration) && previewVideo.duration > 0 ? previewVideo.duration : 3;
      if (trimStartInput) trimStartInput.value = "0";
      if (trimEndInput) {
        trimEndInput.value = (currentDuration > 60 ? Math.min(currentDuration, 30) : currentDuration).toFixed(1);
      }
      fileMeta.textContent = primary.name + " · " + Core.formatBytes(primary.size) + " · " + Core.formatTime(currentDuration);
      updateEstimate();
    };
    fileMeta.textContent = primary.name + " · " + Core.formatBytes(primary.size);
    renderBatchQueue();
    updateEstimate();
  }

  async function generateSampleVideo() {
    sampleBtn.disabled = true;
    sampleBtn.textContent = "Generating 3s clip...";
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 480;
      canvas.height = 270;
      const ctx = canvas.getContext("2d");
      const stream = canvas.captureStream(24);
      const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp8")
        ? "video/webm;codecs=vp8"
        : "video/webm";
      const recorder = new MediaRecorder(stream, { mimeType });
      const chunks = [];
      recorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) chunks.push(e.data); };

      const done = new Promise((resolve) => {
        recorder.onstop = () => {
          const blob = new Blob(chunks, { type: "video/webm" });
          resolve(new File([blob], "sample-recording-3s.webm", { type: "video/webm" }));
        };
      });

      recorder.start();
      const start = performance.now();
      function draw(now) {
        const elapsed = (now - start) / 1000;
        ctx.fillStyle = "#0b1120";
        ctx.fillRect(0, 0, 480, 270);
        ctx.fillStyle = "#10b981";
        ctx.fillRect(24 + (elapsed / 3) * 340, 110, 90, 44);
        ctx.fillStyle = "#f1f5f9";
        ctx.font = "bold 20px sans-serif";
        ctx.fillText("VidTrim WASM Sample · " + elapsed.toFixed(1) + "s", 24, 52);
        if (elapsed < 3.0) {
          requestAnimationFrame(draw);
        } else {
          recorder.stop();
        }
      }
      requestAnimationFrame(draw);
      const sampleFile = await done;
      loadFiles([sampleFile]);
    } catch (err) {
      statusText.textContent = "Sample generator unavailable in this browser: " + err.message;
      progressWrap.classList.add("visible");
    } finally {
      sampleBtn.disabled = false;
      sampleBtn.textContent = "Load 3s Sample Video";
    }
  }

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = src;
      s.async = true;
      s.onload = resolve;
      s.onerror = () => reject(new Error("Failed to load " + src));
      document.head.appendChild(s);
    });
  }

  async function toBlobUrl(url, mime) {
    const res = await fetch(url);
    if (!res.ok) throw new Error("HTTP " + res.status + " fetching " + url);
    const buf = await res.arrayBuffer();
    return URL.createObjectURL(new Blob([buf], { type: mime }));
  }

  async function ensureFFmpeg() {
    if (ffmpegInstance) return ffmpegInstance;
    if (ffmpegLoading) throw new Error("FFmpeg is already loading...");
    ffmpegLoading = true;
    try {
      statusText.textContent = "Loading FFmpeg.wasm engine (~25 MB, cached by browser)...";
      progressFill.style.width = "10%";
      if (!window.FFmpegWASM) {
        await loadScript(FFMPEG_UMD_URL);
      }
      const { FFmpeg } = window.FFmpegWASM;
      const ffmpeg = new FFmpeg();
      ffmpeg.on("log", ({ message }) => {
        if (activeLogCollector && message) {
          activeLogCollector.push(message);
          if (activeLogCollector.length > 80) activeLogCollector.shift();
        }
      });
      ffmpeg.on("progress", ({ progress }) => {
        const clamped = Math.max(0, Math.min(1, progress || 0));
        const span = 82 / Math.max(1, totalStepCount);
        const pct = Math.min(99, Math.max(12, Math.round(14 + currentStepIndex * span + clamped * span)));
        progressFill.style.width = pct + "%";
        statusText.textContent = "Processing locally in browser: " + pct + "%";
      });
      const coreURL = await toBlobUrl(CORE_JS_URL, "text/javascript");
      const wasmURL = await toBlobUrl(CORE_WASM_URL, "application/wasm");
      await ffmpeg.load({ classWorkerURL: FFMPEG_WORKER_URL, coreURL, wasmURL });
      ffmpegInstance = ffmpeg;
      return ffmpeg;
    } finally {
      ffmpegLoading = false;
    }
  }

  function gatherJobOptions(inPath, inputExt, durationSec) {
    return {
      mode: activeMode,
      inPath,
      inputExt,
      durationSec,
      isPro: isProActive,
      targetMb: targetMbInput ? parseFloat(targetMbInput.value || "10") : 10,
      includeAudio: includeAudioInput ? includeAudioInput.checked : true,
      maxHeight: maxHeightSelect ? parseInt(maxHeightSelect.value, 10) : 720,
      twoPass: Boolean(twoPassInput && twoPassInput.checked),
      trimStart: trimStartInput ? parseFloat(trimStartInput.value || "0") : 0,
      trimEnd: trimEndInput ? parseFloat(trimEndInput.value || String(durationSec)) : durationSec,
      trimReencode: Boolean(trimReencodeInput && trimReencodeInput.checked),
      convertFormat: convertFormatSelect ? convertFormatSelect.value : "mp4",
      convertQuality: convertQualitySelect ? convertQualitySelect.value : "balanced",
      gifFps: gifFpsInput ? gifFpsInput.value : "12",
      gifWidth: gifWidthInput ? gifWidthInput.value : "480",
      gifDither: gifDitherSelect ? gifDitherSelect.value : "bayer",
      gifPaletteMode: gifPaletteModeSelect ? gifPaletteModeSelect.value : "diff",
      audioMode: audioModeSelect ? audioModeSelect.value : "mute",
    };
  }

  async function processSingleFile(ffmpeg, file, durationSec, batchIndex, batchTotal) {
    let mounted = false;
    let memfsInput = null;
    let job = null;
    const inputExt = Core.getExtension(file.name);

    try {
      let inPath = "";
      try {
        try { await ffmpeg.createDir("/input"); } catch (_) {}
        await ffmpeg.mount("WORKERFS", { files: [file] }, "/input");
        mounted = true;
        inPath = "/input/" + file.name;
      } catch (mountErr) {
        if (file.size >= 250 * 1024 * 1024) {
          throw new Error("Large file (" + Core.formatBytes(file.size) + ") requires WORKERFS zero-copy mount, which failed: " + (mountErr && mountErr.message ? mountErr.message : String(mountErr)));
        }
        memfsInput = "input." + inputExt;
        const bytes = new Uint8Array(await file.arrayBuffer());
        await ffmpeg.writeFile(memfsInput, bytes);
        inPath = memfsInput;
      }

      job = Core.buildFfmpegJobs(gatherJobOptions(inPath, inputExt, durationSec));
      totalStepCount = job.steps.length;

      for (let s = 0; s < job.steps.length; s += 1) {
        currentStepIndex = s;
        const step = job.steps[s];
        const prefix = batchTotal > 1 ? "[" + (batchIndex + 1) + "/" + batchTotal + "] " : "";
        statusText.textContent = prefix + step.label + "...";
        activeLogCollector = [];
        const exitCode = await ffmpeg.exec(step.args);
        if (typeof exitCode === "number" && exitCode !== 0) {
          throw new Error(Core.summarizeFFmpegError(activeLogCollector, exitCode));
        }
      }

      const data = await ffmpeg.readFile(job.outName);
      const blob = new Blob([data.buffer], { type: job.outMime });
      const url = URL.createObjectURL(blob);
      outputUrls.push(url);

      const baseName = file.name.replace(/\.[^.]+$/, "") || "video";
      const outExt = Core.getExtension(job.outName);
      const downloadName = baseName + "-" + activeMode + "." + outExt;

      return { blob, url, outName: downloadName, outMime: job.outMime, job };
    } finally {
      activeLogCollector = null;
      if (mounted) { try { await ffmpeg.unmount("/input"); } catch (_) {} }
      if (memfsInput) { try { await ffmpeg.deleteFile(memfsInput); } catch (_) {} }
      if (job) {
        try { await ffmpeg.deleteFile(job.outName); } catch (_) {}
        for (const extra of job.cleanupFiles || []) {
          try { await ffmpeg.deleteFile(extra); } catch (_) {}
        }
      }
    }
  }

  function renderOutputPreview(url, outMime) {
    if (!outputPreview) return;
    outputPreview.innerHTML = "";
    if (outMime.startsWith("image/")) {
      const img = document.createElement("img");
      img.src = url;
      img.alt = "Processed GIF preview";
      outputPreview.appendChild(img);
    } else if (outMime.startsWith("audio/")) {
      const audio = document.createElement("audio");
      audio.src = url;
      audio.controls = true;
      outputPreview.appendChild(audio);
    } else {
      const video = document.createElement("video");
      video.src = url;
      video.controls = true;
      video.playsInline = true;
      outputPreview.appendChild(video);
    }
  }

  function renderSavingsBadge(inputBytes, outputBytes, job) {
    if (!outputSavings) return;
    const pct = inputBytes > 0 ? Math.round(((inputBytes - outputBytes) / inputBytes) * 100) : 0;
    const pctText = pct >= 0 ? "-" + pct + "%" : "+" + Math.abs(pct) + "%";
    let text = Core.formatBytes(inputBytes) + " → " + Core.formatBytes(outputBytes) + " (" + pctText + ")";
    let cls = "savings-badge ok";

    if (job && job.mode === "compress" && job.plan) {
      const limitBytes = job.plan.targetMb * 1024 * 1024;
      if (outputBytes <= limitBytes) {
        text += " · Under " + job.plan.targetMb + " MB limit ✓";
      } else {
        cls = "savings-badge warn";
        text += " · Slightly over " + job.plan.targetMb + " MB — try 2-pass or lower MB by 1";
      }
    }
    outputSavings.className = cls;
    outputSavings.textContent = text;
  }

  async function runJob() {
    if (!currentFile) return;
    runBtn.disabled = true;
    progressWrap.classList.add("visible");
    outputBox.classList.remove("visible");
    clearOutputUrls();
    if (outputPreview) outputPreview.innerHTML = "";
    if (batchDownloads) batchDownloads.innerHTML = "";
    progressFill.style.width = "5%";
    statusText.textContent = "Initializing local WASM worker...";

    try {
      const ffmpeg = await ensureFFmpeg();
      const filesToRun = batchFiles.length > 0 ? batchFiles : [currentFile];
      const statuses = filesToRun.map(() => "Queued");
      renderBatchQueue(statuses);

      let firstResult = null;
      let totalIn = 0;
      let totalOut = 0;

      for (let i = 0; i < filesToRun.length; i += 1) {
        const f = filesToRun[i];
        statuses[i] = "Processing...";
        renderBatchQueue(statuses);

        const dur = i === 0 ? currentDuration : await readVideoDuration(f);
        const res = await processSingleFile(ffmpeg, f, dur, i, filesToRun.length);
        totalIn += f.size;
        totalOut += res.blob.size;
        statuses[i] = "Done (" + Core.formatBytes(res.blob.size) + ")";
        renderBatchQueue(statuses);

        if (!firstResult) firstResult = res;

        if (filesToRun.length > 1 && batchDownloads) {
          const item = document.createElement("div");
          item.className = "batch-download-row";
          const link = document.createElement("a");
          link.className = "btn btn-primary";
          link.href = res.url;
          link.download = res.outName;
          link.textContent = "Download " + res.outName + " (" + Core.formatBytes(res.blob.size) + ")";
          item.appendChild(link);
          batchDownloads.appendChild(item);
        }
      }

      progressFill.style.width = "100%";
      statusText.textContent = filesToRun.length > 1
        ? "Done! Processed " + filesToRun.length + " files 100% locally."
        : "Done! Processed 100% locally.";

      if (firstResult) {
        outputMeta.textContent = filesToRun.length > 1
          ? filesToRun.length + " files exported locally"
          : firstResult.outName + " · " + Core.formatBytes(firstResult.blob.size);
        renderSavingsBadge(totalIn, totalOut, firstResult.job);
        renderOutputPreview(firstResult.url, firstResult.outMime);

        if (filesToRun.length > 1) {
          downloadBtn.style.display = "none";
        } else {
          downloadBtn.style.display = "inline-flex";
          downloadBtn.href = firstResult.url;
          downloadBtn.download = firstResult.outName;
        }
        outputBox.classList.add("visible");
      }
    } catch (err) {
      statusText.textContent = "Error: " + (err && err.message ? err.message : String(err));
    } finally {
      runBtn.disabled = false;
    }
  }

  function openProModal() {
    if (!proModal) return;
    if (PRO_CHECKOUT_URL) {
      proCheckoutBtn.href = PRO_CHECKOUT_URL;
      proCheckoutBtn.style.display = isProActive ? "none" : "inline-flex";
      if (proNote) proNote.style.display = "none";
    } else {
      proCheckoutBtn.style.display = "none";
      if (proNote) proNote.style.display = "block";
    }
    if (proKeyFeedback) {
      proKeyFeedback.textContent = "";
      proKeyFeedback.className = "key-feedback";
    }
    syncProUI();
    proModal.classList.add("open");
  }

  function closeProModal() {
    if (proModal) proModal.classList.remove("open");
  }

  // Event bindings
  modeTabs.forEach((tab) => {
    tab.addEventListener("click", () => setMode(tab.dataset.mode));
  });

  root.querySelectorAll("[data-mb]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (targetMbInput) targetMbInput.value = btn.dataset.mb;
      root.querySelectorAll("[data-mb]").forEach((b) => b.classList.toggle("active", b === btn));
      updateEstimate();
    });
  });

  if (fileInput) {
    fileInput.addEventListener("change", (e) => {
      if (e.target.files && e.target.files.length) loadFiles(e.target.files);
    });
  }

  if (dropzone) {
    dropzone.addEventListener("dragover", (e) => { e.preventDefault(); dropzone.classList.add("dragover"); });
    dropzone.addEventListener("dragleave", () => dropzone.classList.remove("dragover"));
    dropzone.addEventListener("drop", (e) => {
      e.preventDefault();
      dropzone.classList.remove("dragover");
      if (e.dataTransfer.files && e.dataTransfer.files.length) loadFiles(e.dataTransfer.files);
    });
  }

  if (setStartBtn && trimStartInput) {
    setStartBtn.addEventListener("click", () => {
      trimStartInput.value = (previewVideo.currentTime || 0).toFixed(1);
      updateEstimate();
    });
  }
  if (setEndBtn && trimEndInput) {
    setEndBtn.addEventListener("click", () => {
      const t = previewVideo.currentTime > 0 ? previewVideo.currentTime : currentDuration;
      trimEndInput.value = t.toFixed(1);
      updateEstimate();
    });
  }

  if (maxHeightSelect) {
    maxHeightSelect.addEventListener("change", () => {
      const h = parseInt(maxHeightSelect.value, 10);
      if (enforceFreeSelectionOrHint(maxHeightSelect, h === 0 || h > 720, "1080p / 4K / Original resolution")) {
        maxHeightSelect.value = "720";
      }
      updateEstimate();
    });
  }

  if (twoPassInput) {
    twoPassInput.addEventListener("change", () => {
      if (enforceFreeSelectionOrHint(twoPassInput, twoPassInput.checked, "Two-pass exact-MB encoding")) {
        twoPassInput.checked = false;
      }
      updateEstimate();
    });
  }

  if (gifFpsInput) {
    gifFpsInput.addEventListener("change", () => {
      if (enforceFreeSelectionOrHint(gifFpsInput, parseInt(gifFpsInput.value, 10) > 15, "High-FPS (20–24 fps) GIFs")) {
        gifFpsInput.value = "15";
      }
      updateEstimate();
    });
  }

  if (gifWidthInput) {
    gifWidthInput.addEventListener("change", () => {
      if (enforceFreeSelectionOrHint(gifWidthInput, parseInt(gifWidthInput.value, 10) > 720, "960px HD GIFs")) {
        gifWidthInput.value = "720";
      }
      updateEstimate();
    });
  }

  if (gifDitherSelect) {
    gifDitherSelect.addEventListener("change", () => {
      if (enforceFreeSelectionOrHint(gifDitherSelect, gifDitherSelect.value !== "bayer", "Custom GIF dithering")) {
        gifDitherSelect.value = "bayer";
      }
      updateEstimate();
    });
  }

  if (gifPaletteModeSelect) {
    gifPaletteModeSelect.addEventListener("change", () => {
      if (enforceFreeSelectionOrHint(gifPaletteModeSelect, gifPaletteModeSelect.value !== "diff", "Full-frame GIF palette mode")) {
        gifPaletteModeSelect.value = "diff";
      }
      updateEstimate();
    });
  }

  if (audioModeSelect) {
    audioModeSelect.addEventListener("change", () => setMode(activeMode));
  }

  if (sampleBtn) sampleBtn.addEventListener("click", generateSampleVideo);
  if (runBtn) runBtn.addEventListener("click", runJob);

  [
    targetMbInput,
    includeAudioInput,
    trimStartInput,
    trimEndInput,
    trimReencodeInput,
    convertFormatSelect,
    convertQualitySelect,
    gifFpsInput,
    gifWidthInput,
    audioModeSelect,
  ].forEach((el) => {
    if (el) el.addEventListener("input", updateEstimate);
  });

  proBtns.forEach((b) => {
    if (!b.classList.contains("nav-pro-btn")) {
      b.dataset.defaultLabel = b.textContent.trim();
    }
    b.addEventListener("click", openProModal);
  });
  if (closeProBtn) closeProBtn.addEventListener("click", closeProModal);
  if (proModal) {
    proModal.addEventListener("click", (e) => { if (e.target === proModal) closeProModal(); });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && proModal && proModal.classList.contains("open")) {
      closeProModal();
    }
  });

  if (proKeyForm && proKeyInput) {
    proKeyForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const res = Core.validateProKey(proKeyInput.value);
      if (res.valid) {
        isProActive = true;
        activeProKey = res.normalized;
        try { localStorage.setItem(PRO_STORAGE_KEY, res.normalized); } catch (_) {}
        proKeyInput.value = res.normalized;
        if (proKeyFeedback) {
          proKeyFeedback.textContent = "Pro Pass unlocked! All 4K, 2-pass, batch & custom GIF controls are active.";
          proKeyFeedback.className = "key-feedback ok";
        }
        showHint("");
        syncProUI();
        updateEstimate();
      } else if (proKeyFeedback) {
        proKeyFeedback.textContent = res.reason;
        proKeyFeedback.className = "key-feedback err";
      }
    });
  }

  if (proCopyKeyBtn) {
    proCopyKeyBtn.addEventListener("click", async () => {
      if (!activeProKey) return;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(activeProKey);
          if (proKeyFeedback) {
            proKeyFeedback.textContent = "Copied backup key (" + activeProKey + ") to clipboard.";
            proKeyFeedback.className = "key-feedback ok";
          }
        } else if (proKeyInput) {
          proKeyInput.value = activeProKey;
          proKeyInput.select();
        }
      } catch (_) {
        if (proKeyInput) {
          proKeyInput.value = activeProKey;
          proKeyInput.select();
        }
      }
    });
  }

  if (proDeactivateBtn) {
    proDeactivateBtn.addEventListener("click", () => {
      isProActive = false;
      activeProKey = "";
      try { localStorage.removeItem(PRO_STORAGE_KEY); } catch (_) {}
      if (proKeyFeedback) {
        proKeyFeedback.textContent = "Pro key removed from this browser.";
        proKeyFeedback.className = "key-feedback";
      }
      syncProUI();
      updateEstimate();
    });
  }

  initProState();
  setMode(defaultMode);
})();
