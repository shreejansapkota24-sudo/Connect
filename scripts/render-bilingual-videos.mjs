/**
 * Renders two broadcast-grade promotional commercial videos (English & Nepali)
 * synced to the user's ElevenLabs studio voiceovers (storage/tts/elevenlabs-en.mp3 & elevenlabs-ne.mp3).
 *
 * Features:
 *  - Millisecond-accurate scene transitions matched to exact ElevenLabs speech pauses (ZERO truncation)
 *  - Real full-bleed Nepal photography with smooth Ken Burns zoom/pan & cinematic lighting
 *  - After Effects–style diagonal brand wipe & smooth slide transitions
 *  - Spring-eased Connect logo reveal, real app screenshots in sleek phone frames, animated chat & quote pop,
 *    pulsing Verified Shield checklist, real official payment logos (eSewa, Khalti, Fonepay, IME Pay, Visa, Mastercard)
 *  - Warm uplifting commercial background music (C -> G -> Am -> F progression with gentle shimmer),
 *    cleanly mixed underneath the ElevenLabs narration with a smooth 3s ending fade-out
 *  - Auto-generated frame-accurate WebVTT captions (captions.en.vtt & captions.ne.vtt) & posters
 */
import { mkdir, readFile, stat, writeFile } from "fs/promises";
import { spawn } from "child_process";
import path from "path";
import sharp from "sharp";
import ffmpegPath from "ffmpeg-static";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "public", "video");
const TTS_DIR = path.join(ROOT, "storage", "tts");

const FPS = 30;
const W = 1280;
const H = 720;

const ORANGE = "#F25400";
const ORANGE_GLOW = "#FF7A2F";
const ORANGE_SOFT = "#FEF2EB";
const BG = "#FFFFFF";
const BG_WARM = "#FAF7F2";
const NAVY = "#0F223D";
const NAVY_DEEP = "#071120";
const SLATE = "#57534E";
const BORDER = "#E7E5E4";

const LEAD_IN = 0.5; // 0.5s warm musical breath before narration starts
const OUTRO_TAIL = 3.0; // 3.0s lingering commercial finale + music fade-out

