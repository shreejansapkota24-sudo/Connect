/**
 * Broadcast-grade English & Nepali Android Beta APK Walkthrough Video Renderer
 * for the Connect Tourist App (`Connect.apk`).
 *
 * Uses the user's 11 REAL Connect Tourist APK screenshots (zero fake app UI!)
 * and untouched ElevenLabs voiceovers (`storage/tts/tourist-guide-en.mp3` &
 * `storage/tts/tourist-guide-ne.mp3`) blended with a warm uplifting commercial
 * background music bed.
 *
 * Features:
 *  - Privacy-masked phone number on Account & Settings (`+977 98XX-XXXXXX`)
 *  - Cropped borders & stripped FPS debug overlays
 *  - Seamless stitched vertical scrolling for Home Screen & Account/Settings
 *  - Realistic mobile browser `connectnepal.me/download` + Android "Allow from
 *    this source" toggle flip & Install animation in Step 1
 *  - Live character-by-character typing (`traveller@connectnepal.me`) & tap ripples
 *    on the REAL Sign Up & Sign In screens in Step 2
 *  - Frame-accurate pause-synced scene & sub-beat transitions (zero cutoffs!)
 *  - `--preview` flag renders key inspection JPEGs in ~2s before full encoding
 *
 * Outputs:
 *  - public/video/connect-tourist-guide-en.mp4 + poster-tourist-en.jpg + captions-tourist-en.vtt
 *  - public/video/connect-tourist-guide-ne.mp4 + poster-tourist-ne.jpg + captions-tourist-ne.vtt
 */
import { mkdir, readFile, stat, writeFile } from "fs/promises";
import { spawn } from "child_process";
import path from "path";
import sharp from "sharp";
import ffmpegPath from "ffmpeg-static";

const ROOT = process.cwd();
const SCREENS_DIR = path.join(ROOT, "storage", "apk-screens", "tourist");
const TTS_DIR = path.join(ROOT, "storage", "tts");
const OUT_DIR = path.join(ROOT, "public", "video");
const PREVIEW_DIR = path.join(TTS_DIR, "tourist-previews");

const FPS = 30;
const W = 1280;
const H = 720;

const ORANGE = "#F25400";
const ORANGE_GLOW = "#FF7A2F";
const ORANGE_SOFT = "#FFF2EB";
const NAVY = "#0F223D";
const NAVY_DEEP = "#071120";
const BG_LIGHT = "#FAF8F5";
const SLATE = "#52525B";
const GREEN = "#059669";

const LEAD_IN = 0.5;
const OUTRO_TAIL = 2.8;

// Inner phone screen dimensions (fits cleanly in 720p frame with bezel + caption bar)
const PHONE_W = 312;
const PHONE_H = 548;
const PHONE_X = 816;
const PHONE_Y = 58;
const STATUS_H = 24;
const CONTENT_Y = STATUS_H;
const CONTENT_H = PHONE_H - STATUS_H; // 524px real app viewport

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

/**
 * Exact millisecond pause cue boundaries detected from the user's ElevenLabs MP3s
 * using ffmpeg silencedetect + exact transcript alignment.
 *
 * 9 Scenes:
 *  0 = Intro
 *  1 = Step 1: Download & Install Beta APK (sub-beat: toggle flip & install)
 *  2 = Step 2: Create Tourist Account & Sign In (sub-beat: slide to Sign In)
 *  3 = Step 3: Home Screen (sub-beat: My Stamps, then smooth scroll to Recommended/Destinations)
 *  4 = Step 4: Find a Companion (sub-beats: filters, Verified badge)
 *  5 = Step 5: My Bookings & Invoices (sub-beat: slide to Invoices)
 *  6 = Step 6: Direct Inbox & Saved Companions (sub-beat: slide to Saved)
 *  7 = Step 7: Account, Rewards & SOS (sub-beat: smooth scroll to Language & SOS)
 *  8 = Outro CTA
 */
const AUDIO_CUE = {
  en: {
    file: "tourist-guide-en.mp3",
    // Duration: 120.53s
    starts: [0.0, 11.55, 26.33, 37.45, 58.64, 74.17, 88.2, 98.2, 108.9],
    beats: {
      installToggle: 19.43 - 11.55, // 7.88s
      signInSwitch: 34.4 - 26.33, // 8.07s
      stampsPulse: 45.2 - 37.45, // 7.75s
      homeScroll: 49.4 - 37.45, // 11.95s
      filterHighlight: 61.7 - 58.64, // 3.06s
      verifiedHighlight: 67.06 - 58.64, // 8.42s
      invoiceSwitch: 83.2 - 74.17, // 9.03s
      savedSwitch: 93.4 - 88.2, // 5.2s
      accountScroll: 102.6 - 98.2, // 4.4s
    },
  },
  ne: {
    file: "tourist-guide-ne.mp3",
    // Duration: 144.20s
    starts: [0.0, 16.25, 36.28, 49.58, 73.59, 91.11, 107.23, 116.61, 129.87],
    beats: {
      installToggle: 26.2 - 16.25, // 9.95s
      signInSwitch: 46.2 - 36.28, // 9.92s
      stampsPulse: 58.49 - 49.58, // 8.91s
      homeScroll: 63.7 - 49.58, // 14.12s
      filterHighlight: 76.79 - 73.59, // 3.2s
      verifiedHighlight: 82.94 - 73.59, // 9.35s
      invoiceSwitch: 102.5 - 91.11, // 11.39s
      savedSwitch: 111.5 - 107.23, // 4.27s
      accountScroll: 121.8 - 116.61, // 5.19s
    },
  },
};

