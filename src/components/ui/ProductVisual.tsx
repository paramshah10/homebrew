import type { CSSProperties } from "react";
import type { CoffeeBag, Equipment } from "../../types";
import { roasterKey } from "../../lib/catalog";

const labelTones = ["#ff5c4d", "#2f8f8a", "#3f75bd", "#6b8f3a", "#efb53b"];

function labelTone(bag: CoffeeBag) {
  const seed = roasterKey(`${bag.roasterCompany}-${bag.name}`);
  const sum = [...seed].reduce((total, char) => total + char.charCodeAt(0), 0);
  return labelTones[sum % labelTones.length];
}

export function CoffeeProductVisual({ bag, size = "default" }: { bag: CoffeeBag; size?: "thumb" | "default" | "large" }) {
  const large = size === "large";
  const thumb = size === "thumb";
  const style = { "--label-tone": labelTone(bag) } as CSSProperties;

  return (
    <div className={`cool-media relative grid place-items-center overflow-hidden rounded-lg ${large ? "min-h-[26rem] sm:min-h-[33rem] lg:min-h-[39rem]" : thumb ? "min-h-24" : "min-h-[24rem]"}`}>
      <div
        className={`relative rounded-md border border-neutral-200 bg-white ${large ? "h-[21rem] w-44 sm:h-[27rem] sm:w-56 lg:h-[31rem] lg:w-64" : thumb ? "h-20 w-12" : "h-72 w-40"}`}
        style={style}
      >
        <div className={`absolute left-1/2 -translate-x-1/2 rounded-sm border border-neutral-950/30 bg-[var(--label-tone)] text-center ${thumb ? "top-1 h-6 w-6 p-0" : "top-5 h-24 w-24 p-2"}`}>
          <p className={`text-[0.55rem] font-black uppercase leading-tight text-neutral-950 ${thumb ? "hidden" : ""}`}>Tasting Notes</p>
          <p className={`mt-1 text-[0.55rem] font-bold uppercase leading-tight text-neutral-950 ${thumb ? "hidden" : ""}`}>
            {(bag.tastingNotes[0] ?? bag.process).slice(0, 14)}
          </p>
          <div className={`mx-auto mt-2 h-px w-12 bg-neutral-950/50 ${thumb ? "hidden" : ""}`} />
          <p className={`mt-1 text-[0.55rem] font-bold uppercase text-neutral-950 ${thumb ? "hidden" : ""}`}>{bag.roastLevel}</p>
        </div>
        <p className={`absolute origin-left -rotate-90 font-serif font-black leading-none text-neutral-950 ${thumb ? "bottom-3 left-4 text-sm" : "bottom-7 left-7 text-5xl"}`}>
          {bag.roasterCompany.split(" ")[0] || "Coffee"}
        </p>
        <p className={`absolute bottom-7 right-5 max-w-24 text-right text-[0.62rem] font-bold uppercase leading-tight text-neutral-700 ${thumb ? "hidden" : ""}`}>
          {bag.name}
        </p>
      </div>
    </div>
  );
}

function ImageVisual({
  src,
  alt,
  size,
}: {
  src: string;
  alt: string;
  size: "thumb" | "default" | "large";
}) {
  const large = size === "large";
  const thumb = size === "thumb";

  return (
    <div className={`cool-media relative overflow-hidden rounded-lg ${large ? "min-h-[26rem] sm:min-h-[33rem] lg:min-h-[39rem]" : thumb ? "size-24" : "min-h-[24rem]"}`}>
      <img src={src} alt={alt} className={`absolute inset-0 h-full w-full ${large ? "object-contain p-8 sm:p-12 md:p-16" : "object-cover"}`} loading="lazy" />
    </div>
  );
}

export function CoffeeBagVisual({ bag, size = "default" }: { bag: CoffeeBag; size?: "thumb" | "default" | "large" }) {
  return bag.imageUrl ? <ImageVisual src={bag.imageUrl} alt={bag.name} size={size} /> : <CoffeeProductVisual bag={bag} size={size} />;
}

const equipmentTones: Record<string, string> = {
  "espresso machine": "#2f8f8a",
  grinder: "#475569",
  dripper: "#b96f57",
  kettle: "#3f75bd",
  scale: "#6b8f3a",
  "moka pot": "#a85535",
  "french press": "#7c6f64",
  aeropress: "#efb53b",
  other: "#737373",
};

