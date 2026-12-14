export const PAGES = [
  {
    slug: "",
    navGroup: "compress",
    shortName: "Video Studio Home",
    shortDesc: "Compress, trim, convert & mute locally",
    title: "VidTrim WASM — Zero-Upload Browser Video Compressor & Trimmer",
    description: "Compress video to 8MB, 10MB, or 25MB, trim MP4/WebM clips, convert MOV to MP4, or make GIFs 100% locally in your browser with zero server uploads.",
    eyebrow: "100% Client-Side · Zero Server Uploads",
    h1: "Compress, Trim & Convert Video Privately in Your Browser",
    heroSub: "Hit exact 8MB Discord, 10MB GitHub, 16MB WhatsApp, or 25MB email limits. Your video never leaves your device.",
    defaultMode: "compress",
    defaultMb: 10,
    presetChips: [
      { mb: 8, label: "8 MB (Discord)" },
      { mb: 10, label: "10 MB (GitHub)" },
      { mb: 16, label: "16 MB (WhatsApp)" },
      { mb: 25, label: "25 MB (Email)" },
    ],
    cards: [
      {
        h2: "Why Zero-Upload Processing Matters",
        p: "Cloud video tools require uploading unreleased product demos, bug reproductions, and client recordings to third-party servers. VidTrim WASM runs compiled FFmpeg directly inside a local browser Web Worker, keeping your footage entirely in memory on your own CPU.",
      },
      {
        h2: "Deterministic Target-MB Bitrate Math",
        p: "Instead of guessing quality percentages and repeating exports, enter your exact file ceiling in MB. VidTrim reads your clip duration, reserves safe container and audio overhead, and calculates H.264 target, maxrate, and VBV buffer sizes automatically.",
      },
      {
        h2: "Free Single-File Tools + $15 Lifetime Pro",
        p: "Every core workflow—720p target-MB compression, stream-copy trimming, MOV/WebM conversion, palette-optimized GIFs, and audio removal—is free with zero watermarks or accounts. A $15 one-time Pro Pass unlocks 4K/Original exports, 2-pass bitrate locking, batch queues, and advanced GIF dithering.",
      },
    ],
    specTitle: "Platform Video Upload Limits & Recommended Presets",
    specIntro: "Use these verified upload ceilings to choose the right target MB and resolution before sharing recordings across engineering, chat, or email tools.",
    specHeaders: ["Platform / Channel", "Max File Ceiling", "Recommended Target", "Best Mode / Codec"],
    specRows: [
      ["Discord (Free Tier)", "10 MB (historically 8 MB)", "8 MB preset", "Compress → H.264 MP4 (720p / 480p)"],
      ["GitHub Issues & PRs", "10 MB (Free accounts)", "9–10 MB preset", "Compress MP4 or Palette GIF"],
      ["WhatsApp Video / Doc", "16 MB media limit", "14–16 MB preset", "Compress → H.264 + AAC MP4"],
      ["Gmail & Outlook Email", "25 MB / 20 MB (with Base64)", "16–20 MB preset", "Compress → MP4 (+faststart)"],
      ["Slack / Notion / Jira", "100 MB+ (slow previews)", "10–25 MB preset", "Trim dead air + Compress 720p"],
    ],
    steps: [
      { title: "Drop or Generate a Clip", desc: "Select any MP4, WebM, MOV, or MKV from disk—or click Load 3s Sample Video to test locally right away." },
      { title: "Pick a Platform Preset", desc: "Choose 8 MB, 10 MB, 16 MB, or 25 MB, or switch tabs to Trim, Convert MOV/WebM, Make GIF, or Mute/Extract MP3." },
      { title: "Process & Preview Output", desc: "Run FFmpeg.wasm inside your browser tab, inspect exact output byte savings, preview playback, and download instantly." },
    ],
    faqs: [
      {
        q: "Does VidTrim WASM ever upload my video to a server?",
        a: "No. All static HTML, JavaScript, and WebAssembly files load into your browser, and your video file is mounted directly from disk inside an isolated Web Worker. Zero bytes of media leave your device.",
      },
      {
        q: "Why does VidTrim target ~7,600 kbps-seconds per MB instead of 8,000?",
        a: "MP4 container headers, keyframe spikes, and AAC audio framing add overhead. Leaving a small safety margin ensures a 10 MB preset reliably lands under 10,000,000 bytes (and 10 MiB) on the first pass.",
      },
      {
        q: "How large a file can FFmpeg.wasm handle in a browser?",
        a: "Fast stream-copy trimming and muting use zero-copy WORKERFS mounts and finish in seconds even on multi-hundred-megabyte clips. Full re-encoding of very large (>250 MB) files can hit browser WASM memory caps, so trimming dead air first is recommended.",
      },
      {
        q: "What does the $15 one-time Pro Pass unlock?",
        a: "Pro unlocks 1080p, 4K, and original-resolution exports, two-pass exact-MB encoding for tight bitrate budgets, multi-file sequential batch processing, and custom GIF palette/dithering controls with no recurring subscription.",
      },
    ],
  },
  {
    slug: "compress-video-to-10mb",
    navGroup: "10mb",
    shortName: "Compress to 10MB",
    shortDesc: "Hit GitHub PR & issue 10MB ceilings",
    title: "Compress Video to 10MB Online Without Uploading — VidTrim WASM",
    description: "Shrink MP4, MOV, or WebM screen recordings under 10MB for GitHub pull requests, issues, and release notes locally in your browser. Zero upload wait.",
    eyebrow: "GitHub PR & Issue 10MB Target",
    h1: "Compress Video to 10MB Without Uploading",
    heroSub: "Built for GitHub pull requests, bug reports, and release demos. Shrink screen recordings cleanly under 10 MB directly on your CPU.",
    defaultMode: "compress",
    defaultMb: 10,
    presetChips: [
      { mb: 10, label: "10 MB (GitHub)" },
      { mb: 8, label: "8 MB (Discord)" },
      { mb: 20, label: "20 MB (Email)" },
    ],
    cards: [
      {
        h2: "Why GitHub Rejects Raw Screen Recordings",
        p: "macOS QuickTime and Windows Game Bar record high-framerate Retina pixels at 15–40 Mbps, pushing a 20-second demo past GitHub's 10 MB attachment limit. Downscaling Retina captures to crisp 720p H.264 typically cuts size by 75–90% while keeping terminal text legible.",
      },
      {
        h2: "Mute Silent Demos to Gain Video Sharpness",
        p: "UI bug reports and PR walkthroughs rarely need a microphone track. Unchecking 'Include audio' frees ~96 kbps of bitrate budget and avoids encoding silent audio frames, giving sharp IDE fonts and UI transitions extra bits.",
      },
      {
        h2: "Fast-Start MP4 Streaming for GitHub Comments",
        p: "Every VidTrim MP4 export places the moov atom at the start of the file via -movflags +faststart, so reviewers clicking play inside a GitHub PR comment see the first frame immediately without waiting for full buffering.",
      },
    ],
    specTitle: "10 MB Video Bitrate Budget by Clip Length",
    specIntro: "Approximate H.264 video bitrate allocated inside a 10 MB target budget across typical pull-request demo lengths.",
    specHeaders: ["Clip Duration", "With 96k Audio", "Audio Muted (Recommended for Demos)", "Suggested Resolution"],
    specRows: [
      ["15 seconds", "~4,970 kbps video", "~5,066 kbps video", "720p (or 1080p Pro)"],
      ["30 seconds", "~2,437 kbps video", "~2,533 kbps video", "720p crisp UI text"],
      ["60 seconds", "~1,170 kbps video", "~1,266 kbps video", "720p standard"],
      ["120 seconds", "~569 kbps video", "~633 kbps video", "480p or Trim first"],
      ["240 seconds", "~268 kbps video", "~316 kbps video", "480p + 2-Pass Pro"],
    ],
    steps: [
      { title: "Drop Your Screen Recording", desc: "Load your .mov, .mp4, or .webm capture directly into the browser studio—nothing uploads to any server." },
      { title: "Keep 10 MB & Toggle Audio", desc: "Leave the 10 MB preset active, uncheck audio for silent UI demos, and pick 720p (or 480p for clips over 2 minutes)." },
      { title: "Verify Under 10 MB & Attach", desc: "Check the green savings badge confirming output is under 10 MB, preview text sharpness, and drag into your GitHub PR." },
    ],
    faqs: [
      {
        q: "Does GitHub allow MP4 or MOV files under 10 MB?",
        a: "GitHub supports .mp4, .mov, and .webm in issues and PR comments up to 10 MB on free plans. Exporting to H.264 MP4 with yuv420p pixel format ensures reliable inline playback across Chrome, Firefox, and Safari.",
      },
      {
        q: "What if my recording is 45 seconds and looks blurry at 10 MB?",
        a: "First switch to the Trim Clip tab to cut setup dead air down to the core 15–20 second reproduction, then compress the trimmed clip to 10 MB for dramatically sharper UI text.",
      },
      {
        q: "Why did my QuickTime .mov fail in some web compressors?",
        a: "Many screen recorders output odd pixel widths/heights or 10-bit pixel formats. VidTrim automatically forces even dimensions and standard yuv420p H.264 compatibility.",
      },
      {
        q: "Can I target 9 MB instead of 10 MB for extra safety?",
        a: "Yes—type 9 into the Target File Size input before running, or use Pro Two-Pass mode to lock file size tightly when clips have fast scrolling transitions.",
      },
    ],
  },
  {
    slug: "compress-video-for-discord",
    navGroup: "compress",
    shortName: "Compress for Discord",
    shortDesc: "Fit 8MB & 10MB Nitro-free upload limits",
    title: "Compress Video for Discord (8MB & 10MB Free Limit) — VidTrim WASM",
    description: "Shrink game clips, OBS recordings, and memes under Discord's 8MB or 10MB non-Nitro upload limit locally in your browser without watermarks.",
    eyebrow: "Discord Non-Nitro 8MB / 10MB Preset",
    h1: "Compress Video for Discord Without Nitro or Uploads",
    heroSub: "Pre-configured for Discord's 8 MB / 10 MB non-Nitro file ceiling. Shrink OBS clips and screen captures locally in seconds.",
    defaultMode: "compress",
    defaultMb: 8,
    presetChips: [
      { mb: 8, label: "8 MB (Safe Discord)" },
      { mb: 10, label: "10 MB (Discord Max)" },
      { mb: 5, label: "5 MB (Ultra-Fast)" },
    ],
    cards: [
      {
        h2: "Why 8 MB Is Safer Than 10 MB on Discord",
        p: "While Discord increased basic upload limits to 10 MB in many regions, bots, webhooks, older servers, and decimal-vs-binary byte checks still enforce 8 MB (8,388,608 bytes) or strict 10 MB thresholds. Targeting 8 MB guarantees instant inline embeds everywhere.",
      },
      {
        h2: "Keep Clips Smooth Without Crushing Frame Details",
        p: "For 30–60 second gaming highlights, dropping resolution from 1080p to 720p or 480p and capping audio to 64–96 kbps AAC preserves crisp motion at 8 MB instead of starving 1080p frames into blocky artifacts.",
      },
      {
        h2: "Universal Discord Mobile + Desktop Playback",
        p: "Discord fails to embed clips encoded with High 4:4:4 or 10-bit profiles on iOS and Android. VidTrim forces Baseline/Main-compatible yuv420p H.264 + AAC stereo with faststart metadata so embeds play inline on every device.",
      },
    ],
    specTitle: "Discord Compression Guide by Clip Type",
    specIntro: "Pick the right resolution and audio option inside VidTrim to avoid Discord's 'Your files are too powerful' upload error.",
    specHeaders: ["Clip Scenario", "Target Size", "Resolution Setting", "Tips for Best Quality"],
    specRows: [
      ["10–25s Gaming Clip", "8 MB", "720p", "Keep audio checked; standard single-pass works cleanly"],
      ["30–60s Tutorial / Bug", "8 MB", "720p or 480p", "Trim intro/outro dead air first in Trim tab"],
      ["Silent Meme / Reaction", "8 MB", "480p or 720p", "Uncheck audio to give all bitrate to video"],
      ["60–90s Highlights", "8–10 MB", "480p + 2-Pass", "Use 480p + Pro 2-Pass to prevent high-action spikes"],
    ],
    steps: [
      { title: "Load Your OBS or Phone Clip", desc: "Drag and drop MP4, MKV, MOV, or WebM clips straight into VidTrim—nothing waits on a cloud upload queue." },
      { title: "Select 8 MB or 10 MB Preset", desc: "8 MB defaults automatically on this page; switch resolution to 480p if your clip is longer than 45 seconds." },
      { title: "Preview & Post to Discord", desc: "Confirm the green size check under 8 MB, preview playback inline, download, and drop straight into Discord." },
    ],
    faqs: [
      {
        q: "Does VidTrim add a watermark to free Discord compressions?",
        a: "Never. All free 720p single-file exports are clean MP4s with zero watermarks, zero branding frames, and zero account login.",
      },
      {
        q: "Why does my Discord upload still fail if a tool says '10.0 MB'?",
        a: "Operating systems sometimes display decimal MB (10,000,000 bytes) while platforms check MiB (10,485,760 bytes) or vice versa. Targeting 8 MB avoids rounding traps completely.",
      },
      {
        q: "Can I compress MKV OBS recordings directly for Discord?",
        a: "Yes. Drop your .mkv OBS file directly into Compress mode; VidTrim transcodes H.264 + AAC inside a clean .mp4 container that embeds natively in Discord.",
      },
      {
        q: "How do I compress a 3-minute video down to 8 MB?",
        a: "First trim out idle moments using the Trim Clip tab, then compress at 480p (or mute audio if voice isn't required) so the remaining highlight stays sharp.",
      },
    ],
  },
  {
    slug: "compress-video-for-email",
    navGroup: "compress",
    shortName: "Compress for Email",
    shortDesc: "Stay safely under 25MB Gmail & 20MB Outlook caps",
    title: "Compress Video for Email (25MB Gmail & 20MB Outlook) — VidTrim WASM",
    description: "Shrink client reviews, screen demos, and phone videos under Gmail's 25MB and Outlook's 20MB attachment ceiling locally with zero cloud uploads.",
    eyebrow: "Email Attachment 20MB / 25MB Preset",
    h1: "Compress Video for Email Attachments Privately",
    heroSub: "Stay under Outlook's 20 MB and Gmail's 25 MB attachment limits—including MIME Base64 overhead—without uploading private client footage.",
    defaultMode: "compress",
    defaultMb: 20,
    presetChips: [
      { mb: 20, label: "20 MB (Outlook Safe)" },
      { mb: 25, label: "25 MB (Gmail Max)" },
      { mb: 16, label: "16 MB (Universal Safe)" },
    ],
    cards: [
      {
        h2: "Why Email Attachment Limits Feel Smaller Than 25 MB",
        p: "Email servers encode binary attachments using MIME Base64, inflating a file's transmitted byte weight by roughly 33%. A 20 MB video becomes ~26.6 MB on the wire, which bounces on many Exchange and corporate SMTP relays. Targeting 16–18 MB ensures smooth delivery across both Gmail and Outlook.",
      },
      {
        h2: "Confidential Client & HR Footage Stays Offline",
        p: "Legal walkthroughs, HR interviews, and internal product previews shouldn't sit on ad-supported video upload sites. Because VidTrim runs inside your browser tab, corporate IT and privacy rules remain intact.",
      },
      {
        h2: "Clean Cross-Platform H.264 MP4 Output",
        p: "Recipients on iPhone Mail, Outlook desktop, and Gmail web can all preview standard H.264 + AAC MP4 attachments without installing VLC or codec packs.",
      },
    ],
    specTitle: "Email Provider Attachment Ceilings & Base64 Safety Targets",
    specIntro: "Because SMTP MIME Base64 adds ~33% encoding bloat, pick a VidTrim target slightly below your recipient's advertised limit.",
    specHeaders: ["Email Provider", "Advertised Attachment Cap", "Safe Video Size (Pre-Base64)", "Recommended VidTrim Preset"],
    specRows: [
      ["Gmail (Web & Workspace)", "25 MB total message", "~18.5 MB file", "16 MB or 20 MB"],
      ["Microsoft Outlook / Exchange", "20 MB default", "~15.0 MB file", "16 MB preset"],
      ["Apple Mail (non-Mail Drop)", "20 MB typical ISP", "~15.0 MB file", "16 MB preset"],
      ["Yahoo Mail", "25 MB total", "~18.5 MB file", "20 MB preset"],
    ],
    steps: [
      { title: "Select Your Video Locally", desc: "Drop an iPhone MOV, webcam recording, or desktop MP4 into the studio without uploading to a cloud drive." },
      { title: "Pick 16 MB or 20 MB", desc: "Choose 16 MB for maximum SMTP safety across Outlook/corporate gateways, or 20–25 MB for Gmail-to-Gmail delivery." },
      { title: "Attach & Send Confidently", desc: "Download the fast-start MP4 and attach directly to your email draft without Google Drive permission errors." },
    ],
    faqs: [
      {
        q: "Why does Gmail turn my 24 MB video into a Google Drive link?",
        a: "When Base64 attachment encoding pushes total message payload over 25 MB, Gmail falls back to Drive links. Compressing below 18 MB keeps your video as a direct email attachment.",
      },
      {
        q: "Is 16 MB or 20 MB better when emailing clients?",
        a: "Use 16 MB when emailing corporate domains running Microsoft Exchange or custom spam gateways, since many enforce strict 20 MB encoded limits.",
      },
      {
        q: "Does compressing a vertical iPhone MOV rotate it sideways?",
        a: "No. FFmpeg.wasm respects container display rotation metadata during H.264 transcoding so vertical clips remain upright.",
      },
      {
        q: "Can I batch-compress multiple email clips at once?",
        a: "Yes—activating the $15 one-time Pro Pass enables multi-file sequential batch processing so you can shrink an entire folder of clips in one pass.",
      },
    ],
  },
  {
    slug: "compress-video-for-whatsapp",
    navGroup: "compress",
    shortName: "Compress for WhatsApp",
    shortDesc: "Hit WhatsApp's 16MB native video ceiling",
    title: "Compress Video for WhatsApp (16MB Limit) in Browser — VidTrim WASM",
    description: "Compress large phone videos or desktop screen captures under WhatsApp's 16MB native preview limit locally in your browser without uploading.",
    eyebrow: "WhatsApp 16MB Native Preview Preset",
    h1: "Compress Video for WhatsApp Under 16MB Locally",
    heroSub: "Prevent WhatsApp from aggressively re-crushing or splitting your clip—pre-compress cleanly to 16 MB H.264 MP4 in your browser.",
    defaultMode: "compress",
    defaultMb: 16,
    presetChips: [
      { mb: 16, label: "16 MB (WhatsApp)" },
      { mb: 10, label: "10 MB (Fast Mobile)" },
      { mb: 25, label: "25 MB (Doc Send)" },
    ],
    cards: [
      {
        h2: "Beat WhatsApp's 16 MB Media Re-Encoder",
        p: "Sending an oversized 4K MOV through WhatsApp Desktop forces WhatsApp to either reject the preview or crush quality unpredictably. Pre-encoding to 720p H.264 under 16 MB gives you predictable sharpness and fast mobile sends.",
      },
      {
        h2: "Zero Third-Party Storage of Personal Clips",
        p: "Family videos, medical clips, and private voice notes stay on your own laptop or phone browser instead of lingering in temporary cloud storage buckets.",
      },
      {
        h2: "Instant Audio + Video Sync on Android & iOS",
        p: "Standard 44.1/48 kHz AAC audio and constant yuv420p H.264 frames ensure smooth inline WhatsApp previews across desktop web, iOS, and Android.",
      },
    ],
    specTitle: "WhatsApp Media Limits & Pre-Compression Strategy",
    specIntro: "Target 15–16 MB for native chat video bubbles or trim longer clips before sending over cellular connections.",
    specHeaders: ["WhatsApp Send Mode", "Limit", "VidTrim Target", "Best Use Case"],
    specRows: [
      ["Standard Chat Video", "16 MB", "14–16 MB @ 720p", "Inline chat bubble with instant autoplay preview"],
      ["Low-Data Cellular Share", "16 MB", "8–10 MB @ 480p", "Fast upload on congested 4G/roaming connections"],
      ["WhatsApp Status Clip", "30s / 16 MB", "10–14 MB + Trim", "Trim first to 30s, then compress to 720p"],
      ["Send as Document", "Up to 2 GB", "25–100 MB (Pro 1080p)", "Full-res archive share without chat inline player"],
    ],
    steps: [
      { title: "Add Your Phone or Desktop Clip", desc: "Drop your oversized MP4 or iPhone MOV directly onto the VidTrim studio dropzone." },
      { title: "Use the 16 MB Preset", desc: "Keep 16 MB selected (or choose 10 MB for faster mobile sharing) and verify the estimated bitrate readout." },
      { title: "Download & Drop in WhatsApp Web", desc: "Preview the output video inside your browser, download, and attach to WhatsApp Web or Desktop." },
    ],
    faqs: [
      {
        q: "Why does WhatsApp cut off videos over 16 MB?",
        a: "WhatsApp enforces a 16 MB ceiling for native video chat bubbles on many clients and trims longer videos into segments. Compressing under 16 MB preserves the full clip.",
      },
      {
        q: "Should I trim my clip before compressing for WhatsApp?",
        a: "Yes—if your video is 2+ minutes long, trimming unused edges in the Trim Clip tab gives the remaining clip far higher visual clarity inside 16 MB.",
      },
      {
        q: "Does VidTrim work on WhatsApp Web files like MOV from iPhone?",
        a: "Yes. Drop an iPhone .mov file and Compress mode automatically outputs a compatible .mp4 ready for Android and iPhone recipients.",
      },
      {
        q: "How fast is 16 MB browser compression?",
        a: "A 15–30 second 1080p clip typically encodes to 720p H.264 in 10–25 seconds locally depending on your CPU.",
      },
    ],
  },
  {
    slug: "trim-mp4-in-browser",
    navGroup: "trim",
    shortName: "Trim MP4",
    shortDesc: "Cut start/end clips with instant stream copy",
    title: "Trim MP4 in Browser (No Upload, No Watermark) — VidTrim WASM",
    description: "Cut and trim MP4, WebM, MOV, or MKV clips by exact start and end timestamps in your browser. Zero uploads, zero watermarks, instant stream copy.",
    eyebrow: "Instant Local Trimming",
    h1: "Trim MP4 & Screen Recordings in Your Browser",
    heroSub: "Set exact start and end seconds—or click 'Use Current Time' while previewing—to cut dead air with zero quality loss.",
    defaultMode: "trim",
    defaultMb: 10,
    presetChips: [
      { mb: 10, label: "10 MB (GitHub)" },
      { mb: 8, label: "8 MB (Discord)" },
      { mb: 25, label: "25 MB (Email)" },
    ],
    cards: [
      {
        h2: "Fast Stream Copy Preserves Original Quality & Format",
        p: "By default, VidTrim uses FFmpeg stream copy (-c copy) and preserves your container (MP4 stays MP4, WebM stays WebM, MOV stays MOV). Because frames aren't re-encoded, even 500 MB clips trim in a couple of seconds with zero generation loss.",
      },
      {
        h2: "Need Frame-Accurate Cuts? Toggle MP4 Re-Encode",
        p: "Stream copy snaps to the nearest keyframe (GOP boundary), which can include an extra half-second at the start. Check 'Frame-accurate MP4 re-encode' whenever you need millisecond-exact start cuts.",
      },
      {
        h2: "One-Click Playhead Capture",
        p: "Scrub the local HTML5 video player to the exact moment an animation begins or ends, click 'Use Playhead' for Start or End, and export immediately without typing timestamps manually.",
      },
    ],
    specTitle: "Stream Copy vs. Frame-Accurate Trim Comparison",
    specIntro: "Choose the trimming strategy that fits your clip length, precision needs, and browser RAM.",
    specHeaders: ["Setting", "Fast Stream Copy (Default)", "Frame-Accurate MP4 Re-Encode"],
    specRows: [
      ["Speed", "Near-instant (1–3 seconds)", "Real-time / CPU bound"],
      ["Video Quality", "100% lossless bit-for-bit copy", "Near-lossless H.264 CRF 23"],
      ["Cut Precision", "Snaps to nearest keyframe (~0.5–2s)", "Exact frame at chosen timestamp"],
      ["Output Container", "Preserves MP4, WebM, MOV, or MKV", "Universal H.264 + AAC MP4"],
      ["Best For", "Large files (>150 MB), fast dead-air cuts", "Tight intros, exact loop seams"],
    ],
    steps: [
      { title: "Play & Scrub Your Video", desc: "Load any local MP4, WebM, MOV, or MKV clip and scrub the preview player to find your exact clip boundaries." },
      { title: "Set Start & End Seconds", desc: "Click 'Set Start from Playhead' and 'Set End from Playhead' (or type exact decimal seconds)." },
      { title: "Export Losslessly or Re-Encode", desc: "Click Trim Clip Locally for an instant stream-copied cut, or enable frame-accurate re-encode for strict cuts." },
    ],
    faqs: [
      {
        q: "Why does trimming a WebM or MOV work cleanly now?",
        a: "VidTrim preserves your source container during stream copy instead of forcing WebM/VP8 streams into an MP4 muxer, preventing container mismatch errors.",
      },
      {
        q: "Why did my trimmed video start 1 second earlier than I entered?",
        a: "Fast stream copy seeks to the preceding keyframe so video frames can decode without corruption. Enable 'Frame-accurate MP4 re-encode' if you need an exact frame boundary.",
      },
      {
        q: "Can I trim a 500 MB recording without crashing my browser?",
        a: "Yes—when WORKERFS zero-copy mount is available, stream copy reads only the requested byte range without copying the whole 500 MB file into WASM heap memory.",
      },
      {
        q: "Does trimming remove audio or add watermarks?",
        a: "No. Audio stays intact in sync with video, and exports contain zero watermarks or branding overlays.",
      },
    ],
  },
  {
    slug: "mov-to-mp4-in-browser",
    navGroup: "convert",
    shortName: "MOV to MP4",
    shortDesc: "Convert Apple MOV recordings to universal MP4",
    title: "Convert MOV to MP4 in Browser Without Uploading — VidTrim WASM",
    description: "Convert QuickTime and iPhone .mov recordings into universal H.264 MP4 files 100% locally in your browser with zero uploads or watermarks.",
    eyebrow: "Private QuickTime & iPhone Converter",
    h1: "Convert MOV to MP4 in Your Browser — Zero Uploads",
    heroSub: "Turn macOS QuickTime screen recordings and iPhone .mov clips into lightweight, universally playable H.264 MP4 files locally.",
    defaultMode: "convert",
    defaultConvert: "mp4",
    defaultMb: 10,
    presetChips: [
      { mb: 10, label: "10 MB (GitHub)" },
      { mb: 8, label: "8 MB (Discord)" },
      { mb: 25, label: "25 MB (Email)" },
    ],
    cards: [
      {
        h2: "Fix Windows, Slack & Browser MOV Compatibility",
        p: "macOS QuickTime and iPhone captures often embed ProRes, HEVC, or Apple-specific atom layouts that fail to play inside Windows browsers, Android phones, or Jira tickets. Converting to yuv420p H.264 MP4 makes playback universal.",
      },
      {
        h2: "Keep Proprietary Recordings Off Public Servers",
        p: "Converting company demos, customer calls, or personal iPhone footage on cloud converter sites exposes sensitive media. VidTrim runs FFmpeg inside your browser memory so files never leave your Mac or PC.",
      },
      {
        h2: "Balanced, Small & High-Quality CRF Presets",
        p: "Choose High (CRF 19) for archival clarity, Balanced (CRF 23) for crisp everyday sharing, or Small (CRF 28) when bandwidth matters—or switch to Compress tab to hit an exact MB ceiling.",
      },
    ],
    specTitle: "MOV vs. MP4 Compatibility & Encoding Defaults",
    specIntro: "Why converting QuickTime/iOS .mov files to standard H.264 MP4 solves playback failures across web browsers and Windows.",
    specHeaders: ["Property", "Raw QuickTime / iOS .MOV", "VidTrim Converted .MP4"],
    specRows: [
      ["Video Codec", "HEVC / ProRes / Apple H.264", "Standard H.264 (libx264, yuv420p)"],
      ["Audio Codec", "PCM / ALAC / AAC", "Universal Stereo AAC (128 kbps)"],
      ["Browser Embed Support", "Safari reliable; Windows/Chrome mixed", "Universal across Chrome, Edge, Firefox, Safari"],
      ["Web Streaming Header", "Often trailing moov atom", "Front-loaded moov (+faststart)"],
    ],
    steps: [
      { title: "Drop Your .MOV File", desc: "Choose any QuickTime screen capture or iPhone video directly from Finder or Explorer." },
      { title: "Select MP4 & Quality Preset", desc: "Leave output set to MP4 (H.264 + AAC) and choose Balanced, High, or Small CRF preset." },
      { title: "Convert & Download Locally", desc: "Wait a few seconds for local WASM encoding, preview the MP4 inline, and save to disk." },
    ],
    faqs: [
      {
        q: "Does converting MOV to MP4 upload my file anywhere?",
        a: "No. Conversion executes 100% locally inside your browser tab via FFmpeg.wasm.",
      },
      {
        q: "What if I also need the converted MP4 under 10 MB?",
        a: "Switch to the 'Compress to Target MB' tab instead—it automatically converts your .mov to .mp4 while targeting an exact MB file ceiling.",
      },
      {
        q: "Does VidTrim handle odd screen recording crop dimensions from macOS?",
        a: "Yes. macOS region captures often have odd pixel widths or heights that crash naive H.264 encoders; VidTrim automatically pads/truncates to even dimensions.",
      },
      {
        q: "Can I batch convert multiple MOV files at once?",
        a: "Yes—with the $15 one-time Pro Pass active, you can drop multiple MOV files and VidTrim converts them sequentially with individual download buttons.",
      },
    ],
  },
  {
    slug: "webm-to-mp4-in-browser",
    navGroup: "convert",
    shortName: "WebM to MP4",
    shortDesc: "Convert Chrome/Loom WebM recordings to MP4",
    title: "Convert WebM to MP4 in Browser Without Uploading — VidTrim WASM",
    description: "Convert Chrome, OBS, or browser MediaRecorder .webm videos into compatible H.264 MP4 files 100% locally with zero uploads or watermarks.",
    eyebrow: "Browser & OBS WebM → MP4",
    h1: "Convert WebM to MP4 Locally in Your Browser",
    heroSub: "Turn browser-recorded .webm clips (VP8/VP9 + Opus) into H.264 MP4 files that open cleanly in QuickTime, iOS, PowerPoint, and Premiere.",
    defaultMode: "convert",
    defaultConvert: "mp4",
    defaultMb: 10,
    presetChips: [
      { mb: 10, label: "10 MB (GitHub)" },
      { mb: 8, label: "8 MB (Discord)" },
      { mb: 25, label: "25 MB (Email)" },
    ],
    cards: [
      {
        h2: "Why macOS, iOS & Video Editors Reject WebM",
        p: "Screen recorders built into Chrome extensions, Jitsi, and web apps output .webm files containing VP8/VP9 video and Opus audio—formats Apple QuickTime, iMessage, and many slide decks cannot open natively. Converting to H.264 MP4 solves that instantly.",
      },
      {
        h2: "Fixes Variable Frame Rate MediaRecorder Quirks",
        p: "WebM captures from MediaRecorder frequently use variable timestamps or odd viewport dimensions. VidTrim normalizes pixel format to yuv420p and even dimensions while transcoding to clean fast-start MP4.",
      },
      {
        h2: "Try It Immediately With Our Built-In WebM Sample",
        p: "Click 'Load 3s Sample Video' right above to generate a live browser WebM recording and convert it to MP4 in seconds.",
      },
    ],
    specTitle: "WebM vs. MP4 Conversion Matrix",
    specIntro: "Understand why converting browser-native WebM recordings to MP4 guarantees playback on iPhone, Mac QuickTime, and presentation tools.",
    specHeaders: ["Target Environment", "Raw .WEBM (VP8/VP9)", "VidTrim Converted .MP4"],
    specRows: [
      ["iPhone / iPad Messages", "Usually fails inline preview", "Plays natively inline"],
      ["macOS QuickTime Player", "Unsupported without 3rd-party apps", "Opens natively"],
      ["PowerPoint & Keynote", "Often rejected on insert", "Embeds cleanly"],
      ["Twitter / LinkedIn / Slack", "Mixed transcode errors", "Accepted universally"],
    ],
    steps: [
      { title: "Drop Your .WebM Recording", desc: "Add any Chrome extension, OBS, or meeting WebM capture (or generate the 3s sample WebM)." },
      { title: "Select MP4 Output & Quality", desc: "Convert mode defaults to universal H.264 + AAC MP4—pick Balanced, High, or Small file size." },
      { title: "Preview & Save Your MP4", desc: "Play the converted MP4 right inside the studio output box and download immediately." },
    ],
    faqs: [
      {
        q: "Can I also convert MP4 back to WebM here?",
        a: "Yes—switch the Output Format dropdown inside Convert mode from MP4 to WebM (VP8 + Vorbis) for lightweight web embeds.",
      },
      {
        q: "Why does WebM to MP4 take longer than stream-copy trimming?",
        a: "VP8/VP9 and Opus cannot sit inside a standard compatible MP4 for Apple/Windows players without transcoding to H.264 + AAC, which happens locally on your CPU.",
      },
      {
        q: "Will my audio stay synchronized after converting WebM?",
        a: "Yes. FFmpeg transcodes video and audio streams together into AAC + H.264 with synchronized timestamps.",
      },
      {
        q: "Is there a watermark or daily conversion limit?",
        a: "Zero watermarks and zero daily caps on free 720p single-file conversions.",
      },
    ],
  },
  {
    slug: "video-to-gif",
    navGroup: "gif",
    shortName: "Video to GIF",
    shortDesc: "Two-stage palettegen + Lanczos GIFs for docs",
    title: "Convert Screen Recording & MP4 to GIF in Browser — VidTrim WASM",
    description: "Turn MP4, WebM, or MOV screen recordings into crisp, palette-optimized GIFs for GitHub READMEs, docs, and changelogs 100% locally.",
    eyebrow: "Two-Stage Palettegen + Lanczos GIF",
    h1: "Convert Screen Recordings & Video to GIF Locally",
    heroSub: "Create sharp, lightweight GIFs using genuine FFmpeg palettegen/paletteuse color quantization—zero server uploads.",
    defaultMode: "gif",
    defaultMb: 10,
    presetChips: [
      { mb: 10, label: "10 MB (GitHub)" },
      { mb: 8, label: "8 MB (Discord)" },
      { mb: 25, label: "25 MB (Email)" },
    ],
    cards: [
      {
        h2: "Real Two-Stage Palette Optimization (No Grainy Defaults)",
        p: "Naive FFmpeg GIF exports use a generic 256-color palette that leaves gradients banded and UI text fuzzy. VidTrim executes Lanczos scaling followed by split + palettegen + paletteuse inside one local filtergraph for crisp UI demos.",
      },
      {
        h2: "Tuned FPS & Width Presets for README Speed",
        p: "Pick 10–15 fps and 480–720 px width on the free tier to keep GitHub README and Notion changelog GIFs lightweight—or unlock 20–24 fps, 960 px width, and Sierra/Floyd-Steinberg dithering with Pro.",
      },
      {
        h2: "Zero Exposure for Unreleased Features",
        p: "Recording internal dashboards or upcoming product launches? Generate your documentation GIFs entirely inside your browser without uploading screenshots or clips to third-party servers.",
      },
    ],
    specTitle: "GIF Frame Rate, Width & Dither Tradeoffs",
    specIntro: "Balance crisp developer documentation readability against fast page-load byte weight.",
    specHeaders: ["Preset Choice", "Recommended Width", "Recommended FPS", "Best Use Case"],
    specRows: [
      ["GitHub README Demo", "480–640 px", "12 fps", "Crisp UI cursor movement with compact file size"],
      ["Bug Report Loop", "480 px", "10 fps", "Smallest weight for Slack, Linear, or Jira comments"],
      ["Product Changelog Card", "720 px", "15 fps", "Sharp retina-style UI preview without heavy bloat"],
      ["Pro Smooth Showcase", "960 px (Pro)", "20–24 fps (Pro)", "High-frame animation with Sierra2_4a dithering"],
    ],
    steps: [
      { title: "Load or Trim Your Clip", desc: "Drop your screen recording—if it's over 10 seconds, trim to the key loop first in Trim mode for tiny GIF sizes." },
      { title: "Set Width, FPS & Palette", desc: "Pick 10–15 fps and 480–720 px width (Pro unlocks 20–24 fps, 960 px, and custom dithering modes)." },
      { title: "Inspect Live GIF Preview", desc: "Preview the animated GIF loop directly in the output panel and download in one click." },
    ],
    faqs: [
      {
        q: "Why does VidTrim use stats_mode=diff on GIFs by default?",
        a: "Screen recordings keep most of the UI static while only small regions animate. Diff palette mode prioritizes colors changing between frames, keeping buttons and text super crisp.",
      },
      {
        q: "How do I keep a GIF under 5 MB for documentation?",
        a: "Keep clips to 4–8 seconds, select 480 px width and 10–12 fps. Longer clips are usually much smaller and smoother as a muted MP4 instead.",
      },
      {
        q: "Can I convert a WebM screen capture straight to GIF?",
        a: "Yes—drop any .webm, .mov, or .mp4 directly into Video → GIF mode.",
      },
      {
        q: "Does the exported GIF loop automatically?",
        a: "Yes, every VidTrim GIF passes -loop 0 so it loops continuously in browsers, GitHub READMEs, and Notion.",
      },
    ],
  },
  {
    slug: "remove-audio-from-video",
    navGroup: "audio",
    shortName: "Mute Video",
    shortDesc: "Strip audio losslessly with instant stream copy",
    title: "Remove Audio from Video Offline in Browser — VidTrim WASM",
    description: "Mute MP4, MOV, WebM, or MKV videos instantly without re-encoding video frames, 100% locally in your browser with zero server uploads.",
    eyebrow: "Instant Stream-Copy Mute",
    h1: "Remove Audio from Video Offline — Zero Quality Loss",
    heroSub: "Strip accidental microphone audio or background noise from screen recordings using instant stream copy (-an -c:v copy).",
    defaultMode: "audio",
    defaultAudio: "mute",
    defaultMb: 10,
    presetChips: [
      { mb: 10, label: "10 MB (GitHub)" },
      { mb: 8, label: "8 MB (Discord)" },
      { mb: 25, label: "25 MB (Email)" },
    ],
    cards: [
      {
        h2: "Zero Video Re-Encoding = Zero Quality Loss",
        p: "Most online 'mute video' pages decode and re-encode every video frame just to drop audio. VidTrim passes -an -c:v copy to FFmpeg.wasm, stripping the audio stream in seconds while preserving original pixels bit-for-bit.",
      },
      {
        h2: "Protects Against Embarrassing Mic Leaks",
        p: "Accidentally left your laptop mic unmuted during a bug capture or Zoom clip? Remove the audio track locally before ever attaching the file to Slack, GitHub, or email—nothing leaks to an external server first.",
      },
      {
        h2: "Preserves MP4, MOV, WebM & MKV Containers",
        p: "Muted exports keep your original container extension so MP4 stays MP4, MOV stays MOV, and WebM stays WebM without format surprises.",
      },
    ],
    specTitle: "Mute Video vs. Extract MP3 Actions",
    specIntro: "Choose instant lossless video muting or local MP3 audio extraction inside the same tool.",
    specHeaders: ["Action", "FFmpeg Operation", "Video Re-Encoding?", "Output File"],
    specRows: [
      ["Remove Audio Track (Mute)", "-an -c:v copy", "None (100% lossless)", "vidtrim-muted.<original-ext>"],
      ["Extract Audio as MP3", "-vn -acodec libmp3lame -q:a 2", "Video dropped", "vidtrim-audio.mp3 (~190 kbps VBR)"],
      ["Compress + Mute Audio", "H.264 target MB with -an", "Yes (hits target MB)", "vidtrim-compressed.mp4"],
    ],
    steps: [
      { title: "Load Your Video Locally", desc: "Drop an MP4, MOV, WebM, or MKV recording—nothing uploads off your device." },
      { title: "Keep 'Remove Audio Track' Selected", desc: "Mute mode is pre-selected to strip all audio channels cleanly using video stream copy." },
      { title: "Verify Silence & Download", desc: "Preview the muted video directly in your browser output card and download instantaneously." },
    ],
    faqs: [
      {
        q: "Does removing audio reduce video sharpness or resolution?",
        a: "Not at all. Using -c:v copy copies compressed video packets untouched, preserving 100% of original resolution, frame rate, and sharpness.",
      },
      {
        q: "Does removing audio also reduce file size?",
        a: "Yes—you save the exact size of the stripped audio stream (typically ~1 MB per minute of stereo audio). For bigger size reductions, switch to Compress and uncheck 'Include audio'.",
      },
      {
        q: "What if I want the audio track instead of the video?",
        a: "Switch the Audio Action dropdown to 'Extract Audio as MP3' or visit our dedicated Extract Audio tool.",
      },
      {
        q: "Why is muting so much faster than compressing?",
        a: "Copying existing video packets without running an H.264 encoder takes minimal CPU, so even 100 MB clips finish almost immediately.",
      },
    ],
  },
  {
    slug: "extract-audio-from-video",
    navGroup: "audio",
    shortName: "Extract MP3",
    shortDesc: "Extract crisp VBR MP3 audio locally",
    title: "Extract MP3 Audio from Video in Browser — VidTrim WASM",
    description: "Convert MP4, MOV, WebM, or MKV videos into high-quality VBR MP3 audio tracks 100% locally in your browser. Zero server uploads or signups.",
    eyebrow: "Local Video → MP3 Extractor",
    h1: "Extract MP3 Audio from Video Without Uploading",
    heroSub: "Pull voiceovers, lectures, podcasts, and meeting audio straight out of local video files as clean VBR MP3s—100% client-side.",
    defaultMode: "audio",
    defaultAudio: "mp3",
    defaultMb: 10,
    presetChips: [
      { mb: 10, label: "10 MB (GitHub)" },
      { mb: 8, label: "8 MB (Discord)" },
      { mb: 25, label: "25 MB (Email)" },
    ],
    cards: [
      {
        h2: "High-Quality LAME VBR (-q:a 2) Encoding",
        p: "VidTrim runs FFmpeg's libmp3lame encoder locally at VBR quality level 2 (~170–210 kbps average), producing transparent voice and music MP3s that are compact enough for Whisper transcription or podcast editing.",
      },
      {
        h2: "Keep Sensitive Meetings & Interviews Offline",
        p: "Extracting audio from private interviews, legal recordings, or confidential standups before running local transcription shouldn't require uploading gigabytes of video to random cloud converters.",
      },
      {
        h2: "Zero-Copy Input Mount for Large Video Files",
        p: "Even large MP4 or MKV lectures mount via WORKERFS when supported, reading audio packets directly in your browser without paying upload bandwidth.",
      },
    ],
    specTitle: "Supported Source Videos & MP3 Output Specs",
    specIntro: "Drop any standard browser-readable video format to extract an isolated MP3 audio file locally.",
    specHeaders: ["Source Container", "Typical Audio Stream", "Output Format", "Typical Output Size"],
    specRows: [
      ["MP4 / M4V", "AAC Stereo / Mono", "VBR MP3 (-q:a 2)", "~1.3 MB per minute"],
      ["MOV (QuickTime / iOS)", "AAC / Linear PCM", "VBR MP3 (-q:a 2)", "~1.3 MB per minute"],
      ["WebM (Browser / Meet)", "Opus / Vorbis", "VBR MP3 (-q:a 2)", "~1.3 MB per minute"],
      ["MKV (OBS Recording)", "AAC / MP3 / Opus", "VBR MP3 (-q:a 2)", "~1.3 MB per minute"],
    ],
    steps: [
      { title: "Select Your Video File", desc: "Drop an MP4, MOV, WebM, or MKV recording—zero bytes leave your machine." },
      { title: "Confirm 'Extract Audio as MP3'", desc: "This page opens directly in MP3 extraction mode; click Extract MP3 Locally." },
      { title: "Listen & Download MP3", desc: "Play back the extracted MP3 right inside the built-in audio player and download in one click." },
    ],
    faqs: [
      {
        q: "What happens if my video doesn't have an audio track?",
        a: "VidTrim detects missing audio streams cleanly and notifies you immediately instead of hanging with a cryptic worker error.",
      },
      {
        q: "Why VBR -q:a 2 instead of fixed 128 kbps?",
        a: "LAME VBR -q:a 2 allocates extra bits to complex speech/music transients and fewer bits to silence, yielding cleaner audio at smaller file sizes.",
      },
      {
        q: "Is the extracted MP3 compatible with Whisper, Descript, and phones?",
        a: "Yes. Standard MPEG-1 Layer 3 (.mp3) files open in virtually every transcription engine, DAW, mobile phone, and web player.",
      },
      {
        q: "Can I extract MP3s from multiple recordings in one batch?",
        a: "Yes—activating the $15 one-time Pro Pass lets you queue multiple videos and download each extracted MP3 locally.",
      },
    ],
  },
];
