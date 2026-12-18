import type { ReactNode } from "react";
import Svg, { Circle, Line, Path, Polyline, Rect } from "react-native-svg";

export interface LucideIconProps {
  size?: number;
  color?: string;
  strokeWidth?: number;
}

function IconBase({
  size = 24,
  color = "#10172B",
  strokeWidth = 2,
  children,
}: LucideIconProps & { children: ReactNode }) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </Svg>
  );
}

export function Home(props: LucideIconProps) {
  return (
    <IconBase {...props}>
      <Path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" />
      <Path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    </IconBase>
  );
}

export function Folder(props: LucideIconProps) {
  return (
    <IconBase {...props}>
      <Path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
    </IconBase>
  );
}

export function ListChecks(props: LucideIconProps) {
  return (
    <IconBase {...props}>
      <Path d="m3 17 2 2 4-4" />
      <Path d="m3 7 2 2 4-4" />
      <Path d="M13 6h8" />
      <Path d="M13 12h8" />
      <Path d="M13 18h8" />
    </IconBase>
  );
}

export function SlidersHorizontal(props: LucideIconProps) {
  return (
    <IconBase {...props}>
      <Line x1="21" x2="14" y1="4" y2="4" />
      <Line x1="10" x2="3" y1="4" y2="4" />
      <Line x1="21" x2="12" y1="12" y2="12" />
      <Line x1="8" x2="3" y1="12" y2="12" />
      <Line x1="21" x2="16" y1="20" y2="20" />
      <Line x1="12" x2="3" y1="20" y2="20" />
      <Line x1="14" x2="14" y1="2" y2="6" />
      <Line x1="8" x2="8" y1="10" y2="14" />
      <Line x1="16" x2="16" y1="18" y2="22" />
    </IconBase>
  );
}

export function BookOpen(props: LucideIconProps) {
  return (
    <IconBase {...props}>
      <Path d="M12 7v14" />
      <Path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z" />
    </IconBase>
  );
}

export function BookOpenCheck(props: LucideIconProps) {
  return (
    <IconBase {...props}>
      <Path d="M12 21V7" />
      <Path d="m16 12 2 2 4-4" />
      <Path d="M22 6V4a1 1 0 0 0-1-1h-5a4 4 0 0 0-4 4 4 4 0 0 0-4-4H3a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h6a3 3 0 0 1 3 3 3 3 0 0 1 3-3h6a1 1 0 0 0 1-1v-1.3" />
    </IconBase>
  );
}

export function Search(props: LucideIconProps) {
  return (
    <IconBase {...props}>
      <Circle cx="11" cy="11" r="8" />
      <Path d="m21 21-4.3-4.3" />
    </IconBase>
  );
}

export function X(props: LucideIconProps) {
  return (
    <IconBase {...props}>
      <Path d="M18 6 6 18" />
      <Path d="m6 6 12 12" />
    </IconBase>
  );
}

export function Eye(props: LucideIconProps) {
  return (
    <IconBase {...props}>
      <Path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
      <Circle cx="12" cy="12" r="3" />
    </IconBase>
  );
}

export function EyeOff(props: LucideIconProps) {
  return (
    <IconBase {...props}>
      <Path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" />
      <Path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
      <Path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" />
      <Path d="m2 2 20 20" />
    </IconBase>
  );
}

export function Plus(props: LucideIconProps) {
  return (
    <IconBase {...props}>
      <Path d="M5 12h14" />
      <Path d="M12 5v14" />
    </IconBase>
  );
}

export function MoreVertical(props: LucideIconProps) {
  return (
    <IconBase {...props}>
      <Circle cx="12" cy="12" r="1" />
      <Circle cx="12" cy="5" r="1" />
      <Circle cx="12" cy="19" r="1" />
    </IconBase>
  );
}

export function Pencil(props: LucideIconProps) {
  return (
    <IconBase {...props}>
      <Path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" />
      <Path d="m15 5 4 4" />
    </IconBase>
  );
}