function EquipmentGlyph({ type, compact = false }: { type: string; compact?: boolean }) {
  const key = type.toLowerCase();
  const stroke = "currentColor";
  const common = {
    fill: "none",
    stroke,
    strokeWidth: compact ? 8 : 5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  if (key.includes("grinder")) {
    return (
      <svg viewBox="0 0 160 160" className="h-full w-full">
        <path {...common} d="M48 28h64l-12 36H60L48 28Z" />
        <path {...common} d="M64 64h32v42H64z" />
        <path {...common} d="M50 106h60l12 30H38l12-30Z" />
        <path {...common} d="M96 82h24" />
      </svg>
    );
  }

  if (key.includes("machine") || key.includes("espresso")) {
    return (
      <svg viewBox="0 0 160 160" className="h-full w-full">
        <path {...common} d="M34 34h92v64H34z" />
        <path {...common} d="M54 54h52M62 98v18M98 98v18" />
        <path {...common} d="M48 128h64" />
        <path {...common} d="M116 58h16v22h-16" />
      </svg>
    );
  }

  if (key.includes("dripper")) {
    return (
      <svg viewBox="0 0 160 160" className="h-full w-full">
        <path {...common} d="M38 42h84L96 104H64L38 42Z" />
        <path {...common} d="M58 118h44M72 104v14M88 104v14" />
        <path {...common} d="M58 60h44M64 78h32" />
      </svg>
    );
  }

  if (key.includes("kettle")) {
    return (
      <svg viewBox="0 0 160 160" className="h-full w-full">
        <path {...common} d="M44 68h64v50H44z" />
        <path {...common} d="M52 68c4-18 44-18 48 0" />
        <path {...common} d="M108 78l28-18M44 82H28c-8 0-8 28 0 28h16" />
      </svg>
    );
  }

  if (key.includes("scale")) {
    return (
      <svg viewBox="0 0 160 160" className="h-full w-full">
        <path {...common} d="M42 72h76l-12 50H54L42 72Z" />
        <path {...common} d="M58 50h44M80 50v22" />
        <path {...common} d="M70 98h20" />
      </svg>
    );
  }

  if (key.includes("moka")) {
    return (
      <svg viewBox="0 0 160 160" className="h-full w-full">
        <path {...common} d="M58 28h44l10 42H48L58 28Z" />
        <path {...common} d="M48 70h64l-10 58H58L48 70Z" />
        <path {...common} d="M112 82h18c10 0 10 30 0 30h-18" />
      </svg>
    );
  }

  if (key.includes("french")) {
    return (
      <svg viewBox="0 0 160 160" className="h-full w-full">
        <path {...common} d="M48 42h64v86H48z" />
        <path {...common} d="M80 22v52M62 74h36M112 70h16v34h-16" />
      </svg>
    );
  }

  if (key.includes("aeropress")) {
    return (
      <svg viewBox="0 0 160 160" className="h-full w-full">
        <path {...common} d="M58 28h44v92H58z" />
        <path {...common} d="M48 120h64M66 48h28M66 70h28" />
        <path {...common} d="M70 132h20" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 160 160" className="h-full w-full">
      <path {...common} d="M42 48h76v68H42z" />
      <path {...common} d="M58 72h44M58 94h28" />
    </svg>
  );
}

function EquipmentFallback({ equipment, size }: { equipment: Equipment; size: "thumb" | "default" | "large" }) {
  const large = size === "large";
  const thumb = size === "thumb";
  const tone = equipmentTones[equipment.equipmentType.toLowerCase()] ?? equipmentTones.other;
  const style = { "--equipment-tone": tone } as CSSProperties;

  return (
    <div
      className={`cool-media relative grid place-items-center overflow-hidden rounded-lg text-neutral-950 ${large ? "min-h-[32rem]" : thumb ? "size-20" : "min-h-[24rem]"}`}
      style={style}
    >
      <div className={`rounded-full bg-[var(--equipment-tone)]/15 ${large ? "size-96" : thumb ? "size-16" : "size-72"}`} />
      <div className={`absolute text-[var(--equipment-tone)] ${large ? "size-72" : thumb ? "size-12" : "size-48"}`}>
        <EquipmentGlyph type={equipment.equipmentType} compact={thumb} />
      </div>
      {!thumb ? (
        <div className="absolute bottom-7 left-7 right-7">
          <p className="mono-label text-[0.72rem] font-black text-neutral-600">{equipment.equipmentType}</p>
          <p className="mt-2 text-3xl font-black text-neutral-950">{equipment.name}</p>
        </div>
      ) : null}
    </div>
  );
}

export function EquipmentVisual({ equipment, size = "default" }: { equipment: Equipment; size?: "thumb" | "default" | "large" }) {
  return equipment.imageUrl ? (
    <ImageVisual src={equipment.imageUrl} alt={equipment.name} size={size} />
  ) : (
    <EquipmentFallback equipment={equipment} size={size} />
  );
}
