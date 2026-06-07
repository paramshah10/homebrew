import type { CSSProperties } from "react";
import type { CoffeeBag } from "../../types";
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
    <div className={`cool-media relative grid place-items-center overflow-hidden rounded-lg ${large ? "min-h-[32rem]" : thumb ? "min-h-24" : "min-h-[24rem]"}`}>
      <div
        className={`relative rounded-md border border-neutral-200 bg-white ${large ? "h-[25rem] w-56" : thumb ? "h-20 w-12" : "h-72 w-40"}`}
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
