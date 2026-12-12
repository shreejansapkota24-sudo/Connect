/**
 * Renders two silky-smooth 30fps narrated 60-second explainer videos (English & Nepali)
 * with neural voiceover (storage/tts/*.mp3) + warm ambient background pad into /public/video/.
 *
 * Outputs:
 *   public/video/introducing-connect-en.mp4  (English visuals + English voiceover + soft music)
 *   public/video/introducing-connect-ne.mp4  (Nepali visuals  + Nepali voiceover  + soft music)
 *   public/video/poster-en.jpg
 *   public/video/poster-ne.jpg
 */
import { mkdir, readFile, stat, unlink } from "fs/promises";
import { spawn } from "child_process";
import path from "path";
import sharp from "sharp";
import ffmpegPath from "ffmpeg-static";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "public", "video");
const TTS_DIR = path.join(ROOT, "storage", "tts");

const FPS = 30;
const DURATION = 60;
const TOTAL_FRAMES = FPS * DURATION;
const W = 1280;
const H = 720;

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
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const COPY = {
  en: {
    font: "Segoe UI, Inter, Arial, sans-serif",
    s0Tag: "NEPAL · LOCAL STORIES",
    s0Title: "Nepal is full of stories.",
    s1A: "Finding a guide you can trust",
    s1B: "shouldn't be hard.",
    s1Bad: "Unverified · Unclear price",
    s2Eyebrow: "INTRODUCING",
    s2Tag: "Explore Nepal with a local you can trust.",
    s3Title: "Verified guides, one trusted marketplace",
    s3User: "Connect User",
    s3UserSub: "For Travellers",
    s3UserL1: "Browse verified local guides",
    s3UserL2: "Chat & agree a fair price",
    s3UserL3: "Book securely in the app",
    s3Guide: "Connect Guide",
    s3GuideSub: "For Local Guides",
    s3GuideL1: "Submit ID & guide licence",
    s3GuideL2: "Set your own tour rates",
    s3GuideL3: "Manage trips & earn fairly",
    traveller: "FOR TRAVELLERS",
    s4T1: "Download Connect User",
    s4T2: "and sign up in a minute.",
    s4Sub: "Available in English & नेपाली for Android and iOS.",
    s5T1: "Search by destination,",
    s5T2: "language & reviews.",
    s5Sub: "Kathmandu · Pokhara · Chitwan · Everest · Annapurna",
    s6T1: "Check the verified badge",
    s6T2: "& real traveller reviews.",
    s6Sub: "Every guide's ID and licence is manually reviewed.",
    s7T1: "Chat with your guide",
    s7T2: "and agree a fair price.",
    s7Sub: "Plan routes directly in-app with clear expectations.",
    s8T1: "Book securely",
    s8T2: "inside the app.",
    s8Sub: "Protected booking records & local Nepali payments.",
    s8Conf: "Booking Confirmed",
    s9T1: "Enjoy your trip,",
    s9T2: "leave an honest review.",
    s9Sub: "Real ratings strengthen the travel community.",
    guideTag: "FOR LOCAL GUIDES",
    s10T1: "Turn local knowledge",
    s10T2: "into independent income.",
    s10Steps: ["Download Guide App", "Submit Documents", "Team Verifies You", "Set Price & Earn"],
    s11Soon: "Full launch video coming soon · Stay tuned",
    captions: [
      "Nepal is full of stories.",
      "Finding a guide you can trust shouldn't be hard.",
      "Introducing Connect — Explore Nepal with a local you can trust.",
      "Connect links travellers with verified local guides across two apps.",
      "Step 1: Download Connect User and sign up in a minute.",
      "Step 2: Search by destination, language and reviews.",
      "Step 3: Check the verified badge, profile and traveller reviews.",
      "Step 4: Chat with your guide and agree a fair price.",
      "Step 5: Book securely inside the app.",
      "Step 6: Enjoy your trip, then leave an honest review.",
      "For Guides: Register, get verified, set your price and earn.",
      "Connect — Full launch video coming soon. Stay tuned.",
    ],
  },
  ne: {
    font: "Nirmala UI, Mangal, sans-serif",
    s0Tag: "नेपाल · स्थानीय कथा",
    s0Title: "नेपाल कथाहरूले भरिएको छ।",
    s1A: "भरपर्दो स्थानीय गाइड खोज्न",
    s1B: "गाह्रो हुनु हुँदैन।",
    s1Bad: "अप्रमाणित · अस्पष्ट मूल्य",
    s2Eyebrow: "प्रस्तुत छ",
    s2Tag: "भरपर्दो स्थानीयसँग नेपाल घुम्नुहोस्।",
    s3Title: "प्रमाणित गाइडहरूको भरपर्दो बजार",
    s3User: "Connect User",
    s3UserSub: "यात्रुका लागि",
    s3UserL1: "प्रमाणित गाइड खोज्नुहोस्",
    s3UserL2: "च्याट र उचित मूल्य सहमति",
    s3UserL3: "एप भित्रै सुरक्षित बुकिङ",
    s3Guide: "Connect Guide",
    s3GuideSub: "स्थानीय गाइडका लागि",
    s3GuideL1: "परिचय र इजाजतपत्र पेश",
    s3GuideL2: "आफ्नै टुर मूल्य तोक्नुहोस्",
    s3GuideL3: "यात्रा व्यवस्थापन र कमाइ",
    traveller: "यात्रुका लागि",
    s4T1: "Connect User डाउनलोड गरी",
    s4T2: "एक मिनेटमा साइन अप गर्नुहोस्।",
    s4Sub: "अंग्रेजी र नेपाली भाषामा Android र iOS का लागि।",
    s5T1: "गन्तव्य, भाषा र",
    s5T2: "समीक्षाअनुसार खोज्नुहोस्।",
    s5Sub: "काठमाडौँ · पोखरा · चितवन · सगरमाथा · अन्नपूर्ण",
    s6T1: "प्रमाणित ब्याज र वास्तविक",
    s6T2: "यात्रु समीक्षा हेर्नुहोस्।",
    s6Sub: "हरेक गाइडको कागजात हाम्रो टोलीले जाँच गर्छ।",
    s7T1: "गाइडसँग च्याट गरी",
    s7T2: "उचित मूल्यमा सहमति गर्नुहोस्।",
    s7Sub: "बिचौलिया बिना सिधै यात्रा योजना बनाउनुहोस्।",
    s8T1: "एप भित्रै सुरक्षित",
    s8T2: "बुकिङ पक्का गर्नुहोस्।",
    s8Sub: "स्थानीय वालेट र कार्डमार्फत सुरक्षित भुक्तानी।",
    s8Conf: "बुकिङ पक्का भयो",
    s9T1: "यात्राको आनन्द लिनुहोस्,",
    s9T2: "इमानदार समीक्षा दिनुहोस्।",
    s9Sub: "वास्तविक समीक्षाले यात्रु समुदायलाई मद्दत गर्छ।",
    guideTag: "स्थानीय गाइडका लागि",
    s10T1: "आफ्नो स्थानीय ज्ञानलाई",
    s10T2: "स्वतन्त्र आम्दानीमा बदल्नुहोस्।",
    s10Steps: ["Guide एप डाउनलोड", "कागजात पेश", "टोली प्रमाणीकरण", "मूल्य तोकी कमाउनुहोस्"],
    s11Soon: "पूर्ण लन्च भिडियो छिट्टै आउँदैछ · सँगै रहनुहोस्",
    captions: [
      "नेपाल कथाहरूले भरिएको देश हो।",
      "भरपर्दो स्थानीय गाइड खोज्न गाह्रो हुनु हुँदैन।",
      "प्रस्तुत छ Connect — भरपर्दो स्थानीयसँग नेपाल घुम्नुहोस्।",
      "Connect ले यात्रु र प्रमाणित स्थानीय गाइडलाई जोड्छ।",
      "चरण १: Connect User डाउनलोड गरी एक मिनेटमा साइन अप गर्नुहोस्।",
      "चरण २: गन्तव्य, भाषा र समीक्षाअनुसार गाइड खोज्नुहोस्।",
      "चरण ३: प्रमाणित ब्याज र वास्तविक यात्रु समीक्षा हेर्नुहोस्।",
      "चरण ४: गाइडसँग च्याट गरी उचित मूल्यमा सहमति गर्नुहोस्।",
      "चरण ५: एप भित्रै सुरक्षित बुकिङ पक्का गर्नुहोस्।",
      "चरण ६: यात्राको आनन्द लिनुहोस् र इमानदार समीक्षा दिनुहोस्।",
      "गाइडका लागि: दर्ता, प्रमाणीकरणपछि आफ्नै मूल्यमा कमाउनुहोस्।",
      "Connect — पूर्ण लन्च भिडियो छिट्टै आउँदैछ।",
    ],
  },
};

