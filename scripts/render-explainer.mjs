/**
 * Renders the 60-second "Introducing Connect" animated explainer video directly from code
 * using sharp (SVG -> raw RGBA) + ffmpeg-static (H.264 1080p MP4, 720p mobile MP4, WebM),
 * plus a crisp poster.jpg and English/Nepali WebVTT captions into /public/video/.
 *
 * Run: node scripts/render-explainer.mjs
 */
import { mkdir, readFile, writeFile, stat } from "fs/promises";
import { spawn } from "child_process";
import path from "path";
import sharp from "sharp";
import ffmpegPath from "ffmpeg-static";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "public", "video");
const FPS = 20;
const DURATION = 60;
const TOTAL_FRAMES = FPS * DURATION;
const W = 1920;
const H = 1080;

const ORANGE = "#F25400";
const ORANGE_SOFT = "#FDE3D4";
const CREAM = "#FAF7F2";
const NAVY = "#0F223D";
const NAVY_MID = "#1B365D";
const INK = "#1C1917";
const MUTED = "#57534E";

const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const easeOut = (t) => 1 - Math.pow(1 - clamp(t), 3);
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const SCENES = [
  { start: 0, end: 5, captionEn: "Nepal is full of stories.", captionNe: "नेपाल कथाहरूले भरिएको देश हो।" },
  { start: 5, end: 10, captionEn: "But finding a guide you can trust shouldn't be hard.", captionNe: "तर भरपर्दो गाइड खोज्न गाह्रो हुनु हुँदैन।" },
  { start: 10, end: 15, captionEn: "Introducing Connect — Explore Nepal with a local you can trust.", captionNe: "प्रस्तुत छ Connect — भरपर्दो स्थानीयसँग नेपाल घुम्नुहोस्।" },
  { start: 15, end: 20, captionEn: "Connect is Nepal's marketplace for verified local guides.", captionNe: "Connect प्रमाणित स्थानीय गाइडहरूको नेपाली बजार हो।" },
  { start: 20, end: 25, captionEn: "For Travellers · Step 1: Download Connect User and sign up in a minute.", captionNe: "यात्रुका लागि · चरण १: Connect User डाउनलोड गरी एक मिनेटमा साइन अप गर्नुहोस्।" },
  { start: 25, end: 30, captionEn: "Step 2: Search by destination, language and reviews.", captionNe: "चरण २: गन्तव्य, भाषा र समीक्षाअनुसार खोज्नुहोस्।" },
  { start: 30, end: 35, captionEn: "Step 3: Check the verified badge, profile and real traveller reviews.", captionNe: "चरण ३: प्रमाणित ब्याज, प्रोफाइल र वास्तविक यात्रु समीक्षा हेर्नुहोस्।" },
  { start: 35, end: 40, captionEn: "Step 4: Chat with your guide and agree a fair price.", captionNe: "चरण ४: गाइडसँग च्याट गरी उचित मूल्यमा सहमति गर्नुहोस्।" },
  { start: 40, end: 45, captionEn: "Step 5: Book securely inside the app.", captionNe: "चरण ५: एप भित्रै सुरक्षित रूपमा बुक गर्नुहोस्।" },
  { start: 45, end: 50, captionEn: "Step 6: Enjoy your trip, then leave an honest review.", captionNe: "चरण ६: यात्राको आनन्द लिनुहोस् र इमानदार समीक्षा दिनुहोस्।" },
  { start: 50, end: 55, captionEn: "For Guides: Download Connect Guide, submit documents, get verified, set your own price and earn.", captionNe: "गाइडका लागि: Connect Guide डाउनलोड, कागजात पेश, प्रमाणीकरणपछि आफ्नै मूल्यमा टुर बनाई कमाउनुहोस्।" },
  { start: 55, end: 60, captionEn: "Connect. Explore Nepal with a local you can trust. Full launch video coming soon.", captionNe: "Connect। भरपर्दो स्थानीयसँग नेपाल घुम्नुहोस्। पूर्ण लन्च भिडियो छिट्टै आउँदैछ।" },
];

function vttTime(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, "0");
  const s = String(sec % 60).padStart(2, "0");
  return `00:${m}:${s}.000`;
}

function makeVtt(lang) {
  return [
    "WEBVTT",
    "",
    ...SCENES.map((sc, i) => `${i + 1}\n${vttTime(sc.start)} --> ${vttTime(sc.end)}\n${lang === "ne" ? sc.captionNe : sc.captionEn}\n`),
  ].join("\n");
}

