import type { BrewMethod } from "../types";

const brewMethodDefinitions: Array<Omit<BrewMethod, "allowedParameterKeys" | "requiredParameterKeys">> = [
  {
    id: "espresso",
    name: "Espresso",
    idealOutput: {
      inputParameterKey: "doseGrams",
      outputParameterKey: "yieldGrams",
      outputLabel: "Yield",
      targetRatio: 2,
      toleranceRatio: 0.1,
      unit: "g",
    },
    allowedParameters: [
      { key: "doseGrams", label: "Dose", type: "number", unit: "g", required: true },
      { key: "yieldGrams", label: "Yield", type: "number", unit: "g", required: true },
      { key: "grindSize", label: "Grind size", type: "text", required: true },
      { key: "brewTimeSeconds", label: "Brew time", type: "number", unit: "sec", required: true },
      { key: "waterTemperatureC", label: "Water temperature", type: "number", unit: "C", required: false },
      { key: "pressureBars", label: "Pressure", type: "number", unit: "bar", required: false },
    ],
  },
  {
    id: "pour-over",
    name: "Pour Over",
    allowedParameters: [
      { key: "coffeeGrams", label: "Coffee", type: "number", unit: "g", required: true },
      { key: "waterGrams", label: "Water", type: "number", unit: "g", required: true },
      { key: "grindSize", label: "Grind size", type: "text", required: true },
      { key: "waterTemperatureC", label: "Water temperature", type: "number", unit: "C", required: false },
      { key: "brewTimeSeconds", label: "Brew time", type: "number", unit: "sec", required: true },
      { key: "numberOfPours", label: "Number of pours", type: "number", required: false },
      {
        key: "dripperType",
        label: "Dripper",
        type: "select",
        options: ["V60", "Kalita", "Chemex", "Origami", "Other"],
        required: false,
      },
    ],
  },
  {
    id: "moka-pot",
    name: "Moka Pot",
    allowedParameters: [
      { key: "coffeeGrams", label: "Coffee", type: "number", unit: "g", required: true },
      { key: "waterAmount", label: "Water amount", type: "number", unit: "ml", required: true },
      { key: "grindSize", label: "Grind size", type: "text", required: true },
      { key: "heatLevel", label: "Heat level", type: "select", options: ["low", "medium", "high"], required: false },
      { key: "brewTimeSeconds", label: "Brew time", type: "number", unit: "sec", required: false },
    ],
  },
  {
    id: "french-press",
    name: "French Press",
    allowedParameters: [
      { key: "coffeeGrams", label: "Coffee", type: "number", unit: "g", required: true },
      { key: "waterGrams", label: "Water", type: "number", unit: "g", required: true },
      { key: "grindSize", label: "Grind size", type: "text", required: true },
      { key: "waterTemperatureC", label: "Water temperature", type: "number", unit: "C", required: false },
      { key: "steepTimeSeconds", label: "Steep time", type: "number", unit: "sec", required: true },
    ],
  },
  {
    id: "aeropress",
    name: "AeroPress",
    allowedParameters: [
      { key: "coffeeGrams", label: "Coffee", type: "number", unit: "g", required: true },
      { key: "waterGrams", label: "Water", type: "number", unit: "g", required: true },
      { key: "grindSize", label: "Grind size", type: "text", required: true },
      { key: "waterTemperatureC", label: "Water temperature", type: "number", unit: "C", required: false },
      { key: "brewTimeSeconds", label: "Brew time", type: "number", unit: "sec", required: true },
      { key: "invertedMethod", label: "Inverted method", type: "select", options: ["yes", "no"], required: false },
    ],
  },
];

export const brewMethods: BrewMethod[] = brewMethodDefinitions.map((method) => ({
  ...method,
  allowedParameterKeys: method.allowedParameters.map((parameter) => parameter.key),
  requiredParameterKeys: method.allowedParameters.filter((parameter) => parameter.required).map((parameter) => parameter.key),
}));

export const brewMethodById = new Map(brewMethods.map((method) => [method.id, method]));
