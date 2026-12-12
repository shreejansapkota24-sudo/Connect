/**
 * Renders two silky-smooth 30fps, audio-first synchronized explainer videos (English & Nepali)
 * with Microsoft Azure Neural voiceovers (storage/tts/*.mp3) + warm 4-chord ambient music pad.
 *
 * Key guarantees:
 *  - ZERO audio truncation (no atrim on voice clips): every scene's duration is calculated
 *    dynamically from the exact measured duration of its voiceover clip + natural lead-in
 *    and post-sentence breathing pause.
 *  - Smooth transitions, crisp typography, real payment logos in Scene 8, and the full
 *    closing message lingering cleanly with a graceful 3s music fade-out.
 *  - Auto-generates frame-accurate WebVTT captions (captions.en.vtt & captions.ne.vtt)
 *    and poster images (poster-en.jpg, poster-ne.jpg, poster.jpg).
 */
import { mkdir, readFile, stat, unlink, writeFile } from "fs/promises";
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
const SCENE_COUNT = 12;

const ORANGE = "#F25400";
const ORANGE_SOFT = "#FEF2EB";
const BG = "#FFFFFF";
const BG_WARM = "#FAF7F2";
const NAVY = "#0F223D";
const SLATE = "#57534E";
const BORDER = "#E7E5E4";

