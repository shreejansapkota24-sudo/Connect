/** Official Connect app icon for Download & Beta cards (uses CMS override if uploaded, else /connect-app-icon.png). */
export function AppIcon({ url, name, slug, size = 72 }: { url: string; name: string; slug: string; size?: number }) {
  const src = url && url !== "/connect-logo.png" ? url : "/connect-app-icon.png";
  return (
    <span className="relative inline-block shrink-0" style={{ width: size, height: size }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={name}
        width={size}
        height={size}
        className="h-full w-full rounded-[22%] bg-white object-contain p-1 ring-1 ring-stone-200/80 shadow-card"
        loading="lazy"
      />
      <span
        className={`absolute -bottom-1.5 -right-1.5 rounded-full border-2 border-white px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider shadow-sm ${
          slug === "guide" ? "bg-stone-900 text-white" : "bg-white text-brand-deeper ring-1 ring-stone-200"
        }`}
      >
        {slug === "guide" ? "Guide" : "User"}
      </span>
    </span>
  );
}
