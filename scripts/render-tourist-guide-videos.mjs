/**
 * Studio-Grade Redesign — Connect Tourist Android Beta Walkthrough Videos (EN & NE)
 *
 * Visual layout modeled directly on the user's reference mockup, adapted to the
 * Connect brand theme:
 *  - Vibrant Connect Orange (#F25400) top band + textured white dot-grid strip (#FF6B24)
 *  - Elevated Deep Connect Navy (#0F223D) Title Ribbon with circular orange arrow badge
 *    and crisp white underline rule sliding smoothly out beside the phone
 *  - Clean minimal studio off-white (#F3F4F6) lower canvas with airy typography
 *  - TRUE slim flagship Android smartphone (258×554, 9:19.3 ratio, ultra-slim 8px bezel)
 *    anchored rock-steady on the LEFT across Steps 1–7 (zero chubbiness!)
 *  - Continuous sub-pixel (.toFixed(2)) cross-scene phone slides, smooth vertical scrolls,
 *    live animated typing, tap ripples, and privacy-masked phone number (+977 98XX-XXXXXX)
 *  - Untouched ElevenLabs voiceovers + warm commercial background music
 */
import { existsSync } from "fs";
import { mkdir, stat, writeFile } from "fs/promises";
import { spawn } from "child_process";
import path from "path";
import sharp from "sharp";
import ffmpegPath from "ffmpeg-static";

const ROOT = process.cwd();
const SCREENS_DIR = path.join(ROOT, "storage", "apk-screens", "tourist");
const TTS_DIR = path.join(ROOT, "storage", "tts");
const OUT_DIR = path.join(ROOT, "public", "video");
const PREVIEW_DIR = path.join(TTS_DIR, "tourist-previews-v2");

const FPS = 30;
const W = 1280;
const H = 720;

// Connect Theme Palette (adapted cleanly from the user's reference layout)
const ORANGE = "#F25400";
const ORANGE_BAND = "#FF6A21";
const ORANGE_GLOW = "#FF8547";
const ORANGE_SOFT = "#FFF1E8";
const NAVY = "#0F223D";
const NAVY_DEEP = "#071120";
const STUDIO_BG = "#F3F4F6";
const INK = "#1E293B";
const SLATE = "#52525B";
const GREEN = "#059669";

const LEAD_IN = 0.5;
const OUTRO_TAIL = 2.8;

// TRUE SLIM FLAGSHIP SMARTPHONE (9:19.3 ratio — sleek & modern, zero chubbiness)
const PHONE_W = 258;
const PHONE_H = 554;
const PHONE_X = 128; // Left-anchored across Steps 1–7 matching reference composition
const PHONE_Y = 58;
const STATUS_H = 24;
const CONTENT_Y = STATUS_H;
const CONTENT_H = PHONE_H - STATUS_H; // 530px live viewport
const S = PHONE_W / 312; // 0.8269 scale helper from previous calibrated layout

// Geometry for the reference-inspired top band & elevated title ribbon
const BAND_MID_Y = 124;
const BAND_BOT_Y = 248;
const RIBBON_X = 398;
const RIBBON_W = 816;
const RIBBON_H = 124; // sits cleanly y=124..248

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
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const f2 = (n) => Number(n).toFixed(2);

/** Exact millisecond pause cues detected from the user's ElevenLabs MP3s */
const AUDIO_CUE = {
  en: {
    file: "tourist-guide-en.mp3",
    starts: [0.0, 11.55, 26.33, 37.45, 58.64, 74.17, 88.2, 98.2, 108.9],
    beats: {
      installToggle: 19.43 - 11.55,
      signInSwitch: 34.4 - 26.33,
      stampsPulse: 45.2 - 37.45,
      homeScroll: 49.4 - 37.45,
      filterHighlight: 61.7 - 58.64,
      verifiedHighlight: 67.06 - 58.64,
      invoiceSwitch: 83.2 - 74.17,
      savedSwitch: 93.4 - 88.2,
      accountScroll: 102.6 - 98.2,
    },
  },
  ne: {
    file: "tourist-guide-ne.mp3",
    starts: [0.0, 16.25, 36.28, 49.58, 73.59, 91.11, 107.23, 116.61, 129.87],
    beats: {
      installToggle: 26.2 - 16.25,
      signInSwitch: 46.2 - 36.28,
      stampsPulse: 58.49 - 49.58,
      homeScroll: 63.7 - 49.58,
      filterHighlight: 76.79 - 73.59,
      verifiedHighlight: 82.94 - 73.59,
      invoiceSwitch: 102.5 - 91.11,
      savedSwitch: 111.5 - 107.23,
      accountScroll: 121.8 - 116.61,
    },
  },
};

