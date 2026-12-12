/**
 * Generates crisp placeholder mobile app screenshots in /public/screenshots/
 * so the Download page and App Preview render real phone UI imagery cleanly.
 * Replace these PNGs with real device captures when ready (see docs/UPDATING.md).
 */
import { mkdir, readFile } from "fs/promises";
import path from "path";
import sharp from "sharp";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "public", "screenshots");

async function main() {
  await mkdir(OUT, { recursive: true });
  const logo = `data:image/png;base64,${(await readFile(path.join(ROOT, "public", "connect-logo.png"))).toString("base64")}`;

  const screens = {
    "user-home.png": `<svg xmlns="http://www.w3.org/2000/svg" width="540" height="1080" viewBox="0 0 540 1080">
      <rect width="540" height="1080" fill="#FAF7F2"/>
      <rect width="540" height="160" fill="#0F223D"/>
      <image href="${logo}" x="28" y="64" width="54" height="54"/>
      <text x="96" y="100" font-family="Segoe UI, Arial, sans-serif" font-size="30" font-weight="800" fill="#FFFFFF">Connect User</text>
      <rect x="28" y="188" width="484" height="62" rx="31" fill="#FFFFFF" stroke="#E7E5E4" stroke-width="2"/>
      <text x="56" y="227" font-family="Segoe UI, Arial, sans-serif" font-size="22" fill="#78716C">Search Kathmandu, Pokhara, Everest...</text>
      <text x="28" y="302" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="800" fill="#0F223D">Verified Local Guides (Preview)</text>
      ${[
        ["NL", "Nima Lama", "Langtang &amp; Kathmandu · EN, NE", "★ 4.9 · NPR 3,800/day", "#0F223D", 330],
        ["AS", "Anita Shrestha", "Patan &amp; Bhaktapur Heritage · EN, NE", "★ 5.0 · NPR 3,200/day", "#8B3507", 545],
        ["SG", "Suman Gurung", "Pokhara &amp; Annapurna · EN, NE", "★ 4.9 · NPR 3,800/day", "#1E4D40", 760],
      ]
        .map(
          ([init, name, sub, rate, bg, y]) => `
        <g transform="translate(28, ${y})">
          <rect width="484" height="186" rx="28" fill="#FFFFFF" stroke="#E7E5E4" stroke-width="2"/>
          <circle cx="58" cy="64" r="34" fill="${bg}"/>
          <text x="58" y="74" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="800" fill="#FFFFFF">${init}</text>
          <text x="110" y="58" font-family="Segoe UI, Arial, sans-serif" font-size="25" font-weight="800" fill="#0F223D">${name} ✓</text>
          <text x="110" y="90" font-family="Segoe UI, Arial, sans-serif" font-size="18" fill="#57534E">${sub}</text>
          <rect x="24" y="122" width="220" height="40" rx="20" fill="#FDE3D4"/>
          <text x="134" y="148" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="800" fill="#913200">${rate}</text>
          <rect x="318" y="122" width="142" height="40" rx="20" fill="#F25400"/>
          <text x="389" y="148" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="800" fill="#FFFFFF">Chat</text>
        </g>`,
        )
        .join("")}
    </svg>`,

    "user-chat.png": `<svg xmlns="http://www.w3.org/2000/svg" width="540" height="1080" viewBox="0 0 540 1080">
      <rect width="540" height="1080" fill="#FAF7F2"/>
      <rect width="540" height="150" fill="#0F223D"/>
      <text x="32" y="96" font-family="Segoe UI, Arial, sans-serif" font-size="28" font-weight="800" fill="#FFFFFF">Nima Lama · Verified ✓</text>
      <text x="32" y="128" font-family="Segoe UI, Arial, sans-serif" font-size="18" fill="#93C5FD">In-app chat &amp; price negotiation</text>
      <rect x="28" y="195" width="380" height="96" rx="24" fill="#FFFFFF" stroke="#E7E5E4" stroke-width="2"/>
      <text x="48" y="238" font-family="Segoe UI, Arial, sans-serif" font-size="21" fill="#1C1917">Namaste! Can we plan a 2-day</text>
      <text x="48" y="268" font-family="Segoe UI, Arial, sans-serif" font-size="21" fill="#1C1917">heritage walk in Kathmandu?</text>
      <rect x="128" y="324" width="384" height="96" rx="24" fill="#0F223D"/>
      <text x="150" y="366" font-family="Segoe UI, Arial, sans-serif" font-size="21" fill="#FFFFFF">Namaste! Yes, I can guide Patan</text>
      <text x="150" y="396" font-family="Segoe UI, Arial, sans-serif" font-size="21" fill="#FFFFFF">and Bhaktapur. Here is my offer:</text>
      <rect x="28" y="460" width="484" height="230" rx="30" fill="#FFFFFF" stroke="#F25400" stroke-width="3"/>
      <text x="54" y="508" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="800" fill="#F25400">CUSTOM TRIP OFFER</text>
      <text x="54" y="562" font-family="Segoe UI, Arial, sans-serif" font-size="40" font-weight="900" fill="#0F223D">NPR 7,600</text>
      <text x="54" y="600" font-family="Segoe UI, Arial, sans-serif" font-size="20" fill="#57534E">2 days · Licensed local guide</text>
      <rect x="54" y="622" width="432" height="48" rx="24" fill="#F25400"/>
      <text x="270" y="653" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="800" fill="#FFFFFF">Confirm Booking Securely</text>
    </svg>`,

    "guide-dashboard.png": `<svg xmlns="http://www.w3.org/2000/svg" width="540" height="1080" viewBox="0 0 540 1080">
      <rect width="540" height="1080" fill="#FAF7F2"/>
      <rect width="540" height="185" fill="#0F223D"/>
      <image href="${logo}" x="28" y="60" width="54" height="54"/>
      <text x="96" y="96" font-family="Segoe UI, Arial, sans-serif" font-size="28" font-weight="800" fill="#FFFFFF">Connect Guide</text>
      <rect x="28" y="130" width="210" height="36" rx="18" fill="#10B981"/>
      <text x="133" y="154" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="17" font-weight="800" fill="#FFFFFF">✓ Account Approved</text>
      <rect x="28" y="220" width="484" height="170" rx="28" fill="#FFFFFF" stroke="#E7E5E4" stroke-width="2"/>
      <text x="54" y="268" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="700" fill="#57534E">YOUR RATES · YOUR SCHEDULE</text>
      <text x="54" y="324" font-family="Segoe UI, Arial, sans-serif" font-size="34" font-weight="900" fill="#0F223D">3 Active Tours</text>
      <text x="54" y="362" font-family="Segoe UI, Arial, sans-serif" font-size="20" fill="#F25400">Preview guide dashboard UI</text>
      <rect x="28" y="422" width="484" height="230" rx="28" fill="#FFFFFF" stroke="#E7E5E4" stroke-width="2"/>
      <text x="54" y="472" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="800" fill="#0F223D">New Trip Enquiry</text>
      <text x="54" y="512" font-family="Segoe UI, Arial, sans-serif" font-size="20" fill="#57534E">Pokhara &amp; Poon Hill · 3 days · 2 guests</text>
      <rect x="54" y="556" width="210" height="54" rx="27" fill="#F25400"/>
      <text x="159" y="590" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="20" font-weight="800" fill="#FFFFFF">Send Quote</text>
      <rect x="280" y="556" width="206" height="54" rx="27" fill="#F5F5F4"/>
      <text x="383" y="590" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="20" font-weight="800" fill="#0F223D">Chat</text>
    </svg>`,
  };

  for (const [name, svg] of Object.entries(screens)) {
    await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(path.join(OUT, name));
    console.log("Generated", name);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