const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t), 3);
const easeOutQuart = (t) => 1 - Math.pow(1 - clamp(t), 4);
const easeInOutCubic = (t) => {
  const x = clamp(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
const easeOutBack = (t) => {
  const x = clamp(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
const esc = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * Exact millisecond pause boundaries detected from storage/tts/elevenlabs-en.mp3 & elevenlabs-ne.mp3
 * via ffmpeg silencedetect + audio transcript verification.
 * Each array holds the 12 scene START timestamps in the original audio (seconds),
 * plus `stayTunedOffset` (seconds into Scene 11 when the speaker says "Stay tuned!" / "सँगै रहनुहोला!").
 */
const AUDIO_CUE_MAP = {
  en: {
    file: "elevenlabs-en.mp3",
    // Audio duration: 99.97s
    starts: [0.0, 5.37, 11.34, 16.89, 26.87, 34.76, 40.86, 51.39, 59.77, 71.22, 78.02, 89.62],
    stayTunedAt: 3.9,
  },
  ne: {
    file: "elevenlabs-ne.mp3",
    // Audio duration: 113.08s
    starts: [0.0, 5.49, 11.34, 18.96, 30.47, 39.33, 46.64, 57.49, 66.36, 77.4, 87.51, 101.81],
    stayTunedAt: 3.55,
  },
};

// Scenes where a sleek diagonal orange/navy promo wipe plays at the start
const WIPE_SCENES = new Set([2, 3, 4, 10, 11]);

const COPY = {
  en: {
    font: "Segoe UI, Inter, Arial, sans-serif",
    s0Eyebrow: "EXPLORE NEPAL",
    s0Line1: "Every trail, temple & valley",
    s0Line2: "has a story waiting to be told.",
    s1A: "Finding a guide you can trust",
    s1B: "shouldn't feel like guesswork.",
    s1Cards: [
      { title: "Unverified Profiles", sub: "No ID or licence check" },
      { title: "Unclear Pricing", sub: "Hidden agency markups" },
      { title: "No Trip Record", sub: "Zero in-app protection" },
    ],
    s2Eyebrow: "MEET NEPAL'S GUIDE MARKETPLACE",
    s2Tag: "Explore Nepal with a local you can truly trust.",
    s3Title: "Two focused apps. One trusted platform.",
    s3User: "Connect User",
    s3UserSub: "For Travellers",
    s3UserLines: ["Verified local guides", "Direct chat & fair quotes", "Secure in-app booking"],
    s3Guide: "Connect Guide",
    s3GuideSub: "For Local Guides",
    s3GuideLines: ["Verified ID & licence", "Set your own daily rates", "Earn on your own schedule"],
    traveller: "FOR TRAVELLERS",
    s4T1: "Download Connect User",
    s4T2: "Sign up in under a minute.",
    s4Sub: "Available in English & नेपाली · Android & iOS",
    s4Status: "Account Ready ✓",
    s5T1: "Browse by destination,",
    s5T2: "language & real ratings.",
    s5Sub: "Kathmandu · Pokhara · Chitwan · Everest · Annapurna",
    s6T1: "Verified badge, real ID",
    s6T2: "& honest traveller reviews.",
    s6Sub: "Our team manually checks every ID and licence before launch.",
    s6Checks: ["Government ID Verified", "Official Guide Licence Checked", "Approved by Connect Team"],
    s7T1: "Message directly in-app",
    s7T2: "& agree a clear, fair price.",
    s7Sub: "Shape your itinerary together — zero middlemen.",
    s8T1: "Confirm your booking",
    s8T2: "securely inside the app.",
    s8Sub: "Trusted Nepali wallets & international cards supported.",
    s8Conf: "Booking Confirmed",
    s9T1: "Enjoy every moment,",
    s9T2: "then share an honest review.",
    s9Sub: "Your real feedback guides the next traveller.",
    guideTag: "FOR LOCAL GUIDES",
    s10T1: "Turn local knowledge",
    s10T2: "into independent income.",
    s10Sub: "Verified guides keep full control of their tours, rates, and schedule.",
    s10Steps: ["Download Guide App", "Submit Documents", "Team Verifies You", "Set Rates & Earn"],
    s11Headline: "Stay tuned! Our app is coming soon.",
    s11Sub: "We're working hard to bring you an amazing experience!",
    captions: [
      "Every trail, temple, and valley in Nepal has a story waiting to be told.",
      "Finding a local guide you can genuinely trust shouldn't feel like guesswork.",
      "Meet Connect — explore Nepal with a local you can truly trust.",
      "Two simple apps: Connect User for travellers, and Connect Guide for local guides.",
      "Step 1: Download Connect User and set up your account in under a minute.",
      "Step 2: Browse guides by destination, spoken language, and real traveller ratings.",
      "Step 3: Check every guide's verified badge, credentials, and honest reviews.",
      "Step 4: Message your guide in-app, plan your itinerary, and agree a clear, fair price.",
      "Step 5: Confirm securely in-app with eSewa, Khalti, Fonepay, IME Pay, or cards.",
      "Step 6: Enjoy every moment of your journey, then leave an honest review.",
      "For local guides: Submit documents, get verified, set your rates, and earn.",
      "Stay tuned! Our app is coming soon. We're working hard to bring you an amazing experience!",
    ],
  },
  ne: {
    font: "Nirmala UI, Mangal, sans-serif",
    s0Eyebrow: "नेपाल घुमौं",
    s0Line1: "नेपालको हरेक गल्ली, पहाड र हिमालमा",
    s0Line2: "आफ्नै सुन्दर कथा लुकेको छ।",
    s1A: "साँच्चै भरपर्दो स्थानीय गाइड भेट्टाउन",
    s1B: "सधैं सजिलो हुँदैन।",
    s1Cards: [
      { title: "अप्रमाणित प्रोफाइल", sub: "कागजात जाँच नभएको" },
      { title: "अस्पष्ट मूल्य", sub: "बिचौलिया र अतिरिक्त शुल्क" },
      { title: "सुरक्षाको अभाव", sub: "स्पष्ट यात्रा अभिलेख नहुने" },
    ],
    s2Eyebrow: "नेपालको भरपर्दो गाइड प्लेटफर्म",
    s2Tag: "भरपर्दो स्थानीय गाइडसँगै ढुक्क भएर नेपाल घुम्नुहोस्।",
    s3Title: "दुईवटा सहज एप, एउटै भरपर्दो प्लेटफर्म",
    s3User: "Connect User",
    s3UserSub: "यात्रुका लागि",
    s3UserLines: ["प्रमाणित स्थानीय गाइड", "सिधै च्याट र उचित मूल्य", "एपभित्रै सुरक्षित बुकिङ"],
    s3Guide: "Connect Guide",
    s3GuideSub: "स्थानीय गाइडका लागि",
    s3GuideLines: ["परिचय र इजाजतपत्र जाँच", "आफ्नै टुर मूल्य तोक्नुहोस्", "स्वतन्त्र रूपमा कमाउनुहोस्"],
    traveller: "यात्रुका लागि",
    s4T1: "Connect User डाउनलोड गरी",
    s4T2: "एक मिनेटमै खाता खोल्नुहोस्।",
    s4Sub: "अंग्रेजी र नेपाली भाषामा · Android र iOS",
    s4Status: "खाता तयार भयो ✓",
    s5T1: "ठाउँ, भाषा र समीक्षा हेरेर",
    s5T2: "उपयुक्त गाइड रोज्नुहोस्।",
    s5Sub: "काठमाडौँ · पोखरा · चितवन · सगरमाथा · अन्नपूर्ण",
    s6T1: "प्रमाणित चिह्न र वास्तविक",
    s6T2: "अनुभव ढुक्क भएर हेर्नुहोस्।",
    s6Sub: "हरेक गाइडको परिचयपत्र र इजाजतपत्र हाम्रो टोलीले जाँच गर्छ।",
    s6Checks: ["सरकारी परिचयपत्र प्रमाणित", "गाइड इजाजतपत्र जाँच", "कनेक्ट टोलीबाट स्वीकृत"],
    s7T1: "एपभित्रै सिधै कुराकानी गरी",
    s7T2: "उचित मूल्य तय गर्नुहोस्।",
    s7Sub: "बिचौलिया बिना यात्रा योजना सँगै मिलाउनुहोस्।",
    s8T1: "एपभित्रै सुरक्षित रूपमा",
    s8T2: "बुकिङ पक्का गर्नुहोस्।",
    s8Sub: "इ-सेवा, खल्ती, फोनपे, आइएमई पे वा कार्डबाट सहज भुक्तानी।",
    s8Conf: "बुकिङ पक्का भयो",
    s9T1: "यात्राको भरपुर आनन्द लिनुहोस्,",
    s9T2: "अनि इमानदार अनुभव सेयर गर्नुहोस्।",
    s9Sub: "तपाईंको समीक्षाले अरू यात्रुलाई सही रोजाइमा मद्दत गर्छ।",
    guideTag: "स्थानीय गाइडका लागि",
    s10T1: "आफ्नो स्थानीय ज्ञानलाई",
    s10T2: "स्वतन्त्र कमाइमा बदल्नुहोस्।",
    s10Sub: "प्रमाणित गाइडले आफ्नै टुर, आफ्नै मूल्य र समय छान्न सक्छन्।",
    s10Steps: ["Guide एप डाउनलोड", "कागजात पठाउनुहोस्", "टोली प्रमाणीकरण", "मूल्य तोकी कमाउनुहोस्"],
    s11Headline: "सँगै रहनुहोला! हाम्रो एप छिट्टै आउँदैछ।",
    s11Sub: "तपाईंलाई एउटा उत्कृष्ट अनुभव दिन हामी निरन्तर मिहिनेत गरिरहेका छौं!",
    captions: [
      "नेपालको हरेक गल्ली, पहाड र हिमालमा आफ्नै सुन्दर कथा लुकेको छ।",
      "तर घुम्न आउँदा साँच्चै भरपर्दो स्थानीय गाइड भेट्टाउन सधैं सजिलो हुँदैन।",
      "त्यही समाधान लिएर आएको छ, कनेक्ट — भरपर्दो स्थानीयसँगै नेपाल घुम्नुहोस्।",
      "यात्रुका लागि कनेक्ट युजर, र स्थानीय गाइडका लागि कनेक्ट गाइड।",
      "चरण १: कनेक्ट युजर डाउनलोड गरी एक मिनेटमै खाता खोल्नुहोस्।",
      "चरण २: ठाउँ, भाषा र अरू यात्रुको समीक्षा हेरेर उपयुक्त गाइड रोज्नुहोस्।",
      "चरण ३: हाम्रो टोलीले जाँचेको प्रमाणित चिह्न र वास्तविक अनुभव हेर्नुहोस्।",
      "चरण ४: गाइडसँग एपभित्रै कुराकानी गरी उचित मूल्य तय गर्नुहोस्।",
      "चरण ५: इ-सेवा, खल्ती, फोनपे, आइएमई पे वा कार्डबाट एपभित्रै बुकिङ पक्का गर्नुहोस्।",
      "चरण ६: यात्राको आनन्द लिनुहोस् र आफ्नो इमानदार अनुभव सेयर गर्नुहोस्।",
      "गाइडका लागि: कागजात पठाई प्रमाणित हुनुहोस्, आफ्नै मूल्य तोकी कमाउनुहोस्।",
      "सँगै रहनुहोला! हाम्रो एप छिट्टै आउँदैछ। उत्कृष्ट अनुभव दिन हामी मिहिनेत गरिरहेका छौं!",
    ],
  },
};

function runFfmpeg(args) {
  return new Promise((resolve, reject) => {
    const p = spawn(ffmpegPath, args, { stdio: ["ignore", "pipe", "pipe"] });
    let err = "";
    p.stderr.on("data", (d) => (err += d.toString()));
    p.on("close", (code) =>
      code === 0 ? resolve(err) : reject(new Error(`ffmpeg exited ${code}: ${err.slice(-700)}`)),
    );
  });
}

function probeDuration(filePath) {
  return new Promise((resolve, reject) => {
    const p = spawn(ffmpegPath, ["-i", filePath], { stdio: ["ignore", "pipe", "pipe"] });
    let err = "";
    p.stderr.on("data", (d) => (err += d.toString()));
    p.on("close", () => {
      const m = /Duration:\s*(\d+):(\d+):(\d+\.\d+)/.exec(err);
      if (!m) return reject(new Error(`Could not probe duration for ${filePath}`));
      resolve(Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]));
    });
  });
}

function fmtVttTime(s) {
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = (s % 60).toFixed(3).padStart(6, "0");
  return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${secs}`;
}

async function buildTimeline(lang) {
  const cfg = AUDIO_CUE_MAP[lang];
  const voicePath = path.join(TTS_DIR, cfg.file);
  const voiceDur = await probeDuration(voicePath);
  const totalDurRaw = LEAD_IN + voiceDur + OUTRO_TAIL;
  const totalFrames = Math.ceil(totalDurRaw * FPS);
  const totalDur = totalFrames / FPS;

  const scenes = cfg.starts.map((audioStart, idx) => {
    const start = idx === 0 ? 0 : LEAD_IN + audioStart;
    const end = idx < cfg.starts.length - 1 ? LEAD_IN + cfg.starts[idx + 1] : totalDur;
    const startFrame = Math.round(start * FPS);
    const endFrame = idx < cfg.starts.length - 1 ? Math.round(end * FPS) : totalFrames;
    return {
      idx,
      start: startFrame / FPS,
      end: endFrame / FPS,
      dur: (endFrame - startFrame) / FPS,
      startFrame,
      frames: endFrame - startFrame,
    };
  });

  return { voicePath, voiceDur, scenes, totalFrames, totalDur, stayTunedAt: cfg.stayTunedAt };
}

/**
 * Mixes the untouched ElevenLabs studio voiceover (delayed by LEAD_IN=0.5s, zero trimming!)
 * with an uplifting modern promotional music bed (C -> G -> Am -> F warm pad + subtle harmonic pulse)
 * that stays soft beneath speech and swells slightly during the final 2.8s closing fade-out.
 */
async function buildAudioTrack(lang, timeline) {
  const outAudio = path.join(TTS_DIR, `promo-mix-${lang}.m4a`);
  const d = timeline.totalDur.toFixed(3);
  const leadMs = Math.round(LEAD_IN * 1000);
  const voiceEnd = (LEAD_IN + timeline.voiceDur).toFixed(2);
  const fadeOutStart = Math.max(0, timeline.totalDur - 2.9).toFixed(3);

  // Uplifting commercial pop-ambient progression (C -> G -> Am -> F, 4s per chord)
  // Soft rhythmic pulse + warm octave pad; gently swells after voice finishes before fading out.
  const pulse = `(0.80+0.20*sin(2*PI*1.0*t))`;
  const swell = `(1.0+0.42*between(t,${voiceEnd},${d}))`;
  const bedExpr =
    `${swell}*${pulse}*(` +
    `between(mod(t,16),0,4)*(0.055*sin(2*PI*130.81*t)+0.044*sin(2*PI*261.63*t)+0.036*sin(2*PI*329.63*t)+0.032*sin(2*PI*392.00*t)+0.016*sin(2*PI*523.25*t))+` +
    `between(mod(t,16),4,8)*(0.055*sin(2*PI*98.00*t)+0.044*sin(2*PI*196.00*t)+0.036*sin(2*PI*246.94*t)+0.032*sin(2*PI*293.66*t)+0.016*sin(2*PI*392.00*t))+` +
    `between(mod(t,16),8,12)*(0.055*sin(2*PI*110.00*t)+0.044*sin(2*PI*220.00*t)+0.036*sin(2*PI*261.63*t)+0.032*sin(2*PI*329.63*t)+0.016*sin(2*PI*440.00*t))+` +
    `between(mod(t,16),12,16)*(0.055*sin(2*PI*87.31*t)+0.044*sin(2*PI*174.61*t)+0.036*sin(2*PI*261.63*t)+0.032*sin(2*PI*349.23*t)+0.016*sin(2*PI*440.00*t))` +
    `)`;

  const filter = [
    `[0:a]aresample=44100,aformat=channel_layouts=stereo,adelay=${leadMs}|${leadMs},volume=1.12[voice]`,
    `aevalsrc='${bedExpr}|${bedExpr}':s=44100:d=${d},lowpass=f=760,highpass=f=70,afade=t=in:st=0:d=1.4,afade=t=out:st=${fadeOutStart}:d=2.9,volume=0.28[bed]`,
    `[voice][bed]amix=inputs=2:duration=longest:normalize=0,alimiter=limit=0.94,atrim=0:${d}[out]`,
  ].join(";");

  await runFfmpeg([
    "-y",
    "-i",
    timeline.voicePath,
    "-filter_complex",
    filter,
    "-map",
    "[out]",
    "-c:a",
    "aac",
    "-b:a",
    "160k",
    "-ar",
    "44100",
    "-ac",
    "2",
    "-t",
    d,
    outAudio,
  ]);
  return outAudio;
}

async function writeCaptionsVtt(lang, timeline) {
  const c = COPY[lang];
  const lines = ["WEBVTT", ""];
  for (const sc of timeline.scenes) {
    const start = Math.max(0, sc.idx === 0 ? LEAD_IN : sc.start);
    const end = sc.idx === 11 ? Math.min(timeline.totalDur - 0.5, LEAD_IN + timeline.voiceDur + 0.3) : Math.max(start + 0.5, sc.end - 0.12);
    lines.push(`${sc.idx + 1}`);
    lines.push(`${fmtVttTime(start)} --> ${fmtVttTime(end)}`);
    lines.push(c.captions[sc.idx]);
    lines.push("");
  }
  await writeFile(path.join(OUT_DIR, `captions.${lang}.vtt`), lines.join("\n"), "utf8");
}

function renderFrameSvg(lang, sc, localSec, tTotal, timeline, assets) {
  const c = COPY[lang];
  const idx = sc.idx;
  const localT = clamp(localSec / sc.dur);
  const f = c.font;

  // Smooth kinetic entrance & subtle clean exit
  const enter = easeOutQuart(clamp(localSec / 0.52));
  const enter2 = easeOutCubic(clamp((localSec - 0.18) / 0.52));
  const exit =
    idx === 11
      ? localSec > sc.dur - 1.2
        ? 1 - easeInOutCubic((localSec - (sc.dur - 1.2)) / 1.2)
        : 1
      : localSec > sc.dur - 0.3
        ? 1 - easeInOutCubic((localSec - (sc.dur - 0.3)) / 0.3)
        : 1;
  const op = (enter * exit).toFixed(3);
  const op2 = (enter2 * exit).toFixed(3);
  const rise = Math.round((1 - enter) * 28);
  const rise2 = Math.round((1 - enter2) * 24);

  // Diagonal promotional wipe overlay at the start of major scenes (0.0s -> 0.42s)
  let wipeOverlay = "";
  if (WIPE_SCENES.has(idx) && localSec < 0.44) {
    const wt = easeInOutCubic(localSec / 0.44);
    const xPos = Math.round(-420 + wt * 2120);
    wipeOverlay = `
      <g opacity="${(1 - wt * 0.25).toFixed(2)}">
        <polygon points="${xPos},0 ${xPos + 340},0 ${xPos + 200},${H} ${xPos - 140},${H}" fill="${ORANGE}"/>
        <polygon points="${xPos - 150},0 ${xPos + 20},0 ${xPos - 120},${H} ${xPos - 290},${H}" fill="${NAVY}"/>
      </g>`;
  }

  let bg = BG;
  let dark = false;
  let body = "";
  let defs = `
    <linearGradient id="darkVig" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${NAVY_DEEP}" stop-opacity="0.72"/>
      <stop offset="50%" stop-color="${NAVY}" stop-opacity="0.58"/>
      <stop offset="100%" stop-color="${NAVY_DEEP}" stop-opacity="0.92"/>
    </linearGradient>
    <linearGradient id="leftVig" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${NAVY_DEEP}" stop-opacity="0.96"/>
      <stop offset="56%" stop-color="${NAVY}" stop-opacity="0.88"/>
      <stop offset="100%" stop-color="${NAVY}" stop-opacity="0.22"/>
    </linearGradient>
    <radialGradient id="orangeGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${ORANGE}" stop-opacity="0.38"/>
      <stop offset="65%" stop-color="${ORANGE}" stop-opacity="0.10"/>
      <stop offset="100%" stop-color="${ORANGE}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="brandGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${ORANGE_GLOW}"/>
      <stop offset="100%" stop-color="${ORANGE}"/>
    </linearGradient>
    <clipPath id="phoneClip1"><rect x="0" y="0" width="214" height="390" rx="22"/></clipPath>
    <clipPath id="phoneClip2"><rect x="0" y="0" width="214" height="390" rx="22"/></clipPath>
  `;

  const stepHeader = (label, stepIdx) => {
    const progressW = Math.round((stepIdx / 6) * 144);
    return `
      <g transform="translate(80, 56)" opacity="${op}">
        <rect width="236" height="38" rx="19" fill="${ORANGE_SOFT}"/>
        <circle cx="20" cy="19" r="5" fill="${ORANGE}"/>
        <text x="34" y="24" font-family="${f}" font-size="14" font-weight="800" fill="#A83800" letter-spacing="0.8">${esc(label)}</text>
        <g transform="translate(920, 4)">
          <text x="0" y="20" font-family="${f}" font-size="14" font-weight="800" fill="${NAVY}">0${stepIdx} / 06</text>
          <rect x="64" y="10" width="144" height="8" rx="4" fill="#E7E5E4"/>
          <rect x="64" y="10" width="${progressW}" height="8" rx="4" fill="${ORANGE}"/>
        </g>
      </g>`;
  };

  if (idx === 0) {
    // SCENE 0: Cinematic Full-Bleed Everest Hook with Ken Burns zoom + glowing mountain skyline draw
    bg = NAVY_DEEP;
    dark = true;
    const kb = (1.02 + localT * 0.08).toFixed(4);
    const draw = easeOutCubic(clamp(localSec / 2.4));
    const dash = 1650;
    const off = Math.round(dash * (1 - draw));
    body = `
      <g transform="translate(640,360) scale(${kb}) translate(-640,-360)">
        <image href="${assets.photos.everest}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice"/>
      </g>
      <rect width="${W}" height="${H}" fill="url(#darkVig)"/>
      <circle cx="${Math.round(920 + localT * 70)}" cy="170" r="270" fill="url(#orangeGlow)"/>
      <g opacity="${op}" transform="translate(0, ${rise})">
        <rect x="530" y="172" width="220" height="36" rx="18" fill="rgba(242,84,0,0.22)" stroke="${ORANGE}" stroke-width="1.5"/>
        <text x="640" y="195" text-anchor="middle" font-family="${f}" font-size="14" font-weight="800" fill="#FDE3D4" letter-spacing="3">${esc(c.s0Eyebrow)}</text>
        <text x="640" y="294" text-anchor="middle" font-family="${f}" font-size="${lang === "ne" ? 48 : 56}" font-weight="900" fill="#FFFFFF">${esc(c.s0Line1)}</text>
      </g>
      <g opacity="${op2}" transform="translate(0, ${rise2})">
        <text x="640" y="364" text-anchor="middle" font-family="${f}" font-size="${lang === "ne" ? 44 : 50}" font-weight="800" fill="${ORANGE_GLOW}">${esc(c.s0Line2)}</text>
      </g>
      <path d="M0 578 L180 462 L330 518 L510 412 L690 500 L880 420 L1065 505 L1195 452 L1280 510" fill="none" stroke="${ORANGE}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${dash}" stroke-dashoffset="${off}" opacity="0.9"/>
    `;
  } else if (idx === 1) {
    // SCENE 1: The Problem — Moody Kathmandu photography + 3 frosted red-accent warning cards fading out
    bg = NAVY_DEEP;
    dark = true;
    const kb = (1.03 + localT * 0.06).toFixed(4);
    const fadeOutCards = localT > 0.72 ? clamp(1 - (localT - 0.72) / 0.25) : 1;
    body = `
      <g transform="translate(640,360) scale(${kb}) translate(-640,-360)" opacity="0.45">
        <image href="${assets.photos.kathmandu}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice"/>
      </g>
      <rect width="${W}" height="${H}" fill="url(#darkVig)"/>
      <g opacity="${op}" transform="translate(0, ${rise})">
        <text x="640" y="168" text-anchor="middle" font-family="${f}" font-size="${lang === "ne" ? 42 : 48}" font-weight="800" fill="#FFFFFF">${esc(c.s1A)}</text>
        <text x="640" y="228" text-anchor="middle" font-family="${f}" font-size="${lang === "ne" ? 42 : 48}" font-weight="900" fill="${ORANGE_GLOW}">${esc(c.s1B)}</text>
      </g>
      <g opacity="${(fadeOutCards * exit).toFixed(2)}">
        ${c.s1Cards
          .map((card, i) => {
            const p = easeOutBack(clamp((localSec - 0.35 - i * 0.32) / 0.55));
            const yOff = Math.round((1 - p) * 32);
            return `
              <g transform="translate(${135 + i * 345}, ${295 + yOff})" opacity="${clamp(p).toFixed(2)}">
                <rect width="318" height="196" rx="26" fill="rgba(15,34,61,0.82)" stroke="rgba(248,113,113,0.45)" stroke-width="2"/>
                <circle cx="54" cy="56" r="24" fill="rgba(239,68,68,0.18)"/>
                <text x="54" y="65" text-anchor="middle" font-family="${f}" font-size="24" font-weight="900" fill="#FCA5A5">✕</text>
                <text x="30" y="120" font-family="${f}" font-size="23" font-weight="800" fill="#FFFFFF">${esc(card.title)}</text>
                <text x="30" y="154" font-family="${f}" font-size="16" fill="#CBD5E1">${esc(card.sub)}</text>
              </g>`;
          })
          .join("")}
      </g>
    `;
  } else if (idx === 2) {
    // SCENE 2: Hero Commercial Brand Reveal — Spring logo bounce + radar rings + Himalayan glow
    bg = NAVY_DEEP;
    dark = true;
    const kb = (1.0 + localT * 0.06).toFixed(4);
    const logoScale = (0.72 + 0.28 * easeOutBack(clamp(localSec / 0.72))).toFixed(4);
    const ring1 = Math.round(130 + localT * 190);
    const ring2 = Math.round(90 + localT * 260);
    body = `
      <g transform="translate(640,360) scale(${kb}) translate(-640,-360)" opacity="0.28">
        <image href="${assets.photos.hero}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice"/>
      </g>
      <rect width="${W}" height="${H}" fill="url(#darkVig)"/>
      <circle cx="640" cy="295" r="300" fill="url(#orangeGlow)"/>
      <circle cx="640" cy="240" r="${ring1}" fill="none" stroke="${ORANGE}" stroke-width="2" opacity="${(0.32 * (1 - localT)).toFixed(2)}"/>
      <circle cx="640" cy="240" r="${ring2}" fill="none" stroke="#FFFFFF" stroke-width="1.5" opacity="${(0.22 * (1 - localT)).toFixed(2)}"/>
      <g opacity="${exit.toFixed(3)}">
        <g transform="translate(640, 224) scale(${logoScale}) translate(-640, -224)">
          <image href="${assets.logoUri}" x="556" y="140" width="168" height="168"/>
        </g>
        <g opacity="${op2}" transform="translate(0, ${rise2})">
          <text x="640" y="362" text-anchor="middle" font-family="${f}" font-size="15" font-weight="800" fill="#FDE3D4" letter-spacing="4">${esc(c.s2Eyebrow)}</text>
          <text x="640" y="446" text-anchor="middle" font-family="${f}" font-size="84" font-weight="900" fill="#FFFFFF">Connect</text>
          <text x="640" y="498" text-anchor="middle" font-family="${f}" font-size="26" font-weight="600" fill="#E2E8F0">${esc(c.s2Tag)}</text>
        </g>
      </g>
    `;
  } else if (idx === 3) {
    // SCENE 3: Two Focused Apps — Real phone screenshots rising in sleek split showcase!
    bg = BG_WARM;
    const p1 = easeOutQuart(clamp((localSec - 0.2) / 0.7));
    const p2 = easeOutQuart(clamp((localSec - 0.55) / 0.7));
    body = `
      <g opacity="${op}" transform="translate(0, ${rise})">
        <text x="640" y="96" text-anchor="middle" font-family="${f}" font-size="${lang === "ne" ? 36 : 40}" font-weight="900" fill="${NAVY}">${esc(c.s3Title)}</text>
      </g>
      <!-- Left Card: Connect User + real app screenshot -->
      <g transform="translate(88, ${134 + Math.round((1 - p1) * 34)})" opacity="${(p1 * exit).toFixed(2)}">
        <rect width="536" height="456" rx="32" fill="#FFFFFF" stroke="${BORDER}" stroke-width="2"/>
        <image href="${assets.logoUri}" x="30" y="32" width="58" height="58"/>
        <text x="102" y="58" font-family="${f}" font-size="25" font-weight="900" fill="${NAVY}">${esc(c.s3User)}</text>
        <text x="102" y="84" font-family="${f}" font-size="15" font-weight="800" fill="${ORANGE}">${esc(c.s3UserSub)}</text>
        ${c.s3UserLines
          .map(
            (ln, i) => `
          <circle cx="42" cy="${154 + i * 54}" r="11" fill="${ORANGE_SOFT}"/>
          <text x="42" y="${159 + i * 54}" text-anchor="middle" font-family="${f}" font-size="13" font-weight="900" fill="${ORANGE}">✓</text>
          <text x="64" y="${160 + i * 54}" font-family="${f}" font-size="18" font-weight="700" fill="${NAVY}">${esc(ln)}</text>`,
          )
          .join("")}
        <g transform="translate(300, 38)">
          <rect x="-6" y="-6" width="226" height="402" rx="28" fill="${NAVY}"/>
          <image href="${assets.screens.userHome}" x="0" y="0" width="214" height="390" clip-path="url(#phoneClip1)" preserveAspectRatio="xMidYMin slice"/>
        </g>
      </g>
      <!-- Right Card: Connect Guide + real app screenshot -->
      <g transform="translate(656, ${134 + Math.round((1 - p2) * 34)})" opacity="${(p2 * exit).toFixed(2)}">
        <rect width="536" height="456" rx="32" fill="${NAVY}"/>
        <image href="${assets.logoUri}" x="30" y="32" width="58" height="58"/>
        <text x="102" y="58" font-family="${f}" font-size="25" font-weight="900" fill="#FFFFFF">${esc(c.s3Guide)}</text>
        <text x="102" y="84" font-family="${f}" font-size="15" font-weight="800" fill="${ORANGE_GLOW}">${esc(c.s3GuideSub)}</text>
        ${c.s3GuideLines
          .map(
            (ln, i) => `
          <circle cx="42" cy="${154 + i * 54}" r="11" fill="rgba(242,84,0,0.22)"/>
          <text x="42" y="${159 + i * 54}" text-anchor="middle" font-family="${f}" font-size="13" font-weight="900" fill="${ORANGE_GLOW}">✓</text>
          <text x="64" y="${160 + i * 54}" font-family="${f}" font-size="18" font-weight="700" fill="#F8FAFC">${esc(ln)}</text>`,
          )
          .join("")}
        <g transform="translate(300, 38)">
          <rect x="-6" y="-6" width="226" height="402" rx="28" fill="#1E3A5F"/>
          <image href="${assets.screens.guideDash}" x="0" y="0" width="214" height="390" clip-path="url(#phoneClip2)" preserveAspectRatio="xMidYMin slice"/>
        </g>
      </g>
    `;
  } else if (idx === 4) {
    // SCENE 4: Step 1 — Download Connect User & Sign up in under a minute
    bg = BG;
    const prog = easeOutCubic(clamp((localSec - 1.0) / 1.8));
    const barW = Math.round(prog * 246);
    const donePop = easeOutBack(clamp((localSec - 2.6) / 0.5));
    body = `
      <text x="80" y="545" font-family="${f}" font-size="210" font-weight="900" fill="${ORANGE}" opacity="0.06">01</text>
      ${stepHeader(c.traveller, 1)}
      <g opacity="${op}" transform="translate(0, ${rise})">
        <text x="80" y="268" font-family="${f}" font-size="${lang === "ne" ? 42 : 48}" font-weight="900" fill="${NAVY}">${esc(c.s4T1)}</text>
        <text x="80" y="330" font-family="${f}" font-size="${lang === "ne" ? 42 : 48}" font-weight="900" fill="${ORANGE}">${esc(c.s4T2)}</text>
        <text x="80" y="394" font-family="${f}" font-size="22" font-weight="600" fill="${SLATE}">${esc(c.s4Sub)}</text>
      </g>
      <g transform="translate(792, ${116 + Math.round((1 - enter2) * 28)})" opacity="${op2}">
        <rect width="348" height="476" rx="38" fill="${NAVY}"/>
        <rect x="11" y="11" width="326" height="454" rx="29" fill="#FFFFFF"/>
        <rect x="128" y="24" width="92" height="10" rx="5" fill="#E7E5E4"/>
        <image href="${assets.logoUri}" x="130" y="64" width="88" height="88"/>
        <text x="174" y="188" text-anchor="middle" font-family="${f}" font-size="23" font-weight="900" fill="${NAVY}">Connect User</text>
        <rect x="38" y="220" width="272" height="44" rx="14" fill="${BG_WARM}" stroke="${BORDER}"/>
        <text x="54" y="248" font-family="${f}" font-size="14" font-weight="700" fill="${NAVY}">maya.traveller@email.com</text>
        <rect x="38" y="280" width="272" height="44" rx="14" fill="${BG_WARM}" stroke="${BORDER}"/>
        <text x="54" y="308" font-family="${f}" font-size="14" font-weight="700" fill="${SLATE}">••••••••••••</text>
        <rect x="50" y="346" width="246" height="10" rx="5" fill="#E7E5E4"/>
        <rect x="50" y="346" width="${barW}" height="10" rx="5" fill="url(#brandGrad)"/>
        <g transform="translate(174, 405) scale(${(0.85 + 0.15 * donePop).toFixed(3)}) translate(-174, -405)">
          <rect x="38" y="378" width="272" height="52" rx="26" fill="${prog > 0.92 ? "#10B981" : ORANGE}"/>
          <text x="174" y="410" text-anchor="middle" font-family="${f}" font-size="18" font-weight="800" fill="#FFFFFF">${esc(prog > 0.92 ? c.s4Status : "Sign Up")}</text>
        </g>
      </g>
    `;
  } else if (idx === 5) {
    // SCENE 5: Step 2 — Browse by destination, language & real ratings (with real Nepal destination photos!)
    bg = BG_WARM;
    const c1 = easeOutQuart(clamp((localSec - 0.55) / 0.6));
    const c2 = easeOutQuart(clamp((localSec - 0.95) / 0.6));
    body = `
      <text x="80" y="545" font-family="${f}" font-size="210" font-weight="900" fill="${ORANGE}" opacity="0.06">02</text>
      ${stepHeader(c.traveller, 2)}
      <g opacity="${op}" transform="translate(0, ${rise})">
        <text x="80" y="256" font-family="${f}" font-size="${lang === "ne" ? 42 : 48}" font-weight="900" fill="${NAVY}">${esc(c.s5T1)}</text>
        <text x="80" y="318" font-family="${f}" font-size="${lang === "ne" ? 42 : 48}" font-weight="900" fill="${ORANGE}">${esc(c.s5T2)}</text>
        <text x="80" y="380" font-family="${f}" font-size="21" font-weight="600" fill="${SLATE}">${esc(c.s5Sub)}</text>
        <!-- Destination mini photo chips -->
        <g transform="translate(80, 425)">
          ${[
            ["Kathmandu", assets.photos.kathmandu],
            ["Pokhara", assets.photos.pokhara],
            ["Chitwan", assets.photos.chitwan],
            ["Everest", assets.photos.everest],
          ]
            .map(
              ([name, uri], i) => `
            <g transform="translate(${i * 145}, 0)">
              <rect width="132" height="92" rx="16" fill="${NAVY}"/>
              <image href="${uri}" x="0" y="0" width="132" height="92" preserveAspectRatio="xMidYMid slice" opacity="0.82"/>
              <rect y="56" width="132" height="36" fill="rgba(15,34,61,0.72)"/>
              <text x="66" y="79" text-anchor="middle" font-family="${f}" font-size="13" font-weight="800" fill="#FFFFFF">${name}</text>
            </g>`,
            )
            .join("")}
        </g>
      </g>
      <g transform="translate(746, 120)" opacity="${op2}">
        <rect width="452" height="466" rx="32" fill="#FFFFFF" stroke="${BORDER}" stroke-width="2"/>
        <rect x="24" y="24" width="404" height="48" rx="24" fill="${BG_WARM}" stroke="${BORDER}"/>
        <text x="46" y="54" font-family="${f}" font-size="16" font-weight="800" fill="${NAVY}">Pokhara · English · 4.8★+</text>
        <g transform="translate(24, ${94 + Math.round((1 - c1) * 24)})" opacity="${c1.toFixed(2)}">
          <rect width="404" height="162" rx="22" fill="${BG_WARM}" stroke="${ORANGE}" stroke-width="1.5"/>
          <circle cx="48" cy="54" r="28" fill="${NAVY}"/>
          <text x="48" y="62" text-anchor="middle" font-family="${f}" font-size="18" font-weight="900" fill="#FFFFFF">SG</text>
          <text x="92" y="48" font-family="${f}" font-size="20" font-weight="900" fill="${NAVY}">Suman Gurung</text>
          <rect x="256" y="28" width="96" height="26" rx="13" fill="#ECFDF5"/>
          <text x="304" y="45" text-anchor="middle" font-family="${f}" font-size="12" font-weight="800" fill="#047857">✓ Verified</text>
          <text x="92" y="76" font-family="${f}" font-size="15" fill="${SLATE}">Pokhara · Annapurna · EN / NE</text>
          <text x="92" y="128" font-family="${f}" font-size="18" font-weight="900" fill="${ORANGE}">★ 4.9 (42) · NPR 3,800/day</text>
        </g>
        <g transform="translate(24, ${274 + Math.round((1 - c2) * 24)})" opacity="${c2.toFixed(2)}">
          <rect width="404" height="162" rx="22" fill="#FFFFFF" stroke="${BORDER}" stroke-width="1.5"/>
          <circle cx="48" cy="54" r="28" fill="#8B3507"/>
          <text x="48" y="62" text-anchor="middle" font-family="${f}" font-size="18" font-weight="900" fill="#FFFFFF">AS</text>
          <text x="92" y="48" font-family="${f}" font-size="20" font-weight="900" fill="${NAVY}">Anita Shrestha</text>
          <rect x="256" y="28" width="96" height="26" rx="13" fill="#ECFDF5"/>
          <text x="304" y="45" text-anchor="middle" font-family="${f}" font-size="12" font-weight="800" fill="#047857">✓ Verified</text>
          <text x="92" y="76" font-family="${f}" font-size="15" fill="${SLATE}">Kathmandu Heritage · EN / NE / JP</text>
          <text x="92" y="128" font-family="${f}" font-size="18" font-weight="900" fill="${ORANGE}">★ 5.0 (38) · NPR 3,200/day</text>
        </g>
      </g>
    `;
  } else if (idx === 6) {
    // SCENE 6: Step 3 — Verified Badge, Manual ID/Licence Checklist & Real Review
    bg = BG;
    const pulseR = Math.round(38 + Math.sin(localSec * 4) * 5);
    body = `
      <text x="80" y="545" font-family="${f}" font-size="210" font-weight="900" fill="${ORANGE}" opacity="0.06">03</text>
      ${stepHeader(c.traveller, 3)}
      <g opacity="${op}" transform="translate(0, ${rise})">
        <text x="80" y="236" font-family="${f}" font-size="${lang === "ne" ? 42 : 48}" font-weight="900" fill="${NAVY}">${esc(c.s6T1)}</text>
        <text x="80" y="298" font-family="${f}" font-size="${lang === "ne" ? 42 : 48}" font-weight="900" fill="${ORANGE}">${esc(c.s6T2)}</text>
        <text x="80" y="356" font-family="${f}" font-size="21" font-weight="600" fill="${SLATE}">${esc(c.s6Sub)}</text>
        <!-- Animated verification checks -->
        <g transform="translate(80, 400)">
          ${c.s6Checks
            .map((chk, i) => {
              const p = easeOutBack(clamp((localSec - 1.2 - i * 0.75) / 0.5));
              return `
                <g transform="translate(0, ${i * 52})" opacity="${clamp(p).toFixed(2)}">
                  <circle cx="16" cy="16" r="14" fill="#ECFDF5"/>
                  <text x="16" y="21" text-anchor="middle" font-family="${f}" font-size="15" font-weight="900" fill="#059669">✓</text>
                  <text x="42" y="22" font-family="${f}" font-size="20" font-weight="800" fill="${NAVY}">${esc(chk)}</text>
                </g>`;
            })
            .join("")}
        </g>
      </g>
      <g transform="translate(752, 126)" opacity="${op2}">
        <rect width="444" height="444" rx="34" fill="#FFFFFF" stroke="${BORDER}" stroke-width="2"/>
        <circle cx="76" cy="82" r="${pulseR}" fill="#ECFDF5"/>
        <circle cx="76" cy="82" r="32" fill="${NAVY}"/>
        <text x="76" y="92" text-anchor="middle" font-family="${f}" font-size="24" font-weight="900" fill="#FFFFFF">DS</text>
        <text x="128" y="74" font-family="${f}" font-size="26" font-weight="900" fill="${NAVY}">Dawa Sherpa</text>
        <text x="128" y="102" font-family="${f}" font-size="16" fill="${SLATE}">Everest Khumbu · 9 yrs exp</text>
        <rect x="34" y="148" width="180" height="40" rx="20" fill="#ECFDF5"/>
        <text x="124" y="173" text-anchor="middle" font-family="${f}" font-size="15" font-weight="800" fill="#047857">✓ ID Verified</text>
        <rect x="228" y="148" width="182" height="40" rx="20" fill="${ORANGE_SOFT}"/>
        <text x="319" y="173" text-anchor="middle" font-family="${f}" font-size="15" font-weight="800" fill="#A83800">✓ Licensed Guide</text>
        <rect x="34" y="218" width="376" height="186" rx="24" fill="${BG_WARM}"/>
        <text x="58" y="260" font-family="${f}" font-size="24" font-weight="900" fill="${ORANGE}">★★★★★  4.9 / 5</text>
        <text x="58" y="302" font-family="${f}" font-size="18" font-weight="600" fill="#1C1917">"Clear pricing, safe pacing, and</text>
        <text x="58" y="330" font-family="${f}" font-size="18" font-weight="600" fill="#1C1917">genuine local hospitality throughout."</text>
        <text x="58" y="372" font-family="${f}" font-size="14" font-weight="700" fill="${SLATE}">— Verified Traveller · Khumbu Trek</text>
      </g>
    `;
  } else if (idx === 7) {
    // SCENE 7: Step 4 — Live Animated In-App Chat & Fair Price Offer Pop
    bg = BG_WARM;
    const m1 = easeOutQuart(clamp((localSec - 0.5) / 0.5));
    const m2 = easeOutQuart(clamp((localSec - 1.9) / 0.55));
    const m3 = easeOutBack(clamp((localSec - 3.6) / 0.65));
    const accepted = localSec > 5.4;
    body = `
      <text x="80" y="545" font-family="${f}" font-size="210" font-weight="900" fill="${ORANGE}" opacity="0.06">04</text>
      ${stepHeader(c.traveller, 4)}
      <g opacity="${op}" transform="translate(0, ${rise})">
        <text x="80" y="262" font-family="${f}" font-size="${lang === "ne" ? 42 : 48}" font-weight="900" fill="${NAVY}">${esc(c.s7T1)}</text>
        <text x="80" y="324" font-family="${f}" font-size="${lang === "ne" ? 42 : 48}" font-weight="900" fill="${ORANGE}">${esc(c.s7T2)}</text>
        <text x="80" y="386" font-family="${f}" font-size="22" font-weight="600" fill="${SLATE}">${esc(c.s7Sub)}</text>
      </g>
      <g transform="translate(756, 114)" opacity="${op2}">
        <rect width="436" height="476" rx="34" fill="#FFFFFF" stroke="${BORDER}" stroke-width="2"/>
        <rect width="436" height="68" rx="30" fill="${NAVY}"/>
        <circle cx="42" cy="34" r="18" fill="${ORANGE}"/>
        <text x="42" y="40" text-anchor="middle" font-family="${f}" font-size="13" font-weight="900" fill="#FFFFFF">SG</text>
        <text x="74" y="32" font-family="${f}" font-size="17" font-weight="800" fill="#FFFFFF">Suman Gurung ✓</text>
        <text x="74" y="52" font-family="${f}" font-size="12" fill="#94A3B8">In-App Direct Chat · Online</text>
        <g transform="translate(24, ${94 + Math.round((1 - m1) * 16)})" opacity="${m1.toFixed(2)}">
          <rect width="290" height="66" rx="18" fill="${BG_WARM}"/>
          <text x="18" y="28" font-family="${f}" font-size="15" font-weight="600" fill="#1C1917">Hi! Are you free for 3 days</text>
          <text x="18" y="50" font-family="${f}" font-size="15" font-weight="600" fill="#1C1917">around Pokhara next week?</text>
        </g>
        <g transform="translate(122, ${180 + Math.round((1 - m2) * 16)})" opacity="${m2.toFixed(2)}">
          <rect width="290" height="66" rx="18" fill="${NAVY}"/>
          <text x="18" y="28" font-family="${f}" font-size="15" font-weight="600" fill="#FFFFFF">Yes! Here's a clear quote</text>
          <text x="18" y="50" font-family="${f}" font-size="15" font-weight="600" fill="#FFFFFF">including Sarangkot sunrise.</text>
        </g>
        <g transform="translate(24, ${272 + Math.round((1 - clamp(m3)) * 20)})" opacity="${clamp(m3).toFixed(2)}">
          <rect width="388" height="164" rx="24" fill="${ORANGE_SOFT}" stroke="${ORANGE}" stroke-width="2.5"/>
          <text x="24" y="36" font-family="${f}" font-size="13" font-weight="900" fill="#A83800" letter-spacing="1.5">AGREED CUSTOM OFFER</text>
          <text x="24" y="84" font-family="${f}" font-size="36" font-weight="900" fill="${NAVY}">NPR 13,500</text>
          <rect x="24" y="106" width="196" height="40" rx="20" fill="${accepted ? "#10B981" : ORANGE}"/>
          <text x="122" y="131" text-anchor="middle" font-family="${f}" font-size="16" font-weight="800" fill="#FFFFFF">${accepted ? "Offer Accepted ✓" : "Accept Offer"}</text>
        </g>
      </g>
    `;
  } else if (idx === 8) {
    // SCENE 8: Step 5 — Secure In-App Booking + All 6 Real Official Payment Logos cascading in
    bg = BG;
    const pop = easeOutBack(clamp((localSec - 0.35) / 0.7));
    const ring = Math.round(52 + (localSec % 2.2) * 18);
    body = `
      <text x="80" y="545" font-family="${f}" font-size="210" font-weight="900" fill="${ORANGE}" opacity="0.06">05</text>
      ${stepHeader(c.traveller, 5)}
      <g opacity="${op}" transform="translate(0, ${rise})">
        <text x="80" y="262" font-family="${f}" font-size="${lang === "ne" ? 42 : 48}" font-weight="900" fill="${NAVY}">${esc(c.s8T1)}</text>
        <text x="80" y="324" font-family="${f}" font-size="${lang === "ne" ? 42 : 48}" font-weight="900" fill="${ORANGE}">${esc(c.s8T2)}</text>
        <text x="80" y="386" font-family="${f}" font-size="21" font-weight="600" fill="${SLATE}">${esc(c.s8Sub)}</text>
      </g>
      <g transform="translate(744, 118)" opacity="${op2}">
        <rect width="454" height="456" rx="34" fill="#FFFFFF" stroke="${BORDER}" stroke-width="2"/>
        <circle cx="227" cy="112" r="${ring}" fill="none" stroke="#10B981" stroke-width="2" opacity="${clamp(0.45 - (localSec % 2.2) * 0.2).toFixed(2)}"/>
        <g transform="translate(227, 112) scale(${(0.7 + 0.3 * pop).toFixed(3)}) translate(-227, -112)">
          <circle cx="227" cy="112" r="54" fill="#ECFDF5"/>
          <circle cx="227" cy="112" r="38" fill="#10B981"/>
          <text x="227" y="127" text-anchor="middle" font-family="${f}" font-size="40" font-weight="900" fill="#FFFFFF">✓</text>
        </g>
        <text x="227" y="206" text-anchor="middle" font-family="${f}" font-size="28" font-weight="900" fill="${NAVY}">${esc(c.s8Conf)}</text>
        <g transform="translate(30, 246)">
          ${assets.payments
            .map((p, i) => {
              const col = i % 3;
              const row = Math.floor(i / 3);
              const pmAnim = easeOutBack(clamp((localSec - 1.2 - i * 0.38) / 0.55));
              const x = col * 134;
              const y = row * 86 + Math.round((1 - clamp(pmAnim)) * 18);
              return `
                <g opacity="${clamp(pmAnim).toFixed(2)}">
                  <rect x="${x}" y="${y}" width="124" height="72" rx="16" fill="#FFFFFF" stroke="${BORDER}" stroke-width="1.8"/>
                  <image href="${p.uri}" x="${x + 14}" y="${y + 14}" width="96" height="44" preserveAspectRatio="xMidYMid meet"/>
                </g>`;
            })
            .join("")}
        </g>
      </g>
    `;
  } else if (idx === 9) {
    // SCENE 9: Step 6 — Full-Bleed Pokhara Sunset Ken Burns + 5 Spring-Popping Orange Stars
    bg = NAVY_DEEP;
    dark = true;
    const kb = (1.02 + localT * 0.08).toFixed(4);
    body = `
      <g transform="translate(640,360) scale(${kb}) translate(-640,-360)">
        <image href="${assets.photos.pokhara}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice"/>
      </g>
      <rect width="${W}" height="${H}" fill="url(#darkVig)"/>
      <circle cx="640" cy="360" r="320" fill="url(#orangeGlow)"/>
      <g transform="translate(80, 56)" opacity="${op}">
        <rect width="236" height="38" rx="19" fill="rgba(255,255,255,0.14)"/>
        <circle cx="20" cy="19" r="5" fill="${ORANGE_GLOW}"/>
        <text x="34" y="24" font-family="${f}" font-size="14" font-weight="800" fill="#FFFFFF" letter-spacing="0.8">${esc(c.traveller)}</text>
        <rect x="970" y="0" width="120" height="38" rx="19" fill="${ORANGE}"/>
        <text x="1030" y="24" text-anchor="middle" font-family="${f}" font-size="14" font-weight="900" fill="#FFFFFF">06 / 06</text>
      </g>
      <g opacity="${op}" transform="translate(0, ${rise})">
        <text x="640" y="228" text-anchor="middle" font-family="${f}" font-size="${lang === "ne" ? 44 : 52}" font-weight="900" fill="#FFFFFF">${esc(c.s9T1)}</text>
        <text x="640" y="294" text-anchor="middle" font-family="${f}" font-size="${lang === "ne" ? 44 : 52}" font-weight="900" fill="${ORANGE_GLOW}">${esc(c.s9T2)}</text>
      </g>
      <g transform="translate(340, 340)" opacity="${exit.toFixed(2)}">
        ${[0, 1, 2, 3, 4]
          .map((i) => {
            const st = easeOutBack(clamp((localSec - 0.85 - i * 0.3) / 0.52));
            const sz = Math.round(58 + clamp(st) * 26);
            return `<text x="${60 + i * 120}" y="90" text-anchor="middle" font-family="${f}" font-size="${sz}" fill="${st > 0.15 ? ORANGE_GLOW : "#64748B"}" opacity="${(0.25 + 0.75 * clamp(st)).toFixed(2)}">★</text>`;
          })
          .join("")}
      </g>
      <text x="640" y="518" text-anchor="middle" font-family="${f}" font-size="23" font-weight="600" fill="#E2E8F0" opacity="${op2}">${esc(c.s9Sub)}</text>
    `;
  } else if (idx === 10) {
    // SCENE 10: For Local Guides — Full-Bleed Guide Banner Photo + 4 Lit Milestone Cards
    bg = NAVY_DEEP;
    dark = true;
    const kb = (1.02 + localT * 0.07).toFixed(4);
    body = `
      <g transform="translate(880,360) scale(${kb}) translate(-880,-360)">
        <image href="${assets.photos.guide}" x="360" y="0" width="920" height="${H}" preserveAspectRatio="xMidYMid slice"/>
      </g>
      <rect width="${W}" height="${H}" fill="url(#leftVig)"/>
      <g transform="translate(80, 56)" opacity="${op}">
        <rect width="236" height="38" rx="19" fill="rgba(242,84,0,0.22)" stroke="${ORANGE}" stroke-width="1.5"/>
        <circle cx="20" cy="19" r="5" fill="${ORANGE_GLOW}"/>
        <text x="34" y="24" font-family="${f}" font-size="14" font-weight="800" fill="#FFFFFF" letter-spacing="0.8">${esc(c.guideTag)}</text>
      </g>
      <g opacity="${op}" transform="translate(0, ${rise})">
        <rect x="80" y="146" width="6" height="122" rx="3" fill="${ORANGE}"/>
        <text x="108" y="198" font-family="${f}" font-size="${lang === "ne" ? 44 : 50}" font-weight="900" fill="#FFFFFF">${esc(c.s10T1)}</text>
        <text x="108" y="258" font-family="${f}" font-size="${lang === "ne" ? 44 : 50}" font-weight="900" fill="${ORANGE_GLOW}">${esc(c.s10T2)}</text>
        <text x="108" y="308" font-family="${f}" font-size="20" font-weight="600" fill="#CBD5E1">${esc(c.s10Sub)}</text>
      </g>
      <g transform="translate(80, 368)" opacity="${exit.toFixed(2)}">
        ${c.s10Steps
          .map((st, i) => {
            const p = easeOutQuart(clamp((localSec - 0.8 - i * 1.35) / 0.65));
            const lit = localSec > 1.2 + i * 1.35;
            return `
              <g transform="translate(${i * 286}, ${Math.round((1 - p) * 24)})" opacity="${(0.25 + 0.75 * p).toFixed(2)}">
                <rect width="268" height="158" rx="24" fill="${lit ? "rgba(15,34,61,0.9)" : "rgba(15,34,61,0.55)"}" stroke="${lit ? ORANGE : "rgba(255,255,255,0.2)"}" stroke-width="${lit ? 2.5 : 1.5}"/>
                <circle cx="38" cy="44" r="19" fill="${lit ? ORANGE : "rgba(255,255,255,0.16)"}"/>
                <text x="38" y="50" text-anchor="middle" font-family="${f}" font-size="16" font-weight="900" fill="#FFFFFF">0${i + 1}</text>
                <text x="24" y="116" font-family="${f}" font-size="21" font-weight="800" fill="#FFFFFF">${esc(st)}</text>
              </g>`;
          })
          .join("")}
      </g>
    `;
  } else {
    // SCENE 11: Grand Promotional Finale — Logo + exact beat-synced "Stay tuned! Our app is coming soon..."
    bg = NAVY_DEEP;
    dark = true;
    const kb = (1.03 + localT * 0.06).toFixed(4);
    const logoPop = easeOutBack(clamp(localSec / 0.75));
    const cardPop = easeOutBack(clamp((localSec - timeline.stayTunedAt) / 0.65));
    const glowPulse = Math.round(285 + Math.sin(localSec * 2.5) * 20);
    body = `
      <g transform="translate(640,360) scale(${kb}) translate(-640,-360)" opacity="0.26">
        <image href="${assets.photos.hero}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice"/>
      </g>
      <rect width="${W}" height="${H}" fill="url(#darkVig)"/>
      <circle cx="640" cy="240" r="${glowPulse}" fill="url(#orangeGlow)"/>
      <g opacity="${exit.toFixed(3)}">
        <g transform="translate(640, 158) scale(${(0.76 + 0.24 * logoPop).toFixed(4)}) translate(-640, -158)">
          <image href="${assets.logoUri}" x="568" y="86" width="144" height="144"/>
        </g>
        <g opacity="${op}">
          <text x="640" y="294" text-anchor="middle" font-family="${f}" font-size="72" font-weight="900" fill="#FFFFFF">Connect</text>
          <text x="640" y="344" text-anchor="middle" font-family="${f}" font-size="24" font-weight="600" fill="#CBD5E1">${esc(c.s2Tag)}</text>
        </g>
        <g opacity="${clamp(cardPop).toFixed(2)}" transform="translate(0, ${Math.round((1 - clamp(cardPop)) * 22)})">
          <rect x="150" y="388" width="980" height="144" rx="30" fill="rgba(242,84,0,0.2)" stroke="${ORANGE_GLOW}" stroke-width="2.5"/>
          <text x="640" y="446" text-anchor="middle" font-family="${f}" font-size="${lang === "ne" ? 30 : 32}" font-weight="900" fill="#FFFFFF">${esc(c.s11Headline)}</text>
          <text x="640" y="494" text-anchor="middle" font-family="${f}" font-size="${lang === "ne" ? 21 : 23}" font-weight="600" fill="#FDE3D4">${esc(c.s11Sub)}</text>
        </g>
      </g>
    `;
  }

  const pw = Math.round((tTotal / timeline.totalDur) * W);
  const capText = c.captions[idx];
  const capFontSize = capText.length > 78 ? 16 : 18;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <defs>${defs}</defs>
    <rect width="${W}" height="${H}" fill="${bg}"/>
    ${body}
    ${wipeOverlay}
    <g transform="translate(640, 668)" opacity="${exit.toFixed(2)}">
      <rect x="-565" y="-25" width="1130" height="44" rx="22" fill="${dark ? "rgba(7,17,32,0.72)" : "rgba(15,34,61,0.92)"}"/>
      <text x="0" y="3" text-anchor="middle" font-family="${f}" font-size="${capFontSize}" font-weight="600" fill="#FFFFFF">${esc(capText)}</text>
    </g>
    <rect x="0" y="${H - 5}" width="${W}" height="5" fill="rgba(255,255,255,0.14)"/>
    <rect x="0" y="${H - 5}" width="${pw}" height="5" fill="${ORANGE}"/>
  </svg>`;
}

async function renderLang(lang, assets) {
  console.log(`\n=== Building ${lang.toUpperCase()} Promotional Video (ElevenLabs Synced) ===`);
  const timeline = await buildTimeline(lang);
  for (const sc of timeline.scenes) {
    console.log(`  Scene ${String(sc.idx).padStart(2, "0")}: [${sc.start.toFixed(2)}s..${sc.end.toFixed(2)}s] (${sc.dur.toFixed(2)}s)`);
  }
  console.log(`  Total ${lang.toUpperCase()}: ${timeline.totalDur.toFixed(2)}s (${timeline.totalFrames} frames @ ${FPS}fps)`);

  const audioPath = await buildAudioTrack(lang, timeline);
  await writeCaptionsVtt(lang, timeline);

  // Poster from Scene 2 (brand reveal peak)
  const sc2 = timeline.scenes[2];
  const posterSvg = renderFrameSvg(lang, sc2, sc2.dur * 0.55, sc2.start + sc2.dur * 0.55, timeline, assets);
  await sharp(Buffer.from(posterSvg)).jpeg({ quality: 88, mozjpeg: true }).toFile(path.join(OUT_DIR, `poster-${lang}.jpg`));
  if (lang === "en") {
    await sharp(Buffer.from(posterSvg)).jpeg({ quality: 88, mozjpeg: true }).toFile(path.join(OUT_DIR, "poster.jpg"));
  }

  const outMp4 = path.join(OUT_DIR, `introducing-connect-${lang}.mp4`);
  console.log(`Rendering ${timeline.totalFrames} frames (${W}x${H} @ ${FPS}fps) for ${lang.toUpperCase()}...`);

  const ff = spawn(ffmpegPath, [
    "-y",
    "-f",
    "rawvideo",
    "-pix_fmt",
    "rgba",
    "-s",
    `${W}x${H}`,
    "-r",
    String(FPS),
    "-i",
    "pipe:0",
    "-i",
    audioPath,
    "-map",
    "0:v:0",
    "-map",
    "1:a:0",
    "-c:v",
    "libx264",
    "-preset",
    "veryfast",
    "-crf",
    "23",
    "-pix_fmt",
    "yuv420p",
    "-c:a",
    "copy",
    "-shortest",
    "-movflags",
    "+faststart",
    outMp4,
  ]);

  let ffErr = "";
  ff.stderr.on("data", (d) => (ffErr += d.toString()));
  const done = new Promise((res, rej) =>
    ff.on("close", (code) =>
      code === 0 ? res() : rej(new Error(`ffmpeg ${lang} failed ${code}: ${ffErr.slice(-600)}`)),
    ),
  );

  const schedule = [];
  for (const sc of timeline.scenes) {
    for (let f = 0; f < sc.frames; f++) {
      schedule.push({ sc, localSec: f / FPS, tTotal: (sc.startFrame + f) / FPS });
    }
  }

  const BATCH = 16;
  for (let i = 0; i < schedule.length; i += BATCH) {
    const slice = schedule.slice(i, i + BATCH);
    const bufs = await Promise.all(
      slice.map(({ sc, localSec, tTotal }) => {
        const svg = renderFrameSvg(lang, sc, localSec, tTotal, timeline, assets);
        return sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer();
      }),
    );
    for (const buf of bufs) {
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
    }
  }
  ff.stdin.end();
  await done;

  const s = await stat(outMp4);
  const verifiedDur = await probeDuration(outMp4);
  console.log(`DONE ${path.basename(outMp4)}: ${(s.size / 1048576).toFixed(2)} MB | duration=${verifiedDur.toFixed(2)}s`);
  return { file: path.basename(outMp4), durationSeconds: Math.round(verifiedDur), exactDuration: Number(verifiedDur.toFixed(2)) };
}

async function loadOptimizedPhotoUri(filePath, width = 960, height = 540) {
  const buf = await sharp(await readFile(filePath))
    .resize(width, height, { fit: "cover", position: "attention" })
    .jpeg({ quality: 78, mozjpeg: true })
    .toBuffer();
  return `data:image/jpeg;base64,${buf.toString("base64")}`;
}

async function loadOptimizedPngUri(filePath, width, height) {
  const buf = await sharp(await readFile(filePath))
    .resize(width, height, { fit: "inside" })
    .png({ compressionLevel: 8 })
    .toBuffer();
  return `data:image/png;base64,${buf.toString("base64")}`;
}

async function loadRawDataUri(filePath) {
  const buf = await readFile(filePath);
  const ext = path.extname(filePath).toLowerCase();
  const mime = ext === ".svg" ? "image/svg+xml" : ext === ".jpg" || ext === ".jpeg" ? "image/jpeg" : "image/png";
  return `data:${mime};base64,${buf.toString("base64")}`;
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  const logoUri = await loadOptimizedPngUri(path.join(ROOT, "public", "connect-logo.png"), 200, 200);

  const photos = {
    everest: await loadOptimizedPhotoUri(path.join(ROOT, "public", "images", "everest.jpg")),
    kathmandu: await loadOptimizedPhotoUri(path.join(ROOT, "public", "images", "kathmandu.jpg")),
    pokhara: await loadOptimizedPhotoUri(path.join(ROOT, "public", "images", "pokhara.jpg")),
    chitwan: await loadOptimizedPhotoUri(path.join(ROOT, "public", "images", "chitwan.jpg"), 320, 220),
    hero: await loadOptimizedPhotoUri(path.join(ROOT, "public", "images", "hero.jpg")),
    guide: await loadOptimizedPhotoUri(path.join(ROOT, "public", "images", "guide-banner.jpg")),
  };

  const screens = {
    userHome: await loadOptimizedPngUri(path.join(ROOT, "public", "screenshots", "user-home.png"), 240, 440),
    guideDash: await loadOptimizedPngUri(path.join(ROOT, "public", "screenshots", "guide-dashboard.png"), 240, 440),
  };

  const paymentFiles = ["esewa.svg", "khalti.png", "fonepay.png", "imepay.svg", "visa.svg", "mastercard.svg"];
  const payments = await Promise.all(
    paymentFiles.map(async (f) => ({
      name: f,
      uri: await loadRawDataUri(path.join(ROOT, "public", "payments", f)),
    })),
  );

  const assets = { logoUri, photos, screens, payments };
  const enMeta = await renderLang("en", assets);
  const neMeta = await renderLang("ne", assets);

  await writeFile(path.join(TTS_DIR, "video-meta.json"), JSON.stringify({ en: enMeta, ne: neMeta }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