export function Trash2(props: LucideIconProps) {
  return (
    <IconBase {...props}>
      <Path d="M3 6h18" />
      <Path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
      <Path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
      <Line x1="10" x2="10" y1="11" y2="17" />
      <Line x1="14" x2="14" y1="11" y2="17" />
    </IconBase>
  );
}

export function ArrowLeft(props: LucideIconProps) {
  return (
    <IconBase {...props}>
      <Path d="m12 19-7-7 7-7" />
      <Path d="M19 12H5" />
    </IconBase>
  );
}

export function ArrowRight(props: LucideIconProps) {
  return (
    <IconBase {...props}>
      <Path d="M5 12h14" />
      <Path d="m12 5 7 7-7 7" />
    </IconBase>
  );
}

export function ChevronRight(props: LucideIconProps) {
  return (
    <IconBase {...props}>
      <Path d="m9 18 6-6-6-6" />
    </IconBase>
  );
}

export function User(props: LucideIconProps) {
  return (
    <IconBase {...props}>
      <Path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <Circle cx="12" cy="7" r="4" />
    </IconBase>
  );
}

export function Palette(props: LucideIconProps) {
  return (
    <IconBase {...props}>
      <Circle cx="13.5" cy="6.5" r=".5" />
      <Circle cx="17.5" cy="10.5" r=".5" />
      <Circle cx="8.5" cy="7.5" r=".5" />
      <Circle cx="6.5" cy="12.5" r=".5" />
      <Path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
    </IconBase>
  );
}

export function Bell(props: LucideIconProps) {
  return (
    <IconBase {...props}>
      <Path d="M10.268 21a2 2 0 0 0 3.464 0" />
      <Path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" />
    </IconBase>
  );
}

export function BellRing(props: LucideIconProps) {
  return (
    <IconBase {...props}>
      <Path d="M10.268 21a2 2 0 0 0 3.464 0" />
      <Path d="M22 8c0-2.3-.8-4.3-2-6" />
      <Path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" />
      <Path d="M4 2C2.8 3.7 2 5.7 2 8" />
    </IconBase>
  );
}

export function KeyRound(props: LucideIconProps) {
  return (
    <IconBase {...props}>
      <Path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z" />
      <Circle cx="16.5" cy="7.5" r=".5" />
    </IconBase>
  );
}

export function LogOut(props: LucideIconProps) {
  return (
    <IconBase {...props}>
      <Path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <Polyline points="16 17 21 12 16 7" />
      <Line x1="21" x2="9" y1="12" y2="12" />
    </IconBase>
  );
}

export function FileText(props: LucideIconProps) {
  return (
    <IconBase {...props}>
      <Path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <Path d="M14 2v4a2 2 0 0 0 2 2h4" />
      <Path d="M10 9H8" />
      <Path d="M16 13H8" />
      <Path d="M16 17H8" />
    </IconBase>
  );
}

export function CheckCircle2(props: LucideIconProps) {
  return (
    <IconBase {...props}>
      <Circle cx="12" cy="12" r="10" />
      <Path d="m9 12 2 2 4-4" />
    </IconBase>
  );
}

export function Sparkles(props: LucideIconProps) {
  return (
    <IconBase {...props}>
      <Path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
      <Rect width="2" height="2" x="19" y="3" rx="1" />
    </IconBase>
  );
}

export function RefreshCw(props: LucideIconProps) {
  return (
    <IconBase {...props}>
      <Path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
      <Path d="M21 3v5h-5" />
      <Path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
      <Path d="M8 16H3v5" />
    </IconBase>
  );
}

export function Upload(props: LucideIconProps) {
  return (
    <IconBase {...props}>
      <Path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <Polyline points="17 8 12 3 7 8" />
      <Line x1="12" x2="12" y1="3" y2="15" />
    </IconBase>
  );
}

export function AlertTriangle(props: LucideIconProps) {
  return (
    <IconBase {...props}>
      <Path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />
      <Path d="M12 9v4" />
      <Path d="M12 17h.01" />
    </IconBase>
  );
}

