# Home Brew MVP

Personal coffee logging app built with React, TypeScript, Vite, Firebase Auth, Firestore, and Tailwind CSS.

## Features

- Firebase Auth gate with email/password and Google sign-in.
- Shared coffee bag and equipment CRUD.
- Read-only seeded brew methods.
- User-owned brew log CRUD with method-specific parameters and 1-10 ratings.
- Personal dashboard and analytics derived only from signed-in user brew logs.
- Future-ready `coffeeBagBrewMethodStats` schema for public-log community analytics.

## Setup

1. Install dependencies.

```bash
npm install
```

2. Copy `.env.example` to `.env` and fill Firebase web config values.

```bash
cp .env.example .env
```

3. Enable Firebase Auth providers in Firebase Console.

4. Deploy or test Firestore rules.

```bash
firebase deploy --only firestore:rules,firestore:indexes
```

5. Seed brew methods with a Google Cloud identity that has Firestore write permission. The script uses `GOOGLE_OAUTH_ACCESS_TOKEN`, or falls back to `gcloud auth print-access-token`.

```bash
FIREBASE_PROJECT_ID=your-project-id npm run seed:brew-methods
```

For emulator-based local work, set `VITE_USE_FIREBASE_EMULATORS=true` and run Firebase emulators.

```bash
firebase emulators:start
```

## Development

```bash
npm run dev
npm run build
npm run typecheck
```

## Data Model

- `users/{userId}`: profile for the signed-in user.
- `coffeeBags/{coffeeBagId}`: global coffee metadata, no rating fields.
- `brewMethods/{brewMethodId}`: seed-only brew method parameter schemas, no rating fields.
- `equipment/{equipmentId}`: global equipment metadata, no rating fields.
- `brewLogs/{brewLogId}`: user-owned brew attempts. Ratings live here only.
- `coffeeBagBrewMethodStats/{coffeeBagId_brewMethodId}`: future backend-derived public-log aggregate, client read-only.

Brew logs store immutable snapshots of coffee, method, and equipment metadata used by analytics. This prevents historical analytics from drifting when shared coffee or equipment docs are edited later.