function phoneFrame(x, y, w, h, innerSvg) {
  return `
    <g transform="translate(${x}, ${y})">
      <rect x="8" y="14" width="${w}" height="${h}" rx="48" fill="rgba(15,34,61,0.18)"/>
      <rect x="0" y="0" width="${w}" height="${h}" rx="46" fill="#0F172A"/>
      <rect x="14" y="14" width="${w - 28}" height="${h - 28}" rx="36" fill="#FFFFFF"/>
      <rect x="${w / 2 - 58}" y="26" width="116" height="14" rx="7" fill="#0F172A"/>
      <g transform="translate(14, 14)">${innerSvg}</g>
    </g>
  `;
}

function stepBadge(label, stepText, dark = false) {
  return `
    <g transform="translate(120, 118)">
      <rect x="0" y="0" width="290" height="54" rx="27" fill="${dark ? "rgba(255,255,255,0.12)" : ORANGE_SOFT}" stroke="${dark ? "rgba(255,255,255,0.22)" : "rgba(242,84,0,0.28)"}" stroke-width="2"/>
      <circle cx="30" cy="27" r="9" fill="${ORANGE}"/>
      <text x="54" y="35" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="800" fill="${dark ? "#FFFFFF" : "#913200"}" letter-spacing="1.5">${esc(label)}</text>
      ${
        stepText
          ? `<rect x="310" y="0" width="150" height="54" rx="27" fill="${NAVY}"/>
             <text x="385" y="35" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="800" fill="#FFFFFF">${esc(stepText)}</text>`
          : ""
      }
    </g>
  `;
}

function captionBar(text, dark = false) {
  return `
    <g transform="translate(960, 995)">
      <rect x="-760" y="-42" width="1520" height="72" rx="36" fill="${dark ? "rgba(0,0,0,0.58)" : "rgba(15,34,61,0.92)"}"/>
      <text x="0" y="4" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="28" font-weight="600" fill="#FFFFFF">${esc(text)}</text>
    </g>
  `;
}

function progressBar(tTotal) {
  const pw = Math.round((tTotal / DURATION) * W);
  return `
    <rect x="0" y="${H - 10}" width="${W}" height="10" fill="rgba(15,34,61,0.12)"/>
    <rect x="0" y="${H - 10}" width="${pw}" height="10" fill="${ORANGE}"/>
  `;
}