export function Clock(props: LucideIconProps) {
  return (
    <IconBase {...props}>
      <Circle cx="12" cy="12" r="10" />
      <Polyline points="12 6 12 12 16 14" />
    </IconBase>
  );
}

export function ChevronLeft(props: LucideIconProps) {
  return (
    <IconBase {...props}>
      <Path d="m15 18-6-6 6-6" />
    </IconBase>
  );
}

export function ChevronUp(props: LucideIconProps) {
  return (
    <IconBase {...props}>
      <Path d="m18 15-6-6-6 6" />
    </IconBase>
  );
}

export function ChevronDown(props: LucideIconProps) {
  return (
    <IconBase {...props}>
      <Path d="m6 9 6 6 6-6" />
    </IconBase>
  );
}

export function LayoutGrid(props: LucideIconProps) {
  return (
    <IconBase {...props}>
      <Rect width="7" height="7" x="3" y="3" rx="1" />
      <Rect width="7" height="7" x="14" y="3" rx="1" />
      <Rect width="7" height="7" x="14" y="14" rx="1" />
      <Rect width="7" height="7" x="3" y="14" rx="1" />
    </IconBase>
  );
}

export function FileCheck2(props: LucideIconProps) {
  return (
    <IconBase {...props}>
      <Path d="M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4" />
      <Path d="M14 2v4a2 2 0 0 0 2 2h4" />
      <Path d="m3 15 2 2 4-4" />
    </IconBase>
  );
}

export function Flag(props: LucideIconProps) {
  return (
    <IconBase {...props}>
      <Path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
      <Line x1="4" x2="4" y1="22" y2="15" />
    </IconBase>
  );
}

export function MessageSquare(props: LucideIconProps) {
  return (
    <IconBase {...props}>
      <Path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </IconBase>
  );
}

export function Minus(props: LucideIconProps) {
  return (
    <IconBase {...props}>
      <Path d="M5 12h14" />
    </IconBase>
  );
}

export function Send(props: LucideIconProps) {
  return (
    <IconBase {...props}>
      <Path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z" />
      <Path d="m21.854 2.147-10.94 10.939" />
    </IconBase>
  );
}

export function XCircle(props: LucideIconProps) {
  return (
    <IconBase {...props}>
      <Circle cx="12" cy="12" r="10" />
      <Path d="m15 9-6 6" />
      <Path d="m9 9 6 6" />
    </IconBase>
  );
}

export function ZoomIn(props: LucideIconProps) {
  return (
    <IconBase {...props}>
      <Circle cx="11" cy="11" r="8" />
      <Line x1="21" x2="16.65" y1="21" y2="16.65" />
      <Line x1="11" x2="11" y1="8" y2="14" />
      <Line x1="8" x2="14" y1="11" y2="11" />
    </IconBase>
  );
}

export function Maximize2(props: LucideIconProps) {
  return (
    <IconBase {...props}>
      <Polyline points="15 3 21 3 21 9" />
      <Polyline points="9 21 3 21 3 15" />
      <Line x1="21" x2="14" y1="3" y2="10" />
      <Line x1="3" x2="10" y1="21" y2="14" />
    </IconBase>
  );
}

export function Trophy(props: LucideIconProps) {
  return (
    <IconBase {...props}>
      <Path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
      <Path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
      <Path d="M4 22h16" />
      <Path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
      <Path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
      <Path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
    </IconBase>
  );
}

export function History(props: LucideIconProps) {
  return (
    <IconBase {...props}>
      <Path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <Path d="M3 3v5h5" />
      <Path d="M12 7v5l4 2" />
    </IconBase>
  );
}

export function ShieldCheck(props: LucideIconProps) {
  return (
    <IconBase {...props}>
      <Path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
      <Path d="m9 12 2 2 4-4" />
    </IconBase>
  );
}

export function ExternalLink(props: LucideIconProps) {
  return (
    <IconBase {...props}>
      <Path d="M15 3h6v6" />
      <Path d="M10 14 21 3" />
      <Path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    </IconBase>
  );
}