const COPY = {
  en: {
    font: "Segoe UI, Inter, Arial, sans-serif",
    badge: "CONNECT TOURIST  •  ANDROID BETA GUIDE",
    scenes: [
      {
        pill: "OFFICIAL APP GUIDE",
        ribbonTitle: "CONNECT TOURIST",
        desc1: "Explore Nepal with verified local companions.",
        desc2: "Watch the step-by-step Android beta APK walkthrough",
        desc3: "featuring real screens from the live app.",
        points: ["Real APK screens", "Smooth step-by-step flow", "English & Nepali"],
        cap: "Welcome to Connect — your step-by-step guide to the Connect Tourist Android beta app.",
      },
      {
        pill: "STEP 01 OF 07",
        ribbonTitle: "DOWNLOAD & INSTALL APK",
        desc1: "Open connectnepal.me/download on your Android phone",
        desc2: "and tap Download APK for Connect User. Enable",
        desc3: "'Allow from this source' when prompted, then tap Install.",
        points: [
          "Open connectnepal.me/download",
          "Allow installing unknown apps",
          "Tap Install & open Connect",
        ],
        cap: "Open connectnepal.me/download, tap Download APK, allow installing unknown apps, and tap Install.",
      },
      {
        pill: "STEP 02 OF 07",
        ribbonTitle: "CREATE ACCOUNT & SIGN IN",
        desc1: "Tap Create Tourist Account, enter your name, email,",
        desc2: "password, and Nepal mobile number. Accept the terms",
        desc3: "and sign in anytime with your email address.",
        points: [
          "Enter name, email & mobile number",
          "Agree to Terms & Privacy Policy",
          "Sign in fast with your account",
        ],
        cap: "Tap Create Tourist Account, enter your details, accept the terms, and sign in.",
      },
      {
        pill: "STEP 03 OF 07",
        ribbonTitle: "EXPLORE THE HOME SCREEN",
        desc1: "Find a Companion, Explore Nepal, My Bookings, and",
        desc2: "Messages are organised right at the top. Collect stamps",
        desc3: "in My Stamps and scroll for popular destinations.",
        points: [
          "Quick access to every core feature",
          "Collect stamps & reward points",
          "Kathmandu, Pokhara, Chitwan & Mustang",
        ],
        cap: "Home brings Find a Companion, My Bookings, My Stamps, and popular destinations together.",
      },
      {
        pill: "STEP 04 OF 07",
        ribbonTitle: "FIND A VERIFIED GUIDE",
        desc1: "Search by place or filter by Trekking, Cultural,",
        desc2: "Heritage, and Wildlife. Check the green Verified badge,",
        desc3: "rating, and clear daily rate before tapping View.",
        points: [
          "Filter by specialty or destination",
          "Green Verified badge & 5.0 rating",
          "Clear daily rate — View or Message",
        ],
        cap: "Filter by category, check the Verified badge and daily rate, then tap View or Message.",
      },
      {
        pill: "STEP 05 OF 07",
        ribbonTitle: "BOOKINGS & INVOICES",
        desc1: "Track every trip across Upcoming, Active, Completed,",
        desc2: "and Cancelled tabs. View accepted booking details or",
        desc3: "tap Invoices to view and download receipts anytime.",
        points: [
          "Organised by live trip status",
          "Accepted booking details at a glance",
          "One-tap digital Invoices & downloads",
        ],
        cap: "Track trips across Upcoming, Active, Completed, and Cancelled, and view your Invoices anytime.",
      },
      {
        pill: "STEP 06 OF 07",
        ribbonTitle: "INBOX & SAVED GUIDES",
        desc1: "Message your local companion directly inside Inbox",
        desc2: "before and during your trip. Keep favourite guides",
        desc3: "and tours ready inside Saved Companions.",
        points: [
          "Direct chat inside the Inbox tab",
          "Search past conversations fast",
          "Quick access in Saved Companions",
        ],
        cap: "Chat directly in Inbox and keep favourite picks ready inside Saved Companions.",
      },
      {
        pill: "STEP 07 OF 07",
        ribbonTitle: "REWARDS, LANGUAGE & SOS",
        desc1: "Track your Silver to Gold reward points, switch",
        desc2: "app language anytime, and stay safe with built-in",
        desc3: "Nepal Helplines, SOS, and Help & Support.",
        points: [
          "Silver to Gold reward progress",
          "Switch language anytime",
          "Built-in Nepal Helplines & SOS",
        ],
        cap: "Track Silver to Gold rewards, switch language, and access Nepal Helplines & SOS in Settings.",
      },
      {
        pill: "READY TO TEST",
        ribbonTitle: "GET THE BETA APK TODAY",
        desc1: "Download the official Connect User Android beta APK",
        desc2: "and share your feedback through Help & Support.",
        desc3: "Explore Nepal with a local you can trust.",
        points: ["connectnepal.me/download", "Connect User Beta Live"],
        cap: "Download Connect Tourist today at connectnepal.me/download. Explore Nepal with a local you can trust.",
      },
    ],
    chrome: {
      url: "connectnepal.me/download",
      heroTag: "ANDROID BETA LIVE",
      heroTitle: "Connect User APK",
      heroSub: "Official beta build for travellers.",
      btn: "Download APK",
      downloading: "Downloading Connect.apk...",
      ready: "Download complete",
      installTitle: "Install unknown apps",
      chromeApp: "Chrome",
      allowLabel: "Allow from this source",
      installBtn: "Install",
      openBtn: "Open App",
      note: "Beta v0.9.0  •  Android 8.0+",
    },
    outroUrl: "connectnepal.me/download",
    outroTag: "Explore Nepal with a local you can trust.",
  },
  ne: {
    font: "Nirmala UI, Segoe UI, Arial, sans-serif",
    badge: "CONNECT TOURIST  •  ANDROID BETA गाइड",
    scenes: [
      {
        pill: "आधिकारिक एप गाइड",
        ribbonTitle: "CONNECT TOURIST",
        desc1: "प्रमाणित स्थानीय गाइड र साथीहरूसँग नेपाल घुम्नुहोस्।",
        desc2: "वास्तविक Android बेटा APK डाउनलोड, इन्स्टल र प्रयोग",
        desc3: "गर्ने चरणबद्ध प्रक्रिया यो भिडियोमा हेर्नुहोस्।",
        points: ["वास्तविक एप स्क्रिन", "सजिलो चरणबद्ध तरिका", "नेपाली र अंग्रेजी"],
        cap: "नमस्ते! Connect Tourist Android बेटा एप डाउनलोड र चलाउने चरणबद्ध गाइडमा स्वागत छ।",
      },
      {
        pill: "चरण ०१ / ०७",
        ribbonTitle: "बेटा APK डाउनलोड र इन्स्टल",
        desc1: "आफ्नो Android फोनमा connectnepal.me/download खोली",
        desc2: "Connect User को Download APK थिच्नुहोस्। अनुमति मागेमा",
        desc3: "'Allow from this source' अन गरी Install गर्नुहोस्।",
        points: [
          "connectnepal.me/download खोल्नुहोस्",
          "Allow from this source अन गर्नुहोस्",
          "Install गरी एप खोल्नुहोस्",
        ],
        cap: "connectnepal.me/download बाट APK डाउनलोड गर्नुहोस्, अनुमति अन गर्नुहोस् र Install गर्नुहोस्।",
      },
      {
        pill: "चरण ०२ / ०७",
        ribbonTitle: "खाता बनाउने र Sign In",
        desc1: "Create Tourist Account मा गई पूरा नाम, इमेल, पासवर्ड",
        desc2: "र नेपालको मोबाइल नम्बर भर्नुहोस्। सर्त स्वीकार गरी",
        desc3: "कुनै पनि बेला सजिलै Sign In गर्नुहोस्।",
        points: [
          "नाम, इमेल र मोबाइल नम्बर भर्नुहोस्",
          "सर्त र गोपनीयता नीति स्वीकार गर्नुहोस्",
          "तुरुन्तै Sign In गर्नुहोस्",
        ],
        cap: "Create Tourist Account बाट नाम, इमेल, पासवर्ड र नम्बर राखेर सजिलै Sign In गर्नुहोस्।",
      },
      {
        pill: "चरण ०३ / ०७",
        ribbonTitle: "Home स्क्रिनका मुख्य सुविधा",
        desc1: "Find a Companion, Explore Nepal, My Bookings र",
        desc2: "Messages माथि नै सफासँग राखिएका छन्। My Stamps मा",
        desc3: "पोइन्ट जम्मा गरी तल लोकप्रिय गन्तव्य हेर्नुहोस्।",
        points: [
          "सबै मुख्य सुविधा एकै ठाउँमा",
          "स्ट्याम्प र रिवार्ड पोइन्ट जम्मा",
          "काठमाडौँ, पोखरा, चितवन र मुस्ताङ",
        ],
        cap: "Home स्क्रिनमा मुख्य सुविधा, My Stamps र लोकप्रिय गन्तव्यहरू एकै ठाउँमा देखिन्छन्।",
      },
      {
        pill: "चरण ०४ / ०७",
        ribbonTitle: "प्रमाणित स्थानीय गाइड खोज्ने",
        desc1: "गन्तव्य वा Trekking, Cultural, Heritage र Wildlife",
        desc2: "फिल्टर छान्नुहोस्। हरियो Verified ब्याज, रेटिङ र",
        desc3: "दैनिक शुल्क हेरेर सिधै View वा Message गर्नुहोस्।",
        points: [
          "विशेषता वा ठाउँअनुसार खोज्नुहोस्",
          "हरियो Verified ब्याज र ५.० रेटिङ",
          "स्पष्ट दैनिक शुल्क — View वा Message",
        ],
        cap: "फिल्टर छान्नुहोस्, हरियो Verified ब्याज र शुल्क हेर्नुहोस्, अनि View वा Message गर्नुहोस्।",
      },
      {
        pill: "चरण ०५ / ०७",
        ribbonTitle: "My Bookings र इनभ्वाइस",
        desc1: "Upcoming, Active, Completed र Cancelled ट्याबमा",
        desc2: "तपाईंको सबै यात्रा व्यवस्थित रहन्छ। स्वीकृत बुकिङ",
        desc3: "हेर्नुहोस् र Invoices बाट बिल डाउनलोड गर्नुहोस्।",
        points: [
          "यात्रा अवस्थाअनुसार अलग ट्याब",
          "स्वीकृत बुकिङको पूरा विवरण",
          "डिजिटल बिल हेर्न र डाउनलोड गर्न सजिलो",
        ],
        cap: "My Bookings मा यात्रा ट्र्याक गर्नुहोस् र Invoices बाट आफ्नो बिल डाउनलोड गर्नुहोस्।",
      },
      {
        pill: "चरण ०६ / ०७",
        ribbonTitle: "Inbox च्याट र Saved गाइड",
        desc1: "यात्राअघि र यात्राभर Inbox बाट सिधै गाइडसँग",
        desc2: "कुराकानी गर्नुहोस्। मनपरेका यात्रा र साथीहरूलाई",
        desc3: "Saved Companions मा सुरक्षित राख्नुहोस्।",
        points: [
          "Inbox ट्याबबाट सीधा कुराकानी",
          "पुराना सन्देश सजिलै खोज्नुहोस्",
          "Saved Companions मा छिटो पहुँच",
        ],
        cap: "Inbox बाट सिधै च्याट गर्नुहोस् र मनपरेका साथी Saved Companions मा राख्नुहोस्।",
      },
      {
        pill: "चरण ०७ / ०७",
        ribbonTitle: "रिवार्ड, भाषा र नेपाल SOS",
        desc1: "Silver देखि Gold पोइन्ट ट्र्याक गर्नुहोस्, भाषा",
        desc2: "परिवर्तन गर्नुहोस् र आवश्यक पर्दा नेपाल हेल्पलाइन,",
        desc3: "SOS तथा Help & Support सेवा प्रयोग गर्नुहोस्।",
        points: [
          "Silver देखि Gold रिवार्ड प्रगति",
          "भाषा परिवर्तन गर्ने सुविधा",
          "नेपाल हेल्पलाइन र SOS सुरक्षा",
        ],
        cap: "Settings बाट रिवार्ड पोइन्ट, भाषा परिवर्तन र नेपाल हेल्पलाइन तथा SOS प्रयोग गर्नुहोस्।",
      },
      {
        pill: "परीक्षणका लागि तयार",
        ribbonTitle: "आजै बेटा APK डाउनलोड",
        desc1: "connectnepal.me/download बाट Connect User APK",
        desc2: "डाउनलोड गरी चलाएर हेर्नुहोस् र Help & Support मार्फत",
        desc3: "आफ्नो अमूल्य सुझाव पठाउनुहोस्।",
        points: ["connectnepal.me/download", "Connect User बेटा उपलब्ध"],
        cap: "आजै connectnepal.me/download बाट Connect Tourist डाउनलोड गरी परीक्षण गर्नुहोस्।",
      },
    ],
    chrome: {
      url: "connectnepal.me/download",
      heroTag: "ANDROID BETA उपलब्ध",
      heroTitle: "Connect User APK",
      heroSub: "यात्रुहरूका लागि बेटा एप।",
      btn: "Download APK",
      downloading: "Connect.apk डाउनलोड हुँदैछ...",
      ready: "डाउनलोड पूरा भयो",
      installTitle: "Install unknown apps",
      chromeApp: "Chrome",
      allowLabel: "Allow from this source",
      installBtn: "Install",
      openBtn: "एप खोल्नुहोस्",
      note: "Beta v0.9.0  •  Android 8.0+",
    },
    outroUrl: "connectnepal.me/download",
    outroTag: "भरपर्दो स्थानीय साथीसँग नेपाल घुम्नुहोस्!",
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

function fmtDurationLabel(secs, ne = false) {
  const total = Math.round(secs);
  const m = Math.floor(total / 60);
  const s = String(total % 60).padStart(2, "0");
  const raw = `${m}:${s}`;
  if (!ne) return raw;
  const digits = "०१२३४५६७८९";
  return raw.replace(/\d/g, (d) => digits[Number(d)]);
}

/**
 * Loads & cleanly pre-processes all 11 real APK screenshots at slim flagship width (258px),
 * strips emulator black edges & FPS debug counters, masks the personal phone number on
 * Account & Settings (`+977 98XX-XXXXXX`), and builds seamless stitched vertical canvases.
 */
async function prepareAssets() {
  const cleanResize = async (file, crop, outW = PHONE_W) => {
    const raw = await sharp(path.join(SCREENS_DIR, file)).metadata();
    const left = crop.left || 0;
    const top = crop.top || 0;
    const right = crop.right || 0;
    const bottom = crop.bottom || 0;
    const cw = raw.width - left - right;
    const ch = raw.height - top - bottom;
    const buf = await sharp(path.join(SCREENS_DIR, file))
      .extract({ left, top, width: cw, height: ch })
      .resize({ width: outW })
      .png({ compressionLevel: 8 })
      .toBuffer();
    const meta = await sharp(buf).metadata();
    return { width: meta.width, height: meta.height, uri: `data:image/png;base64,${buf.toString("base64")}` };
  };

  const signIn = await cleanResize("01-signin.png", { left: 7, right: 4, top: 26, bottom: 2 });
  const signUp = await cleanResize("02-signup.png", { left: 2, right: 4, top: 2, bottom: 2 });
  const findGuide = await cleanResize("04-find-guide.png", { left: 2, right: 2, top: 26, bottom: 20 });
  const bookings = await cleanResize("05-bookings.png", { left: 2, right: 2, top: 26, bottom: 20 });
  const invoices = await cleanResize("06-invoices.png", { left: 2, right: 2, top: 26, bottom: 4 });
  const inbox = await cleanResize("07-inbox.png", { left: 2, right: 2, top: 26, bottom: 20 });
  const saved = await cleanResize("08-saved.png", { left: 2, right: 2, top: 26, bottom: 4 });

  // Seamless stitched Home screen (PNG bytes so data URI is valid!)
  const homeTop = await sharp(path.join(SCREENS_DIR, "03-home-top.jpg"))
    .extract({ left: 3, top: 28, width: 583, height: 874 })
    .resize({ width: PHONE_W })
    .png({ compressionLevel: 8 })
    .toBuffer();
  const htMeta = await sharp(homeTop).metadata();

  const homeBot = await sharp(path.join(SCREENS_DIR, "09-home-bottom.jpg"))
    .extract({ left: 6, top: 10, width: 612, height: 866 })
    .resize({ width: PHONE_W })
    .png({ compressionLevel: 8 })
    .toBuffer();
  const hbMeta = await sharp(homeBot).metadata();

  const homeFullBuf = await sharp({
    create: { width: PHONE_W, height: htMeta.height + hbMeta.height, channels: 4, background: { r: 255, g: 255, b: 255, alpha: 1 } },
  })
    .composite([
      { input: homeTop, top: 0, left: 0 },
      { input: homeBot, top: htMeta.height, left: 0 },
    ])
    .png({ compressionLevel: 8 })
    .toBuffer();
  const hfMeta = await sharp(homeFullBuf).metadata();

  // Privacy-masked Account Top (composite first, then extract & resize)
  const maskSvg = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="615" height="997">
      <rect x="108" y="164" width="124" height="22" rx="3" fill="#FFFFFF"/>
      <text x="111" y="180" font-family="Segoe UI, Arial, sans-serif" font-size="13.2" font-weight="500" fill="#475569">+977 98XX-XXXXXX</text>
    </svg>`,
  );
  const accMaskedBuf = await sharp(path.join(SCREENS_DIR, "11-account-top.png"))
    .composite([{ input: maskSvg, top: 0, left: 0 }])
    .toBuffer();
  const accTopRaw = await sharp(accMaskedBuf)
    .extract({ left: 2, top: 26, width: 610, height: 968 })
    .resize({ width: PHONE_W })
    .png({ compressionLevel: 8 })
    .toBuffer();
  const atMeta = await sharp(accTopRaw).metadata();

  const accBotRaw = await sharp(path.join(SCREENS_DIR, "10-account-bottom.png"))
    .extract({ left: 2, top: 2, width: 604, height: 896 })
    .resize({ width: PHONE_W })
    .png({ compressionLevel: 8 })
    .toBuffer();
  const abMeta = await sharp(accBotRaw).metadata();

  const accFullBuf = await sharp({
    create: { width: PHONE_W, height: atMeta.height + abMeta.height, channels: 4, background: { r: 249, g: 250, b: 251, alpha: 1 } },
  })
    .composite([
      { input: accTopRaw, top: 0, left: 0 },
      { input: accBotRaw, top: atMeta.height, left: 0 },
    ])
    .png({ compressionLevel: 8 })
    .toBuffer();
  const afMeta = await sharp(accFullBuf).metadata();

  const logoBuf = await sharp(path.join(ROOT, "public", "connect-logo.png"))
    .resize(200, 200, { fit: "inside" })
    .png()
    .toBuffer();

  const photoUri = async (name) => {
    const b = await sharp(path.join(ROOT, "public", "images", name))
      .resize(W, H, { fit: "cover", position: "attention" })
      .jpeg({ quality: 80, mozjpeg: true })
      .toBuffer();
    return `data:image/jpeg;base64,${b.toString("base64")}`;
  };

  return {
    logoUri: `data:image/png;base64,${logoBuf.toString("base64")}`,
    photos: {
      hero: await photoUri("hero.jpg"),
      pokhara: await photoUri("pokhara.jpg"),
    },
    screens: {
      signIn,
      signUp,
      findGuide,
      bookings,
      invoices,
      inbox,
      saved,
      homeTop: { width: htMeta.width, height: htMeta.height, uri: `data:image/png;base64,${homeTop.toString("base64")}` },
      homeFull: {
        width: hfMeta.width,
        height: hfMeta.height,
        uri: `data:image/png;base64,${homeFullBuf.toString("base64")}`,
        scrollMax: Math.max(0, hfMeta.height - CONTENT_H),
      },
      accountFull: {
        width: afMeta.width,
        height: afMeta.height,
        uri: `data:image/png;base64,${accFullBuf.toString("base64")}`,
        scrollMax: Math.max(0, afMeta.height - CONTENT_H),
      },
    },
  };
}

/** Reuse already-generated warm studio audio mix if present, otherwise synthesize cleanly. */
async function ensureAudioTrack(lang, timeline) {
  const outAudio = path.join(TTS_DIR, `tourist-mix-${lang}.m4a`);
  if (existsSync(outAudio)) {
    const existingDur = await probeDuration(outAudio).catch(() => 0);
    if (Math.abs(existingDur - timeline.totalDur) < 0.25) {
      console.log(`  Reusing synced audio mix: ${path.basename(outAudio)} (${existingDur.toFixed(2)}s)`);
      return outAudio;
    }
  }
  const d = timeline.totalDur.toFixed(3);
  const leadMs = Math.round(LEAD_IN * 1000);
  const voiceEnd = (LEAD_IN + timeline.voiceDur).toFixed(2);
  const fadeOutStart = Math.max(0, timeline.totalDur - 2.9).toFixed(3);

  const pulse = `(0.84+0.16*sin(2*PI*1.0*t))`;
  const pluck = `(0.5+0.5*exp(-7.0*mod(t,0.5)))`;
  const swell = `(1.0+0.48*between(t,${voiceEnd},${d}))`;

  const bedExpr =
    `${swell}*(` +
    `${pulse}*(` +
    `between(mod(t,16),0,4)*(0.052*sin(2*PI*130.81*t)+0.040*sin(2*PI*261.63*t)+0.032*sin(2*PI*329.63*t)+0.028*sin(2*PI*392.00*t))+` +
    `between(mod(t,16),4,8)*(0.052*sin(2*PI*98.00*t)+0.040*sin(2*PI*196.00*t)+0.032*sin(2*PI*246.94*t)+0.028*sin(2*PI*293.66*t))+` +
    `between(mod(t,16),8,12)*(0.052*sin(2*PI*110.00*t)+0.040*sin(2*PI*220.00*t)+0.032*sin(2*PI*261.63*t)+0.028*sin(2*PI*329.63*t))+` +
    `between(mod(t,16),12,16)*(0.052*sin(2*PI*87.31*t)+0.040*sin(2*PI*174.61*t)+0.032*sin(2*PI*261.63*t)+0.028*sin(2*PI*349.23*t))` +
    `)+` +
    `0.016*${pluck}*(` +
    `between(mod(t,16),0,4)*sin(2*PI*523.25*t)+` +
    `between(mod(t,16),4,8)*sin(2*PI*587.33*t)+` +
    `between(mod(t,16),8,12)*sin(2*PI*659.25*t)+` +
    `between(mod(t,16),12,16)*sin(2*PI*523.25*t)` +
    `))`;

  const filter = [
    `[0:a]aresample=44100,aformat=channel_layouts=stereo,adelay=${leadMs}|${leadMs},volume=1.14[voice]`,
    `aevalsrc='${bedExpr}|${bedExpr}':s=44100:d=${d},lowpass=f=980,highpass=f=70,afade=t=in:st=0:d=1.2,afade=t=out:st=${fadeOutStart}:d=2.8,volume=0.26[bed]`,
    `[voice][bed]amix=inputs=2:duration=longest:normalize=0,alimiter=limit=0.94,atrim=0:${d}[out]`,
  ].join(";");

  await runFfmpeg(["-y", "-i", timeline.voicePath, "-filter_complex", filter, "-map", "[out]", "-c:a", "aac", "-b:a", "160k", "-ar", "44100", "-ac", "2", "-t", d, outAudio]);
  return outAudio;
}

async function buildTimeline(lang) {
  const cfg = AUDIO_CUE[lang];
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
    return { idx, start: startFrame / FPS, end: endFrame / FPS, dur: (endFrame - startFrame) / FPS, startFrame, frames: endFrame - startFrame };
  });
  return { voicePath, voiceDur, scenes, totalFrames, totalDur, beats: cfg.beats };
}

async function writeCaptionsVtt(lang, timeline) {
  const c = COPY[lang];
  const lines = ["WEBVTT", ""];
  for (const sc of timeline.scenes) {
    const start = Math.max(0, sc.idx === 0 ? LEAD_IN : sc.start);
    const end = sc.idx === timeline.scenes.length - 1 ? Math.min(timeline.totalDur - 0.5, LEAD_IN + timeline.voiceDur + 0.3) : Math.max(start + 0.5, sc.end - 0.1);
    lines.push(`${sc.idx + 1}`);
    lines.push(`${fmtVttTime(start)} --> ${fmtVttTime(end)}`);
    lines.push(c.scenes[sc.idx].cap);
    lines.push("");
  }
  await writeFile(path.join(OUT_DIR, `captions-tourist-${lang}.vtt`), lines.join("\n"), "utf8");
}

function typed(str, progress, cursor = true) {
  const p = clamp(progress);
  const n = Math.floor(str.length * p);
  return esc(str.slice(0, n)) + (cursor && p > 0 && p < 1 ? "|" : "");
}

function tapRipple(cx, cy, p) {
  if (p <= 0 || p >= 1) return "";
  const r = 8 + p * 32;
  return `<circle cx="${f2(cx)}" cy="${f2(cy)}" r="${f2(r)}" fill="rgba(242,84,0,${f2(0.24 * (1 - p))})" stroke="${ORANGE}" stroke-width="2" opacity="${f2((1 - p) * 0.72)}"/>`;
}

function focusRect(x, y, w, h, p, color = ORANGE, rx = 8) {
  const op = clamp(p);
  if (op <= 0.02) return "";
  return `<rect x="${f2(x)}" y="${f2(y)}" width="${f2(w)}" height="${f2(h)}" rx="${rx}" fill="none" stroke="${color}" stroke-width="2.4" opacity="${f2(op * 0.94)}"/>
    <rect x="${f2(x - 2.5)}" y="${f2(y - 2.5)}" width="${f2(w + 5)}" height="${f2(h + 5)}" rx="${rx + 2}" fill="none" stroke="${color}" stroke-width="5" opacity="${f2(op * 0.16)}"/>`;
}

/** Slim modern Android status bar with compact centered punch-hole island */
function renderStatusBar() {
  return `<g>
    <rect x="0" y="0" width="${PHONE_W}" height="${STATUS_H}" fill="#FFFFFF"/>
    <text x="18" y="16" font-family="Segoe UI, Arial, sans-serif" font-size="9.5" font-weight="700" fill="#18181B">9:41</text>
    <rect x="${f2(PHONE_W / 2 - 22)}" y="6.5" width="44" height="11" rx="5.5" fill="#0F172A"/>
    <circle cx="${f2(PHONE_W / 2 + 12)}" cy="12" r="2.2" fill="#1E293B"/>
    <text x="${PHONE_W - 40}" y="15.5" text-anchor="end" font-family="Segoe UI, Arial, sans-serif" font-size="8" font-weight="700" fill="#18181B">5G</text>
    <rect x="${PHONE_W - 34}" y="7.5" width="18" height="8.5" rx="2" fill="none" stroke="#18181B" stroke-width="1.1"/>
    <rect x="${PHONE_W - 32.2}" y="9.1" width="13.5" height="5.3" rx="0.8" fill="${GREEN}"/>
  </g>`;
}

/** Sleek flagship smartphone frame — 258×554 inner screen, slim 8px metallic graphite bezel */
function renderSlimPhone(innerContent, x = PHONE_X, y = PHONE_Y, extraFloatY = 0) {
  return `<g transform="translate(${f2(x)}, ${f2(y + extraFloatY)})">
    <!-- Realistic multi-layer studio shadow -->
    <rect x="-12" y="16" width="${PHONE_W + 24}" height="${PHONE_H + 14}" rx="42" fill="rgba(7,17,32,0.12)"/>
    <rect x="-9" y="10" width="${PHONE_W + 18}" height="${PHONE_H + 16}" rx="38" fill="rgba(7,17,32,0.18)"/>
    <!-- Ultra-slim metallic graphite chassis -->
    <rect x="-8" y="-8" width="${PHONE_W + 16}" height="${PHONE_H + 16}" rx="35" fill="#0F172A" stroke="#475569" stroke-width="1.4"/>
    <rect x="-6" y="-6" width="${PHONE_W + 12}" height="${PHONE_H + 12}" rx="33" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="0.9"/>
    <!-- Subtle hardware side keys -->
    <rect x="${PHONE_W + 8}" y="108" width="2.5" height="44" rx="1.2" fill="#334155"/>
    <rect x="${PHONE_W + 8}" y="164" width="2.5" height="28" rx="1.2" fill="#334155"/>
    <rect x="-10.5" y="122" width="2.5" height="32" rx="1.2" fill="#334155"/>
    <!-- Clipped live screen -->
    <g clip-path="url(#slimPhoneClip)">
      <rect width="${PHONE_W}" height="${PHONE_H}" fill="#FFFFFF"/>
      ${innerContent}
      ${renderStatusBar()}
      <!-- Subtle top glass sheen -->
      <polygon points="0,0 135,0 0,210" fill="rgba(255,255,255,0.04)"/>
      <!-- Modern bottom gesture pill -->
      <rect x="${f2(PHONE_W / 2 - 36)}" y="${PHONE_H - 8}" width="72" height="3" rx="1.5" fill="rgba(15,23,42,0.28)"/>
    </g>
  </g>`;
}

/** Realistic mobile Chrome `connectnepal.me/download` + Android Install Unknown Apps animation */
function renderStep1Inner(lang, localSec, beats, assets) {
  const ch = COPY[lang].chrome;
  const f = COPY[lang].font;
  const togglePhase = easeInOutCubic(clamp((localSec - beats.installToggle) / 0.52));

  const tapAt = beats.installToggle * 0.34;
  const tapP = clamp((localSec - tapAt) / 0.65);
  const dlProg = clamp((localSec - (tapAt + 0.35)) / (beats.installToggle * 0.44));
  const barW = 194 * easeOutCubic(dlProg);

  const chromeLayer = `
    <g transform="translate(${f2(-togglePhase * PHONE_W)}, 0)">
      <rect x="0" y="${CONTENT_Y}" width="${PHONE_W}" height="40" fill="#F1F5F9"/>
      <rect x="12" y="${CONTENT_Y + 8}" width="${PHONE_W - 24}" height="24" rx="12" fill="#FFFFFF" stroke="#CBD5E1"/>
      <circle cx="25" cy="${CONTENT_Y + 20}" r="4" fill="${GREEN}"/>
      <text x="35" y="${CONTENT_Y + 23.5}" font-family="${f}" font-size="10" font-weight="600" fill="#1E293B">${esc(ch.url)}</text>

      <rect x="0" y="${CONTENT_Y + 40}" width="${PHONE_W}" height="148" fill="${NAVY}"/>
      <image href="${assets.logoUri}" x="${f2(PHONE_W / 2 - 24)}" y="${CONTENT_Y + 56}" width="48" height="48"/>
      <text x="${f2(PHONE_W / 2)}" y="${CONTENT_Y + 124}" text-anchor="middle" font-family="${f}" font-size="9" font-weight="800" fill="${ORANGE_GLOW}" letter-spacing="0.7">${esc(ch.heroTag)}</text>
      <text x="${f2(PHONE_W / 2)}" y="${CONTENT_Y + 148}" text-anchor="middle" font-family="${f}" font-size="17" font-weight="900" fill="#FFFFFF">${esc(ch.heroTitle)}</text>
      <text x="${f2(PHONE_W / 2)}" y="${CONTENT_Y + 168}" text-anchor="middle" font-family="${f}" font-size="9.5" fill="#CBD5E1">${esc(ch.heroSub)}</text>

      <rect x="14" y="${CONTENT_Y + 206}" width="${PHONE_W - 28}" height="202" rx="16" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.2"/>
      <rect x="28" y="${CONTENT_Y + 224}" width="38" height="38" rx="10" fill="${ORANGE_SOFT}"/>
      <image href="${assets.logoUri}" x="34" y="${CONTENT_Y + 230}" width="26" height="26"/>
      <text x="76" y="${CONTENT_Y + 240}" font-family="${f}" font-size="13" font-weight="800" fill="${NAVY}">Connect User</text>
      <text x="76" y="${CONTENT_Y + 256}" font-family="${f}" font-size="9" font-weight="600" fill="${SLATE}">${esc(ch.note)}</text>

      <rect x="28" y="${CONTENT_Y + 280}" width="202" height="40" rx="10" fill="${ORANGE}"/>
      <text x="${f2(PHONE_W / 2)}" y="${CONTENT_Y + 305}" text-anchor="middle" font-family="${f}" font-size="12" font-weight="800" fill="#FFFFFF">${esc(ch.btn)}  ↓</text>
      ${tapRipple(PHONE_W / 2, CONTENT_Y + 300, tapP)}

      ${
        dlProg > 0.01
          ? `<g>
              <text x="28" y="${CONTENT_Y + 350}" font-family="${f}" font-size="9.5" font-weight="700" fill="${dlProg >= 0.99 ? GREEN : NAVY}">${esc(dlProg >= 0.99 ? ch.ready + " ✓" : ch.downloading)}</text>
              <text x="${PHONE_W - 28}" y="${CONTENT_Y + 350}" text-anchor="end" font-family="${f}" font-size="9.5" font-weight="700" fill="${ORANGE}">${Math.round(dlProg * 100)}%</text>
              <rect x="28" y="${CONTENT_Y + 360}" width="202" height="7" rx="3.5" fill="#E2E8F0"/>
              <rect x="28" y="${CONTENT_Y + 360}" width="${f2(Math.max(7, barW))}" height="7" rx="3.5" fill="${dlProg >= 0.99 ? GREEN : ORANGE}"/>
            </g>`
          : ""
      }

      <rect x="14" y="${CONTENT_Y + 428}" width="${PHONE_W - 28}" height="52" rx="14" fill="#F8FAFC" stroke="#E2E8F0"/>
      <text x="30" y="${CONTENT_Y + 451}" font-family="${f}" font-size="10.5" font-weight="700" fill="${NAVY}">Connect.apk</text>
      <text x="30" y="${CONTENT_Y + 467}" font-family="${f}" font-size="8.8" fill="${SLATE}">Official GitHub release</text>
    </g>`;

  const subSec = Math.max(0, localSec - beats.installToggle);
  const switchOn = easeOutCubic(clamp((subSec - 1.0) / 0.38));
  const installCard = easeOutQuart(clamp((subSec - 2.1) / 0.55));
  const installTap = clamp((subSec - 3.5) / 0.65);
  const doneInstall = subSec > 4.1;

  const installLayer = `
    <g transform="translate(${f2(PHONE_W - togglePhase * PHONE_W)}, 0)">
      <rect x="0" y="${CONTENT_Y}" width="${PHONE_W}" height="${CONTENT_H}" fill="#F8FAFC"/>
      <text x="18" y="${CONTENT_Y + 34}" font-family="${f}" font-size="14.5" font-weight="800" fill="#0F172A">←  ${esc(ch.installTitle)}</text>

      <rect x="14" y="${CONTENT_Y + 56}" width="${PHONE_W - 28}" height="68" rx="16" fill="#FFFFFF" stroke="#E2E8F0"/>
      <circle cx="46" cy="${CONTENT_Y + 90}" r="18" fill="#FEF3C7"/>
      <circle cx="46" cy="${CONTENT_Y + 90}" r="8" fill="#2563EB" stroke="#FFFFFF" stroke-width="2.2"/>
      <text x="74" y="${CONTENT_Y + 86}" font-family="${f}" font-size="12.5" font-weight="800" fill="#0F172A">${esc(ch.chromeApp)}</text>
      <text x="74" y="${CONTENT_Y + 102}" font-family="${f}" font-size="9.5" fill="${SLATE}">Browser · Verified APK</text>

      <rect x="14" y="${CONTENT_Y + 142}" width="${PHONE_W - 28}" height="62" rx="16" fill="#FFFFFF" stroke="${switchOn > 0.5 ? ORANGE : "#E2E8F0"}" stroke-width="${switchOn > 0.5 ? 1.8 : 1}"/>
      <text x="28" y="${CONTENT_Y + 178}" font-family="${f}" font-size="11" font-weight="700" fill="#0F172A">${esc(ch.allowLabel)}</text>
      <rect x="${PHONE_W - 72}" y="${CONTENT_Y + 162}" width="44" height="22" rx="11" fill="${switchOn > 0.5 ? ORANGE : "#CBD5E1"}"/>
      <circle cx="${f2(PHONE_W - 61 + switchOn * 22)}" cy="${CONTENT_Y + 173}" r="8.5" fill="#FFFFFF"/>

      <g transform="translate(0, ${f2((1 - installCard) * 230)})" opacity="${f2(installCard)}">
        <rect x="12" y="${CONTENT_Y + 252}" width="${PHONE_W - 24}" height="240" rx="22" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.2"/>
        <image href="${assets.logoUri}" x="${f2(PHONE_W / 2 - 24)}" y="${CONTENT_Y + 280}" width="48" height="48"/>
        <text x="${f2(PHONE_W / 2)}" y="${CONTENT_Y + 350}" text-anchor="middle" font-family="${f}" font-size="15" font-weight="900" fill="${NAVY}">Connect</text>
        <text x="${f2(PHONE_W / 2)}" y="${CONTENT_Y + 370}" text-anchor="middle" font-family="${f}" font-size="10" font-weight="600" fill="${doneInstall ? GREEN : SLATE}">${doneInstall ? "App installed successfully ✓" : "Ready to install beta app"}</text>
        <rect x="30" y="${CONTENT_Y + 402}" width="${PHONE_W - 60}" height="42" rx="21" fill="${doneInstall ? GREEN : ORANGE}"/>
        <text x="${f2(PHONE_W / 2)}" y="${CONTENT_Y + 428}" text-anchor="middle" font-family="${f}" font-size="12.5" font-weight="800" fill="#FFFFFF">${esc(doneInstall ? ch.openBtn : ch.installBtn)}</text>
        ${tapRipple(PHONE_W / 2, CONTENT_Y + 423, installTap)}
      </g>
    </g>`;

  return `${chromeLayer}${togglePhase > 0.01 ? installLayer : ""}`;
}

/** Step 2: REAL Sign Up screenshot (calibrated to 258px width!) with live typing + smooth slide to Sign In */
function renderStep2Inner(localSec, beats, assets) {
  const sw = easeInOutCubic(clamp((localSec - beats.signInSwitch) / 0.58));
  const dx = sw * PHONE_W;

  const su = assets.screens.signUp;
  const suTop = CONTENT_Y + 22;
  const pName = clamp((localSec - 0.8) / 1.4);
  const pEmail = clamp((localSec - 2.3) / 1.7);
  const pPass = clamp((localSec - 4.1) / 1.0);
  const pConf = clamp((localSec - 5.1) / 0.9);
  const pPhone = clamp((localSec - 5.9) / 0.9);
  const checked = localSec > 6.9;
  const tapSu = clamp((localSec - 7.3) / 0.55);

  const m = (v) => f2(v * S);
  const signUpLayer = `
    <g transform="translate(${f2(-dx)}, 0)">
      <image href="${su.uri}" x="0" y="${suTop}" width="${PHONE_W}" height="${su.height}"/>
      ${pName > 0.02 ? `<rect x="${m(12)}" y="${f2(suTop + 145 * S)}" width="${m(262)}" height="${m(20)}" fill="#FFFFFF"/><text x="${m(16)}" y="${f2(suTop + 158.5 * S)}" font-family="Segoe UI, Arial, sans-serif" font-size="${m(9.5)}" font-weight="600" fill="#0F172A">${typed("Aarav Shrestha", pName)}</text>` : ""}
      ${pEmail > 0.02 ? `<rect x="${m(12)}" y="${f2(suTop + 191 * S)}" width="${m(262)}" height="${m(20)}" fill="#FFFFFF"/><text x="${m(16)}" y="${f2(suTop + 204.5 * S)}" font-family="Segoe UI, Arial, sans-serif" font-size="${m(9.5)}" font-weight="600" fill="#0F172A">${typed("traveller@connectnepal.me", pEmail)}</text>` : ""}
      ${pPass > 0.02 ? `<rect x="${m(30)}" y="${f2(suTop + 233 * S)}" width="${m(220)}" height="${m(20)}" fill="#FFFFFF"/><text x="${m(34)}" y="${f2(suTop + 247 * S)}" font-family="Segoe UI, Arial, sans-serif" font-size="${m(10.5)}" font-weight="700" fill="#0F172A">${typed("••••••••••", pPass, false)}</text>` : ""}
      ${pConf > 0.02 ? `<rect x="${m(30)}" y="${f2(suTop + 279 * S)}" width="${m(220)}" height="${m(20)}" fill="#FFFFFF"/><text x="${m(34)}" y="${f2(suTop + 293 * S)}" font-family="Segoe UI, Arial, sans-serif" font-size="${m(10.5)}" font-weight="700" fill="#0F172A">${typed("••••••••••", pConf, false)}</text>` : ""}
      ${pPhone > 0.02 ? `<rect x="${m(46)}" y="${f2(suTop + 324 * S)}" width="${m(200)}" height="${m(19)}" fill="#FFFFFF"/><text x="${m(50)}" y="${f2(suTop + 337 * S)}" font-family="Segoe UI, Arial, sans-serif" font-size="${m(9.5)}" font-weight="600" fill="#0F172A">${typed("9841000000", pPhone)}</text>` : ""}
      ${
        checked
          ? `<rect x="${m(14)}" y="${f2(suTop + 365 * S)}" width="${m(12.5)}" height="${m(12.5)}" rx="2.5" fill="${ORANGE}"/>
             <text x="${m(20.2)}" y="${f2(suTop + 374.5 * S)}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="${m(8.5)}" font-weight="900" fill="#FFFFFF">✓</text>
             <rect x="${m(7)}" y="${f2(suTop + 396 * S)}" width="${m(298)}" height="${m(27)}" rx="6.5" fill="${ORANGE}"/>
             <text x="${m(156)}" y="${f2(suTop + 413 * S)}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="${m(10)}" font-weight="800" fill="#FFFFFF">Create tourist account  →</text>`
          : ""
      }
      ${tapRipple(156 * S, suTop + 409 * S, tapSu)}
    </g>`;

  const si = assets.screens.signIn;
  const siScale = si.height / 996;
  const iy = (origY) => CONTENT_Y + 14 + (origY - 26) * siScale;
  const siLocal = Math.max(0, localSec - beats.signInSwitch - 0.35);
  const siEmail = clamp(siLocal / 1.1);
  const siPass = clamp((siLocal - 1.1) / 0.7);
  const siTap = clamp((siLocal - 1.85) / 0.6);

  const signInLayer = `
    <g transform="translate(${f2(PHONE_W - dx)}, 0)">
      <image href="${si.uri}" x="0" y="${CONTENT_Y + 14}" width="${PHONE_W}" height="${si.height}"/>
      ${siEmail > 0.02 ? `<rect x="${m(44)}" y="${f2(iy(484))}" width="${m(205)}" height="${m(20)}" fill="#FFFFFF"/><text x="${m(48)}" y="${f2(iy(498))}" font-family="Segoe UI, Arial, sans-serif" font-size="${m(9.5)}" font-weight="600" fill="#0F172A">${typed("traveller@connectnepal.me", siEmail)}</text>` : ""}
      ${siPass > 0.02 ? `<rect x="${m(44)}" y="${f2(iy(568))}" width="${m(160)}" height="${m(20)}" fill="#FFFFFF"/><text x="${m(48)}" y="${f2(iy(582))}" font-family="Segoe UI, Arial, sans-serif" font-size="${m(10.5)}" font-weight="700" fill="#0F172A">${typed("••••••••••", siPass, false)}</text>` : ""}
      ${tapRipple(156 * S, iy(678), siTap)}
    </g>`;

  return `${signUpLayer}${sw > 0.01 ? signInLayer : ""}`;
}

/** Returns the live inner phone SVG for Steps 1–7 */
function renderScenePhoneInner(sceneIdx, lang, localSec, dur, beats, assets) {
  if (sceneIdx === 1) return renderStep1Inner(lang, localSec, beats, assets);
  if (sceneIdx === 2) return renderStep2Inner(localSec, beats, assets);
  if (sceneIdx === 3) {
    const scrollP = easeInOutCubic(clamp((localSec - beats.homeScroll) / 4.2));
    const sy = scrollP * assets.screens.homeFull.scrollMax;
    const hlTop = clamp((localSec - 1.1) / 0.45) * (1 - clamp((localSec - beats.stampsPulse) / 0.35));
    const hlStamps = clamp((localSec - beats.stampsPulse) / 0.45) * (1 - clamp((localSec - beats.homeScroll + 0.3) / 0.35));
    return `
      <g transform="translate(0, ${f2(CONTENT_Y - sy)})">
        <image href="${assets.screens.homeFull.uri}" x="0" y="0" width="${PHONE_W}" height="${assets.screens.homeFull.height}"/>
        ${focusRect(6, 36 * S, PHONE_W - 12, 178 * S, hlTop, ORANGE, 11)}
        ${focusRect(6, 224 * S, PHONE_W - 12, 98 * S, hlStamps, ORANGE, 11)}
      </g>`;
  }
  if (sceneIdx === 4) {
    const fg = assets.screens.findGuide;
    const hlFilter = clamp((localSec - beats.filterHighlight) / 0.4) * (1 - clamp((localSec - beats.verifiedHighlight) / 0.4));
    const hlBadge = clamp((localSec - beats.verifiedHighlight) / 0.4);
    const tapView = clamp((localSec - (dur - 2.6)) / 0.65);
    return `
      <image href="${fg.uri}" x="0" y="${CONTENT_Y + 6}" width="${PHONE_W}" height="${fg.height}"/>
      ${focusRect(5, CONTENT_Y + 6 + 76 * S, PHONE_W - 10, 30 * S, hlFilter, ORANGE, 12)}
      ${focusRect(116 * S, CONTENT_Y + 6 + 109 * S, 41 * S, 17 * S, hlBadge, GREEN, 7)}
      ${focusRect(250 * S, CONTENT_Y + 6 + 109 * S, 51 * S, 24 * S, hlBadge, ORANGE, 6)}
      ${tapRipple(228 * S, CONTENT_Y + 6 + 178 * S, tapView)}`;
  }
  if (sceneIdx === 5) {
    const sw = easeInOutCubic(clamp((localSec - beats.invoiceSwitch) / 0.58));
    const dx = sw * PHONE_W;
    const tapInv = clamp((localSec - (beats.invoiceSwitch - 0.55)) / 0.5);
    const bk = assets.screens.bookings;
    const inv = assets.screens.invoices;
    return `
      <g transform="translate(${f2(-dx)}, 0)">
        <image href="${bk.uri}" x="0" y="${CONTENT_Y + 6}" width="${PHONE_W}" height="${bk.height}"/>
        ${focusRect(5, CONTENT_Y + 6 + 40 * S, 224 * S, 28 * S, clamp(localSec / 0.6) * (1 - sw), ORANGE, 11)}
        ${focusRect(256 * S, CONTENT_Y + 6 + 10 * S, 52 * S, 24 * S, clamp((localSec - (beats.invoiceSwitch - 1.4)) / 0.4) * (1 - sw), ORANGE, 7)}
        ${tapRipple(282 * S, CONTENT_Y + 6 + 22 * S, tapInv)}
      </g>
      ${
        sw > 0.01
          ? `<g transform="translate(${f2(PHONE_W - dx)}, 0)">
              <image href="${inv.uri}" x="0" y="${CONTENT_Y + 6}" width="${PHONE_W}" height="${inv.height}"/>
              ${focusRect(8, CONTENT_Y + 6 + 48 * S, PHONE_W - 16, 68 * S, clamp((localSec - beats.invoiceSwitch - 0.4) / 0.5), ORANGE, 10)}
            </g>`
          : ""
      }`;
  }
  if (sceneIdx === 6) {
    const sw = easeInOutCubic(clamp((localSec - beats.savedSwitch) / 0.58));
    const dx = sw * PHONE_W;
    const ib = assets.screens.inbox;
    const sv = assets.screens.saved;
    return `
      <g transform="translate(${f2(-dx)}, 0)">
        <image href="${ib.uri}" x="0" y="${CONTENT_Y + 6}" width="${PHONE_W}" height="${ib.height}"/>
        ${focusRect(5, CONTENT_Y + 6 + 76 * S, PHONE_W - 10, 42 * S, clamp((localSec - 0.8) / 0.5) * (1 - sw), ORANGE, 9)}
      </g>
      ${
        sw > 0.01
          ? `<g transform="translate(${f2(PHONE_W - dx)}, 0)">
              <image href="${sv.uri}" x="0" y="${CONTENT_Y + 6}" width="${PHONE_W}" height="${sv.height}"/>
              ${focusRect(6, CONTENT_Y + 6 + 46 * S, PHONE_W - 12, 46 * S, clamp((localSec - beats.savedSwitch - 0.4) / 0.5), ORANGE, 10)}
            </g>`
          : ""
      }`;
  }
  // Scene 7 — privacy-masked Account & Settings smooth vertical scroll
  const scrollP = easeInOutCubic(clamp((localSec - beats.accountScroll) / 3.4));
  const sy = scrollP * assets.screens.accountFull.scrollMax;
  const hlSos = clamp((localSec - (beats.accountScroll + 3.0)) / 0.45);
  return `
    <g transform="translate(0, ${f2(CONTENT_Y - sy)})">
      <image href="${assets.screens.accountFull.uri}" x="0" y="0" width="${PHONE_W}" height="${assets.screens.accountFull.height}"/>
      ${focusRect(8, assets.screens.accountFull.height - 232 * S, PHONE_W - 16, 46 * S, hlSos, "#DC2626", 9)}
    </g>`;
}

/** Static resting end-state of the previous scene (used for seamless inter-scene glide!) */
function renderPrevPhoneSnapshot(prevIdx, lang, beats, assets) {
  if (prevIdx === 1) return renderStep1Inner(lang, beats.installToggle + 6.0, beats, assets);
  if (prevIdx === 2) return `<image href="${assets.screens.signIn.uri}" x="0" y="${CONTENT_Y + 14}" width="${PHONE_W}" height="${assets.screens.signIn.height}"/>`;
  if (prevIdx === 3) {
    const sy = assets.screens.homeFull.scrollMax;
    return `<g transform="translate(0, ${f2(CONTENT_Y - sy)})"><image href="${assets.screens.homeFull.uri}" x="0" y="0" width="${PHONE_W}" height="${assets.screens.homeFull.height}"/></g>`;
  }
  if (prevIdx === 4) return `<image href="${assets.screens.findGuide.uri}" x="0" y="${CONTENT_Y + 6}" width="${PHONE_W}" height="${assets.screens.findGuide.height}"/>`;
  if (prevIdx === 5) return `<image href="${assets.screens.invoices.uri}" x="0" y="${CONTENT_Y + 6}" width="${PHONE_W}" height="${assets.screens.invoices.height}"/>`;
  if (prevIdx === 6) return `<image href="${assets.screens.saved.uri}" x="0" y="${CONTENT_Y + 6}" width="${PHONE_W}" height="${assets.screens.saved.height}"/>`;
  return "";
}

function renderFrameSvg(lang, sc, localSec, tTotal, timeline, assets) {
  const c = COPY[lang];
  const f = c.font;
  const idx = sc.idx;
  const sCopy = c.scenes[idx];
  const beats = timeline.beats;

  const isDark = idx === 0 || idx === 8;
  const floatY = Math.sin(tTotal * 1.45) * 3.0; // silky sub-pixel breathing motion

  const defs = `
    <pattern id="dotGrid" x="0" y="0" width="16" height="16" patternUnits="userSpaceOnUse">
      <circle cx="4" cy="4" r="1.4" fill="rgba(255,255,255,0.22)"/>
      <circle cx="12" cy="12" r="1.4" fill="rgba(255,255,255,0.14)"/>
    </pattern>
    <filter id="ribbonShadow" x="-8%" y="-15%" width="116%" height="145%">
      <feDropShadow dx="0" dy="8" stdDeviation="10" flood-color="#071120" flood-opacity="0.20"/>
    </filter>
    <linearGradient id="darkBgGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#071120"/>
      <stop offset="55%" stop-color="#0F223D"/>
      <stop offset="100%" stop-color="#172A46"/>
    </linearGradient>
    <radialGradient id="orangeGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="rgba(242,84,0,0.34)"/>
      <stop offset="100%" stop-color="rgba(242,84,0,0)"/>
    </radialGradient>
    <linearGradient id="photoVig" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="rgba(7,17,32,0.92)"/>
      <stop offset="68%" stop-color="rgba(7,17,32,0.72)"/>
      <stop offset="100%" stop-color="rgba(7,17,32,0.52)"/>
    </linearGradient>
    <clipPath id="slimPhoneClip">
      <rect x="0" y="0" width="${PHONE_W}" height="${PHONE_H}" rx="28"/>
    </clipPath>
    <clipPath id="miniSlimClip">
      <rect x="0" y="0" width="166" height="356" rx="22"/>
    </clipPath>
  `;

  let body = "";

  if (idx === 0) {
    // INTRO — Dark Connect Navy & Himalayan backdrop + sleek slim fanned phones
    const kb = 1.02 + clamp(localSec / sc.dur) * 0.07;
    const logoPop = easeOutBack(clamp(localSec / 0.72));
    const enter = easeOutQuart(clamp(localSec / 0.65));
    const fanIn = easeOutQuart(clamp((localSec - 0.35) / 0.85));
    const exitFade = 1 - clamp((localSec - (sc.dur - 0.45)) / 0.45);
    body = `
      <rect width="${W}" height="${H}" fill="url(#darkBgGrad)"/>
      <g transform="translate(640,360) scale(${kb.toFixed(4)}) translate(-640,-360)" opacity="0.42">
        <image href="${assets.photos.hero}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice"/>
      </g>
      <rect width="${W}" height="${H}" fill="url(#photoVig)"/>
      <circle cx="940" cy="340" r="290" fill="url(#orangeGlow)"/>

      <g transform="translate(82, 118)" opacity="${f2(exitFade)}">
        <g transform="scale(${(0.84 + 0.16 * logoPop).toFixed(3)})">
          <image href="${assets.logoUri}" x="0" y="0" width="76" height="76"/>
        </g>
        <text x="96" y="34" font-family="${f}" font-size="13" font-weight="800" fill="${ORANGE_GLOW}" letter-spacing="1.1">${esc(c.badge)}</text>
        <text x="96" y="64" font-family="${f}" font-size="34" font-weight="900" fill="#FFFFFF">Connect Tourist</text>
        <g transform="translate(0, ${f2((1 - enter) * 20)})" opacity="${f2(enter)}">
          <text x="0" y="148" font-family="${f}" font-size="${lang === "ne" ? 36 : 42}" font-weight="900" fill="#FFFFFF">${esc(lang === "ne" ? "प्रमाणित स्थानीय गाइडसँग" : "Explore Nepal with")}</text>
          <text x="0" y="198" font-family="${f}" font-size="${lang === "ne" ? 36 : 42}" font-weight="900" fill="${ORANGE_GLOW}">${esc(lang === "ne" ? "नेपाल घुम्नुहोस्।" : "verified local companions.")}</text>
          <text x="0" y="242" font-family="${f}" font-size="${lang === "ne" ? 18 : 19}" font-weight="500" fill="#CBD5E1">${esc(sCopy.desc2)}</text>
          <text x="0" y="270" font-family="${f}" font-size="${lang === "ne" ? 18 : 19}" font-weight="500" fill="#CBD5E1">${esc(sCopy.desc3)}</text>
        </g>
        <g transform="translate(0, 312)" opacity="${f2(enter)}">
          ${sCopy.points
            .map(
              (pt, i) => `
              <rect x="${i * 194}" y="0" width="180" height="42" rx="21" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.22)"/>
              <text x="${i * 194 + 90}" y="26" text-anchor="middle" font-family="${f}" font-size="13" font-weight="700" fill="#FFFFFF">${esc(pt)}</text>`,
            )
            .join("")}
        </g>
      </g>

      <!-- Slim fanned flagship previews (true 9:19.3 ratio!) -->
      <g opacity="${f2(fanIn * exitFade)}" transform="translate(0, ${f2((1 - fanIn) * 34 + floatY)})">
        <g transform="translate(790, 148) rotate(-7)">
          <rect x="-7" y="-7" width="180" height="370" rx="26" fill="#0F172A" stroke="#475569" stroke-width="1.4"/>
          <image href="${assets.screens.findGuide.uri}" x="0" y="0" width="166" height="356" preserveAspectRatio="xMidYMin slice" clip-path="url(#miniSlimClip)"/>
        </g>
        <g transform="translate(952, 108) rotate(5)">
          <rect x="-7" y="-7" width="180" height="370" rx="26" fill="#0F172A" stroke="${ORANGE}" stroke-width="2"/>
          <image href="${assets.screens.homeTop.uri}" x="0" y="0" width="166" height="356" preserveAspectRatio="xMidYMin slice" clip-path="url(#miniSlimClip)"/>
        </g>
      </g>`;
  } else if (idx === 8) {
    // OUTRO — Clean reference-matched orange header + slim phone on left + Connect CTA on right
    const kb = 1.02 + clamp(localSec / sc.dur) * 0.05;
    const enter = easeOutQuart(clamp(localSec / 0.65));
    const ribbonSlide = easeOutQuart(clamp(localSec / 0.55));
    body = `
      <rect width="${W}" height="${H}" fill="url(#darkBgGrad)"/>
      <g transform="translate(640,360) scale(${kb.toFixed(4)}) translate(-640,-360)" opacity="0.28">
        <image href="${assets.photos.pokhara}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice"/>
      </g>
      <rect width="${W}" height="${H}" fill="url(#photoVig)"/>
      <circle cx="800" cy="340" r="320" fill="url(#orangeGlow)"/>

      <!-- Top subtle orange bar + ribbon accent -->
      <rect x="0" y="0" width="${W}" height="8" fill="${ORANGE}"/>
      <g transform="translate(${f2(RIBBON_X - (1 - ribbonSlide) * 44)}, ${BAND_MID_Y})" filter="url(#ribbonShadow)">
        <rect width="${RIBBON_W}" height="${RIBBON_H}" rx="4" fill="${ORANGE}"/>
        <circle cx="72" cy="${RIBBON_H / 2}" r="24" fill="${NAVY}" stroke="#FFFFFF" stroke-width="2.5"/>
        <text x="72" y="${RIBBON_H / 2 + 7}" text-anchor="middle" font-family="${f}" font-size="22" font-weight="900" fill="#FFFFFF">→</text>
        <text x="116" y="64" font-family="${f}" font-size="${lang === "ne" ? 31 : 34}" font-weight="900" fill="#FFFFFF" letter-spacing="0.4">${esc(sCopy.ribbonTitle)}</text>
        <line x1="116" y1="84" x2="${RIBBON_W - 48}" y2="84" stroke="rgba(255,255,255,0.85)" stroke-width="2"/>
      </g>

      <!-- Right CTA block -->
      <g transform="translate(502, 304)" opacity="${f2(enter)}">
        <image href="${assets.logoUri}" x="0" y="0" width="66" height="66"/>
        <text x="82" y="28" font-family="${f}" font-size="13" font-weight="800" fill="${ORANGE_GLOW}" letter-spacing="1">${esc(sCopy.pill)}</text>
        <text x="82" y="56" font-family="${f}" font-size="26" font-weight="900" fill="#FFFFFF">${esc(c.outroTag)}</text>
        <text x="0" y="108" font-family="${f}" font-size="19" font-weight="500" fill="#E2E8F0">${esc(sCopy.desc1)}</text>
        <text x="0" y="136" font-family="${f}" font-size="19" font-weight="500" fill="#E2E8F0">${esc(sCopy.desc2)}</text>
        <rect x="0" y="170" width="412" height="62" rx="14" fill="${ORANGE}"/>
        <text x="206" y="209" text-anchor="middle" font-family="${f}" font-size="23" font-weight="900" fill="#FFFFFF">${esc(c.outroUrl)}</text>
      </g>

      ${renderSlimPhone(
        `<image href="${assets.screens.homeTop.uri}" x="0" y="${CONTENT_Y}" width="${PHONE_W}" height="${assets.screens.homeTop.height}" preserveAspectRatio="xMidYMin slice"/>`,
        PHONE_X,
        PHONE_Y,
        floatY,
      )}`;
  } else {
    // SCENES 1–7: Reference-Matched Connect Theme Layout!
    // Solid Connect Orange top band + Dot-Pattern Strip + Deep Navy Elevated Title Ribbon + Crisp Studio White Lower Canvas
    const enter = easeOutQuart(clamp(localSec / 0.55));
    const ribbonIn = easeOutCubic(clamp(localSec / 0.52));
    const slideP = idx === 1 ? 1 : easeInOutCubic(clamp(localSec / 0.58));

    // Smooth cross-scene phone screen slide (NO hard cuts between Steps 1–7!)
    let innerScreen = "";
    const curInner = renderScenePhoneInner(idx, lang, localSec, sc.dur, beats, assets);
    if (idx > 1 && slideP < 0.995) {
      const prevSnap = renderPrevPhoneSnapshot(idx - 1, lang, beats, assets);
      innerScreen = `
        <g transform="translate(${f2(-slideP * PHONE_W)}, 0)">${prevSnap}</g>
        <g transform="translate(${f2((1 - slideP) * PHONE_W)}, 0)">${curInner}</g>`;
    } else {
      innerScreen = curInner;
    }

    // Active highlight index inside the clean lower editorial section
    let activePt = 0;
    if (idx === 1) activePt = localSec < beats.installToggle ? 0 : localSec < beats.installToggle + 2.5 ? 1 : 2;
    else if (idx === 2) activePt = localSec < 5.5 ? 0 : localSec < beats.signInSwitch ? 1 : 2;
    else if (idx === 3) activePt = localSec < beats.stampsPulse ? 0 : localSec < beats.homeScroll ? 1 : 2;
    else if (idx === 4) activePt = localSec < beats.verifiedHighlight ? 0 : localSec < sc.dur - 3.0 ? 1 : 2;
    else if (idx === 5) activePt = localSec < 4.5 ? 0 : localSec < beats.invoiceSwitch ? 1 : 2;
    else if (idx === 6) activePt = localSec < beats.savedSwitch ? 0 : localSec < beats.savedSwitch + 2.2 ? 1 : 2;
    else if (idx === 7) activePt = localSec < beats.accountScroll ? 0 : localSec < beats.accountScroll + 2.5 ? 1 : 2;

    const ribbonTitleSize = lang === "ne" ? 29 : 31;
    const descSize = lang === "ne" ? 20 : 21;

    body = `
      <!-- Lower studio off-white canvas -->
      <rect width="${W}" height="${H}" fill="${STUDIO_BG}"/>
      <!-- Top vibrant Connect Orange banner -->
      <rect x="0" y="0" width="${W}" height="${BAND_MID_Y}" fill="${ORANGE}"/>
      <!-- Subtle warm orange textured dot-grid strip (exact reference anatomy!) -->
      <rect x="0" y="${BAND_MID_Y}" width="${W}" height="${BAND_BOT_Y - BAND_MID_Y}" fill="${ORANGE_BAND}"/>
      <rect x="0" y="${BAND_MID_Y}" width="${W}" height="${BAND_BOT_Y - BAND_MID_Y}" fill="url(#dotGrid)"/>

      <!-- Top-right crisp Connect branding badge on white pill so icon pops cleanly on orange -->
      <g transform="translate(1038, 34)">
        <rect width="154" height="44" rx="22" fill="#FFFFFF" opacity="0.96"/>
        <image href="${assets.logoUri}" x="10" y="6" width="32" height="32"/>
        <text x="50" y="28.5" font-family="${f}" font-size="18" font-weight="900" fill="${NAVY}">Connect</text>
      </g>

      <!-- Elevated Deep Navy Title Ribbon with circular orange arrow badge + white rule -->
      <g transform="translate(${f2(RIBBON_X - (1 - ribbonIn) * 32)}, ${BAND_MID_Y})" filter="url(#ribbonShadow)" opacity="${f2(0.88 + 0.12 * ribbonIn)}">
        <rect width="${RIBBON_W}" height="${RIBBON_H}" rx="4" fill="${NAVY}"/>
        <!-- Subtle left vertical orange accent bar inside ribbon -->
        <rect x="0" y="0" width="6" height="${RIBBON_H}" fill="${ORANGE_GLOW}"/>
        <!-- Circular arrow badge matching reference -->
        <circle cx="68" cy="${RIBBON_H / 2}" r="24" fill="${ORANGE}" stroke="#FFFFFF" stroke-width="2.5"/>
        <text x="68" y="${RIBBON_H / 2 + 7}" text-anchor="middle" font-family="${f}" font-size="22" font-weight="900" fill="#FFFFFF">→</text>
        <!-- Crisp white headline + underline rule -->
        <g transform="translate(${f2((1 - enter) * 18)}, 0)" opacity="${f2(enter)}">
          <text x="114" y="64" font-family="${f}" font-size="${ribbonTitleSize}" font-weight="900" fill="#FFFFFF" letter-spacing="0.4">${esc(sCopy.ribbonTitle)}</text>
          <line x1="114" y1="84" x2="${RIBBON_W - 44}" y2="84" stroke="rgba(255,255,255,0.88)" stroke-width="2"/>
        </g>
      </g>

      <!-- Clean minimal studio copy block on lower right -->
      <g transform="translate(502, 304)" opacity="${f2(enter)}">
        <!-- Minimal step label -->
        <rect x="0" y="0" width="${lang === "ne" ? 132 : 126}" height="28" rx="14" fill="${ORANGE_SOFT}"/>
        <circle cx="15" cy="14" r="4" fill="${ORANGE}"/>
        <text x="27" y="18.5" font-family="${f}" font-size="11" font-weight="800" fill="${ORANGE}" letter-spacing="0.7">${esc(sCopy.pill)}</text>

        <!-- Clean 3-line editorial description (faithful to reference minimalism!) -->
        <g transform="translate(0, ${f2((1 - enter) * 12)})">
          <text x="0" y="72" font-family="${f}" font-size="${descSize}" font-weight="500" fill="${INK}">${esc(sCopy.desc1)}</text>
          <text x="0" y="106" font-family="${f}" font-size="${descSize}" font-weight="500" fill="${INK}">${esc(sCopy.desc2)}</text>
          <text x="0" y="140" font-family="${f}" font-size="${descSize}" font-weight="500" fill="${INK}">${esc(sCopy.desc3)}</text>
        </g>

        <!-- Subtle minimal accent divider -->
        <line x1="0" y1="170" x2="62" y2="170" stroke="${ORANGE}" stroke-width="3" stroke-linecap="round"/>

        <!-- Three sleek inline highlight rows (no bulky boxed cards!) -->
        <g transform="translate(0, 200)">
          ${sCopy.points
            .map((pt, i) => {
              const isAct = i === activePt;
              const isDone = i < activePt;
              const y = i * 42;
              return `<g transform="translate(0, ${y})">
                <circle cx="10" cy="8" r="${isAct ? 6 : 4.5}" fill="${isAct ? ORANGE : isDone ? GREEN : "#CBD5E1"}"/>
                <text x="28" y="13" font-family="${f}" font-size="${lang === "ne" ? 16 : 16.5}" font-weight="${isAct ? "800" : "500"}" fill="${isAct ? NAVY : SLATE}">${esc(pt)}</text>
              </g>`;
            })
            .join("")}
        </g>
      </g>

      <!-- Rock-steady LEFT slim flagship smartphone with live real APK screen -->
      ${renderSlimPhone(innerScreen, PHONE_X, PHONE_Y, floatY)}`;
  }

  // Minimal clean subtitle bar & razor-thin progress line
  const pw = (tTotal / timeline.totalDur) * W;
  const capFs = lang === "ne" ? 15 : 15;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <defs>${defs}</defs>
    ${body}
    <g transform="translate(640, 676)">
      <rect x="-560" y="-21" width="1120" height="38" rx="19" fill="${isDark ? "rgba(7,17,32,0.82)" : "rgba(15,34,61,0.92)"}"/>
      <text x="0" y="3" text-anchor="middle" font-family="${f}" font-size="${capFs}" font-weight="600" fill="#FFFFFF">${esc(sCopy.cap)}</text>
    </g>
    <rect x="0" y="${H - 4}" width="${W}" height="4" fill="${isDark ? "rgba(255,255,255,0.16)" : "rgba(15,34,61,0.10)"}"/>
    <rect x="0" y="${H - 4}" width="${f2(pw)}" height="4" fill="${ORANGE}"/>
  </svg>`;
}

async function renderPreviews(assets) {
  await mkdir(PREVIEW_DIR, { recursive: true });
  const enTl = await buildTimeline("en");
  const neTl = await buildTimeline("ne");
  const samples = [
    { name: "01-en-intro.jpg", lang: "en", tl: enTl, scIdx: 0, sec: 2.0 },
    { name: "02-en-step1-install.jpg", lang: "en", tl: enTl, scIdx: 1, sec: enTl.beats.installToggle + 2.8 },
    { name: "03-en-step2-signup.jpg", lang: "en", tl: enTl, scIdx: 2, sec: 7.1 },
    { name: "04-en-step3-home.jpg", lang: "en", tl: enTl, scIdx: 3, sec: enTl.beats.homeScroll + 4.4 },
    { name: "05-en-step4-guide.jpg", lang: "en", tl: enTl, scIdx: 4, sec: enTl.beats.verifiedHighlight + 1.0 },
    { name: "06-en-step7-account-masked.jpg", lang: "en", tl: enTl, scIdx: 7, sec: 1.5 },
    { name: "07-ne-step2-signup.jpg", lang: "ne", tl: neTl, scIdx: 2, sec: 4.5 },
    { name: "08-en-outro.jpg", lang: "en", tl: enTl, scIdx: 8, sec: 2.0 },
  ];
  for (const s of samples) {
    const sc = s.tl.scenes[s.scIdx];
    const localSec = Math.min(sc.dur - 0.5, s.sec);
    const svg = renderFrameSvg(s.lang, sc, localSec, sc.start + localSec, s.tl, assets);
    await sharp(Buffer.from(svg)).jpeg({ quality: 92 }).toFile(path.join(PREVIEW_DIR, s.name));
    console.log("Saved preview:", s.name);
  }
}

async function renderLang(lang, assets) {
  console.log(`\n=== Rendering Redesigned Slim-Phone Connect Tourist ${lang.toUpperCase()} ===`);
  const timeline = await buildTimeline(lang);
  console.log(`  Total: ${timeline.totalDur.toFixed(2)}s (${timeline.totalFrames} frames @ ${FPS}fps)`);

  const audioPath = await ensureAudioTrack(lang, timeline);
  await writeCaptionsVtt(lang, timeline);

  // Poster from Scene 1 peak or Scene 0 hero — Scene 0 shows both brand + real slim screens!
  const sc0 = timeline.scenes[0];
  const posterSvg = renderFrameSvg(lang, sc0, 2.2, 2.2, timeline, assets);
  await sharp(Buffer.from(posterSvg)).jpeg({ quality: 90, mozjpeg: true }).toFile(path.join(OUT_DIR, `poster-tourist-${lang}.jpg`));

  const outMp4 = path.join(OUT_DIR, `connect-tourist-guide-${lang}.mp4`);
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
    ff.on("close", (code) => (code === 0 ? res() : rej(new Error(`ffmpeg ${lang} exit ${code}: ${ffErr.slice(-600)}`)))),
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
    if (i % 640 === 0) {
      console.log(`  [${lang.toUpperCase()}] ${Math.round((i / schedule.length) * 100)}% (${i}/${schedule.length} frames)`);
    }
  }
  ff.stdin.end();
  await done;

  const s = await stat(outMp4);
  const verifiedDur = await probeDuration(outMp4);
  const sizeMb = Number((s.size / 1048576).toFixed(2));
  console.log(`DONE ${path.basename(outMp4)}: ${sizeMb} MB | duration=${verifiedDur.toFixed(2)}s`);
  return { file: path.basename(outMp4), sizeMb, durationSeconds: Math.round(verifiedDur), durationLabel: fmtDurationLabel(verifiedDur, lang === "ne") };
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  const assets = await prepareAssets();
  if (process.argv.includes("--preview")) {
    await renderPreviews(assets);
    return;
  }
  const enMeta = await renderLang("en", assets);
  const neMeta = await renderLang("ne", assets);
  await writeFile(path.join(TTS_DIR, "tourist-video-meta.json"), JSON.stringify({ en: enMeta, ne: neMeta }, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
