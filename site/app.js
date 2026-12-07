/* VidTrim WASM — 100% Client-Side Video & Audio Studio ($0 COGS) */
(function () {
  "use strict";

  // Owner-approved Stripe Payment Link (shared from AutoBidness A / ClipLocal).
  const PRO_CHECKOUT_URL = "https://buy.stripe.com/8x25kC5YHemrgNLfIA9Zm1F";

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

  let activeMode = defaultMode;
  let currentFile = null;
  let currentDuration = 3;
  let ffmpegInstance = null;
  let ffmpegLoading = false;
  let outputUrl = null;

  const modeTabs = Array.from(root.querySelectorAll("[data-mode]"));
  const modePanels = Array.from(root.querySelectorAll("[data-panel]"));
  const fileInput = document.getElementById("vtFileInput");
  const dropzone = document.getElementById("vtDropzone");
  const sampleBtn = document.getElementById("vtSampleBtn");
  const previewBox = document.getElementById("vtPreviewBox");
  const previewVideo = document.getElementById("vtPreviewVideo");
  const fileMeta = document.getElementById("vtFileMeta");
  const runBtn = document.getElementById("vtRunBtn");
  const targetMbInput = document.getElementById("vtTargetMb");
  const trimStartInput = document.getElementById("vtTrimStart");
  const trimEndInput = document.getElementById("vtTrimEnd");
  const gifFpsInput = document.getElementById("vtGifFps");
  const gifWidthInput = document.getElementById("vtGifWidth");
  const audioModeSelect = document.getElementById("vtAudioMode");
  const estimateBox = document.getElementById("vtEstimateBox");
  const progressWrap = document.getElementById("vtProgressWrap");
  const progressFill = document.getElementById("vtProgressFill");
  const statusText = document.getElementById("vtStatusText");
  const outputBox = document.getElementById("vtOutputBox");
  const outputMeta = document.getElementById("vtOutputMeta");
  const downloadBtn = document.getElementById("vtDownloadBtn");
  const proBtns = Array.from(document.querySelectorAll("[data-open-pro]"));
  const proModal = document.getElementById("vtProModal");
  const closeProBtn = document.getElementById("vtCloseProBtn");
  const proCheckoutBtn = document.getElementById("vtProCheckoutBtn");
  const proNote = document.getElementById("vtProNote");

  if (targetMbInput && !Number.isNaN(defaultPresetMb)) {
    targetMbInput.value = String(defaultPresetMb);
  }

  function formatBytes(bytes) {
    if (!bytes) return "0 B";
    const units = ["B", "KB", "MB", "GB"];
    let i = 0;
    let val = bytes;
    while (val >= 1024 && i < units.length - 1) {
      val /= 1024;
      i += 1;
    }
    return val.toFixed(i === 0 ? 0 : 2) + " " + units[i];
  }

  function setMode(mode) {
    activeMode = mode;
    modeTabs.forEach((t) => t.classList.toggle("active", t.dataset.mode === mode));
    modePanels.forEach((p) => {
      p.style.display = p.dataset.panel === mode ? "flex" : "none";
    });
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
      const mb = Math.max(1, parseFloat(targetMbInput ? targetMbInput.value : "10") || 10);
      const dur = Math.max(1, currentDuration || 3);
      const totalKbps = Math.floor((mb * 8192) / dur);
      const videoKbps = Math.max(120, totalKbps - 96);
      msg = "Target: " + mb + " MB · Est. video bitrate: ~" + videoKbps + " kbps (96 kbps audio) over " + dur.toFixed(1) + "s";
    } else if (activeMode === "trim") {
      const s = parseFloat(trimStartInput ? trimStartInput.value : "0") || 0;
      const e = parseFloat(trimEndInput ? trimEndInput.value : String(currentDuration)) || currentDuration;
      msg = "Trim window: " + s.toFixed(1) + "s → " + e.toFixed(1) + "s (" + Math.max(0.1, e - s).toFixed(1) + "s fast stream copy)";
    } else if (activeMode === "gif") {
      const fps = gifFpsInput ? gifFpsInput.value : "12";
      const w = gifWidthInput ? gifWidthInput.value : "480";
      msg = "GIF output: " + w + "px wide @ " + fps + " fps (palette-optimized in browser)";
    } else {
      const am = audioModeSelect ? audioModeSelect.value : "mute";
      msg = am === "mute"
        ? "Strip audio track without re-encoding video (instant stream copy)."
        : "Extract audio track locally to MP3.";
    }
    if (currentFile.size > 200 * 1024 * 1024 && activeMode !== "trim") {
      msg += " · Large file (" + formatBytes(currentFile.size) + "): full-file re-encoding in browser WASM is slow/memory-bound — we recommend Trim Clip (fast stream copy) first.";
    }
    estimateBox.textContent = msg;
  }

  function loadFile(file) {
    if (!file) return;
    currentFile = file;
    const url = URL.createObjectURL(file);
    previewVideo.src = url;
    previewBox.classList.add("visible");
    outputBox.classList.remove("visible");
    runBtn.disabled = false;

    previewVideo.onloadedmetadata = function () {
      currentDuration = Number.isFinite(previewVideo.duration) && previewVideo.duration > 0 ? previewVideo.duration : 3;
      if (trimStartInput) trimStartInput.value = "0";
      if (trimEndInput) {
        trimEndInput.value = (currentDuration > 60 ? Math.min(currentDuration, 30) : currentDuration).toFixed(1);
      }
      fileMeta.textContent = file.name + " · " + formatBytes(file.size) + " · " + currentDuration.toFixed(1) + "s";
      updateEstimate();
    };
    fileMeta.textContent = file.name + " · " + formatBytes(file.size);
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
      loadFile(sampleFile);
    } catch (err) {
      alert("Sample generator unavailable in this browser: " + err.message);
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
      progressFill.style.width = "12%";
      if (!window.FFmpegWASM) {
        await loadScript(FFMPEG_UMD_URL);
      }
      const { FFmpeg } = window.FFmpegWASM;
      const ffmpeg = new FFmpeg();
      ffmpeg.on("progress", ({ progress }) => {
        const pct = Math.min(99, Math.max(15, Math.round((progress || 0) * 100)));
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

  async function runJob() {
    if (!currentFile) return;
    runBtn.disabled = true;
    progressWrap.classList.add("visible");
    outputBox.classList.remove("visible");
    progressFill.style.width = "5%";
    statusText.textContent = "Initializing local WASM worker...";

    let mounted = false;
    let memfsInput = null;
    let outName = "vidtrim-output.mp4";

    try {
      const ffmpeg = await ensureFFmpeg();
      const inputExt = (currentFile.name.split(".").pop() || "mp4").toLowerCase();
      let inPath = "";

      try {
        try { await ffmpeg.createDir("/input"); } catch (_) {}
        await ffmpeg.mount("WORKERFS", { files: [currentFile] }, "/input");
        mounted = true;
        inPath = "/input/" + currentFile.name;
      } catch (mountErr) {
        if (currentFile.size >= 250 * 1024 * 1024) {
          throw new Error("Large file (" + formatBytes(currentFile.size) + ") requires WORKERFS zero-copy mount, which failed: " + (mountErr && mountErr.message ? mountErr.message : String(mountErr)));
        }
        memfsInput = "input." + inputExt;
        const bytes = new Uint8Array(await currentFile.arrayBuffer());
        await ffmpeg.writeFile(memfsInput, bytes);
        inPath = memfsInput;
      }

      let outMime = "video/mp4";
      let args = [];

      if (activeMode === "compress") {
        const mb = Math.max(1, parseFloat(targetMbInput.value || "10") || 10);
        const dur = Math.max(1, currentDuration || 3);
        const videoKbps = Math.max(120, Math.floor((mb * 8192) / dur) - 96);
        args = ["-i", inPath, "-c:v", "libx264", "-b:v", videoKbps + "k", "-preset", "veryfast", "-c:a", "aac", "-b:a", "96k", outName];
      } else if (activeMode === "trim") {
        const s = Math.max(0, parseFloat(trimStartInput.value || "0") || 0);
        const e = Math.max(s + 0.2, parseFloat(trimEndInput.value || String(currentDuration)) || currentDuration);
        args = ["-ss", String(s), "-to", String(e), "-i", inPath, "-c", "copy", "-avoid_negative_ts", "make_zero", outName];
      } else if (activeMode === "gif") {
        outName = "vidtrim-output.gif";
        outMime = "image/gif";
        const fps = gifFpsInput.value || "12";
        const width = gifWidthInput.value || "480";
        args = ["-i", inPath, "-vf", "fps=" + fps + ",scale=" + width + ":-1:flags=lanczos", outName];
      } else {
        const am = audioModeSelect.value || "mute";
        if (am === "mute") {
          outName = "vidtrim-muted." + inputExt;
          outMime = currentFile.type || "video/mp4";
          args = ["-i", inPath, "-an", "-c:v", "copy", outName];
        } else {
          outName = "vidtrim-audio.mp3";
          outMime = "audio/mpeg";
          args = ["-i", inPath, "-vn", "-acodec", "libmp3lame", "-q:a", "2", outName];
        }
      }

      statusText.textContent = "Running FFmpeg locally (zero server upload)...";
      await ffmpeg.exec(args);
      const data = await ffmpeg.readFile(outName);
      if (outputUrl) URL.revokeObjectURL(outputUrl);
      const blob = new Blob([data.buffer], { type: outMime });
      outputUrl = URL.createObjectURL(blob);

      progressFill.style.width = "100%";
      statusText.textContent = "Done! Processed 100% locally.";
      outputMeta.textContent =
        outName + " · " + formatBytes(blob.size) + " (from " + formatBytes(currentFile.size) + ")";
      downloadBtn.href = outputUrl;
      downloadBtn.download = outName;
      outputBox.classList.add("visible");
    } catch (err) {
      statusText.textContent = "Error: " + (err && err.message ? err.message : String(err));
    } finally {
      if (ffmpegInstance) {
        if (mounted) { try { await ffmpegInstance.unmount("/input"); } catch (_) {} }
        if (memfsInput) { try { await ffmpegInstance.deleteFile(memfsInput); } catch (_) {} }
        try { await ffmpegInstance.deleteFile(outName); } catch (_) {}
      }
      runBtn.disabled = false;
    }
  }

  function openProModal() {
    if (!proModal) return;
    if (PRO_CHECKOUT_URL) {
      proCheckoutBtn.href = PRO_CHECKOUT_URL;
      proCheckoutBtn.style.display = "inline-flex";
      if (proNote) proNote.style.display = "none";
    } else {
      proCheckoutBtn.style.display = "none";
      if (proNote) proNote.style.display = "block";
    }
    proModal.classList.add("open");
  }

  function closeProModal() {
    if (proModal) proModal.classList.remove("open");
  }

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
      if (e.target.files && e.target.files[0]) loadFile(e.target.files[0]);
    });
  }

  if (dropzone) {
    dropzone.addEventListener("dragover", (e) => { e.preventDefault(); dropzone.classList.add("dragover"); });
    dropzone.addEventListener("dragleave", () => dropzone.classList.remove("dragover"));
    dropzone.addEventListener("drop", (e) => {
      e.preventDefault();
      dropzone.classList.remove("dragover");
      if (e.dataTransfer.files && e.dataTransfer.files[0]) loadFile(e.dataTransfer.files[0]);
    });
  }

  if (sampleBtn) sampleBtn.addEventListener("click", generateSampleVideo);
  if (runBtn) runBtn.addEventListener("click", runJob);
  [targetMbInput, trimStartInput, trimEndInput, gifFpsInput, gifWidthInput, audioModeSelect].forEach((el) => {
    if (el) el.addEventListener("input", updateEstimate);
  });

  proBtns.forEach((b) => b.addEventListener("click", openProModal));
  if (closeProBtn) closeProBtn.addEventListener("click", closeProModal);
  if (proModal) {
    proModal.addEventListener("click", (e) => { if (e.target === proModal) closeProModal(); });
  }

  setMode(defaultMode);
})();