const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t), 3);
const easeInOut = (t) => {
  const x = clamp(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
const esc = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const COPY = {
  en: {
    font: "Segoe UI, Inter, Arial, sans-serif",
    s0Tag: "NEPAL · LOCAL STORIES",
    s0Title: "Every trail in Nepal has a story.",
    s1A: "Finding a guide you can trust",
    s1B: "shouldn't feel like guesswork.",
    s1Bad: "Unverified · Unclear price",
    s2Eyebrow: "MEET",
    s2Tag: "Explore Nepal with a local you can trust.",
    s3Title: "Two focused apps. One trusted marketplace.",
    s3User: "Connect User",
    s3UserSub: "For Travellers",
    s3UserL1: "Browse verified local guides",
    s3UserL2: "Chat & agree a fair price",
    s3UserL3: "Book securely inside the app",
    s3Guide: "Connect Guide",
    s3GuideSub: "For Local Guides",
    s3GuideL1: "Submit ID & guide licence",
    s3GuideL2: "Set your own tour rates",
    s3GuideL3: "Manage trips & earn fairly",
    traveller: "FOR TRAVELLERS",
    s4T1: "Download Connect User",
    s4T2: "and sign up in a minute.",
    s4Sub: "Available in English & नेपाली for Android and iOS.",
    s5T1: "Browse by destination,",
    s5T2: "language & real ratings.",
    s5Sub: "Kathmandu · Pokhara · Chitwan · Everest · Annapurna",
    s6T1: "Check the verified badge",
    s6T2: "& honest traveller reviews.",
    s6Sub: "Our team manually checks every guide's ID and licence.",
    s7T1: "Message your guide",
    s7T2: "and agree a clear price.",
    s7Sub: "Shape your route together with zero middlemen.",
    s8T1: "Confirm your booking",
    s8T2: "securely in the app.",
    s8Sub: "Pay with eSewa, Khalti, Fonepay, IME Pay, or cards.",
    s8Conf: "Booking Confirmed",
    s9T1: "Enjoy every moment,",
    s9T2: "then share an honest review.",
    s9Sub: "Real feedback helps the next traveller choose with confidence.",
    guideTag: "FOR LOCAL GUIDES",
    s10T1: "Turn local knowledge",
    s10T2: "into independent income.",
    s10Steps: ["Download Guide App", "Submit Documents", "Team Verifies You", "Set Rates & Earn"],
    s11Headline: "Stay tuned! Our app is coming soon.",
    s11Sub: "We're working hard to bring you an amazing experience!",
    captions: [
      "Every trail, temple, and valley in Nepal has a story waiting to be told.",
      "Finding a local guide you can genuinely trust shouldn't feel like guesswork.",
      "Meet Connect — Explore Nepal with a local you can truly trust.",
      "Two simple apps: Connect User for travellers, and Connect Guide for local guides.",
      "Step 1: Download Connect User and set up your account in under a minute.",
      "Step 2: Browse guides by destination, spoken language, and real traveller ratings.",
      "Step 3: Check every guide's verified badge, credentials, and honest reviews.",
      "Step 4: Message your guide in-app, plan your route, and agree on a fair price.",
      "Step 5: Confirm securely in-app with eSewa, Khalti, Fonepay, IME Pay, or cards.",
      "Step 6: Enjoy every moment of your journey, then leave an honest review.",
      "For local guides: Submit documents, get verified, set your rates, and earn.",
      "Stay tuned! Our app is coming soon. We're working hard to bring you an amazing experience!",
    ],
  },
  ne: {
    font: "Nirmala UI, Mangal, sans-serif",
    s0Tag: "नेपाल · स्थानीय कथा",
    s0Title: "नेपालको हरेक बाटोमा आफ्नै कथा छ।",
    s1A: "भरपर्दो स्थानीय गाइड भेट्टाउन",
    s1B: "सधैं सजिलो हुँदैन।",
    s1Bad: "अप्रमाणित · अस्पष्ट मूल्य",
    s2Eyebrow: "प्रस्तुत छ",
    s2Tag: "भरपर्दो स्थानीयसँगै ढुक्क भएर नेपाल घुम्नुहोस्।",
    s3Title: "दुईवटा सहज एप, एउटै भरपर्दो प्लेटफर्म",
    s3User: "Connect User",
    s3UserSub: "यात्रुका लागि",
    s3UserL1: "प्रमाणित गाइड खोज्नुहोस्",
    s3UserL2: "सिधै च्याट र उचित मूल्य",
    s3UserL3: "एपभित्रै सुरक्षित बुकिङ",
    s3Guide: "Connect Guide",
    s3GuideSub: "स्थानीय गाइडका लागि",
    s3GuideL1: "परिचय र इजाजतपत्र पेश",
    s3GuideL2: "आफ्नै टुर मूल्य तोक्नुहोस्",
    s3GuideL3: "स्वतन्त्र रूपमा कमाउनुहोस्",
    traveller: "यात्रुका लागि",
    s4T1: "Connect User डाउनलोड गरी",
    s4T2: "एक मिनेटमै खाता खोल्नुहोस्।",
    s4Sub: "अंग्रेजी र नेपाली भाषामा Android र iOS का लागि।",
    s5T1: "गन्तव्य, भाषा र",
    s5T2: "समीक्षा हेरेर गाइड रोज्नुहोस्।",
    s5Sub: "काठमाडौँ · पोखरा · चितवन · सगरमाथा · अन्नपूर्ण",
    s6T1: "प्रमाणित चिह्न र वास्तविक",
    s6T2: "अनुभव ढुक्क भएर हेर्नुहोस्।",
    s6Sub: "हरेक गाइडको परिचयपत्र र इजाजतपत्र हाम्रो टोलीले जाँच गर्छ।",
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

/** Measures exact duration in seconds of an audio/video file via ffmpeg stderr. */
function probeDuration(filePath) {
  return new Promise((resolve, reject) => {
    const p = spawn(ffmpegPath, ["-i", filePath], { stdio: ["ignore", "pipe", "pipe"] });
    let err = "";
    p.stderr.on("data", (d) => (err += d.toString()));
    p.on("close", () => {
      const m = /Duration:\s*(\d+):(\d+):(\d+\.\d+)/.exec(err);
      if (!m) return reject(new Error(`Could not probe duration for ${filePath}`));
      const secs = Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);
      resolve(secs);
    });
  });
}

function fmtVttTime(s) {
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = (s % 60).toFixed(3).padStart(6, "0");
  return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${secs}`;
}

/** Computes exact audio-first scene timeline so ZERO words are ever trimmed or rushed. */
async function buildTimeline(lang) {
  const scenes = [];
  let cursor = 0;

  for (let i = 0; i < SCENE_COUNT; i++) {
    const clipPath = path.join(TTS_DIR, `${lang}-${String(i).padStart(2, "0")}.mp3`);
    const clipDur = await probeDuration(clipPath);
    const leadIn = i === 0 ? 0.65 : 0.48;
    const tailPause = i === SCENE_COUNT - 1 ? 2.65 : 0.88;
    const rawDur = Math.max(4.6, leadIn + clipDur + tailPause);
    // Align cleanly to 30fps frame boundary
    const frames = Math.ceil(rawDur * FPS);
    const dur = frames / FPS;

    scenes.push({
      idx: i,
      clipPath,
      clipDur,
      leadIn,
      start: cursor,
      end: cursor + dur,
      dur,
      startFrame: Math.round(cursor * FPS),
      frames,
    });
    cursor += dur;
  }

  const totalFrames = scenes.reduce((a, s) => a + s.frames, 0);
  const totalDur = totalFrames / FPS;
  return { scenes, totalFrames, totalDur };
}

/**
 * Mixes full UNTRIMMED scene voiceovers at their exact dynamic timestamps
 * + warm 4-chord ambient background music progression (C -> Am -> F -> G)
 * that stays soft under speech and fades out gracefully at the end.
 */
async function buildAudioTrack(lang, timeline) {
  const outAudio = path.join(TTS_DIR, `mix-${lang}.m4a`);
  const inputs = [];
  const filters = [];

  for (const sc of timeline.scenes) {
    inputs.push("-i", sc.clipPath);
    const delayMs = Math.round((sc.start + sc.leadIn) * 1000);
    // Full untrimmed voice clip — gentle warm compression + crisp speech level
    filters.push(
      `[${sc.idx}:a]aresample=44100,aformat=channel_layouts=stereo,adelay=${delayMs}|${delayMs},volume=1.24[v${sc.idx}]`,
    );
  }

  const voiceRefs = timeline.scenes.map((s) => `[v${s.idx}]`).join("");
  filters.push(`${voiceRefs}amix=inputs=${SCENE_COUNT}:duration=longest:normalize=0[voice]`);

  // Warm 4-chord rotating ambient pad (4s per chord: C -> Am -> F -> G), gentle breath LFO,
  // warm low-pass at 560Hz so it sits delicately beneath narration without ever muddying speech.
  const d = timeline.totalDur.toFixed(3);
  const fadeOutStart = Math.max(0, timeline.totalDur - 3.2).toFixed(3);
  const padExpr =
    `(0.72+0.28*sin(2*PI*0.14*t))*(` +
    `between(mod(t,16),0,4)*(0.050*sin(2*PI*130.81*t)+0.042*sin(2*PI*261.63*t)+0.036*sin(2*PI*329.63*t)+0.030*sin(2*PI*392.00*t))+` +
    `between(mod(t,16),4,8)*(0.050*sin(2*PI*110.00*t)+0.042*sin(2*PI*220.00*t)+0.036*sin(2*PI*261.63*t)+0.030*sin(2*PI*329.63*t))+` +
    `between(mod(t,16),8,12)*(0.050*sin(2*PI*174.61*t)+0.042*sin(2*PI*261.63*t)+0.036*sin(2*PI*349.23*t)+0.030*sin(2*PI*440.00*t))+` +
    `between(mod(t,16),12,16)*(0.050*sin(2*PI*196.00*t)+0.042*sin(2*PI*246.94*t)+0.036*sin(2*PI*293.66*t)+0.030*sin(2*PI*392.00*t))` +
    `)`;

  filters.push(
    `aevalsrc='${padExpr}|${padExpr}':s=44100:d=${d},lowpass=f=540,highpass=f=85,afade=t=in:st=0:d=2.2,afade=t=out:st=${fadeOutStart}:d=3.2,volume=0.34[pad]`,
  );
  filters.push(`[voice][pad]amix=inputs=2:duration=longest:normalize=0,alimiter=limit=0.93,atrim=0:${d}[out]`);

  await runFfmpeg([
    "-y",
    ...inputs,
    "-filter_complex",
    filters.join(";"),
    "-map",
    "[out]",
    "-c:a",
    "aac",
    "-b:a",
    "128k",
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
    const start = sc.start + Math.max(0, sc.leadIn - 0.1);
    const end = Math.min(sc.end - 0.1, sc.start + sc.leadIn + sc.clipDur + 0.35);
    lines.push(`${sc.idx + 1}`);
    lines.push(`${fmtVttTime(start)} --> ${fmtVttTime(end)}`);
    lines.push(c.captions[sc.idx]);
    lines.push("");
  }
  await writeFile(path.join(OUT_DIR, `captions.${lang}.vtt`), lines.join("\n"), "utf8");
}

function renderFrameSvg(lang, sc, localSec, tTotal, totalDur, assets) {
  const c = COPY[lang];
  const idx = sc.idx;
  const localT = clamp(localSec / sc.dur);
  // Smooth, time-based entrance & exit (independent of scene length so long scenes don't lag!)
  const enter = easeOutCubic(clamp(localSec / 0.55));
  const exit =
    idx === SCENE_COUNT - 1
      ? 1
      : localSec > sc.dur - 0.42
        ? 1 - easeInOut((localSec - (sc.dur - 0.42)) / 0.42)
        : 1;
  const op = (enter * exit).toFixed(3);
  const driftY = Math.round((1 - enter) * 20 - localT * 5);
  const f = c.font;
  const logoUri = assets.logoUri;

  let bg = BG;
  let dark = false;
  let body = "";

  const pill = (x, y, label, stepNum = "", isDark = false) => `
    <g transform="translate(${x}, ${y})">
      <rect width="${stepNum ? 250 : 220}" height="36" rx="18" fill="${isDark ? "rgba(255,255,255,0.12)" : ORANGE_SOFT}"/>
      <circle cx="20" cy="18" r="5" fill="${ORANGE}"/>
      <text x="34" y="23" font-family="${f}" font-size="14" font-weight="700" fill="${isDark ? "#FFFFFF" : "#A83800"}">${esc(label)}</text>
      ${
        stepNum
          ? `<rect x="262" y="0" width="96" height="36" rx="18" fill="${NAVY}"/>
             <text x="310" y="23" text-anchor="middle" font-family="${f}" font-size="14" font-weight="700" fill="#FFFFFF">${esc(stepNum)}</text>`
          : ""
      }
    </g>
  `;

  if (idx === 0) {
    bg = NAVY;
    dark = true;
    const draw = easeOutCubic(clamp(localSec / 2.6));
    const dash = 1700;
    const off = Math.round(dash * (1 - draw));
    body = `
      <circle cx="980" cy="180" r="${Math.round(112 + localT * 22)}" fill="${ORANGE}" opacity="0.22"/>
      <g opacity="${op}" transform="translate(0, ${driftY})">
        <text x="640" y="234" text-anchor="middle" font-family="${f}" font-size="18" font-weight="700" fill="#FDE3D4" letter-spacing="4">${esc(c.s0Tag)}</text>
        <text x="640" y="314" text-anchor="middle" font-family="${f}" font-size="${lang === "ne" ? 50 : 56}" font-weight="800" fill="#FFFFFF">${esc(c.s0Title)}</text>
      </g>
      <path d="M0 560 L170 400 L310 475 L510 310 L690 450 L880 325 L1060 445 L1185 375 L1280 460 L1280 720 L0 720 Z" fill="#173054" opacity="${(0.88 * draw).toFixed(2)}"/>
      <path d="M0 560 L170 400 L310 475 L510 310 L690 450 L880 325 L1060 445 L1185 375 L1280 460" fill="none" stroke="${ORANGE}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${dash}" stroke-dashoffset="${off}"/>
    `;
  } else if (idx === 1) {
    bg = BG_WARM;
    const fadeBad = clamp(1 - (localT - 0.42) / 0.45);
    body = `
      <g opacity="${op}" transform="translate(0, ${driftY})">
        <text x="640" y="152" text-anchor="middle" font-family="${f}" font-size="44" font-weight="800" fill="${NAVY}">${esc(c.s1A)}</text>
        <text x="640" y="210" text-anchor="middle" font-family="${f}" font-size="44" font-weight="800" fill="${ORANGE}">${esc(c.s1B)}</text>
      </g>
      <g opacity="${(fadeBad * exit).toFixed(2)}">
        ${[0, 1, 2]
          .map(
            (i) => `
          <g transform="translate(${165 + i * 330}, ${285 + (i % 2) * 18})">
            <rect width="290" height="190" rx="24" fill="#FFFFFF" stroke="${BORDER}" stroke-width="2"/>
            <circle cx="58" cy="64" r="28" fill="#E7E5E4"/>
            <text x="58" y="75" text-anchor="middle" font-family="${f}" font-size="30" font-weight="800" fill="#78716C">?</text>
            <rect x="104" y="46" width="145" height="14" rx="7" fill="#E7E5E4"/>
            <rect x="104" y="72" width="96" height="12" rx="6" fill="#F5F5F4"/>
            <rect x="26" y="124" width="238" height="40" rx="12" fill="#FEF2F2"/>
            <text x="145" y="149" text-anchor="middle" font-family="${f}" font-size="15" font-weight="700" fill="#B91C1C">${esc(c.s1Bad)}</text>
          </g>`,
          )
          .join("")}
      </g>
    `;
  } else if (idx === 2) {
    bg = NAVY;
    dark = true;
    const scVal = 0.9 + 0.1 * enter + localT * 0.025;
    body = `
      <circle cx="640" cy="308" r="225" fill="${ORANGE}" opacity="0.22"/>
      <g opacity="${op}" transform="translate(640, 308) scale(${scVal.toFixed(3)}) translate(-640, -308)">
        <image href="${logoUri}" x="562" y="132" width="156" height="156"/>
        <text x="640" y="346" text-anchor="middle" font-family="${f}" font-size="20" font-weight="700" fill="#FDE3D4" letter-spacing="4">${esc(c.s2Eyebrow)}</text>
        <text x="640" y="422" text-anchor="middle" font-family="${f}" font-size="74" font-weight="900" fill="#FFFFFF">Connect</text>
        <text x="640" y="476" text-anchor="middle" font-family="${f}" font-size="25" fill="#CBD5E1">${esc(c.s2Tag)}</text>
      </g>
    `;
  } else if (idx === 3) {
    bg = BG_WARM;
    body = `
      <g opacity="${op}" transform="translate(0, ${driftY})">
        <text x="640" y="118" text-anchor="middle" font-family="${f}" font-size="38" font-weight="800" fill="${NAVY}">${esc(c.s3Title)}</text>
        <g transform="translate(150, 175)">
          <rect width="455" height="365" rx="28" fill="#FFFFFF" stroke="${BORDER}" stroke-width="2"/>
          <image href="${logoUri}" x="36" y="36" width="70" height="70"/>
          <text x="124" y="68" font-family="${f}" font-size="28" font-weight="800" fill="${NAVY}">${esc(c.s3User)}</text>
          <text x="124" y="98" font-family="${f}" font-size="16" font-weight="700" fill="${ORANGE}">${esc(c.s3UserSub)}</text>
          <text x="36" y="168" font-family="${f}" font-size="21" fill="#1C1917">✓  ${esc(c.s3UserL1)}</text>
          <text x="36" y="218" font-family="${f}" font-size="21" fill="#1C1917">✓  ${esc(c.s3UserL2)}</text>
          <text x="36" y="268" font-family="${f}" font-size="21" fill="#1C1917">✓  ${esc(c.s3UserL3)}</text>
        </g>
        <g transform="translate(675, 175)">
          <rect width="455" height="365" rx="28" fill="${NAVY}"/>
          <image href="${logoUri}" x="36" y="36" width="70" height="70"/>
          <text x="124" y="68" font-family="${f}" font-size="28" font-weight="800" fill="#FFFFFF">${esc(c.s3Guide)}</text>
          <text x="124" y="98" font-family="${f}" font-size="16" font-weight="700" fill="#FDE3D4">${esc(c.s3GuideSub)}</text>
          <text x="36" y="168" font-family="${f}" font-size="21" fill="#F8FAFC">✓  ${esc(c.s3GuideL1)}</text>
          <text x="36" y="218" font-family="${f}" font-size="21" fill="#F8FAFC">✓  ${esc(c.s3GuideL2)}</text>
          <text x="36" y="268" font-family="${f}" font-size="21" fill="#F8FAFC">✓  ${esc(c.s3GuideL3)}</text>
        </g>
      </g>
    `;
  } else if (idx >= 4 && idx <= 9) {
    const stepNum = `${idx - 3} / 6`;
    const titles = [
      [c.s4T1, c.s4T2, c.s4Sub],
      [c.s5T1, c.s5T2, c.s5Sub],
      [c.s6T1, c.s6T2, c.s6Sub],
      [c.s7T1, c.s7T2, c.s7Sub],
      [c.s8T1, c.s8T2, c.s8Sub],
      [c.s9T1, c.s9T2, c.s9Sub],
    ][idx - 4];

    const subAnim = easeOutCubic(clamp((localSec - 0.65) / 0.9));
    let rightCard = "";

    if (idx === 4) {
      rightCard = `
        <g transform="translate(790, 105)">
          <rect width="340" height="475" rx="34" fill="${NAVY}"/>
          <rect x="10" y="10" width="320" height="455" rx="26" fill="#FFFFFF"/>
          <image href="${logoUri}" x="130" y="62" width="80" height="80"/>
          <text x="170" y="178" text-anchor="middle" font-family="${f}" font-size="22" font-weight="800" fill="${NAVY}">Connect User</text>
          <rect x="34" y="216" width="272" height="44" rx="14" fill="${BG_WARM}" stroke="${BORDER}"/>
          <rect x="34" y="276" width="272" height="44" rx="14" fill="${BG_WARM}" stroke="${BORDER}"/>
          <rect x="34" y="346" width="272" height="48" rx="24" fill="${ORANGE}" opacity="${(0.65 + 0.35 * subAnim).toFixed(2)}"/>
          <text x="170" y="376" text-anchor="middle" font-family="${f}" font-size="17" font-weight="800" fill="#FFFFFF">Sign Up</text>
        </g>`;
    } else if (idx === 5) {
      rightCard = `
        <g transform="translate(770, 115)">
          <rect width="400" height="455" rx="30" fill="#FFFFFF" stroke="${BORDER}" stroke-width="2"/>
          <rect x="24" y="24" width="352" height="44" rx="22" fill="${BG_WARM}"/>
          <text x="44" y="51" font-family="${f}" font-size="16" font-weight="700" fill="${NAVY}">Pokhara · English · 4.8★+</text>
          <g transform="translate(24, ${90 + Math.round((1 - subAnim) * 20)})" opacity="${subAnim.toFixed(2)}">
            <rect width="352" height="122" rx="20" fill="${BG_WARM}"/>
            <circle cx="44" cy="48" r="24" fill="${NAVY}"/>
            <text x="44" y="55" text-anchor="middle" font-family="${f}" font-size="16" font-weight="800" fill="#FFFFFF">SG</text>
            <text x="84" y="45" font-family="${f}" font-size="18" font-weight="800" fill="${NAVY}">Suman Gurung ✓</text>
            <text x="84" y="68" font-family="${f}" font-size="14" fill="${SLATE}">Pokhara · Annapurna · EN / NE</text>
            <text x="84" y="98" font-family="${f}" font-size="15" font-weight="800" fill="${ORANGE}">★ 4.9 · NPR 3,800/day</text>
          </g>
          <g transform="translate(24, ${230 + Math.round((1 - subAnim) * 26)})" opacity="${subAnim.toFixed(2)}">
            <rect width="352" height="122" rx="20" fill="#FFFFFF" stroke="${BORDER}"/>
            <circle cx="44" cy="48" r="24" fill="#8B3507"/>
            <text x="44" y="55" text-anchor="middle" font-family="${f}" font-size="16" font-weight="800" fill="#FFFFFF">AS</text>
            <text x="84" y="45" font-family="${f}" font-size="18" font-weight="800" fill="${NAVY}">Anita Shrestha ✓</text>
            <text x="84" y="68" font-family="${f}" font-size="14" fill="${SLATE}">Kathmandu Heritage · EN / NE</text>
            <text x="84" y="98" font-family="${f}" font-size="15" font-weight="800" fill="${ORANGE}">★ 5.0 · NPR 3,200/day</text>
          </g>
        </g>`;
    } else if (idx === 6) {
      rightCard = `
        <g transform="translate(765, 130)">
          <rect width="415" height="415" rx="30" fill="#FFFFFF" stroke="${BORDER}" stroke-width="2"/>
          <circle cx="72" cy="76" r="36" fill="${NAVY}"/>
          <text x="72" y="86" text-anchor="middle" font-family="${f}" font-size="24" font-weight="800" fill="#FFFFFF">DS</text>
          <text x="126" y="70" font-family="${f}" font-size="26" font-weight="800" fill="${NAVY}">Dawa Sherpa</text>
          <text x="126" y="98" font-family="${f}" font-size="16" fill="${SLATE}">Khumbu · 9 yrs experience</text>
          <g opacity="${subAnim.toFixed(2)}">
            <rect x="34" y="140" width="168" height="38" rx="19" fill="#ECFDF5"/>
            <text x="118" y="164" text-anchor="middle" font-family="${f}" font-size="15" font-weight="800" fill="#047857">✓ ID Verified</text>
            <rect x="214" y="140" width="168" height="38" rx="19" fill="${ORANGE_SOFT}"/>
            <text x="298" y="164" text-anchor="middle" font-family="${f}" font-size="15" font-weight="800" fill="#A83800">✓ Licensed</text>
          </g>
          <rect x="34" y="206" width="348" height="162" rx="22" fill="${BG_WARM}"/>
          <text x="58" y="246" font-family="${f}" font-size="22" font-weight="800" fill="${ORANGE}">★★★★★  4.9 / 5</text>
          <text x="58" y="286" font-family="${f}" font-size="17" fill="#1C1917">"Clear pricing, safe pacing and</text>
          <text x="58" y="314" font-family="${f}" font-size="17" fill="#1C1917">genuine local hospitality."</text>
        </g>`;
    } else if (idx === 7) {
      const m2 = easeOutCubic(clamp((localSec - 1.2) / 0.8));
      const m3 = easeOutCubic(clamp((localSec - 2.4) / 0.8));
      rightCard = `
        <g transform="translate(770, 115)">
          <rect width="405" height="460" rx="30" fill="#FFFFFF" stroke="${BORDER}" stroke-width="2"/>
          <rect width="405" height="62" rx="28" fill="${NAVY}"/>
          <text x="28" y="39" font-family="${f}" font-size="18" font-weight="800" fill="#FFFFFF">In-App Chat</text>
          <g transform="translate(22, 86)">
            <rect width="270" height="62" rx="18" fill="${BG_WARM}"/>
            <text x="18" y="28" font-family="${f}" font-size="15" fill="#1C1917">Available for 3 days</text>
            <text x="18" y="48" font-family="${f}" font-size="15" fill="#1C1917">in Pokhara next week?</text>
          </g>
          <g opacity="${m2.toFixed(2)}" transform="translate(105, 168)">
            <rect width="278" height="62" rx="18" fill="${NAVY}"/>
            <text x="18" y="28" font-family="${f}" font-size="15" fill="#FFFFFF">Yes! Sending you a fair</text>
            <text x="18" y="48" font-family="${f}" font-size="15" fill="#FFFFFF">custom quote right now.</text>
          </g>
          <g opacity="${m3.toFixed(2)}" transform="translate(22, 260)">
            <rect width="360" height="145" rx="22" fill="${ORANGE_SOFT}" stroke="${ORANGE}" stroke-width="2"/>
            <text x="22" y="34" font-family="${f}" font-size="13" font-weight="800" fill="#A83800">AGREED OFFER</text>
            <text x="22" y="76" font-family="${f}" font-size="32" font-weight="900" fill="${NAVY}">NPR 13,500</text>
            <rect x="22" y="92" width="160" height="36" rx="18" fill="${ORANGE}"/>
            <text x="102" y="116" text-anchor="middle" font-family="${f}" font-size="15" font-weight="800" fill="#FFFFFF">Accept Offer ✓</text>
          </g>
        </g>`;
    } else if (idx === 8) {
      const s = 0.74 + 0.26 * subAnim;
      rightCard = `
        <g transform="translate(755, 120)">
          <rect width="430" height="435" rx="30" fill="#FFFFFF" stroke="${BORDER}" stroke-width="2"/>
          <g transform="translate(215, 108) scale(${s.toFixed(3)}) translate(-215, -108)">
            <circle cx="215" cy="108" r="50" fill="#ECFDF5"/>
            <circle cx="215" cy="108" r="34" fill="#10B981"/>
            <text x="215" y="122" text-anchor="middle" font-family="${f}" font-size="38" font-weight="900" fill="#FFFFFF">✓</text>
          </g>
          <text x="215" y="202" text-anchor="middle" font-family="${f}" font-size="26" font-weight="800" fill="${NAVY}">${esc(c.s8Conf)}</text>
          <g transform="translate(28, 240)">
            ${assets.payments
              .map((p, i) => {
                const col = i % 3;
                const row = Math.floor(i / 3);
                const x = col * 128;
                const y = row * 78;
                return `
                  <rect x="${x}" y="${y}" width="118" height="64" rx="14" fill="#FFFFFF" stroke="${BORDER}" stroke-width="1.5"/>
                  <image href="${p.uri}" x="${x + 14}" y="${y + 12}" width="90" height="40" preserveAspectRatio="xMidYMid meet"/>
                `;
              })
              .join("")}
          </g>
        </g>`;
    } else {
      // Scene 9: centered stars
      bg = BG_WARM;
      body = `
        ${pill(84, 72, c.traveller, stepNum)}
        <g opacity="${op}" transform="translate(0, ${driftY})">
          <text x="640" y="230" text-anchor="middle" font-family="${f}" font-size="46" font-weight="800" fill="${NAVY}">${esc(titles[0])}</text>
          <text x="640" y="292" text-anchor="middle" font-family="${f}" font-size="46" font-weight="800" fill="${ORANGE}">${esc(titles[1])}</text>
          <g transform="translate(360, 355)">
            ${[0, 1, 2, 3, 4]
              .map((i) => {
                const st = easeOutCubic(clamp((localSec - 0.5 - i * 0.35) / 0.55));
                return `<text x="${56 + i * 112}" y="82" text-anchor="middle" font-family="${f}" font-size="${Math.round(64 + st * 18)}" fill="${st > 0.1 ? ORANGE : "#D6D3D1"}" opacity="${(0.35 + 0.65 * st).toFixed(2)}">★</text>`;
              })
              .join("")}
          </g>
          <text x="640" y="510" text-anchor="middle" font-family="${f}" font-size="22" fill="${SLATE}">${esc(titles[2])}</text>
        </g>
      `;
    }

    if (idx !== 9) {
      bg = idx % 2 === 0 ? BG : BG_WARM;
      body = `
        ${pill(84, 72, c.traveller, stepNum)}
        <g opacity="${op}" transform="translate(0, ${driftY})">
          <text x="84" y="265" font-family="${f}" font-size="${lang === "ne" ? 40 : 44}" font-weight="800" fill="${NAVY}">${esc(titles[0])}</text>
          <text x="84" y="324" font-family="${f}" font-size="${lang === "ne" ? 40 : 44}" font-weight="800" fill="${ORANGE}">${esc(titles[1])}</text>
          <text x="84" y="388" font-family="${f}" font-size="21" fill="${SLATE}">${esc(titles[2])}</text>
          ${rightCard}
        </g>
      `;
    }
  } else if (idx === 10) {
    bg = NAVY;
    dark = true;
    body = `
      ${pill(84, 72, c.guideTag, "", true)}
      <g opacity="${op}" transform="translate(0, ${driftY})">
        <text x="84" y="218" font-family="${f}" font-size="44" font-weight="800" fill="#FFFFFF">${esc(c.s10T1)}</text>
        <text x="84" y="276" font-family="${f}" font-size="44" font-weight="800" fill="${ORANGE}">${esc(c.s10T2)}</text>
        <g transform="translate(84, 345)">
          ${c.s10Steps
            .map((st, i) => {
              const p = easeOutCubic(clamp((localSec - 0.5 - i * 0.65) / 0.75));
              return `
                <g transform="translate(${i * 284}, 0)" opacity="${p.toFixed(2)}">
                  <rect width="264" height="142" rx="22" fill="rgba(255,255,255,0.08)" stroke="${i === 3 ? ORANGE : "rgba(255,255,255,0.18)"}" stroke-width="2"/>
                  <circle cx="36" cy="42" r="17" fill="${ORANGE}"/>
                  <text x="36" y="48" text-anchor="middle" font-family="${f}" font-size="16" font-weight="800" fill="#FFFFFF">${i + 1}</text>
                  <text x="22" y="102" font-family="${f}" font-size="20" font-weight="700" fill="#FFFFFF">${esc(st)}</text>
                </g>`;
            })
            .join("")}
        </g>
      </g>
    `;
  } else {
    // Scene 11: Memorable closing with requested final message
    bg = NAVY;
    dark = true;
    const msgIn = easeOutCubic(clamp((localSec - 1.6) / 0.9));
    body = `
      <circle cx="640" cy="260" r="245" fill="${ORANGE}" opacity="0.22"/>
      <g opacity="${enter.toFixed(3)}">
        <image href="${logoUri}" x="572" y="88" width="136" height="136"/>
        <text x="640" y="290" text-anchor="middle" font-family="${f}" font-size="68" font-weight="900" fill="#FFFFFF">Connect</text>
        <text x="640" y="340" text-anchor="middle" font-family="${f}" font-size="24" fill="#CBD5E1">${esc(c.s2Tag)}</text>
        <g opacity="${msgIn.toFixed(2)}" transform="translate(0, ${Math.round((1 - msgIn) * 14)})">
          <rect x="190" y="388" width="900" height="126" rx="28" fill="rgba(242,84,0,0.18)" stroke="${ORANGE}" stroke-width="2"/>
          <text x="640" y="438" text-anchor="middle" font-family="${f}" font-size="${lang === "ne" ? 26 : 28}" font-weight="800" fill="#FFFFFF">${esc(c.s11Headline)}</text>
          <text x="640" y="480" text-anchor="middle" font-family="${f}" font-size="${lang === "ne" ? 20 : 22}" font-weight="600" fill="#FDE3D4">${esc(c.s11Sub)}</text>
        </g>
      </g>
    `;
  }

  const pw = Math.round((tTotal / totalDur) * W);
  const capText = c.captions[idx];
  const capFontSize = capText.length > 76 ? 16 : 18;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <rect width="${W}" height="${H}" fill="${bg}"/>
    ${body}
    <g transform="translate(640, 666)">
      <rect x="-560" y="-26" width="1120" height="46" rx="23" fill="${dark ? "rgba(0,0,0,0.56)" : "rgba(15,34,61,0.92)"}"/>
      <text x="0" y="3" text-anchor="middle" font-family="${f}" font-size="${capFontSize}" font-weight="600" fill="#FFFFFF">${esc(capText)}</text>
    </g>
    <rect x="0" y="${H - 6}" width="${W}" height="6" fill="rgba(15,34,61,0.12)"/>
    <rect x="0" y="${H - 6}" width="${pw}" height="6" fill="${ORANGE}"/>
  </svg>`;
}

async function renderLang(lang, assets) {
  console.log(`\n=== Building ${lang.toUpperCase()} dynamic timeline & audio ===`);
  const timeline = await buildTimeline(lang);
  for (const sc of timeline.scenes) {
    console.log(
      `  Scene ${String(sc.idx).padStart(2, "0")}: voice=${sc.clipDur.toFixed(2)}s -> slot=${sc.dur.toFixed(2)}s [${sc.start.toFixed(2)}s..${sc.end.toFixed(2)}s]`,
    );
  }
  console.log(`  Total ${lang.toUpperCase()} duration: ${timeline.totalDur.toFixed(2)}s (${timeline.totalFrames} frames @ ${FPS}fps)`);

  const audioPath = await buildAudioTrack(lang, timeline);
  await writeCaptionsVtt(lang, timeline);

  // Poster from Scene 2 (logo reveal, mid-scene)
  const sc2 = timeline.scenes[2];
  const posterSvg = renderFrameSvg(lang, sc2, sc2.dur * 0.5, sc2.start + sc2.dur * 0.5, timeline.totalDur, assets);
  await sharp(Buffer.from(posterSvg)).jpeg({ quality: 86, mozjpeg: true }).toFile(path.join(OUT_DIR, `poster-${lang}.jpg`));
  if (lang === "en") {
    await sharp(Buffer.from(posterSvg)).jpeg({ quality: 86, mozjpeg: true }).toFile(path.join(OUT_DIR, "poster.jpg"));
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
    "24",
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
      code === 0 ? res() : rej(new Error(`ffmpeg ${lang} failed ${code}: ${ffErr.slice(-500)}`)),
    ),
  );

  // Build flat frame schedule so each frame maps directly to its scene
  const schedule = [];
  for (const sc of timeline.scenes) {
    for (let f = 0; f < sc.frames; f++) {
      schedule.push({ sc, localSec: f / FPS, tTotal: (sc.startFrame + f) / FPS });
    }
  }

  const BATCH = 10;
  for (let i = 0; i < schedule.length; i += BATCH) {
    const slice = schedule.slice(i, i + BATCH);
    const bufs = await Promise.all(
      slice.map(({ sc, localSec, tTotal }) => {
        const svg = renderFrameSvg(lang, sc, localSec, tTotal, timeline.totalDur, assets);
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

async function loadImageDataUri(filePath) {
  const buf = await readFile(filePath);
  const ext = path.extname(filePath).toLowerCase();
  const mime = ext === ".svg" ? "image/svg+xml" : ext === ".jpg" || ext === ".jpeg" ? "image/jpeg" : "image/png";
  return `data:${mime};base64,${buf.toString("base64")}`;
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  const logoUri = await loadImageDataUri(path.join(ROOT, "public", "connect-logo.png"));

  const paymentFiles = ["esewa.svg", "khalti.png", "fonepay.png", "imepay.svg", "visa.svg", "mastercard.svg"];
  const payments = await Promise.all(
    paymentFiles.map(async (f) => ({
      name: f,
      uri: await loadImageDataUri(path.join(ROOT, "public", "payments", f)),
    })),
  );

  const assets = { logoUri, payments };
  const enMeta = await renderLang("en", assets);
  const neMeta = await renderLang("ne", assets);

  await writeFile(path.join(TTS_DIR, "video-meta.json"), JSON.stringify({ en: enMeta, ne: neMeta }, null, 2));

  for (const old of ["introducing-connect-1080p.mp4", "introducing-connect-720p.mp4", "introducing-connect.webm"]) {
    await unlink(path.join(OUT_DIR, old)).catch(() => {});
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
