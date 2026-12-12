import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  BadgePercent,
  Bug,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Compass,
  CreditCard,
  Download,
  FileCheck2,
  FileText,
  Flag,
  Globe,
  Headset,
  HeartHandshake,
  Info,
  Lock,
  Mail,
  MapPin,
  Menu,
  MessageSquare,
  Moon,
  Mountain,
  Phone,
  Play,
  QrCode,
  Search,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Star,
  Sun,
  Upload,
  UserCheck,
  Users,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  search: Search,
  users: Users,
  chat: MessageSquare,
  shield: ShieldCheck,
  tag: BadgePercent,
  star: Star,
  download: Download,
  map: MapPin,
  check: Check,
  checkCircle: CheckCircle2,
  doc: FileCheck2,
  file: FileText,
  phone: Phone,
  mail: Mail,
  upload: Upload,
  clock: Clock,
  calendar: Calendar,
  globe: Globe,
  lock: Lock,
  flag: Flag,
  bolt: Zap,
  heart: HeartHandshake,
  compass: Compass,
  mountain: Mountain,
  bug: Bug,
  menu: Menu,
  close: X,
  chevron: ChevronDown,
  chevronRight: ChevronRight,
  arrow: ArrowRight,
  warn: AlertTriangle,
  qr: QrCode,
  headset: Headset,
  send: Send,
  verified: BadgeCheck,
  agent: UserCheck,
  smartphone: Smartphone,
  sun: Sun,
  moon: Moon,
  play: Play,
  card: CreditCard,
  filter: SlidersHorizontal,
  sparkles: Sparkles,
  info: Info,
};

export function Icon({ name, className = "h-5 w-5", strokeWidth = 1.75 }: { name: string; className?: string; strokeWidth?: number }) {
  const Cmp = ICONS[name] ?? Check;
  return <Cmp className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
}

