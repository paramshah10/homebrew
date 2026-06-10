import type { ReactNode } from "react";

type IconProps = { className?: string };

function Svg({ className = "", children }: IconProps & { children: ReactNode }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {children}
    </svg>
  );
}

const stroke = {
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export function GridIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path {...stroke} d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" />
    </Svg>
  );
}

export function TimerIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path {...stroke} d="M9 2h6M12 8v5l3 2" />
      <circle {...stroke} cx="12" cy="13" r="8" />
    </Svg>
  );
}

export function CupIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path {...stroke} d="M5 7h12v5a5 5 0 0 1-5 5H9a4 4 0 0 1-4-4z" />
      <path {...stroke} d="M17 8h2a2 2 0 0 1 0 4h-2M7 20h8" />
    </Svg>
  );
}

export function RoasterIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path {...stroke} d="M4 10h16v9H4zM7 10V6h10v4" />
      <path {...stroke} d="M8 14h8M9 19v2M15 19v2" />
      <circle {...stroke} cx="8" cy="6" r="2" />
      <circle {...stroke} cx="16" cy="6" r="2" />
    </Svg>
  );
}

export function VarietyIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path {...stroke} d="M12 21c-4.5-3-7-6.6-7-10.2C5 6.5 8.2 3.5 12 3.5s7 3 7 7.3C19 14.4 16.5 18 12 21Z" />
      <path {...stroke} d="M12 7v10M8.5 10.5 12 14l3.5-3.5" />
    </Svg>
  );
}

export function GlobeIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle {...stroke} cx="12" cy="12" r="9" />
      <path {...stroke} d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
    </Svg>
  );
}

export function ToolsIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path {...stroke} d="m14 6 4-4 4 4-4 4zM2 22l8.5-8.5M7 3l4 4-3 3-4-4zM13 16l5 5 3-3-5-5z" />
    </Svg>
  );
}

export function ChartIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path {...stroke} d="M3 19h18M5 15l4-4 4 3 6-8" />
      <circle cx="9" cy="11" r="1.6" fill="currentColor" />
      <circle cx="13" cy="14" r="1.6" fill="currentColor" />
      <circle cx="19" cy="6" r="1.6" fill="currentColor" />
    </Svg>
  );
}

export function UsersIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path {...stroke} d="M9 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM2 20a7 7 0 0 1 14 0" />
      <path {...stroke} d="M17 10a3 3 0 1 0-1-5.8M17 14a5 5 0 0 1 5 5" />
    </Svg>
  );
}

export function PlusIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path {...stroke} d="M12 5v14M5 12h14" />
    </Svg>
  );
}

export function EditIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path {...stroke} d="M4 20h4l11-11a2.8 2.8 0 0 0-4-4L4 16zM14 6l4 4" />
    </Svg>
  );
}

export function SearchIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle {...stroke} cx="10.5" cy="10.5" r="6.5" />
      <path {...stroke} d="m16 16 4 4" />
    </Svg>
  );
}

export function SlidersIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path {...stroke} d="M4 6h16M4 12h16M4 18h16" />
      <circle cx="8" cy="6" r="2" fill="currentColor" />
      <circle cx="15" cy="12" r="2" fill="currentColor" />
      <circle cx="11" cy="18" r="2" fill="currentColor" />
    </Svg>
  );
}

export function HelpIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle {...stroke} cx="12" cy="12" r="9" />
      <path {...stroke} d="M9.8 9a2.5 2.5 0 0 1 4.7 1.2c0 1.8-2.5 2.2-2.5 4M12 18h.01" />
    </Svg>
  );
}

export function SignOutIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path {...stroke} d="M9 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M16 8l4 4-4 4M20 12H9" />
    </Svg>
  );
}

export function ArrowRightIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path {...stroke} d="M5 12h14M13 6l6 6-6 6" />
    </Svg>
  );
}

export function InfoIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle {...stroke} cx="12" cy="12" r="9" />
      <path {...stroke} d="M12 11v5M12 8h.01" />
    </Svg>
  );
}