function renderSceneSvg(tTotal, logoDataUri) {
  const idx = Math.min(SCENES.length - 1, Math.floor(tTotal / 5));
  const localT = (tTotal - idx * 5) / 5; // 0..1 within scene
  const enter = easeOut(localT / 0.25);
  const exit = localT > 0.88 ? 1 - easeOut((localT - 0.88) / 0.12) : 1;
  const op = (enter * exit).toFixed(3);
  const dy = Math.round((1 - enter) * 34);
  const sc = SCENES[idx];

  // Prayer flag accent strip at top
  const prayerFlags = `
    <rect x="0" y="0" width="384" height="8" fill="#1D4ED8"/>
    <rect x="384" y="0" width="384" height="8" fill="#F8FAFC"/>
    <rect x="768" y="0" width="384" height="8" fill="#DC2626"/>
    <rect x="1152" y="0" width="384" height="8" fill="#15803D"/>
    <rect x="1536" y="0" width="384" height="8" fill="#F59E0B"/>
  `;

  let bg = CREAM;
  let dark = false;
  let body = "";

  if (idx === 0) {
    // 0-5s: Nepal is full of stories. Mountain skyline draws in.
    bg = NAVY;
    dark = true;
    const draw = easeOut(clamp(localT / 0.65));
    const dash = 2600;
    const offset = Math.round(dash * (1 - draw));
    body = `
      <circle cx="1520" cy="240" r="190" fill="${ORANGE}" opacity="${(0.28 * enter).toFixed(2)}"/>
      <g opacity="${op}" transform="translate(0, ${dy})">
        <text x="960" y="340" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="28" font-weight="700" fill="${ORANGE_SOFT}" letter-spacing="6">HIMALAYAS · HERITAGE · PEOPLE</text>
        <text x="960" y="455" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="96" font-weight="900" fill="#FFFFFF">Nepal is full of stories.</text>
      </g>
      <path d="M0 840 L260 600 L440 710 L760 440 L1010 660 L1290 470 L1560 650 L1760 540 L1920 680 L1920 1080 L0 1080 Z" fill="${NAVY_MID}" opacity="${(0.85 * draw).toFixed(2)}"/>
      <path d="M0 840 L260 600 L440 710 L760 440 L1010 660 L1290 470 L1560 650 L1760 540 L1920 680" fill="none" stroke="${ORANGE}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${dash}" stroke-dashoffset="${offset}"/>
    `;
  } else if (idx === 1) {
    // 5-10s: But finding a guide you can trust shouldn't be hard. Unverified cards fade away.
    const fadeBad = clamp(1 - (localT - 0.35) / 0.45);
    body = `
      <g opacity="${op}" transform="translate(0, ${dy})">
        <text x="960" y="210" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="68" font-weight="900" fill="${NAVY}">Finding a guide you can trust</text>
        <text x="960" y="295" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="68" font-weight="900" fill="${ORANGE}">shouldn't be hard.</text>
      </g>
      <g opacity="${(fadeBad * exit).toFixed(2)}">
        ${[0, 1, 2]
          .map(
            (i) => `
          <g transform="translate(${250 + i * 510}, ${410 + (i % 2) * 35})">
            <rect width="420" height="290" rx="34" fill="#FFFFFF" stroke="#E7E5E4" stroke-width="3"/>
            <circle cx="90" cy="95" r="44" fill="#E7E5E4"/>
            <text x="90" y="112" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="48" font-weight="800" fill="#78716C">?</text>
            <rect x="160" y="66" width="210" height="22" rx="11" fill="#E7E5E4"/>
            <rect x="160" y="106" width="140" height="18" rx="9" fill="#F5F5F4"/>
            <rect x="44" y="185" width="332" height="58" rx="18" fill="#FEF2F2" stroke="#FECACA" stroke-width="2"/>
            <text x="210" y="222" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="700" fill="#B91C1C">Unverified · Unclear price</text>
          </g>`,
          )
          .join("")}
      </g>
    `;
  } else if (idx === 2) {
    // 10-15s: Introducing Connect. Logo reveal with tagline.
    bg = NAVY;
    dark = true;
    const s = 0.8 + 0.2 * enter;
    body = `
      <circle cx="960" cy="460" r="340" fill="${ORANGE}" opacity="0.22"/>
      <g opacity="${op}" transform="translate(960, 440) scale(${s.toFixed(3)}) translate(-960, -440)">
        <image href="${logoDataUri}" x="835" y="190" width="250" height="250"/>
        <text x="960" y="545" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="34" font-weight="700" fill="${ORANGE_SOFT}" letter-spacing="5">INTRODUCING</text>
        <text x="960" y="650" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="112" font-weight="900" fill="#FFFFFF">Connect</text>
        <text x="960" y="730" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="40" font-weight="500" fill="#E2E8F0">Explore Nepal with a local you can trust.</text>
      </g>
    `;
  } else if (idx === 3) {
    // 15-20s: Marketplace + two apps (Connect User & Connect Guide)
    body = `
      <g opacity="${op}" transform="translate(0, ${dy})">
        <text x="960" y="170" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="60" font-weight="900" fill="${NAVY}">Nepal's marketplace for verified local guides</text>
        <text x="960" y="235" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="32" font-weight="500" fill="${MUTED}">Two focused apps — built together for travellers and guides</text>
        <g transform="translate(230, 320)">
          <rect width="660" height="470" rx="40" fill="#FFFFFF" stroke="#E7E5E4" stroke-width="3"/>
          <image href="${logoDataUri}" x="52" y="52" width="110" height="110"/>
          <text x="190" y="102" font-family="Segoe UI, Arial, sans-serif" font-size="44" font-weight="900" fill="${NAVY}">Connect User</text>
          <text x="190" y="148" font-family="Segoe UI, Arial, sans-serif" font-size="26" font-weight="700" fill="${ORANGE}">FOR TRAVELLERS</text>
          <text x="52" y="240" font-family="Segoe UI, Arial, sans-serif" font-size="30" fill="${INK}">• Browse verified local guides</text>
          <text x="52" y="302" font-family="Segoe UI, Arial, sans-serif" font-size="30" fill="${INK}">• Chat &amp; negotiate a fair price</text>
          <text x="52" y="364" font-family="Segoe UI, Arial, sans-serif" font-size="30" fill="${INK}">• Book &amp; review securely</text>
        </g>
        <g transform="translate(1030, 320)">
          <rect width="660" height="470" rx="40" fill="${NAVY}"/>
          <image href="${logoDataUri}" x="52" y="52" width="110" height="110"/>
          <text x="190" y="102" font-family="Segoe UI, Arial, sans-serif" font-size="44" font-weight="900" fill="#FFFFFF">Connect Guide</text>
          <text x="190" y="148" font-family="Segoe UI, Arial, sans-serif" font-size="26" font-weight="700" fill="${ORANGE_SOFT}">FOR LOCAL GUIDES</text>
          <text x="52" y="240" font-family="Segoe UI, Arial, sans-serif" font-size="30" fill="#F8FAFC">• Verify ID &amp; guide licence</text>
          <text x="52" y="302" font-family="Segoe UI, Arial, sans-serif" font-size="30" fill="#F8FAFC">• Create tours &amp; set your price</text>
          <text x="52" y="364" font-family="Segoe UI, Arial, sans-serif" font-size="30" fill="#F8FAFC">• Manage trips &amp; earn directly</text>
        </g>
      </g>
    `;
  } else if (idx === 4) {
    // 20-25s: Step 1 Download Connect User & sign up
    body = `
      ${stepBadge("FOR TRAVELLERS", "STEP 1 / 6")}
      <g opacity="${op}" transform="translate(0, ${dy})">
        <text x="120" y="360" font-family="Segoe UI, Arial, sans-serif" font-size="70" font-weight="900" fill="${NAVY}">Download Connect User</text>
        <text x="120" y="445" font-family="Segoe UI, Arial, sans-serif" font-size="70" font-weight="900" fill="${ORANGE}">and sign up in a minute.</text>
        <text x="120" y="535" font-family="Segoe UI, Arial, sans-serif" font-size="34" fill="${MUTED}">Available in English &amp; नेपाली for Android and iOS.</text>
        ${phoneFrame(
          1210,
          140,
          500,
          750,
          `
            <image href="${logoDataUri}" x="180" y="110" width="112" height="112"/>
            <text x="236" y="275" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="34" font-weight="900" fill="${NAVY}">Welcome to Connect</text>
            <rect x="40" y="330" width="392" height="62" rx="18" fill="#F5F5F4" stroke="#E7E5E4" stroke-width="2"/>
            <text x="64" y="370" font-family="Segoe UI, Arial, sans-serif" font-size="22" fill="${MUTED}">Full name</text>
            <rect x="40" y="414" width="392" height="62" rx="18" fill="#F5F5F4" stroke="#E7E5E4" stroke-width="2"/>
            <text x="64" y="454" font-family="Segoe UI, Arial, sans-serif" font-size="22" fill="${MUTED}">Email or phone</text>
            <rect x="40" y="514" width="392" height="68" rx="34" fill="${ORANGE}"/>
            <text x="236" y="558" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="26" font-weight="800" fill="#FFFFFF">Create Account</text>
          `,
        )}
      </g>
    `;
  } else if (idx === 5) {
    // 25-30s: Step 2 Search by destination, language and reviews
    const slideCard = Math.round((1 - easeOut(clamp(localT / 0.5))) * 40);
    body = `
      ${stepBadge("FOR TRAVELLERS", "STEP 2 / 6")}
      <g opacity="${op}" transform="translate(0, ${dy})">
        <text x="120" y="360" font-family="Segoe UI, Arial, sans-serif" font-size="68" font-weight="900" fill="${NAVY}">Search by destination,</text>
        <text x="120" y="445" font-family="Segoe UI, Arial, sans-serif" font-size="68" font-weight="900" fill="${ORANGE}">language &amp; reviews.</text>
        <text x="120" y="535" font-family="Segoe UI, Arial, sans-serif" font-size="34" fill="${MUTED}">Kathmandu · Pokhara · Chitwan · Everest · Annapurna</text>
        ${phoneFrame(
          1180,
          130,
          540,
          770,
          `
            <rect x="28" y="64" width="456" height="58" rx="29" fill="#F5F5F4"/>
            <text x="56" y="102" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="600" fill="${NAVY}">Pokhara · English · 4.8★+</text>
            <g transform="translate(28, ${148 + slideCard})">
              <rect width="456" height="170" rx="26" fill="${CREAM}" stroke="#E7E5E4" stroke-width="2"/>
              <circle cx="62" cy="70" r="34" fill="${NAVY}"/>
              <text x="62" y="80" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="800" fill="#FFFFFF">SG</text>
              <text x="116" y="64" font-family="Segoe UI, Arial, sans-serif" font-size="26" font-weight="800" fill="${NAVY}">Suman Gurung ✓</text>
              <text x="116" y="96" font-family="Segoe UI, Arial, sans-serif" font-size="20" fill="${MUTED}">Pokhara · Annapurna · EN, NE</text>
              <text x="116" y="138" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="800" fill="${ORANGE}">★ 4.9 · NPR 3,800/day</text>
            </g>
            <g transform="translate(28, ${340 + slideCard})">
              <rect width="456" height="170" rx="26" fill="#FFFFFF" stroke="#E7E5E4" stroke-width="2"/>
              <circle cx="62" cy="70" r="34" fill="#8B3507"/>
              <text x="62" y="80" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="800" fill="#FFFFFF">AS</text>
              <text x="116" y="64" font-family="Segoe UI, Arial, sans-serif" font-size="26" font-weight="800" fill="${NAVY}">Anita Shrestha ✓</text>
              <text x="116" y="96" font-family="Segoe UI, Arial, sans-serif" font-size="20" fill="${MUTED}">Kathmandu Heritage · EN, NE</text>
              <text x="116" y="138" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="800" fill="${ORANGE}">★ 5.0 · NPR 3,200/day</text>
            </g>
          `,
        )}
      </g>
    `;
  } else if (idx === 6) {
    // 30-35s: Step 3 Check the verified badge, profile & real traveller reviews
    const pop = easeOut(clamp((localT - 0.15) / 0.35));
    body = `
      ${stepBadge("FOR TRAVELLERS", "STEP 3 / 6")}
      <g opacity="${op}" transform="translate(0, ${dy})">
        <text x="120" y="355" font-family="Segoe UI, Arial, sans-serif" font-size="68" font-weight="900" fill="${NAVY}">Check the verified badge</text>
        <text x="120" y="440" font-family="Segoe UI, Arial, sans-serif" font-size="68" font-weight="900" fill="${ORANGE}">&amp; real traveller reviews.</text>
        <text x="120" y="530" font-family="Segoe UI, Arial, sans-serif" font-size="34" fill="${MUTED}">Every guide's government ID &amp; licence is checked manually.</text>
        <g transform="translate(1120, 175)">
          <rect width="650" height="620" rx="44" fill="#FFFFFF" stroke="#E7E5E4" stroke-width="3"/>
          <circle cx="110" cy="115" r="56" fill="${NAVY}"/>
          <text x="110" y="130" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="38" font-weight="900" fill="#FFFFFF">DS</text>
          <text x="195" y="102" font-family="Segoe UI, Arial, sans-serif" font-size="40" font-weight="900" fill="${NAVY}">Dawa Sherpa</text>
          <text x="195" y="148" font-family="Segoe UI, Arial, sans-serif" font-size="25" fill="${MUTED}">Khumbu · 9 years experience</text>
          <g opacity="${pop.toFixed(2)}">
            <rect x="54" y="210" width="265" height="58" rx="29" fill="#ECFDF5" stroke="#A7F3D0" stroke-width="2"/>
            <text x="186" y="248" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="800" fill="#047857">✓ ID Verified</text>
            <rect x="338" y="210" width="265" height="58" rx="29" fill="${ORANGE_SOFT}"/>
            <text x="470" y="248" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="800" fill="#913200">✓ Licensed Guide</text>
          </g>
          <rect x="54" y="310" width="542" height="235" rx="28" fill="${CREAM}"/>
          <text x="88" y="365" font-family="Segoe UI, Arial, sans-serif" font-size="32" font-weight="800" fill="${ORANGE}">★★★★★  4.9 / 5</text>
          <text x="88" y="422" font-family="Segoe UI, Arial, sans-serif" font-size="26" fill="${INK}">"Safe acclimatisation pace, clear</text>
          <text x="88" y="462" font-family="Segoe UI, Arial, sans-serif" font-size="26" fill="${INK}">pricing and warm Sherpa hospitality."</text>
          <text x="88" y="512" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="700" fill="${MUTED}">— Verified Traveller Review</text>
        </g>
      </g>
    `;
  } else if (idx === 7) {
    // 35-40s: Step 4 Chat with your guide and agree a fair price
    const m1 = easeOut(clamp(localT / 0.25));
    const m2 = easeOut(clamp((localT - 0.25) / 0.25));
    const m3 = easeOut(clamp((localT - 0.5) / 0.25));
    body = `
      ${stepBadge("FOR TRAVELLERS", "STEP 4 / 6")}
      <g opacity="${op}" transform="translate(0, ${dy})">
        <text x="120" y="355" font-family="Segoe UI, Arial, sans-serif" font-size="68" font-weight="900" fill="${NAVY}">Chat with your guide</text>
        <text x="120" y="440" font-family="Segoe UI, Arial, sans-serif" font-size="68" font-weight="900" fill="${ORANGE}">and agree a fair price.</text>
        <text x="120" y="530" font-family="Segoe UI, Arial, sans-serif" font-size="34" fill="${MUTED}">Plan routes and negotiate directly — no middlemen.</text>
        ${phoneFrame(
          1170,
          125,
          550,
          775,
          `
            <rect x="0" y="0" width="522" height="96" rx="34" fill="${NAVY}"/>
            <text x="36" y="64" font-family="Segoe UI, Arial, sans-serif" font-size="28" font-weight="800" fill="#FFFFFF">In-App Chat · Verified Guide</text>
            <g opacity="${m1.toFixed(2)}" transform="translate(26, 130)">
              <rect width="370" height="92" rx="24" fill="#F5F5F4"/>
              <text x="22" y="40" font-family="Segoe UI, Arial, sans-serif" font-size="22" fill="${INK}">Hi! Can we do a 3-day</text>
              <text x="22" y="72" font-family="Segoe UI, Arial, sans-serif" font-size="22" fill="${INK}">Pokhara &amp; Poon Hill hike?</text>
            </g>
            <g opacity="${m2.toFixed(2)}" transform="translate(120, 250)">
              <rect width="376" height="92" rx="24" fill="${NAVY}"/>
              <text x="22" y="40" font-family="Segoe UI, Arial, sans-serif" font-size="22" fill="#FFFFFF">Yes! Available next week.</text>
              <text x="22" y="72" font-family="Segoe UI, Arial, sans-serif" font-size="22" fill="#FFFFFF">Sending you a fair quote.</text>
            </g>
            <g opacity="${m3.toFixed(2)}" transform="translate(26, 385)">
              <rect width="470" height="190" rx="28" fill="${ORANGE_SOFT}" stroke="${ORANGE}" stroke-width="3"/>
              <text x="28" y="48" font-family="Segoe UI, Arial, sans-serif" font-size="20" font-weight="800" fill="#913200">AGREED PRICE OFFER</text>
              <text x="28" y="102" font-family="Segoe UI, Arial, sans-serif" font-size="44" font-weight="900" fill="${NAVY}">NPR 13,500</text>
              <rect x="28" y="124" width="220" height="46" rx="23" fill="${ORANGE}"/>
              <text x="138" y="155" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="800" fill="#FFFFFF">Accept Offer ✓</text>
            </g>
          `,
        )}
      </g>
    `;
  } else if (idx === 8) {
    // 40-45s: Step 5 Book securely inside the app
    const checkScale = 0.6 + 0.4 * easeOut(clamp(localT / 0.4));
    body = `
      ${stepBadge("FOR TRAVELLERS", "STEP 5 / 6")}
      <g opacity="${op}" transform="translate(0, ${dy})">
        <text x="120" y="355" font-family="Segoe UI, Arial, sans-serif" font-size="68" font-weight="900" fill="${NAVY}">Book securely</text>
        <text x="120" y="440" font-family="Segoe UI, Arial, sans-serif" font-size="68" font-weight="900" fill="${ORANGE}">inside the app.</text>
        <text x="120" y="530" font-family="Segoe UI, Arial, sans-serif" font-size="34" fill="${MUTED}">Clear itinerary, booking protection &amp; local payments.</text>
        <g transform="translate(1130, 170)">
          <rect width="640" height="630" rx="44" fill="#FFFFFF" stroke="#E7E5E4" stroke-width="3"/>
          <g transform="translate(320, 155) scale(${checkScale.toFixed(3)}) translate(-320, -155)">
            <circle cx="320" cy="155" r="76" fill="#ECFDF5"/>
            <circle cx="320" cy="155" r="54" fill="#10B981"/>
            <text x="320" y="176" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="62" font-weight="900" fill="#FFFFFF">✓</text>
          </g>
          <text x="320" y="295" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="44" font-weight="900" fill="${NAVY}">Booking Confirmed</text>
          <text x="320" y="346" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="25" fill="${MUTED}">Protected terms &amp; chat record saved</text>
          <g transform="translate(60, 415)">
            ${[
              ["eSewa", "#60BB46"],
              ["Khalti", "#5C2D91"],
              ["Fonepay", "#D9232E"],
              ["Cards", "#1A4D8F"],
            ]
              .map(
                ([name, col], i) => `
              <rect x="${i * 134}" y="0" width="120" height="64" rx="18" fill="${col}"/>
              <text x="${i * 134 + 60}" y="40" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="800" fill="#FFFFFF">${name}</text>`,
              )
              .join("")}
          </g>
        </g>
      </g>
    `;
  } else if (idx === 9) {
    // 45-50s: Step 6 Enjoy your trip, then leave an honest review (stars animate)
    body = `
      ${stepBadge("FOR TRAVELLERS", "STEP 6 / 6")}
      <g opacity="${op}" transform="translate(0, ${dy})">
        <text x="960" y="320" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="76" font-weight="900" fill="${NAVY}">Enjoy your trip,</text>
        <text x="960" y="415" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="76" font-weight="900" fill="${ORANGE}">then leave an honest review.</text>
        <g transform="translate(560, 515)">
          ${[0, 1, 2, 3, 4]
            .map((i) => {
              const st = easeOut(clamp((localT - i * 0.1) / 0.22));
              const cx = 80 + i * 160;
              return `<text x="${cx}" y="110" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="${Math.round(92 + st * 26)}" fill="${st > 0.1 ? ORANGE : "#D6D3D1"}" opacity="${(0.3 + 0.7 * st).toFixed(2)}">★</text>`;
            })
            .join("")}
        </g>
        <text x="960" y="725" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="34" font-weight="600" fill="${MUTED}">Real ratings help the whole travel community in Nepal.</text>
      </g>
    `;
  } else if (idx === 10) {
    // 50-55s: FOR GUIDES: Download Connect Guide, register, submit documents, verified, earn
    bg = NAVY;
    dark = true;
    const steps = ["1. Download Guide App", "2. Submit ID & Licence", "3. Team Verifies You", "4. Set Price & Earn"];
    body = `
      ${stepBadge("FOR LOCAL GUIDES", "EARN FAIRLY", true)}
      <g opacity="${op}" transform="translate(0, ${dy})">
        <text x="120" y="325" font-family="Segoe UI, Arial, sans-serif" font-size="68" font-weight="900" fill="#FFFFFF">Turn your local knowledge</text>
        <text x="120" y="410" font-family="Segoe UI, Arial, sans-serif" font-size="68" font-weight="900" fill="${ORANGE}">into independent income.</text>
        <g transform="translate(120, 500)">
          ${steps
            .map((label, i) => {
              const p = easeOut(clamp((localT - i * 0.12) / 0.25));
              return `
                <g transform="translate(${i * 425}, 0)" opacity="${p.toFixed(2)}">
                  <rect width="395" height="200" rx="30" fill="rgba(255,255,255,0.08)" stroke="${i === 3 ? ORANGE : "rgba(255,255,255,0.18)"}" stroke-width="2.5"/>
                  <circle cx="52" cy="60" r="24" fill="${ORANGE}"/>
                  <text x="52" y="69" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="900" fill="#FFFFFF">${i + 1}</text>
                  <text x="32" y="138" font-family="Segoe UI, Arial, sans-serif" font-size="30" font-weight="800" fill="#FFFFFF">${esc(label.slice(3))}</text>
                </g>`;
            })
            .join("")}
        </g>
      </g>
    `;
  } else {
    // 55-60s: Connect. Explore Nepal with a local you can trust. Full launch video coming soon. Stay tuned.
    bg = NAVY;
    dark = true;
    const soon = easeOut(clamp((localT - 0.35) / 0.3));
    body = `
      <circle cx="960" cy="430" r="360" fill="${ORANGE}" opacity="0.22"/>
      <g opacity="${enter.toFixed(3)}">
        <image href="${logoDataUri}" x="845" y="175" width="230" height="230"/>
        <text x="960" y="510" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="108" font-weight="900" fill="#FFFFFF">Connect</text>
        <text x="960" y="590" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="40" font-weight="500" fill="#E2E8F0">Explore Nepal with a local you can trust.</text>
        <g opacity="${soon.toFixed(2)}">
          <rect x="520" y="665" width="880" height="84" rx="42" fill="rgba(242,84,0,0.22)" stroke="${ORANGE}" stroke-width="2.5"/>
          <text x="960" y="718" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="32" font-weight="800" fill="#FFFFFF">Full launch video coming soon. Stay tuned.</text>
        </g>
      </g>
    `;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <rect width="${W}" height="${H}" fill="${bg}"/>
    ${prayerFlags}
    ${body}
    ${captionBar(sc.captionEn, dark)}
    ${progressBar(tTotal)}
  </svg>`;
}