/** Refined, minimalist architectural icon container (subtle border + crisp Lucide icon). */
export function IconBubble({ name, className = "" }: { name: string; className?: string }) {
  return (
    <span className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border border-brand/15 bg-brand-soft/80 text-brand-deeper transition-all duration-300 ${className}`}>
      <Icon name={name} className="h-5 w-5" strokeWidth={1.75} />
    </span>
  );
}

export function AndroidGlyph({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M6 18c0 .55.45 1 1 1h1v3.5a1.5 1.5 0 0 0 3 0V19h2v3.5a1.5 1.5 0 0 0 3 0V19h1c.55 0 1-.45 1-1V8H6v10ZM3.5 8A1.5 1.5 0 0 0 2 9.5v7a1.5 1.5 0 0 0 3 0v-7A1.5 1.5 0 0 0 3.5 8ZM20.5 8A1.5 1.5 0 0 0 19 9.5v7a1.5 1.5 0 0 0 3 0v-7A1.5 1.5 0 0 0 20.5 8ZM15.53 2.16l1.3-1.3a.5.5 0 0 0-.7-.7l-1.48 1.48A5.9 5.9 0 0 0 12 1c-.96 0-1.86.23-2.66.63L7.85.15a.5.5 0 1 0-.7.7l1.31 1.31A5.97 5.97 0 0 0 6 7h12a5.97 5.97 0 0 0-2.47-4.84ZM10 5H9V4h1v1Zm5 0h-1V4h1v1Z" />
    </svg>
  );
}

export function AppleGlyph({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M16.4 12.9c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.15-2.8.85-3.5.85s-1.8-.8-3-.8c-1.5 0-3 .9-3.8 2.3-1.6 2.8-.4 7 1.2 9.3.8 1.1 1.7 2.4 2.9 2.3 1.2 0 1.6-.75 3-.75s1.8.75 3 .72c1.25 0 2.05-1.1 2.8-2.25.9-1.3 1.25-2.55 1.27-2.6-.03 0-2.45-.95-2.5-3.7ZM14.1 6.1c.65-.8 1.1-1.9.95-3-.95.04-2.1.65-2.8 1.4-.6.7-1.15 1.85-1 2.9 1.05.08 2.1-.5 2.85-1.3Z" />
    </svg>
  );
}

export function PlayGlyph({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M3.6 2.4c-.2.2-.3.5-.3.9v17.4c0 .4.1.7.3.9L13.1 12 3.6 2.4Z" fill="#00d3ff" />
      <path d="m16.3 8.8-3.2 3.2 3.2 3.2 3.7-2.1c1-.6 1-1.6 0-2.2l-3.7-2.1Z" fill="#ffce00" />
      <path d="M3.6 21.6c.3.3.8.3 1.4 0l11.3-6.4-3.2-3.2-9.5 9.6Z" fill="#ff3a44" />
      <path d="M3.6 2.4 13.1 12l3.2-3.2L5 2.4c-.6-.3-1.1-.3-1.4 0Z" fill="#00f076" />
    </svg>
  );
}

export const SOCIAL_PATHS = {
  facebook: "M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.78-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12Z",
  instagram: "M12 7.2A4.8 4.8 0 1 0 12 16.8 4.8 4.8 0 0 0 12 7.2Zm0 7.9a3.1 3.1 0 1 1 0-6.2 3.1 3.1 0 0 1 0 6.2ZM17.2 6.1a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2ZM12 2.9c-2.5 0-2.8 0-3.8.06-1 .04-1.7.2-2.3.44a4.7 4.7 0 0 0-1.7 1.1 4.7 4.7 0 0 0-1.1 1.7c-.24.6-.4 1.3-.44 2.3C2.6 9.2 2.6 9.5 2.6 12s0 2.8.06 3.8c.04 1 .2 1.7.44 2.3.24.64.58 1.2 1.1 1.7.54.54 1.1.87 1.7 1.1.6.24 1.3.4 2.3.44 1 .05 1.3.06 3.8.06s2.8 0 3.8-.06c1-.04 1.7-.2 2.3-.44a4.7 4.7 0 0 0 1.7-1.1 4.7 4.7 0 0 0 1.1-1.7c.24-.6.4-1.3.44-2.3.05-1 .06-1.3.06-3.8s0-2.8-.06-3.8c-.04-1-.2-1.7-.44-2.3a4.7 4.7 0 0 0-1.1-1.7 4.7 4.7 0 0 0-1.7-1.1c-.6-.24-1.3-.4-2.3-.44C14.8 2.9 14.5 2.9 12 2.9Zm0 1.7c2.5 0 2.7 0 3.7.05.9.04 1.4.19 1.7.32.43.17.75.37 1.07.7.33.32.53.64.7 1.07.13.33.28.8.32 1.7.05 1 .05 1.2.05 3.7s0 2.7-.05 3.7c-.04.9-.19 1.4-.32 1.7-.17.43-.37.75-.7 1.07-.32.33-.64.53-1.07.7-.33.13-.8.28-1.7.32-1 .05-1.2.05-3.7.05s-2.7 0-3.7-.05c-.9-.04-1.4-.19-1.7-.32a2.9 2.9 0 0 1-1.07-.7 2.9 2.9 0 0 1-.7-1.07c-.13-.33-.28-.8-.32-1.7C4.6 14.7 4.6 14.5 4.6 12s0-2.7.05-3.7c.04-.9.19-1.4.32-1.7.17-.43.37-.75.7-1.07.32-.33.64-.53 1.07-.7.33-.13.8-.28 1.7-.32 1-.05 1.2-.05 3.7-.05Z",
  tiktok: "M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.1v12.4a2.6 2.6 0 1 1-2.6-2.6c.27 0 .53.04.77.12V9.77a5.7 5.7 0 1 0 4.93 5.63V9.1a7.4 7.4 0 0 0 4.3 1.4V7.4a4.3 4.3 0 0 1-3.2-1.6Z",
  youtube: "M21.6 7.2a2.5 2.5 0 0 0-1.76-1.77C18.27 5 12 5 12 5s-6.27 0-7.84.43A2.5 2.5 0 0 0 2.4 7.2C2 8.78 2 12 2 12s0 3.22.4 4.8a2.5 2.5 0 0 0 1.76 1.77C5.73 19 12 19 12 19s6.27 0 7.84-.43a2.5 2.5 0 0 0 1.76-1.77C22 15.22 22 12 22 12s0-3.22-.4-4.8ZM10 15V9l5.2 3-5.2 3Z",
} as const;

export function SocialIcon({ name, className = "h-5 w-5" }: { name: keyof typeof SOCIAL_PATHS; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d={SOCIAL_PATHS[name]} />
    </svg>
  );
}
