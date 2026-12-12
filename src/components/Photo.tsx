import Image from "next/image";

/** Responsive, lazy-loaded photo (AVIF/WebP via next/image). Parent must be `relative` with a size/aspect ratio. */
export function Photo({ src, alt, priority = false, sizes = "(min-width:1024px) 50vw, 100vw", className = "" }: { src: string; alt: string; priority?: boolean; sizes?: string; className?: string }) {
  if (!src) {
    return (
      <div className={`absolute inset-0 overflow-hidden bg-gradient-to-br from-stone-800 via-brand-deeper to-brand ${className}`} aria-hidden="true">
        <svg viewBox="0 0 800 500" preserveAspectRatio="none" className="absolute bottom-0 left-0 h-3/4 w-full opacity-35">
          <path d="M0 500 L170 210 L310 340 L490 140 L660 310 L800 190 L800 500 Z" fill="#0c0a09" />
          <path d="M0 500 L220 290 L380 410 L580 220 L800 370 L800 500 Z" fill="#1c1917" />
        </svg>
      </div>
    );
  }
  return <Image src={src} alt={alt} fill priority={priority} sizes={sizes} className={`object-cover ${className}`} />;
}
