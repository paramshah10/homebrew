import type { BrewLog, BrewMethod, IdealOutputDefinition } from "../types";
import { formatAverage } from "./format";

export interface GrindRecommendation {
  status: "low" | "high" | "target";
  action: "coarser" | "finer" | "hold";
  title: string;
  detail: string;
  loggedOutput: number;
  targetOutput: number;
  minOutput: number;
  maxOutput: number;
  unit: string;
}

function numericParameter(log: BrewLog, key: string): number | null {
  const value = log.brewParameters[key];
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

function targetOutput(log: BrewLog, ideal: IdealOutputDefinition): number | null {
  if (typeof ideal.targetValue === "number") return ideal.targetValue;
  if (typeof ideal.targetRatio === "number" && ideal.inputParameterKey) {
    const input = numericParameter(log, ideal.inputParameterKey);
    return input == null ? null : input * ideal.targetRatio;
  }
  return null;
}

function outputTolerance(target: number, ideal: IdealOutputDefinition): number {
  if (typeof ideal.toleranceValue === "number") return ideal.toleranceValue;
  if (typeof ideal.toleranceRatio === "number") return target * ideal.toleranceRatio;
  return 0;
}

export function grindRecommendationForLog(log: BrewLog, method?: BrewMethod): GrindRecommendation | null {
  const ideal = method?.idealOutput;
  if (!ideal) return null;

  const loggedOutput = numericParameter(log, ideal.outputParameterKey);
  const target = targetOutput(log, ideal);
  if (loggedOutput == null || target == null) return null;

  const tolerance = outputTolerance(target, ideal);
  const minOutput = target - tolerance;
  const maxOutput = target + tolerance;
  const outputLabel = ideal.outputLabel.toLowerCase();
  const targetText = `${formatAverage(target)}${ideal.unit}`;
  const loggedText = `${formatAverage(loggedOutput)}${ideal.unit}`;

  if (loggedOutput < minOutput) {
    return {
      status: "low",
      action: "coarser",
      title: "Grind coarser",
      detail: `Logged ${loggedText} ${outputLabel}, below the ${targetText} target. Coarser grind should increase output for the same shot time.`,
      loggedOutput,
      targetOutput: target,
      minOutput,
      maxOutput,
      unit: ideal.unit,
    };
  }

  if (loggedOutput > maxOutput) {
    return {
      status: "high",
      action: "finer",
      title: "Grind finer",
      detail: `Logged ${loggedText} ${outputLabel}, above the ${targetText} target. Finer grind should reduce output for the same shot time.`,
      loggedOutput,
      targetOutput: target,
      minOutput,
      maxOutput,
      unit: ideal.unit,
    };
  }

  return {
    status: "target",
    action: "hold",
    title: "Yield on target",
    detail: `Logged ${loggedText} ${outputLabel}, within the target range around ${targetText}. Keep grind size steady unless taste says otherwise.`,
    loggedOutput,
    targetOutput: target,
    minOutput,
    maxOutput,
    unit: ideal.unit,
  };
}

export function latestGrindRecommendations(logs: BrewLog[], methods: BrewMethod[]): Array<{ log: BrewLog; method: BrewMethod; recommendation: GrindRecommendation }> {
  return [...logs]
    .sort((a, b) => b.brewedAt.localeCompare(a.brewedAt))
    .flatMap((log) => {
      const method = methods.find((item) => item.id === log.brewMethodId);
      const recommendation = grindRecommendationForLog(log, method);
      return method && recommendation ? [{ log, method, recommendation }] : [];
    });
}
