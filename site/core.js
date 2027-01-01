/* VidTrim WASM Core — Shared Pure Planning, FFmpeg Args, Error & License Logic ($0 COGS) */
(function (root) {
  "use strict";

  // VidTrim's own Stripe Payment Link (VidTrim WASM Pro Pass, $15).
  const PRO_CHECKOUT_URL = "https://buy.stripe.com/fZu9ASaeX0vBapn8g89Zm1I";
  const SITE_BASE_URL = "https://jamesd-git.github.io/vidtrim-wasm/";
  const SAFE_KBITS_PER_MB = 7600;
  const PRO_KEY_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const SAFE_STREAM_COPY_EXTS = new Set(["mp4", "m4v", "mov", "webm", "mkv"]);
  const MIME_BY_EXT = {
    mp4: "video/mp4",
    m4v: "video/mp4",
    webm: "video/webm",
    mov: "video/quicktime",
    mkv: "video/x-matroska",
    gif: "image/gif",
    mp3: "audio/mpeg",
  };

  function formatBytes(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
    const units = ["B", "KB", "MB", "GB"];
    let idx = 0;
    let val = bytes;
    while (val >= 1024 && idx < units.length - 1) {
      val /= 1024;
      idx += 1;
    }
    return val.toFixed(idx === 0 ? 0 : 2) + " " + units[idx];
  }

  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return "0.0s";
    if (seconds < 60) return seconds.toFixed(1) + "s";
    const mins = Math.floor(seconds / 60);
    const rem = seconds - mins * 60;
    const pad = rem < 10 ? "0" : "";
    return mins + ":" + pad + rem.toFixed(1);
  }

  function getExtension(filename) {
    if (!filename || typeof filename !== "string") return "mp4";
    const base = filename.split("/").pop().split("\\").pop();
    const dot = base.lastIndexOf(".");
    if (dot <= 0 || dot === base.length - 1) return "mp4";
    const ext = base.slice(dot + 1).toLowerCase().replace(/[^a-z0-9]/g, "");
    return ext || "mp4";
  }

  function getMimeForExt(ext) {
    const clean = String(ext || "mp4").toLowerCase();
    return MIME_BY_EXT[clean] || "application/octet-stream";
  }

  function computeProChecksum(payload8) {
    const clean = String(payload8 || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (clean.length !== 8) {
      throw new Error("Payload must be exactly 8 alphanumeric characters.");
    }
    for (let i = 0; i < clean.length; i += 1) {
      if (PRO_KEY_ALPHABET.indexOf(clean[i]) === -1) {
        throw new Error("Payload contains characters outside the Pro key alphabet.");
      }
    }
    let h1 = 0x811c9dc5;
    let h2 = 0x9e3779b1;
    const salted = "VTP1:" + clean + ":VIDTRIM";
    for (let i = 0; i < salted.length; i += 1) {
      const code = salted.charCodeAt(i);
      h1 ^= code;
      h1 = Math.imul(h1, 0x01000193) >>> 0;
      h2 = Math.imul(h2 ^ (code + i * 17), 0x85ebca6b) >>> 0;
    }
    const chars = [
      PRO_KEY_ALPHABET[(h1 >>> 0) & 31],
      PRO_KEY_ALPHABET[(h1 >>> 5) & 31],
      PRO_KEY_ALPHABET[(h2 >>> 0) & 31],
      PRO_KEY_ALPHABET[(h2 >>> 7) & 31],
    ];
    return chars.join("");
  }

  function extractProKey(rawInput) {
    if (!rawInput || typeof rawInput !== "string") return "";
    const upper = rawInput.toUpperCase();
    const match = upper.match(/VTP1[\s-]*([A-Z0-9]{4})[\s-]*([A-Z0-9]{4})[\s-]*([A-Z0-9]{4})/);
    if (match) {
      return "VTP1-" + match[1] + "-" + match[2] + "-" + match[3];
    }
    return rawInput.trim();
  }

  function validateProKey(rawKey) {
    if (!rawKey || typeof rawKey !== "string") {
      return { valid: false, normalized: "", reason: "Enter a license key." };
    }
    const candidate = extractProKey(rawKey);
    const stripped = candidate.toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (stripped.length !== 16 || !stripped.startsWith("VTP1")) {
      return {
        valid: false,
        normalized: rawKey.trim().toUpperCase(),
        reason: "Expected format VTP1-XXXX-XXXX-CCCC.",
      };
    }
    const body = stripped.slice(4);
    for (let i = 0; i < body.length; i += 1) {
      if (PRO_KEY_ALPHABET.indexOf(body[i]) === -1) {
        return {
          valid: false,
          normalized: rawKey.trim().toUpperCase(),
          reason: "Key contains invalid characters.",
        };
      }
    }
    const payload8 = body.slice(0, 8);
    const check4 = body.slice(8, 12);
    const expected = computeProChecksum(payload8);
    const normalized = "VTP1-" + payload8.slice(0, 4) + "-" + payload8.slice(4, 8) + "-" + check4;
    if (check4 !== expected) {
      return { valid: false, normalized, reason: "Invalid license key checksum." };
    }
    return { valid: true, normalized, reason: "Pro Pass verified locally." };
  }

  function buildScaleFilter(maxHeight) {
    const h = Number(maxHeight);
    if (!Number.isFinite(h) || h <= 0) {
      return "scale=trunc(iw/2)*2:trunc(ih/2)*2";
    }
    const capped = Math.max(144, Math.round(h));
    return "scale=-2:'min(" + capped + ",ih)',scale=trunc(iw/2)*2:trunc(ih/2)*2";
  }

  function calculateCompressionPlan(opts) {
    const o = opts || {};
    const rawMb = Number(o.targetMb);
    const targetMb = Math.min(500, Math.max(0.5, Number.isFinite(rawMb) ? rawMb : 10));
    const rawDur = Number(o.durationSec);
    const durationSec = Math.max(0.5, Number.isFinite(rawDur) && rawDur > 0 ? rawDur : 3);
    const includeAudio = o.includeAudio !== false;
    const maxHeight = Number.isFinite(Number(o.maxHeight)) ? Number(o.maxHeight) : 720;
    const twoPass = Boolean(o.twoPass);

    const totalKbps = Math.floor((targetMb * SAFE_KBITS_PER_MB) / durationSec);
    let audioKbps = 0;
    if (includeAudio) {
      if (totalKbps < 300) audioKbps = 48;
      else if (totalKbps < 500) audioKbps = 64;
      else audioKbps = 96;
    }
    const videoKbps = Math.max(96, totalKbps - audioKbps);
    const maxrateKbps = Math.round(videoKbps * 1.15);
    const bufsizeKbps = Math.round(videoKbps * 2);
    const estimatedBytes = Math.round(((videoKbps + audioKbps) * durationSec * 1000) / 8);

    let advisory = "";
    if (videoKbps < 220) {
      advisory = "Tight bitrate (" + videoKbps + " kbps) — try muting audio, lowering resolution to 480p, or trimming dead air first.";
    }

    return {
      targetMb,
      durationSec,
      includeAudio,
      maxHeight,
      twoPass,
      totalKbps,
      audioKbps,
      videoKbps,
      maxrateKbps,
      bufsizeKbps,
      estimatedBytes,
      advisory,
    };
  }

  function clampInt(val, fallback, min, max) {
    const n = parseInt(val, 10);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  }

  function buildGifDitherExpr(dither) {
    if (dither === "sierra2_4a") return "sierra2_4a";
    if (dither === "floyd_steinberg") return "floyd_steinberg";
    if (dither === "none") return "none";
    return "bayer:bayer_scale=3";
  }

  function buildFfmpegJobs(opts) {
    const o = opts || {};
    const mode = o.mode || "compress";
    const inPath = o.inPath || "input.mp4";
    const inputExt = getExtension(o.inputExt || inPath);
    const isPro = Boolean(o.isPro);
    const durationSec = Math.max(0.5, Number(o.durationSec) || 3);

    if (mode === "compress") {
      const requestedHeight = Number.isFinite(Number(o.maxHeight)) ? Number(o.maxHeight) : 720;
      const effectiveMaxHeight = isPro
        ? requestedHeight
        : (requestedHeight > 0 && requestedHeight <= 720 ? requestedHeight : 720);

      const requestedFps = Number(o.maxFps) || 0;
      const effectiveMaxFps = requestedFps > 0
        ? (isPro ? Math.min(60, requestedFps) : Math.min(30, requestedFps))
        : 0;

      const effectiveTwoPass = isPro && Boolean(o.twoPass);
      const plan = calculateCompressionPlan({
        targetMb: o.targetMb,
        durationSec,
        includeAudio: o.includeAudio !== false,
        maxHeight: effectiveMaxHeight,
        twoPass: effectiveTwoPass,
      });

      const scaleFilter = buildScaleFilter(effectiveMaxHeight);
      const fpsArgs = effectiveMaxFps > 0 ? ["-r", String(effectiveMaxFps)] : [];
      const audioArgs = plan.includeAudio
        ? ["-c:a", "aac", "-b:a", plan.audioKbps + "k"]
        : ["-an"];
      const outName = "vidtrim-compressed.mp4";

      const commonVideo = [
        "-vf", scaleFilter,
        ...fpsArgs,
        "-c:v", "libx264",
        "-pix_fmt", "yuv420p",
        "-b:v", plan.videoKbps + "k",
        "-maxrate", plan.maxrateKbps + "k",
        "-bufsize", plan.bufsizeKbps + "k",
        "-preset", "veryfast",
      ];

      if (effectiveTwoPass) {
        return {
          mode,
          outName,
          outMime: "video/mp4",
          plan,
          cleanupFiles: ["vt2p-0.log", "vt2p-0.log.mbtree"],
          steps: [
            {
              label: "Pass 1/2 (analyzing bitrate complexity)",
              args: [
                "-y", "-i", inPath,
                ...commonVideo,
                "-pass", "1",
                "-passlogfile", "vt2p",
                "-an",
                "-f", "null", "-",
              ],
            },
            {
              label: "Pass 2/2 (encoding exact-MB MP4)",
              args: [
                "-y", "-i", inPath,
                ...commonVideo,
                "-pass", "2",
                "-passlogfile", "vt2p",
                ...audioArgs,
                "-movflags", "+faststart",
                outName,
              ],
            },
          ],
        };
      }

      return {
        mode,
        outName,
        outMime: "video/mp4",
        plan,
        cleanupFiles: [],
        steps: [
          {
            label: "Compressing video locally",
            args: [
              "-y", "-i", inPath,
              ...commonVideo,
              ...audioArgs,
              "-movflags", "+faststart",
              outName,
            ],
          },
        ],
      };
    }

    if (mode === "trim") {
      const start = Math.max(0, Number(o.trimStart) || 0);
      const rawEnd = Number(o.trimEnd);
      const end = Number.isFinite(rawEnd) && rawEnd > start ? rawEnd : start + 0.5;
      const trimDuration = Math.max(0.2, Number((end - start).toFixed(3)));
      const reencode = Boolean(o.trimReencode);

      if (reencode) {
        const outName = "vidtrim-trimmed.mp4";
        return {
          mode,
          outName,
          outMime: "video/mp4",
          cleanupFiles: [],
          steps: [
            {
              label: "Frame-accurate trimming (re-encoding MP4)",
              args: [
                "-y",
                "-ss", String(start),
                "-i", inPath,
                "-t", String(trimDuration),
                "-vf", buildScaleFilter(isPro ? 0 : 720),
                "-c:v", "libx264",
                "-pix_fmt", "yuv420p",
                "-crf", "23",
                "-preset", "veryfast",
                "-c:a", "aac",
                "-b:a", "128k",
                "-movflags", "+faststart",
                outName,
              ],
            },
          ],
        };
      }

      const safeExt = SAFE_STREAM_COPY_EXTS.has(inputExt) ? inputExt : "mp4";
      const outName = "vidtrim-trimmed." + safeExt;
      const outMime = getMimeForExt(safeExt);
      const mp4Flags = (safeExt === "mp4" || safeExt === "m4v" || safeExt === "mov")
        ? ["-movflags", "+faststart"]
        : [];

      return {
        mode,
        outName,
        outMime,
        cleanupFiles: [],
        steps: [
          {
            label: "Fast stream-copy trimming (" + safeExt.toUpperCase() + ")",
            args: [
              "-y",
              "-ss", String(start),
              "-i", inPath,
              "-t", String(trimDuration),
              "-c", "copy",
              "-avoid_negative_ts", "make_zero",
              ...mp4Flags,
              outName,
            ],
          },
        ],
      };
    }

    if (mode === "convert") {
      const fmt = o.convertFormat === "webm" ? "webm" : "mp4";
      const quality = o.convertQuality || "balanced";
      const requestedHeight = Number.isFinite(Number(o.maxHeight)) ? Number(o.maxHeight) : 720;
      const effectiveMaxHeight = isPro
        ? requestedHeight
        : (requestedHeight > 0 && requestedHeight <= 720 ? requestedHeight : 720);
      const scaleFilter = buildScaleFilter(effectiveMaxHeight);

      if (fmt === "webm") {
        const crf = quality === "high" ? "10" : quality === "small" ? "28" : "18";
        const outName = "vidtrim-converted.webm";
        return {
          mode,
          outName,
          outMime: "video/webm",
          cleanupFiles: [],
          steps: [
            {
              label: "Converting to WebM (VP8 + Vorbis)",
              args: [
                "-y", "-i", inPath,
                "-vf", scaleFilter,
                "-c:v", "libvpx",
                "-crf", crf,
                "-b:v", "1M",
                "-deadline", "realtime",
                "-cpu-used", "4",
                "-c:a", "libvorbis",
                "-q:a", "4",
                outName,
              ],
            },
          ],
        };
      }

      const crf = quality === "high" ? "19" : quality === "small" ? "28" : "23";
      const outName = "vidtrim-converted.mp4";
      return {
        mode,
        outName,
        outMime: "video/mp4",
        cleanupFiles: [],
        steps: [
          {
            label: "Converting to universal MP4 (H.264 + AAC)",
            args: [
              "-y", "-i", inPath,
              "-vf", scaleFilter,
              "-c:v", "libx264",
              "-pix_fmt", "yuv420p",
              "-crf", crf,
              "-preset", "veryfast",
              "-c:a", "aac",
              "-b:a", "128k",
              "-movflags", "+faststart",
              outName,
            ],
          },
        ],
      };
    }

    if (mode === "gif") {
      const fps = clampInt(o.gifFps, 12, 5, isPro ? 24 : 15);
      const width = clampInt(o.gifWidth, 480, 240, isPro ? 960 : 720);
      const dither = isPro ? buildGifDitherExpr(o.gifDither) : "bayer:bayer_scale=3";
      const statsMode = isPro && o.gifPaletteMode === "full" ? "full" : "diff";
      const filterGraph =
        "fps=" + fps +
        ",scale=" + width + ":-1:flags=lanczos," +
        "split[s0][s1];" +
        "[s0]palettegen=stats_mode=" + statsMode + "[p];" +
        "[s1][p]paletteuse=dither=" + dither;
      const outName = "vidtrim-output.gif";
      return {
        mode,
        outName,
        outMime: "image/gif",
        cleanupFiles: [],
        steps: [
          {
            label: "Generating palette-optimized GIF",
            args: [
              "-y", "-i", inPath,
              "-vf", filterGraph,
              "-loop", "0",
              outName,
            ],
          },
        ],
      };
    }

    // mode === "audio"
    const audioMode = o.audioMode === "mp3" ? "mp3" : "mute";
    if (audioMode === "mp3") {
      const outName = "vidtrim-audio.mp3";
      return {
        mode,
        outName,
        outMime: "audio/mpeg",
        cleanupFiles: [],
        steps: [
          {
            label: "Extracting MP3 audio track",
            args: [
              "-y", "-i", inPath,
              "-vn",
              "-acodec", "libmp3lame",
              "-q:a", "2",
              outName,
            ],
          },
        ],
      };
    }

    const safeExt = SAFE_STREAM_COPY_EXTS.has(inputExt) ? inputExt : "mp4";
    const outName = "vidtrim-muted." + safeExt;
    return {
      mode,
      outName,
      outMime: getMimeForExt(safeExt),
      cleanupFiles: [],
      steps: [
        {
          label: "Stripping audio track (stream copy)",
          args: [
            "-y", "-i", inPath,
            "-an",
            "-c:v", "copy",
            outName,
          ],
        },
      ],
    };
  }

  function summarizeFFmpegError(logs, exitCode) {
    const joined = Array.isArray(logs) ? logs.join("\n") : String(logs || "");
    const lower = joined.toLowerCase();

    if (lower.includes("does not contain any stream") || lower.includes("matches no streams")) {
      return "This video has no audio track to extract. Try Mute or Compress with 'Include audio' unchecked.";
    }
    if (lower.includes("cannot allocate memory") || lower.includes("out of memory") || lower.includes("oom")) {
      return "Browser WASM ran out of memory. Try Trim Clip (fast stream copy) or select 480p resolution.";
    }
    if (lower.includes("divisible by 2") || lower.includes("width not divisible")) {
      return "Video dimensions must be even for H.264. Try re-running with Compress or Convert mode.";
    }
    if (lower.includes("could not find tag for codec") || lower.includes("only vp8") || lower.includes("codec not currently supported in container")) {
      return "Fast stream copy cannot mix incompatible container codecs — enable 'Frame-accurate MP4 re-encode' or use Convert mode.";
    }
    if (lower.includes("invalid data found when processing input") || lower.includes("moov atom not found")) {
      return "Could not read video headers (file may be corrupted or an unsupported container).";
    }

    const lines = joined
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter((s) => s && !s.startsWith("frame=") && !s.startsWith("size="));
    const tail = lines.length ? lines[lines.length - 1] : "";
    if (tail) {
      return "FFmpeg exited with code " + exitCode + ": " + tail.slice(0, 180);
    }
    return "FFmpeg processing failed with exit code " + exitCode + ".";
  }

  const api = {
    PRO_CHECKOUT_URL,
    SITE_BASE_URL,
    SAFE_KBITS_PER_MB,
    PRO_KEY_ALPHABET,
    formatBytes,
    formatTime,
    getExtension,
    getMimeForExt,
    computeProChecksum,
    extractProKey,
    validateProKey,
    buildScaleFilter,
    calculateCompressionPlan,
    buildFfmpegJobs,
    summarizeFFmpegError,
  };

  root.VidTrimCore = api;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : window);
