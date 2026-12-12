import QRCode from "qrcode";

/** Server-rendered SVG QR code (no client JS). `src=qr` lets us count scans. */
export async function QrCode({ url, label, size = 144, className = "" }: { url: string; label: string; size?: number; className?: string }) {
  const svg = await QRCode.toString(url, { type: "svg", margin: 1, errorCorrectionLevel: "M", color: { dark: "#111827", light: "#ffffff" } });
  return (
    <div
      role="img"
      aria-label={label}
      className={`rounded-2xl bg-white p-2 shadow-card [&>svg]:h-full [&>svg]:w-full ${className}`}
      style={{ width: size, height: size }}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
