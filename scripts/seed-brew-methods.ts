import { execSync } from "node:child_process";
import { brewMethods } from "../src/data/brewMethods";

const projectId = process.env.FIREBASE_PROJECT_ID ?? process.env.VITE_FIREBASE_PROJECT_ID;
const databaseId = process.env.FIRESTORE_DATABASE_ID ?? "(default)";

if (!projectId) {
  throw new Error("Set FIREBASE_PROJECT_ID or VITE_FIREBASE_PROJECT_ID before seeding.");
}

function accessToken(): string {
  if (process.env.GOOGLE_OAUTH_ACCESS_TOKEN) return process.env.GOOGLE_OAUTH_ACCESS_TOKEN;
  return execSync("gcloud auth print-access-token", { encoding: "utf8" }).trim();
}

function firestoreValue(value: unknown): object {
  if (Array.isArray(value)) {
    return value.length === 0 ? { arrayValue: {} } : { arrayValue: { values: value.map(firestoreValue) } };
  }
  if (typeof value === "number") return { doubleValue: value };
  if (typeof value === "boolean") return { booleanValue: value };
  if (value && typeof value === "object") {
    return {
      mapValue: {
        fields: Object.fromEntries(Object.entries(value).map(([key, child]) => [key, firestoreValue(child)])),
      },
    };
  }
  return { stringValue: String(value ?? "") };
}

const token = accessToken();

for (const method of brewMethods) {
  const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/${encodeURIComponent(databaseId)}/documents/brewMethods/${encodeURIComponent(method.id)}`;
  const response = await fetch(url, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      fields: Object.fromEntries(Object.entries(method).map(([key, value]) => [key, firestoreValue(value)])),
    }),
  });

  if (!response.ok) {
    throw new Error(`Failed to seed ${method.id}: ${response.status} ${await response.text()}`);
  }
}

console.log(`Seeded ${brewMethods.length} brew methods.`);