const COPY = {
  en: {
    font: "Segoe UI, Inter, Arial, sans-serif",
    badge: "ANDROID BETA WALKTHROUGH",
    introTitle1: "Connect Tourist",
    introTitle2: "Complete App Guide",
    introSub: "Step-by-step Android beta APK install & real app walkthrough.",
    stepLabel: "STEP",
    scenes: [
      {
        pill: "CONNECT TOURIST BETA",
        title1: "Explore Nepal with",
        title2: "verified local companions.",
        sub: "Watch how to download, install, and test the real Android beta APK.",
        points: ["Real app screens", "Step-by-step setup", "English & Nepali"],
        cap: "Welcome to Connect — your step-by-step guide to the Connect Tourist Android beta app.",
      },
      {
        pill: "STEP 01 / 07",
        title1: "Download & Install",
        title2: "the Beta APK",
        sub: "Get Connect User straight from connectnepal.me/download on Android.",
        points: [
          "Open connectnepal.me/download",
          "Tap Download APK (Connect User)",
          "Enable 'Allow from this source'",
          "Tap Install and open the app",
        ],
        cap: "Open connectnepal.me/download, tap Download APK, allow installing unknown apps, and tap Install.",
      },
      {
        pill: "STEP 02 / 07",
        title1: "Create Your Account",
        title2: "& Sign In Fast",
        sub: "Set up your tourist profile with demo details shown cleanly inside the app.",
        points: [
          "Tap Create Tourist Account",
          "Enter name, email & mobile number",
          "Agree to Terms & Privacy Policy",
          "Sign in anytime with your email",
        ],
        cap: "Tap Create Tourist Account, enter your details, accept the terms, and sign in.",
      },
      {
        pill: "STEP 03 / 07",
        title1: "Everything Organised",
        title2: "on the Home Screen",
        sub: "Access companions, bookings, travel stamps, and top Nepal destinations.",
        points: [
          "Find a Companion & Explore Nepal",
          "My Bookings & direct Messages",
          "Collect stamps & earn points",
          "Kathmandu, Pokhara, Chitwan & Mustang",
        ],
        cap: "Home brings Find a Companion, My Bookings, My Stamps, and popular destinations together.",
      },
      {
        pill: "STEP 04 / 07",
        title1: "Find a Verified",
        title2: "Local Companion",
        sub: "Filter by specialty, check ratings, and message directly before booking.",
        points: [
          "Search by place or specialty",
          "Trekking, Cultural, Heritage & Wildlife",
          "Green Verified badge & 5.0 rating",
          "Clear daily rate — View or Message",
        ],
        cap: "Filter by category, check the Verified badge and daily rate, then tap View or Message.",
      },
      {
        pill: "STEP 05 / 07",
        title1: "My Bookings &",
        title2: "Downloadable Invoices",
        sub: "Track every trip status and keep clean digital receipts in one place.",
        points: [
          "Upcoming, Active, Completed tabs",
          "Live Accepted booking status",
          "Tap Invoices in the top corner",
          "View & download trip invoices",
        ],
        cap: "Track trips across Upcoming, Active, Completed, and Cancelled, and view your Invoices anytime.",
      },
      {
        pill: "STEP 06 / 07",
        title1: "Direct Inbox &",
        title2: "Saved Companions",
        sub: "Chat before and during your trip, and bookmark favourites for quick access.",
        points: [
          "One-tap chat in the Inbox tab",
          "Search past conversations fast",
          "Bookmark top trips & guides",
          "Quick access in Saved Companions",
        ],
        cap: "Chat directly in Inbox and keep favourite picks ready inside Saved Companions.",
      },
      {
        pill: "STEP 07 / 07",
        title1: "Rewards, Language",
        title2: "& Nepal SOS Safety",
        sub: "Track Silver to Gold points and reach helplines whenever you need help.",
        points: [
          "Silver to Gold reward progress",
          "Switch language anytime",
          "Built-in Nepal Helplines & SOS",
          "24/7 access to Help & Support",
        ],
        cap: "Track Silver to Gold rewards, switch language, and access Nepal Helplines & SOS in Settings.",
      },
      {
        pill: "READY TO TEST",
        title1: "Download the Beta",
        title2: "APK Today",
        sub: "connectnepal.me/download",
        points: ["Connect User APK live now", "Share feedback via Help & Support"],
        cap: "Download Connect Tourist today at connectnepal.me/download. Explore Nepal with a local you can trust.",
      },
    ],
    chrome: {
      url: "connectnepal.me/download",
      heroTag: "ANDROID BETA LIVE",
      heroTitle: "Download Connect User",
      heroSub: "Official beta APK for travellers in Nepal.",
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
    outroHeadline: "Test Connect Tourist Beta Today",
    outroUrl: "connectnepal.me/download",
    outroTag: "Explore Nepal with a local you can trust.",
  },
  ne: {
    font: "Nirmala UI, Segoe UI, Arial, sans-serif",
    badge: "ANDROID BETA भिडियो गाइड",
    introTitle1: "Connect Tourist",
    introTitle2: "पूरा एप गाइड",
    introSub: "Android बेटा APK डाउनलोड र प्रयोग गर्ने चरणबद्ध तरिका।",
    stepLabel: "चरण",
    scenes: [
      {
        pill: "CONNECT TOURIST BETA",
        title1: "प्रमाणित स्थानीय गाइडसँग",
        title2: "नेपाल घुम्नुहोस्।",
        sub: "वास्तविक Android बेटा APK डाउनलोड र चलाउने पूरा तरिका हेर्नुहोस्।",
        points: ["वास्तविक एप स्क्रिन", "चरणबद्ध प्रक्रिया", "नेपाली र अंग्रेजी"],
        cap: "नमस्ते! Connect Tourist Android बेटा एप डाउनलोड र चलाउने चरणबद्ध गाइडमा स्वागत छ।",
      },
      {
        pill: "चरण ०१ / ०७",
        title1: "बेटा APK डाउनलोड",
        title2: "र इन्स्टल गर्नुहोस्",
        sub: "आफ्नो Android फोनमा connectnepal.me/download खोल्नुहोस्।",
        points: [
          "connectnepal.me/download खोल्नुहोस्",
          "Connect User को Download APK थिच्नुहोस्",
          "Allow from this source अन गर्नुहोस्",
          "Install गरी एप खोल्नुहोस्",
        ],
        cap: "connectnepal.me/download बाट APK डाउनलोड गर्नुहोस्, अनुमति अन गर्नुहोस् र Install गर्नुहोस्।",
      },
      {
        pill: "चरण ०२ / ०७",
        title1: "सजिलै खाता बनाउनुहोस्",
        title2: "र Sign In गर्नुहोस्",
        sub: "आफ्नो विवरण राखेर मिनेटमै यात्रु खाता तयार पार्नुहोस्।",
        points: [
          "Create Tourist Account मा जानुहोस्",
          "नाम, इमेल र मोबाइल नम्बर भर्नुहोस्",
          "सर्त र गोपनीयता नीति स्वीकार गर्नुहोस्",
          "इमेल र पासवर्डले Sign In गर्नुहोस्",
        ],
        cap: "Create Tourist Account बाट नाम, इमेल, पासवर्ड र नम्बर राखेर सजिलै Sign In गर्नुहोस्।",
      },
      {
        pill: "चरण ०३ / ०७",
        title1: "Home स्क्रिनमै",
        title2: "सबै सुविधा सफासँग",
        sub: "गाइड खोज्ने, बुकिङ, स्ट्याम्प र लोकप्रिय गन्तव्य एकै ठाउँमा।",
        points: [
          "Find a Companion र Explore Nepal",
          "My Bookings र Messages ट्याब",
          "My Stamps मा स्ट्याम्प र पोइन्ट",
          "काठमाडौँ, पोखरा, चितवन र मुस्ताङ",
        ],
        cap: "Home स्क्रिनमा मुख्य सुविधा, My Stamps र लोकप्रिय गन्तव्यहरू एकै ठाउँमा देखिन्छन्।",
      },
      {
        pill: "चरण ०४ / ०७",
        title1: "प्रमाणित स्थानीय",
        title2: "गाइड खोज्नुहोस्",
        sub: "रुचि र गन्तव्यअनुसार छान्नुहोस्, रेटिङ हेर्नुहोस् र च्याट गर्नुहोस्।",
        points: [
          "गन्तव्य वा विशेषताबमोजिम खोज्नुहोस्",
          "Trekking, Cultural, Heritage र Wildlife",
          "हरियो Verified ब्याज र ५.० रेटिङ",
          "स्पष्ट दैनिक शुल्क — View वा Message",
        ],
        cap: "फिल्टर छान्नुहोस्, हरियो Verified ब्याज र शुल्क हेर्नुहोस्, अनि View वा Message गर्नुहोस्।",
      },
      {
        pill: "चरण ०५ / ०७",
        title1: "My Bookings र",
        title2: "इनभ्वाइस डाउनलोड",
        sub: "तपाईंको सबै यात्रा र बिलहरू एउटै ट्याबमा व्यवस्थित।",
        points: [
          "Upcoming, Active, Completed ट्याब",
          "स्वीकृत बुकिङ अवस्था (Accepted)",
          "माथि कुनामा रहेको Invoices बटन",
          "बिल हेर्न र डाउनलोड गर्न सजिलो",
        ],
        cap: "My Bookings मा यात्रा ट्र्याक गर्नुहोस् र Invoices बाट आफ्नो बिल डाउनलोड गर्नुहोस्।",
      },
      {
        pill: "चरण ०६ / ०७",
        title1: "सिधा Inbox च्याट र",
        title2: "Saved Companions",
        sub: "यात्राअघि र यात्राभर गाइडसँग सिधै कुराकानी गर्नुहोस्।",
        points: [
          "Inbox बाट गाइडसँग सिधा च्याट",
          "पुराना सन्देश सजिलै खोज्नुहोस्",
          "मनपरेका गाइड सेभ गर्नुहोस्",
          "Saved Companions मा छिटो पहुँच",
        ],
        cap: "Inbox बाट सिधै च्याट गर्नुहोस् र मनपरेका साथी Saved Companions मा राख्नुहोस्।",
      },
      {
        pill: "चरण ०७ / ०७",
        title1: "रिवार्ड पोइन्ट, भाषा",
        title2: "र नेपाल SOS सुरक्षा",
        sub: "Silver देखि Gold पोइन्ट र आवश्यक पर्दा आपत्कालीन सहयोग।",
        points: [
          "Silver देखि Gold रिवार्ड प्रगति",
          "भाषा परिवर्तन गर्ने सुविधा",
          "नेपाल हेल्पलाइन र SOS सेवा",
          "Help & Support बाट सीधा मद्दत",
        ],
        cap: "Settings बाट रिवार्ड पोइन्ट, भाषा परिवर्तन र नेपाल हेल्पलाइन तथा SOS प्रयोग गर्नुहोस्।",
      },
      {
        pill: "परीक्षणका लागि तयार",
        title1: "आजै बेटा APK",
        title2: "डाउनलोड गर्नुहोस्",
        sub: "connectnepal.me/download",
        points: ["Connect User APK अहिले उपलब्ध छ", "सुझाव Help & Support मार्फत पठाउनुहोस्"],
        cap: "आजै connectnepal.me/download बाट Connect Tourist डाउनलोड गरी परीक्षण गर्नुहोस्।",
      },
    ],
    chrome: {
      url: "connectnepal.me/download",
      heroTag: "ANDROID BETA उपलब्ध",
      heroTitle: "Connect User डाउनलोड",
      heroSub: "नेपाल घुम्ने यात्रुहरूका लागि बेटा APK।",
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
    outroHeadline: "आजै Connect Tourist बेटा परीक्षण गर्नुहोस्",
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
 * Loads, crops borders & FPS debug overlays, masks personal phone number,
 * and stitches Home & Account screens into seamless scrollable tall canvases.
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
    return { buf, width: meta.width, height: meta.height, uri: `data:image/png;base64,${buf.toString("base64")}` };
  };

  // Sign In: strip black left/right + emulator status bar (top 26px)
  const signIn = await cleanResize("01-signin.png", { left: 7, right: 4, top: 26, bottom: 2 });
  // Sign Up: clean header starts at y=0
  const signUp = await cleanResize("02-signup.png", { left: 2, right: 4, top: 2, bottom: 2 });
  // Find Guide: strip FPS bottom overlay
  const findGuide = await cleanResize("04-find-guide.png", { left: 2, right: 2, top: 26, bottom: 20 });
  // Bookings: strip FPS bottom overlay
  const bookings = await cleanResize("05-bookings.png", { left: 2, right: 2, top: 26, bottom: 20 });
  // Invoices
  const invoices = await cleanResize("06-invoices.png", { left: 2, right: 2, top: 26, bottom: 4 });
  // Inbox: strip FPS bottom overlay
  const inbox = await cleanResize("07-inbox.png", { left: 2, right: 2, top: 26, bottom: 20 });
  // Saved
  const saved = await cleanResize("08-saved.png", { left: 2, right: 2, top: 26, bottom: 4 });

  // Stitched Home screen: crop floating bottom pill + Recommended heading off home-top, attach home-bottom seamlessly
  const homeTop = await sharp(path.join(SCREENS_DIR, "03-home-top.jpg"))
    .extract({ left: 3, top: 28, width: 583, height: 874 })
    .resize({ width: PHONE_W })
    .png({ compressionLevel: 8 })
    .toBuffer();
  const htMeta = await sharp(homeTop).metadata();

  const homeBot = await sharp(path.join(SCREENS_DIR, "09-home-bottom.jpg"))
    .extract({ left: 6, top: 10, width: 612, height: 866 }) // strips right black border + floating bottom pill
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
  const homeFullMeta = await sharp(homeFullBuf).metadata();
  const homeFull = {
    buf: homeFullBuf,
    width: homeFullMeta.width,
    height: homeFullMeta.height,
    uri: `data:image/png;base64,${homeFullBuf.toString("base64")}`,
    scrollMax: Math.max(0, homeFullMeta.height - CONTENT_H),
  };

  // Privacy-masked Account Top: cover real phone number `+9779768292746` cleanly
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
    .toBuffer();
  const atMeta = await sharp(accTopRaw).metadata();

  const accBotRaw = await sharp(path.join(SCREENS_DIR, "10-account-bottom.png"))
    .extract({ left: 2, top: 2, width: 604, height: 896 }) // removes botFPS=22 & rightBlack=3
    .resize({ width: PHONE_W })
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
  const accFullMeta = await sharp(accFullBuf).metadata();
  const accountFull = {
    buf: accFullBuf,
    width: accFullMeta.width,
    height: accFullMeta.height,
    uri: `data:image/png;base64,${accFullBuf.toString("base64")}`,
    scrollMax: Math.max(0, accFullMeta.height - CONTENT_H),
  };

  // Brand logo + scenic backdrops
  const logoBuf = await sharp(path.join(ROOT, "public", "connect-logo.png"))
    .resize(220, 220, { fit: "inside" })
    .png()
    .toBuffer();
  const logoUri = `data:image/png;base64,${logoBuf.toString("base64")}`;

  const photoUri = async (name) => {
    const b = await sharp(path.join(ROOT, "public", "images", name))
      .resize(W, H, { fit: "cover", position: "attention" })
      .jpeg({ quality: 80, mozjpeg: true })
      .toBuffer();
    return `data:image/jpeg;base64,${b.toString("base64")}`;
  };

  return {
    logoUri,
    photos: {
      hero: await photoUri("hero.jpg"),
      everest: await photoUri("everest.jpg"),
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
      homeFull,
      accountFull,
      homeTopUri: `data:image/png;base64,${homeTop.toString("base64")}`,
    },
  };
}

/**
 * Generates an uplifting, warm commercial background music bed (C -> G -> Am -> F)
 * with subtle rhythmic shimmer pluck, mixed softly underneath the untouched ElevenLabs voiceover.
 */
async function buildAudioTrack(lang, timeline) {
  const outAudio = path.join(TTS_DIR, `tourist-mix-${lang}.m4a`);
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
    return {
      idx,
      start: startFrame / FPS,
      end: endFrame / FPS,
      dur: (endFrame - startFrame) / FPS,
      startFrame,
      frames: endFrame - startFrame,
    };
  });

  return { voicePath, voiceDur, scenes, totalFrames, totalDur, beats: cfg.beats };
}