function runFfmpeg(args) {
  return new Promise((resolve, reject) => {
    const p = spawn(ffmpegPath, args, { stdio: ["ignore", "inherit", "pipe"] });
    let err = "";
    p.stderr.on("data", (d) => (err += d.toString()));
    p.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}: ${err.slice(-500)}`))));
  });
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  const logoBuf = await readFile(path.join(ROOT, "public", "connect-logo.png"));
  const logoDataUri = `data:image/png;base64,${logoBuf.toString("base64")}`;

  // 1. Write WebVTT captions (EN + NE)
  await writeFile(path.join(OUT_DIR, "captions.en.vtt"), makeVtt("en"), "utf8");
  await writeFile(path.join(OUT_DIR, "captions.ne.vtt"), makeVtt("ne"), "utf8");

  // 2. Render crisp 1280x720 poster from Scene 3 (logo reveal @ 12.5s)
  const posterSvg = renderSceneSvg(12.5, logoDataUri);
  await sharp(Buffer.from(posterSvg)).resize(1280, 720).jpeg({ quality: 86, mozjpeg: true }).toFile(path.join(OUT_DIR, "poster.jpg"));

  // 3. Pipe 1,200 1080p frames directly into ffmpeg -> introducing-connect-1080p.mp4
  const mp4_1080 = path.join(OUT_DIR, "introducing-connect-1080p.mp4");
  console.log(`Rendering ${TOTAL_FRAMES} frames (${W}x${H} @ ${FPS}fps)...`);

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
    "-c:v",
    "libx264",
    "-preset",
    "veryfast",
    "-crf",
    "24",
    "-pix_fmt",
    "yuv420p",
    "-movflags",
    "+faststart",
    mp4_1080,
  ]);
  let ffErr = "";
  ff.stderr.on("data", (d) => (ffErr += d.toString()));
  const ffDone = new Promise((res, rej) => ff.on("close", (code) => (code === 0 ? res() : rej(new Error(`1080p ffmpeg failed ${code}: ${ffErr.slice(-400)}`)))));

  const BATCH = 6;
  for (let i = 0; i < TOTAL_FRAMES; i += BATCH) {
    const end = Math.min(TOTAL_FRAMES, i + BATCH);
    const bufs = await Promise.all(
      Array.from({ length: end - i }, (_, k) => {
        const svg = renderSceneSvg((i + k) / FPS, logoDataUri);
        return sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer();
      }),
    );
    for (const buf of bufs) {
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
    }
  }
  ff.stdin.end();
  await ffDone;

  // 4. Transcode 720p mobile MP4 (<6MB) and WebM
  const mp4_720 = path.join(OUT_DIR, "introducing-connect-720p.mp4");
  const webm = path.join(OUT_DIR, "introducing-connect.webm");
  await runFfmpeg(["-y", "-i", mp4_1080, "-vf", "scale=1280:720", "-c:v", "libx264", "-preset", "veryfast", "-crf", "26", "-pix_fmt", "yuv420p", "-movflags", "+faststart", mp4_720]);
  await runFfmpeg(["-y", "-i", mp4_720, "-c:v", "libvpx-vp9", "-crf", "36", "-b:v", "0", "-deadline", "realtime", "-cpu-used", "6", webm]);

  for (const f of ["introducing-connect-1080p.mp4", "introducing-connect-720p.mp4", "introducing-connect.webm", "poster.jpg"]) {
    const s = await stat(path.join(OUT_DIR, f));
    console.log(`${f}: ${(s.size / 1048576).toFixed(2)} MB`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