function runFfmpeg(args) {
  return new Promise((resolve, reject) => {
    const p = spawn(ffmpegPath, args, { stdio: ["ignore", "pipe", "pipe"] });
    let err = "";
    p.stderr.on("data", (d) => (err += d.toString()));
    p.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}: ${err.slice(-500)}`))));
  });
}

/** Mixes 12 scene voiceovers cleanly onto 5s slots + warm soft ambient harmonic bed. */
async function buildAudioTrack(lang) {
  const outAudio = path.join(TTS_DIR, `mix-${lang}.m4a`);
  const inputs = [];
  const filters = [];

  for (let i = 0; i < 12; i++) {
    inputs.push("-i", path.join(TTS_DIR, `${lang}-${String(i).padStart(2, "0")}.mp3`));
    const delayMs = i * 5000 + 220;
    // Normalize each clip cleanly & place on its exact 5s slot (trim max 4.65s so zero overlap)
    filters.push(`[${i}:a]atrim=0:4.65,asetpts=PTS-STARTPTS,adelay=${delayMs}|${delayMs},volume=1.18[v${i}]`);
  }

  // Synthesize warm, calm ambient chord pad (C4 + G3 + E4 gentle filtered warmth, subtle -22dB)
  const voiceRefs = Array.from({ length: 12 }, (_, i) => `[v${i}]`).join("");
  filters.push(`${voiceRefs}amix=inputs=12:duration=longest:normalize=0[voice]`);
  filters.push(
    `aevalsrc=0.045*sin(2*PI*261.63*t)+0.035*sin(2*PI*329.63*t)+0.03*sin(2*PI*392.00*t)+0.025*sin(2*PI*196.00*t)*(0.7+0.3*sin(2*PI*0.12*t)):s=44100:d=60,lowpass=f=680,afade=t=in:st=0:d=1.8,afade=t=out:st=57.5:d=2.5,volume=0.32[pad]`,
  );
  filters.push(`[voice][pad]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.92,atrim=0:60[out]`);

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
    "-t",
    "60",
    outAudio,
  ]);
  return outAudio;
}

function renderFrameSvg(lang, tTotal, logoUri) {
  const c = COPY[lang];
  const idx = Math.min(11, Math.floor(tTotal / 5));
  const localT = (tTotal - idx * 5) / 5; // 0..1
  const enter = easeOutCubic(localT / 0.22);
  const exit = localT > 0.88 ? 1 - easeInOut((localT - 0.88) / 0.12) : 1;
  const op = (enter * exit).toFixed(3);
  const driftY = Math.round((1 - enter) * 22 - localT * 6); // subtle continuous gentle lift
  const f = c.font;

  let bg = BG;
  let dark = false;
  let body = "";

  const pill = (x, y, label, stepNum = "", isDark = false) => `
    <g transform="translate(${x}, ${y})">
      <rect width="${stepNum ? 250 : 210}" height="36" rx="18" fill="${isDark ? "rgba(255,255,255,0.12)" : ORANGE_SOFT}"/>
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
    const draw = easeOutCubic(clamp(localT / 0.65));
    const dash = 1700;
    const off = Math.round(dash * (1 - draw));
    body = `
      <circle cx="980" cy="180" r="${Math.round(110 + localT * 18)}" fill="${ORANGE}" opacity="0.2"/>
      <g opacity="${op}" transform="translate(0, ${driftY})">
        <text x="640" y="238" text-anchor="middle" font-family="${f}" font-size="18" font-weight="700" fill="#FDE3D4" letter-spacing="4">${esc(c.s0Tag)}</text>
        <text x="640" y="316" text-anchor="middle" font-family="${f}" font-size="62" font-weight="800" fill="#FFFFFF">${esc(c.s0Title)}</text>
      </g>
      <path d="M0 560 L170 400 L310 475 L510 310 L690 450 L880 325 L1060 445 L1185 375 L1280 460 L1280 720 L0 720 Z" fill="#173054" opacity="${(0.85 * draw).toFixed(2)}"/>
      <path d="M0 560 L170 400 L310 475 L510 310 L690 450 L880 325 L1060 445 L1185 375 L1280 460" fill="none" stroke="${ORANGE}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${dash}" stroke-dashoffset="${off}"/>
    `;
  } else if (idx === 1) {
    bg = BG_WARM;
    const fadeBad = clamp(1 - (localT - 0.35) / 0.45);
    body = `
      <g opacity="${op}" transform="translate(0, ${driftY})">
        <text x="640" y="152" text-anchor="middle" font-family="${f}" font-size="46" font-weight="800" fill="${NAVY}">${esc(c.s1A)}</text>
        <text x="640" y="210" text-anchor="middle" font-family="${f}" font-size="46" font-weight="800" fill="${ORANGE}">${esc(c.s1B)}</text>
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
    const sc = 0.88 + 0.12 * enter + localT * 0.025;
    body = `
      <circle cx="640" cy="310" r="220" fill="${ORANGE}" opacity="0.22"/>
      <g opacity="${op}" transform="translate(640, 310) scale(${sc.toFixed(3)}) translate(-640, -310)">
        <image href="${logoUri}" x="562" y="135" width="156" height="156"/>
        <text x="640" y="348" text-anchor="middle" font-family="${f}" font-size="20" font-weight="700" fill="#FDE3D4" letter-spacing="4">${esc(c.s2Eyebrow)}</text>
        <text x="640" y="422" text-anchor="middle" font-family="${f}" font-size="74" font-weight="900" fill="#FFFFFF">Connect</text>
        <text x="640" y="476" text-anchor="middle" font-family="${f}" font-size="26" fill="#CBD5E1">${esc(c.s2Tag)}</text>
      </g>
    `;
  } else if (idx === 3) {
    bg = BG_WARM;
    body = `
      <g opacity="${op}" transform="translate(0, ${driftY})">
        <text x="640" y="118" text-anchor="middle" font-family="${f}" font-size="40" font-weight="800" fill="${NAVY}">${esc(c.s3Title)}</text>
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

    const subAnim = easeOutCubic(clamp((localT - 0.18) / 0.35));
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
          <rect x="34" y="346" width="272" height="48" rx="24" fill="${ORANGE}" opacity="${(0.6 + 0.4 * subAnim).toFixed(2)}"/>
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
      const m2 = easeOutCubic(clamp((localT - 0.25) / 0.25));
      const m3 = easeOutCubic(clamp((localT - 0.5) / 0.25));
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
      const s = 0.72 + 0.28 * subAnim;
      rightCard = `
        <g transform="translate(765, 130)">
          <rect width="415" height="415" rx="30" fill="#FFFFFF" stroke="${BORDER}" stroke-width="2"/>
          <g transform="translate(207, 115) scale(${s.toFixed(3)}) translate(-207, -115)">
            <circle cx="207" cy="115" r="52" fill="#ECFDF5"/>
            <circle cx="207" cy="115" r="36" fill="#10B981"/>
            <text x="207" y="130" text-anchor="middle" font-family="${f}" font-size="40" font-weight="900" fill="#FFFFFF">✓</text>
          </g>
          <text x="207" y="216" text-anchor="middle" font-family="${f}" font-size="28" font-weight="800" fill="${NAVY}">${esc(c.s8Conf)}</text>
          <g transform="translate(34, 275)">
            ${[
              ["eSewa", "#60BB46"],
              ["Khalti", "#5C2D91"],
              ["Fonepay", "#D9232E"],
              ["Cards", "#1434CB"],
            ]
              .map(
                ([name, col], i) => `
              <rect x="${i * 89}" y="0" width="80" height="44" rx="12" fill="${col}"/>
              <text x="${i * 89 + 40}" y="27" text-anchor="middle" font-family="${f}" font-size="13" font-weight="800" fill="#FFFFFF">${name}</text>`,
              )
              .join("")}
          </g>
        </g>`;
    } else {
      // Scene 9: centered stars
      bg = BG_WARM;
      body = `
        ${pill(84, 72, c.traveller, stepNum)}
        <g opacity="${op}" transform="translate(0, ${driftY})">
          <text x="640" y="230" text-anchor="middle" font-family="${f}" font-size="50" font-weight="800" fill="${NAVY}">${esc(titles[0])}</text>
          <text x="640" y="294" text-anchor="middle" font-family="${f}" font-size="50" font-weight="800" fill="${ORANGE}">${esc(titles[1])}</text>
          <g transform="translate(360, 355)">
            ${[0, 1, 2, 3, 4]
              .map((i) => {
                const st = easeOutCubic(clamp((localT - i * 0.09) / 0.22));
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
          <text x="84" y="265" font-family="${f}" font-size="46" font-weight="800" fill="${NAVY}">${esc(titles[0])}</text>
          <text x="84" y="325" font-family="${f}" font-size="46" font-weight="800" fill="${ORANGE}">${esc(titles[1])}</text>
          <text x="84" y="390" font-family="${f}" font-size="22" fill="${SLATE}">${esc(titles[2])}</text>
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
        <text x="84" y="218" font-family="${f}" font-size="46" font-weight="800" fill="#FFFFFF">${esc(c.s10T1)}</text>
        <text x="84" y="276" font-family="${f}" font-size="46" font-weight="800" fill="${ORANGE}">${esc(c.s10T2)}</text>
        <g transform="translate(84, 345)">
          ${c.s10Steps
            .map((st, i) => {
              const p = easeOutCubic(clamp((localT - i * 0.12) / 0.24));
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
    bg = NAVY;
    dark = true;
    const soon = easeOutCubic(clamp((localT - 0.3) / 0.3));
    body = `
      <circle cx="640" cy="290" r="230" fill="${ORANGE}" opacity="0.22"/>
      <g opacity="${enter.toFixed(3)}">
        <image href="${logoUri}" x="568" y="120" width="144" height="144"/>
        <text x="640" y="340" text-anchor="middle" font-family="${f}" font-size="72" font-weight="900" fill="#FFFFFF">Connect</text>
        <text x="640" y="394" text-anchor="middle" font-family="${f}" font-size="25" fill="#CBD5E1">${esc(c.s2Tag)}</text>
        <g opacity="${soon.toFixed(2)}">
          <rect x="330" y="446" width="620" height="56" rx="28" fill="rgba(242,84,0,0.22)" stroke="${ORANGE}" stroke-width="2"/>
          <text x="640" y="481" text-anchor="middle" font-family="${f}" font-size="21" font-weight="700" fill="#FFFFFF">${esc(c.s11Soon)}</text>
        </g>
      </g>
    `;
  }

  const pw = Math.round((tTotal / DURATION) * W);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <rect width="${W}" height="${H}" fill="${bg}"/>
    ${body}
    <g transform="translate(640, 666)">
      <rect x="-520" y="-26" width="1040" height="46" rx="23" fill="${dark ? "rgba(0,0,0,0.52)" : "rgba(15,34,61,0.9)"}"/>
      <text x="0" y="3" text-anchor="middle" font-family="${f}" font-size="18" font-weight="600" fill="#FFFFFF">${esc(c.captions[idx])}</text>
    </g>
    <rect x="0" y="${H - 6}" width="${W}" height="6" fill="rgba(15,34,61,0.12)"/>
    <rect x="0" y="${H - 6}" width="${pw}" height="6" fill="${ORANGE}"/>
  </svg>`;
}

async function renderLang(lang, logoUri) {
  console.log(`\n=== Building ${lang.toUpperCase()} audio track ===`);
  const audioPath = await buildAudioTrack(lang);

  // Poster from Scene 3 (logo reveal @ 12.6s)
  const posterSvg = renderFrameSvg(lang, 12.6, logoUri);
  await sharp(Buffer.from(posterSvg)).jpeg({ quality: 86, mozjpeg: true }).toFile(path.join(OUT_DIR, `poster-${lang}.jpg`));
  if (lang === "en") await sharp(Buffer.from(posterSvg)).jpeg({ quality: 86, mozjpeg: true }).toFile(path.join(OUT_DIR, "poster.jpg"));

  const outMp4 = path.join(OUT_DIR, `introducing-connect-${lang}.mp4`);
  console.log(`Rendering ${TOTAL_FRAMES} frames (${W}x${H} @ ${FPS}fps) for ${lang.toUpperCase()}...`);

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
  const done = new Promise((res, rej) => ff.on("close", (code) => (code === 0 ? res() : rej(new Error(`ffmpeg ${lang} failed ${code}: ${ffErr.slice(-500)}`)))));

  const BATCH = 8;
  for (let i = 0; i < TOTAL_FRAMES; i += BATCH) {
    const end = Math.min(TOTAL_FRAMES, i + BATCH);
    const bufs = await Promise.all(
      Array.from({ length: end - i }, (_, k) => {
        const svg = renderFrameSvg(lang, (i + k) / FPS, logoUri);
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
  console.log(`DONE ${path.basename(outMp4)}: ${(s.size / 1048576).toFixed(2)} MB`);
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  const logoBuf = await readFile(path.join(ROOT, "public", "connect-logo.png"));
  const logoUri = `data:image/png;base64,${logoBuf.toString("base64")}`;

  await renderLang("en", logoUri);
  await renderLang("ne", logoUri);

  // Clean up old silent video files so repo stays lean
  for (const old of ["introducing-connect-1080p.mp4", "introducing-connect-720p.mp4", "introducing-connect.webm"]) {
    await unlink(path.join(OUT_DIR, old)).catch(() => {});
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