async function writeCaptionsVtt(lang, timeline) {
  const c = COPY[lang];
  const lines = ["WEBVTT", ""];
  for (const sc of timeline.scenes) {
    const start = Math.max(0, sc.idx === 0 ? LEAD_IN : sc.start);
    const end =
      sc.idx === timeline.scenes.length - 1
        ? Math.min(timeline.totalDur - 0.5, LEAD_IN + timeline.voiceDur + 0.3)
        : Math.max(start + 0.5, sc.end - 0.1);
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
  const out = str.slice(0, n);
  return esc(out) + (cursor && p > 0 && p < 1 ? "|" : "");
}

function tapRipple(cx, cy, p) {
  if (p <= 0 || p >= 1) return "";
  const r = 10 + p * 38;
  const op = ((1 - p) * 0.65).toFixed(2);
  return `<circle cx="${cx}" cy="${cy}" r="${r.toFixed(1)}" fill="rgba(242,84,0,${(0.28 * (1 - p)).toFixed(2)})" stroke="${ORANGE}" stroke-width="2.5" opacity="${op}"/>`;
}

function focusRect(x, y, w, h, p, color = ORANGE, rx = 10) {
  const op = clamp(p);
  if (op <= 0.02) return "";
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="none" stroke="${color}" stroke-width="3" opacity="${(op * 0.92).toFixed(2)}"/>
    <rect x="${x - 3}" y="${y - 3}" width="${w + 6}" height="${h + 6}" rx="${rx + 2}" fill="none" stroke="${color}" stroke-width="6" opacity="${(op * 0.18).toFixed(2)}"/>`;
}

function renderStatusBar(dark = false) {
  const fg = dark ? "#FFFFFF" : "#18181B";
  return `<g>
    <rect x="0" y="0" width="${PHONE_W}" height="${STATUS_H}" fill="${dark ? NAVY : "#FFFFFF"}"/>
    <text x="20" y="16" font-family="Segoe UI, Arial, sans-serif" font-size="10.5" font-weight="700" fill="${fg}">9:41</text>
    <circle cx="${PHONE_W / 2}" cy="12" r="4.5" fill="#18181B"/>
    <text x="${PHONE_W - 46}" y="16" text-anchor="end" font-family="Segoe UI, Arial, sans-serif" font-size="9" font-weight="700" fill="${fg}">5G</text>
    <rect x="${PHONE_W - 38}" y="7.5" width="20" height="9" rx="2.2" fill="none" stroke="${fg}" stroke-width="1.2"/>
    <rect x="${PHONE_W - 36}" y="9.3" width="15" height="5.4" rx="1" fill="${GREEN}"/>
  </g>`;
}

function renderPhoneFrame(innerContent, floatY = 0, darkStatus = false) {
  return `<g transform="translate(${PHONE_X}, ${PHONE_Y + Math.round(floatY)})">
    <!-- Ambient drop shadow -->
    <rect x="-8" y="8" width="${PHONE_W + 32}" height="${PHONE_H + 28}" rx="42" fill="rgba(7,17,32,0.14)"/>
    <rect x="-4" y="4" width="${PHONE_W + 24}" height="${PHONE_H + 20}" rx="38" fill="rgba(7,17,32,0.18)"/>
    <!-- Titanium outer frame -->
    <rect x="-12" y="-12" width="${PHONE_W + 24}" height="${PHONE_H + 24}" rx="38" fill="#111827" stroke="#334155" stroke-width="1.5"/>
    <!-- Side buttons -->
    <rect x="${PHONE_W + 12}" y="110" width="3" height="52" rx="1.5" fill="#334155"/>
    <rect x="${PHONE_W + 12}" y="176" width="3" height="36" rx="1.5" fill="#334155"/>
    <!-- Clipped Screen -->
    <g clip-path="url(#phoneClip)">
      <rect width="${PHONE_W}" height="${PHONE_H}" fill="#FFFFFF"/>
      ${innerContent}
      ${renderStatusBar(darkStatus)}
      <!-- Bottom gesture bar -->
      <rect x="${PHONE_W / 2 - 42}" y="${PHONE_H - 9}" width="84" height="3.5" rx="2" fill="rgba(15,23,42,0.28)"/>
    </g>
  </g>`;
}

/** Realistic mobile Chrome `connectnepal.me/download` + Android Unknown Apps Install animation */
function renderStep1Screen(lang, localSec, beats, assets) {
  const c = COPY[lang];
  const ch = c.chrome;
  const f = c.font;
  const togglePhase = clamp((localSec - beats.installToggle) / 0.55);

  if (togglePhase <= 0.02) {
    // Phase A: Mobile Chrome download page
    const tapAt = beats.installToggle * 0.36;
    const tapP = clamp((localSec - tapAt) / 0.65);
    const dlProg = clamp((localSec - (tapAt + 0.35)) / (beats.installToggle * 0.45));
    const barW = Math.round(224 * easeOutCubic(dlProg));
    return `
      <rect x="0" y="${CONTENT_Y}" width="${PHONE_W}" height="44" fill="#F1F5F9"/>
      <rect x="14" y="${CONTENT_Y + 9}" width="${PHONE_W - 28}" height="28" rx="14" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1"/>
      <circle cx="30" cy="${CONTENT_Y + 23}" r="5" fill="${GREEN}"/>
      <text x="42" y="${CONTENT_Y + 27}" font-family="${f}" font-size="11.5" font-weight="600" fill="#1E293B">${esc(ch.url)}</text>
      <rect x="0" y="${CONTENT_Y + 44}" width="${PHONE_W}" height="156" fill="${NAVY}"/>
      <image href="${assets.logoUri}" x="128" y="${CONTENT_Y + 60}" width="56" height="56"/>
      <text x="${PHONE_W / 2}" y="${CONTENT_Y + 138}" text-anchor="middle" font-family="${f}" font-size="10.5" font-weight="800" fill="${ORANGE_GLOW}" letter-spacing="0.8">${esc(ch.heroTag)}</text>
      <text x="${PHONE_W / 2}" y="${CONTENT_Y + 162}" text-anchor="middle" font-family="${f}" font-size="19" font-weight="900" fill="#FFFFFF">${esc(ch.heroTitle)}</text>
      <text x="${PHONE_W / 2}" y="${CONTENT_Y + 183}" text-anchor="middle" font-family="${f}" font-size="11" font-weight="500" fill="#CBD5E1">${esc(ch.heroSub)}</text>

      <!-- Connect User APK card -->
      <rect x="18" y="${CONTENT_Y + 220}" width="${PHONE_W - 36}" height="196" rx="18" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5"/>
      <rect x="34" y="${CONTENT_Y + 238}" width="42" height="42" rx="12" fill="${ORANGE_SOFT}"/>
      <image href="${assets.logoUri}" x="41" y="${CONTENT_Y + 245}" width="28" height="28"/>
      <text x="86" y="${CONTENT_Y + 256}" font-family="${f}" font-size="14.5" font-weight="800" fill="${NAVY}">Connect User</text>
      <text x="86" y="${CONTENT_Y + 273}" font-family="${f}" font-size="10.5" font-weight="600" fill="${SLATE}">${esc(ch.note)}</text>

      <!-- Download APK Button -->
      <rect x="34" y="${CONTENT_Y + 298}" width="244" height="44" rx="12" fill="${ORANGE}"/>
      <text x="156" y="${CONTENT_Y + 325}" text-anchor="middle" font-family="${f}" font-size="13.5" font-weight="800" fill="#FFFFFF">${esc(ch.btn)}  ↓</text>
      ${tapRipple(156, CONTENT_Y + 320, tapP)}

      <!-- Animated Android download progress bar -->
      ${
        dlProg > 0.01
          ? `<g>
              <text x="34" y="${CONTENT_Y + 368}" font-family="${f}" font-size="10.5" font-weight="700" fill="${dlProg >= 0.99 ? GREEN : NAVY}">${esc(dlProg >= 0.99 ? ch.ready + " ✓" : ch.downloading)}</text>
              <text x="278" y="${CONTENT_Y + 368}" text-anchor="end" font-family="${f}" font-size="10.5" font-weight="700" fill="${ORANGE}">${Math.round(dlProg * 100)}%</text>
              <rect x="34" y="${CONTENT_Y + 378}" width="244" height="8" rx="4" fill="#E2E8F0"/>
              <rect x="34" y="${CONTENT_Y + 378}" width="${Math.max(8, barW)}" height="8" rx="4" fill="${dlProg >= 0.99 ? GREEN : ORANGE}"/>
            </g>`
          : ""
      }

      <!-- Android mini file banner -->
      <rect x="18" y="${CONTENT_Y + 434}" width="${PHONE_W - 36}" height="52" rx="14" fill="#F8FAFC" stroke="#E2E8F0"/>
      <text x="36" y="${CONTENT_Y + 457}" font-family="${f}" font-size="11.5" font-weight="700" fill="${NAVY}">Connect.apk</text>
      <text x="36" y="${CONTENT_Y + 473}" font-family="${f}" font-size="10" fill="${SLATE}">github.com / Connect_Download</text>
    `;
  }

  // Phase B: Android "Install unknown apps" toggle flip -> Install sheet -> Open
  const subSec = localSec - beats.installToggle;
  const switchOn = easeOutCubic(clamp((subSec - 1.1) / 0.35));
  const installCard = easeOutQuart(clamp((subSec - 2.3) / 0.5));
  const installTap = clamp((subSec - 3.6) / 0.65);
  const doneInstall = subSec > 4.2;

  return `
    <rect x="0" y="${CONTENT_Y}" width="${PHONE_W}" height="${CONTENT_H}" fill="#F8FAFC"/>
    <text x="22" y="${CONTENT_Y + 34}" font-family="${f}" font-size="17" font-weight="800" fill="#0F172A">←  ${esc(ch.installTitle)}</text>

    <!-- Chrome app icon row -->
    <rect x="18" y="${CONTENT_Y + 56}" width="${PHONE_W - 36}" height="74" rx="18" fill="#FFFFFF" stroke="#E2E8F0"/>
    <circle cx="54" cy="${CONTENT_Y + 93}" r="20" fill="#FEF3C7"/>
    <circle cx="54" cy="${CONTENT_Y + 93}" r="9" fill="#2563EB" stroke="#FFFFFF" stroke-width="2.5"/>
    <text x="86" y="${CONTENT_Y + 89}" font-family="${f}" font-size="14" font-weight="800" fill="#0F172A">${esc(ch.chromeApp)}</text>
    <text x="86" y="${CONTENT_Y + 107}" font-family="${f}" font-size="11" fill="${SLATE}">Browser · Verified download</text>

    <!-- Allow from this source toggle card -->
    <rect x="18" y="${CONTENT_Y + 148}" width="${PHONE_W - 36}" height="68" rx="18" fill="#FFFFFF" stroke="${switchOn > 0.5 ? ORANGE : "#E2E8F0"}" stroke-width="${switchOn > 0.5 ? 2 : 1}"/>
    <text x="36" y="${CONTENT_Y + 187}" font-family="${f}" font-size="13" font-weight="700" fill="#0F172A">${esc(ch.allowLabel)}</text>
    <rect x="226" y="${CONTENT_Y + 169}" width="50" height="26" rx="13" fill="${switchOn > 0.5 ? ORANGE : "#CBD5E1"}"/>
    <circle cx="${(239 + switchOn * 24).toFixed(1)}" cy="${CONTENT_Y + 182}" r="10" fill="#FFFFFF"/>

    <!-- Install confirmation bottom sheet -->
    <g transform="translate(0, ${Math.round((1 - installCard) * 240)})" opacity="${installCard.toFixed(2)}">
      <rect x="14" y="${CONTENT_Y + 258}" width="${PHONE_W - 28}" height="236" rx="26" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5"/>
      <image href="${assets.logoUri}" x="128" y="${CONTENT_Y + 282}" width="56" height="56"/>
      <text x="${PHONE_W / 2}" y="${CONTENT_Y + 362}" text-anchor="middle" font-family="${f}" font-size="17" font-weight="900" fill="${NAVY}">Connect</text>
      <text x="${PHONE_W / 2}" y="${CONTENT_Y + 382}" text-anchor="middle" font-family="${f}" font-size="11.5" font-weight="600" fill="${doneInstall ? GREEN : SLATE}">${doneInstall ? "App installed successfully ✓" : "Do you want to install this app?"}</text>
      <rect x="36" y="${CONTENT_Y + 412}" width="240" height="46" rx="23" fill="${doneInstall ? GREEN : ORANGE}"/>
      <text x="156" y="${CONTENT_Y + 440}" text-anchor="middle" font-family="${f}" font-size="14" font-weight="800" fill="#FFFFFF">${esc(doneInstall ? ch.openBtn : ch.installBtn)}</text>
      ${tapRipple(156, CONTENT_Y + 435, installTap)}
    </g>
  `;
}

/** Step 2: REAL Sign Up screenshot with live typing + slide into REAL Sign In screenshot */
function renderStep2Screen(localSec, beats, assets) {
  const sw = easeInOutCubic(clamp((localSec - beats.signInSwitch) / 0.55));
  const dx = Math.round(sw * PHONE_W);

  // Sign Up live typing coordinates mapped to resized 312x479 image
  const su = assets.screens.signUp;
  const suTopOffset = CONTENT_Y + 12;

  const pName = clamp((localSec - 0.8) / 1.4);
  const pEmail = clamp((localSec - 2.3) / 1.7);
  const pPass = clamp((localSec - 4.1) / 1.0);
  const pConf = clamp((localSec - 5.1) / 0.9);
  const pPhone = clamp((localSec - 5.9) / 0.9);
  const checked = localSec > 6.9;
  const tapSu = clamp((localSec - 7.3) / 0.55);

  const signUpLayer = `
    <g transform="translate(${-dx}, 0)">
      <image href="${su.uri}" x="0" y="${suTopOffset}" width="${PHONE_W}" height="${su.height}"/>
      <!-- Mask placeholders completely & render crisp live typing -->
      ${pName > 0.02 ? `<rect x="12" y="${suTopOffset + 145}" width="260" height="20" fill="#FFFFFF"/><text x="16" y="${suTopOffset + 158.5}" font-family="Segoe UI, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#0F172A">${typed("Aarav Shrestha", pName)}</text>` : ""}
      ${pEmail > 0.02 ? `<rect x="12" y="${suTopOffset + 191}" width="260" height="20" fill="#FFFFFF"/><text x="16" y="${suTopOffset + 204.5}" font-family="Segoe UI, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#0F172A">${typed("traveller@connectnepal.me", pEmail)}</text>` : ""}
      ${pPass > 0.02 ? `<rect x="30" y="${suTopOffset + 233}" width="220" height="20" fill="#FFFFFF"/><text x="34" y="${suTopOffset + 247}" font-family="Segoe UI, Arial, sans-serif" font-size="10.5" font-weight="700" fill="#0F172A">${typed("••••••••••", pPass, false)}</text>` : ""}
      ${pConf > 0.02 ? `<rect x="30" y="${suTopOffset + 279}" width="220" height="20" fill="#FFFFFF"/><text x="34" y="${suTopOffset + 293}" font-family="Segoe UI, Arial, sans-serif" font-size="10.5" font-weight="700" fill="#0F172A">${typed("••••••••••", pConf, false)}</text>` : ""}
      ${pPhone > 0.02 ? `<rect x="46" y="${suTopOffset + 324}" width="200" height="19" fill="#FFFFFF"/><text x="50" y="${suTopOffset + 337}" font-family="Segoe UI, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#0F172A">${typed("9841000000", pPhone)}</text>` : ""}
      ${
        checked
          ? `<rect x="14" y="${suTopOffset + 365}" width="12.5" height="12.5" rx="3" fill="${ORANGE}"/>
             <text x="20.2" y="${suTopOffset + 374.5}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="8.5" font-weight="900" fill="#FFFFFF">✓</text>
             <rect x="7" y="${suTopOffset + 396}" width="298" height="27" rx="8" fill="${ORANGE}"/>
             <text x="156" y="${suTopOffset + 413}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="10" font-weight="800" fill="#FFFFFF">Create tourist account  →</text>`
          : ""
      }
      ${tapRipple(156, suTopOffset + 409, tapSu)}
    </g>
  `;

  // Sign In layer sliding in from right
  const si = assets.screens.signIn;
  const siScale = si.height / 996;
  const iy = (origY) => Math.round(CONTENT_Y + (origY - 26) * siScale);
  const siLocal = Math.max(0, localSec - beats.signInSwitch - 0.35);
  const siEmail = clamp(siLocal / 1.1);
  const siPass = clamp((siLocal - 1.1) / 0.7);
  const siTap = clamp((siLocal - 1.85) / 0.6);

  const signInLayer = `
    <g transform="translate(${PHONE_W - dx}, 0)">
      <image href="${si.uri}" x="0" y="${CONTENT_Y}" width="${PHONE_W}" height="${si.height}"/>
      ${siEmail > 0.02 ? `<rect x="44" y="${iy(484)}" width="205" height="20" fill="#FFFFFF"/><text x="48" y="${iy(498)}" font-family="Segoe UI, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#0F172A">${typed("traveller@connectnepal.me", siEmail)}</text>` : ""}
      ${siPass > 0.02 ? `<rect x="44" y="${iy(568)}" width="160" height="20" fill="#FFFFFF"/><text x="48" y="${iy(582)}" font-family="Segoe UI, Arial, sans-serif" font-size="10.5" font-weight="700" fill="#0F172A">${typed("••••••••••", siPass, false)}</text>` : ""}
      ${tapRipple(156, iy(678), siTap)}
    </g>
  `;

  return `${signUpLayer}${signInLayer}`;
}

function renderFrameSvg(lang, sc, localSec, tTotal, timeline, assets) {
  const c = COPY[lang];
  const f = c.font;
  const idx = sc.idx;
  const sCopy = c.scenes[idx];
  const beats = timeline.beats;

  const isDark = idx === 0 || idx === 8;
  const bg = isDark ? NAVY_DEEP : BG_LIGHT;

  const enter = easeOutQuart(clamp(localSec / 0.65));
  const enter2 = easeOutCubic(clamp((localSec - 0.18) / 0.65));
  const exit = idx === 8 ? 1 : clamp((sc.dur - localSec) / 0.35);
  const floatY = Math.sin(tTotal * 1.6) * 4.5;

  const defs = `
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
      <stop offset="65%" stop-color="rgba(7,17,32,0.75)"/>
      <stop offset="100%" stop-color="rgba(7,17,32,0.52)"/>
    </linearGradient>
    <clipPath id="phoneClip">
      <rect x="0" y="0" width="${PHONE_W}" height="${PHONE_H}" rx="28"/>
    </clipPath>
    <clipPath id="miniClip1">
      <rect x="0" y="0" width="186" height="330" rx="20"/>
    </clipPath>
  `;

  let body = "";

  if (idx === 0) {
    // INTRO — Scenic Nepal hero + Connect logo spring reveal + floating real Home & Find Guide fan
    const kb = (1.02 + clamp(localSec / sc.dur) * 0.08).toFixed(4);
    const logoPop = easeOutBack(clamp(localSec / 0.75));
    const fanIn = easeOutQuart(clamp((localSec - 0.5) / 0.9));
    body = `
      <g transform="translate(640,360) scale(${kb}) translate(-640,-360)" opacity="0.44">
        <image href="${assets.photos.hero}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice"/>
      </g>
      <rect width="${W}" height="${H}" fill="url(#photoVig)"/>
      <circle cx="930" cy="340" r="300" fill="url(#orangeGlow)"/>

      <!-- Left brand & headline -->
      <g transform="translate(76, 86)" opacity="${exit.toFixed(2)}">
        <g transform="translate(0, 0) scale(${(0.84 + 0.16 * logoPop).toFixed(3)})">
          <image href="${assets.logoUri}" x="0" y="0" width="76" height="76"/>
        </g>
        <text x="94" y="34" font-family="${f}" font-size="14" font-weight="800" fill="${ORANGE_GLOW}" letter-spacing="1.2">${esc(c.badge)}</text>
        <text x="94" y="64" font-family="${f}" font-size="34" font-weight="900" fill="#FFFFFF">${esc(c.introTitle1)}</text>
        <g transform="translate(0, ${Math.round((1 - enter) * 24)})" opacity="${enter.toFixed(2)}">
          <text x="0" y="168" font-family="${f}" font-size="${lang === "ne" ? 44 : 50}" font-weight="900" fill="#FFFFFF">${esc(sCopy.title1)}</text>
          <text x="0" y="230" font-family="${f}" font-size="${lang === "ne" ? 44 : 50}" font-weight="900" fill="${ORANGE_GLOW}">${esc(sCopy.title2)}</text>
          <text x="0" y="280" font-family="${f}" font-size="${lang === "ne" ? 19 : 20}" font-weight="500" fill="#CBD5E1">${esc(sCopy.sub)}</text>
        </g>
        <g transform="translate(0, 344)" opacity="${enter2.toFixed(2)}">
          ${sCopy.points
            .map(
              (pt, i) => `
              <rect x="${i * 194}" y="0" width="180" height="44" rx="22" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.22)"/>
              <text x="${i * 194 + 90}" y="27" text-anchor="middle" font-family="${f}" font-size="13.5" font-weight="700" fill="#FFFFFF">${esc(pt)}</text>`,
            )
            .join("")}
        </g>
      </g>

      <!-- Right fanned REAL APK previews -->
      <g opacity="${(fanIn * exit).toFixed(2)}" transform="translate(0, ${Math.round((1 - fanIn) * 40 + floatY)})">
        <g transform="translate(760, 148) rotate(-8)">
          <rect x="-8" y="-8" width="202" height="346" rx="24" fill="#111827" stroke="#475569" stroke-width="1.5"/>
          <image href="${assets.screens.findGuide.uri}" x="0" y="0" width="186" height="330" preserveAspectRatio="xMidYMin slice" clip-path="url(#miniClip1)"/>
        </g>
        <g transform="translate(948, 108) rotate(5)">
          <rect x="-8" y="-8" width="202" height="346" rx="24" fill="#111827" stroke="#F25400" stroke-width="2"/>
          <image href="${assets.screens.homeTopUri}" x="0" y="0" width="186" height="330" preserveAspectRatio="xMidYMin slice" clip-path="url(#miniClip1)"/>
        </g>
      </g>
    `;
  } else if (idx === 8) {
    // OUTRO — Grand Connect finale
    const kb = (1.03 + clamp(localSec / sc.dur) * 0.06).toFixed(4);
    const logoPop = easeOutBack(clamp(localSec / 0.7));
    body = `
      <g transform="translate(640,360) scale(${kb}) translate(-640,-360)" opacity="0.28">
        <image href="${assets.photos.pokhara}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice"/>
      </g>
      <rect width="${W}" height="${H}" fill="url(#photoVig)"/>
      <circle cx="420" cy="300" r="300" fill="url(#orangeGlow)"/>

      <g transform="translate(76, 118)">
        <g transform="scale(${(0.84 + 0.16 * logoPop).toFixed(3)})">
          <image href="${assets.logoUri}" x="0" y="0" width="96" height="96"/>
        </g>
        <text x="0" y="156" font-family="${f}" font-size="${lang === "ne" ? 42 : 48}" font-weight="900" fill="#FFFFFF">${esc(sCopy.title1)}</text>
        <text x="0" y="216" font-family="${f}" font-size="${lang === "ne" ? 42 : 48}" font-weight="900" fill="${ORANGE_GLOW}">${esc(sCopy.title2)}</text>
        <text x="0" y="266" font-family="${f}" font-size="${lang === "ne" ? 20 : 21}" font-weight="600" fill="#E2E8F0">${esc(c.outroTag)}</text>
        <!-- Prominent URL pill -->
        <rect x="0" y="308" width="440" height="68" rx="18" fill="${ORANGE}"/>
        <text x="220" y="350" text-anchor="middle" font-family="${f}" font-size="25" font-weight="900" fill="#FFFFFF">${esc(c.outroUrl)}</text>
        <text x="0" y="416" font-family="${f}" font-size="14.5" font-weight="600" fill="#CBD5E1">Android Beta APK  •  Connect User  •  Help &amp; Support</text>
      </g>

      ${renderPhoneFrame(
        `<image href="${assets.screens.homeTopUri}" x="0" y="${CONTENT_Y}" width="${PHONE_W}" height="${Math.round((PHONE_W * 874) / 583)}" preserveAspectRatio="xMidYMin slice"/>`,
        floatY,
        false,
      )}
    `;
  } else {
    // SCENES 1–7: Clean editorial light canvas with left step card column + right REAL Android phone
    const leftTitleSize = lang === "ne" ? 38 : 42;
    let phoneInner = "";
    let activePointIdx = 0;

    if (idx === 1) {
      phoneInner = renderStep1Screen(lang, localSec, beats, assets);
      activePointIdx = localSec < 3.5 ? 0 : localSec < beats.installToggle ? 1 : localSec < beats.installToggle + 2.4 ? 2 : 3;
    } else if (idx === 2) {
      phoneInner = renderStep2Screen(localSec, beats, assets);
      activePointIdx = localSec < 1.2 ? 0 : localSec < 6.4 ? 1 : localSec < beats.signInSwitch ? 2 : 3;
    } else if (idx === 3) {
      // Seamless stitched Home scroll!
      const scrollP = easeInOutCubic(clamp((localSec - beats.homeScroll) / 4.2));
      const sy = Math.round(scrollP * assets.screens.homeFull.scrollMax);
      const hlStamps = clamp((localSec - beats.stampsPulse) / 0.4) * (1 - clamp((localSec - beats.homeScroll + 0.3) / 0.3));
      const hlTop = clamp((localSec - 1.2) / 0.4) * (1 - clamp((localSec - beats.stampsPulse) / 0.3));
      phoneInner = `
        <g transform="translate(0, ${CONTENT_Y - sy})">
          <image href="${assets.screens.homeFull.uri}" x="0" y="0" width="${PHONE_W}" height="${assets.screens.homeFull.height}"/>
          ${focusRect(8, 44, PHONE_W - 16, 178, hlTop, ORANGE, 14)}
          ${focusRect(8, 232, PHONE_W - 16, 98, hlStamps, ORANGE, 14)}
        </g>
      `;
      activePointIdx = localSec < 4.5 ? 0 : localSec < beats.stampsPulse ? 1 : localSec < beats.homeScroll ? 2 : 3;
    } else if (idx === 4) {
      // Find a Companion
      const fg = assets.screens.findGuide;
      const hlFilter = clamp((localSec - beats.filterHighlight) / 0.4) * (1 - clamp((localSec - beats.verifiedHighlight) / 0.4));
      const hlBadge = clamp((localSec - beats.verifiedHighlight) / 0.4);
      const tapView = clamp((localSec - (sc.dur - 2.6)) / 0.65);
      phoneInner = `
        <image href="${fg.uri}" x="0" y="${CONTENT_Y}" width="${PHONE_W}" height="${fg.height}"/>
        ${focusRect(6, CONTENT_Y + 76, PHONE_W - 12, 30, hlFilter, ORANGE, 15)}
        ${focusRect(116, CONTENT_Y + 109, 41, 17, hlBadge, GREEN, 8)}
        ${focusRect(250, CONTENT_Y + 109, 51, 24, hlBadge, ORANGE, 7)}
        ${tapRipple(228, CONTENT_Y + 178, tapView)}
      `;
      activePointIdx = localSec < beats.filterHighlight ? 0 : localSec < beats.verifiedHighlight ? 1 : localSec < sc.dur - 3.2 ? 2 : 3;
    } else if (idx === 5) {
      // My Bookings -> slide into Invoices
      const sw = easeInOutCubic(clamp((localSec - beats.invoiceSwitch) / 0.55));
      const dx = Math.round(sw * PHONE_W);
      const tapInv = clamp((localSec - (beats.invoiceSwitch - 0.55)) / 0.5);
      const bk = assets.screens.bookings;
      const inv = assets.screens.invoices;
      phoneInner = `
        <g transform="translate(${-dx}, 0)">
          <image href="${bk.uri}" x="0" y="${CONTENT_Y}" width="${PHONE_W}" height="${bk.height}"/>
          ${focusRect(6, CONTENT_Y + 40, 224, 28, clamp(localSec / 0.6) * (1 - sw), ORANGE, 14)}
          ${focusRect(256, CONTENT_Y + 10, 52, 24, clamp((localSec - (beats.invoiceSwitch - 1.4)) / 0.4) * (1 - sw), ORANGE, 8)}
          ${tapRipple(282, CONTENT_Y + 22, tapInv)}
        </g>
        <g transform="translate(${PHONE_W - dx}, 0)">
          <image href="${inv.uri}" x="0" y="${CONTENT_Y}" width="${PHONE_W}" height="${inv.height}"/>
          ${focusRect(10, CONTENT_Y + 48, PHONE_W - 20, 68, clamp((localSec - beats.invoiceSwitch - 0.4) / 0.5), ORANGE, 12)}
        </g>
      `;
      activePointIdx = localSec < 3.0 ? 0 : localSec < beats.invoiceSwitch - 1.2 ? 1 : localSec < beats.invoiceSwitch + 0.6 ? 2 : 3;
    } else if (idx === 6) {
      // Inbox -> slide into Saved Companions
      const sw = easeInOutCubic(clamp((localSec - beats.savedSwitch) / 0.55));
      const dx = Math.round(sw * PHONE_W);
      const ib = assets.screens.inbox;
      const sv = assets.screens.saved;
      phoneInner = `
        <g transform="translate(${-dx}, 0)">
          <image href="${ib.uri}" x="0" y="${CONTENT_Y}" width="${PHONE_W}" height="${ib.height}"/>
          ${focusRect(6, CONTENT_Y + 76, PHONE_W - 12, 42, clamp((localSec - 0.8) / 0.5) * (1 - sw), ORANGE, 10)}
        </g>
        <g transform="translate(${PHONE_W - dx}, 0)">
          <image href="${sv.uri}" x="0" y="${CONTENT_Y}" width="${PHONE_W}" height="${sv.height}"/>
          ${focusRect(8, CONTENT_Y + 46, PHONE_W - 16, 46, clamp((localSec - beats.savedSwitch - 0.4) / 0.5), ORANGE, 12)}
        </g>
      `;
      activePointIdx = localSec < 2.6 ? 0 : localSec < beats.savedSwitch ? 1 : localSec < beats.savedSwitch + 2.0 ? 2 : 3;
    } else if (idx === 7) {
      // Privacy-masked Account & Settings -> smooth vertical scroll to Language & SOS
      const scrollP = easeInOutCubic(clamp((localSec - beats.accountScroll) / 3.4));
      const sy = Math.round(scrollP * assets.screens.accountFull.scrollMax);
      const hlSos = clamp((localSec - (beats.accountScroll + 3.0)) / 0.4);
      phoneInner = `
        <g transform="translate(0, ${CONTENT_Y - sy})">
          <image href="${assets.screens.accountFull.uri}" x="0" y="0" width="${PHONE_W}" height="${assets.screens.accountFull.height}"/>
          ${focusRect(10, assets.screens.accountFull.height - 232, PHONE_W - 20, 46, hlSos, "#DC2626", 10)}
        </g>
      `;
      activePointIdx = localSec < beats.accountScroll ? 0 : localSec < beats.accountScroll + 1.8 ? 1 : localSec < beats.accountScroll + 3.4 ? 2 : 3;
    }

    body = `
      <!-- Subtle branded accent shapes -->
      <circle cx="1060" cy="310" r="330" fill="rgba(242,84,0,0.06)"/>
      <circle cx="120" cy="640" r="220" fill="rgba(15,34,61,0.035)"/>
      <rect x="0" y="0" width="${W}" height="6" fill="${ORANGE}"/>

      <!-- Top brand bar -->
      <g transform="translate(76, 36)">
        <image href="${assets.logoUri}" x="0" y="0" width="38" height="38"/>
        <text x="48" y="25" font-family="${f}" font-size="18" font-weight="900" fill="${NAVY}">Connect</text>
        <text x="132" y="24" font-family="${f}" font-size="12.5" font-weight="700" fill="${SLATE}">•  ${esc(c.badge)}</text>
      </g>

      <!-- Left Editorial Column -->
      <g transform="translate(76, 114)" opacity="${exit.toFixed(2)}">
        <!-- Step Pill -->
        <rect x="0" y="0" width="${lang === "ne" ? 132 : 124}" height="32" rx="16" fill="${ORANGE_SOFT}" stroke="rgba(242,84,0,0.28)"/>
        <circle cx="18" cy="16" r="4.5" fill="${ORANGE}"/>
        <text x="30" y="21" font-family="${f}" font-size="12" font-weight="800" fill="${ORANGE}" letter-spacing="0.6">${esc(sCopy.pill)}</text>

        <g transform="translate(0, ${Math.round((1 - enter) * 18)})" opacity="${enter.toFixed(2)}">
          <text x="0" y="84" font-family="${f}" font-size="${leftTitleSize}" font-weight="900" fill="${NAVY}">${esc(sCopy.title1)}</text>
          <text x="0" y="${lang === "ne" ? 136 : 134}" font-family="${f}" font-size="${leftTitleSize}" font-weight="900" fill="${ORANGE}">${esc(sCopy.title2)}</text>
          <text x="0" y="${lang === "ne" ? 174 : 172}" font-family="${f}" font-size="16.5" font-weight="500" fill="${SLATE}">${esc(sCopy.sub)}</text>
        </g>

        <!-- Clean animated checklist cards -->
        <g transform="translate(0, 212)" opacity="${enter2.toFixed(2)}">
          ${sCopy.points
            .map((pt, i) => {
              const isActive = i === activePointIdx;
              const isDone = i < activePointIdx;
              const y = i * 68;
              return `
                <g transform="translate(0, ${y})">
                  <rect width="580" height="56" rx="14" fill="${isActive ? "#FFFFFF" : "rgba(255,255,255,0.68)"}" stroke="${isActive ? ORANGE : "#E4E4E7"}" stroke-width="${isActive ? 2 : 1}"/>
                  <circle cx="30" cy="28" r="13" fill="${isActive ? ORANGE : isDone ? GREEN : "#F4F4F5"}"/>
                  <text x="30" y="33" text-anchor="middle" font-family="${f}" font-size="12" font-weight="800" fill="${isActive || isDone ? "#FFFFFF" : SLATE}">${isDone ? "✓" : i + 1}</text>
                  <text x="56" y="33" font-family="${f}" font-size="${lang === "ne" ? 15.5 : 16}" font-weight="${isActive ? "800" : "600"}" fill="${isActive ? NAVY : "#3F3F46"}">${esc(pt)}</text>
                </g>`;
            })
            .join("")}
        </g>
      </g>

      <!-- Right Realistic Android Phone with REAL APK Screen -->
      ${renderPhoneFrame(phoneInner, floatY, false)}
    `;
  }

  // Bottom caption bar & progress bar
  const pw = Math.round((tTotal / timeline.totalDur) * W);
  const capText = sCopy.cap;
  const capFs = lang === "ne" ? 15.5 : capText.length > 88 ? 14.5 : 15.5;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <defs>${defs}</defs>
    <rect width="${W}" height="${H}" fill="${isDark ? "url(#darkBgGrad)" : bg}"/>
    ${body}
    <g transform="translate(640, 672)" opacity="${exit.toFixed(2)}">
      <rect x="-560" y="-23" width="1120" height="42" rx="21" fill="${isDark ? "rgba(7,17,32,0.82)" : "rgba(15,34,61,0.94)"}"/>
      <text x="0" y="3" text-anchor="middle" font-family="${f}" font-size="${capFs}" font-weight="600" fill="#FFFFFF">${esc(capText)}</text>
    </g>
    <rect x="0" y="${H - 5}" width="${W}" height="5" fill="${isDark ? "rgba(255,255,255,0.16)" : "rgba(15,34,61,0.12)"}"/>
    <rect x="0" y="${H - 5}" width="${pw}" height="5" fill="${ORANGE}"/>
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
  ];
  for (const s of samples) {
    const sc = s.tl.scenes[s.scIdx];
    const localSec = Math.min(sc.dur - 0.5, s.sec);
    const svg = renderFrameSvg(s.lang, sc, localSec, sc.start + localSec, s.tl, assets);
    await sharp(Buffer.from(svg)).jpeg({ quality: 90 }).toFile(path.join(PREVIEW_DIR, s.name));
    console.log("Saved preview:", s.name);
  }
}

async function renderLang(lang, assets) {
  console.log(`\n=== Rendering Connect Tourist ${lang.toUpperCase()} Walkthrough ===`);
  const timeline = await buildTimeline(lang);
  for (const sc of timeline.scenes) {
    console.log(`  Scene ${sc.idx}: [${sc.start.toFixed(2)}s..${sc.end.toFixed(2)}s] (${sc.dur.toFixed(2)}s)`);
  }
  console.log(`  Total: ${timeline.totalDur.toFixed(2)}s (${timeline.totalFrames} frames @ ${FPS}fps)`);

  const audioPath = await buildAudioTrack(lang, timeline);
  await writeCaptionsVtt(lang, timeline);

  // Crisp poster frame from Scene 0 (brand hero + real app screens)
  const sc0 = timeline.scenes[0];
  const posterSvg = renderFrameSvg(lang, sc0, 2.2, 2.2, timeline, assets);
  await sharp(Buffer.from(posterSvg)).jpeg({ quality: 88, mozjpeg: true }).toFile(path.join(OUT_DIR, `poster-tourist-${lang}.jpg`));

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
  return {
    file: path.basename(outMp4),
    sizeMb,
    durationSeconds: Math.round(verifiedDur),
    durationLabel: fmtDurationLabel(verifiedDur, lang === "ne"),
  };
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
