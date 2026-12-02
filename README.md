# MedTriage-TN Mobile (`departments/development/mobile`)

> Used by a **real doctor** with **real patients**. Training and cases include **real medicines**, **real clinical pictures**, and **real X-rays**. The doctor confirms the report. `.env` and API tokens stay out of git. `01-decisions.md` wins.

## Architecture (`ADR-0007`)
- **Framework:** React Native + Expo SDK 58 (`expo-audio` — never `expo-av`).
- **Platforms & Form Factors:** Cross-platform iOS & Android (`app.json`), adaptive layout for phones (`<600dp`: Bottom Tabs + Stack) and tablets (`>=600dp`: Navigation Rail + Master-Detail Split View).
- **Feature-Sliced Design (FSD):**
  - `src/app/` — App providers (`SafeAreaProvider`, `I18nProvider`, `AuthSessionProvider`) & adaptive `RootNavigator`
  - `src/pages/` — `role-select`, `patient-triage`, `patient-cases`, `case-report`, `doctor-queue`, `doctor-review`, `about-attribution`
  - `src/features/` — `auth-session`, `locale-switch`, `voice-record`, `text-triage`, `transcript-confirm`, `imaging-upload`, `doctor-validate`, `case-retry`
  - `src/entities/` — `case` (exact 13 persisted `CaseState`s), `report` (`UrgencySamuBanner`, `ReportView`), `model-registry`
  - `src/shared/` — `config` (OpenAPI constants + runtime env), `api` (`expo-secure-store` JWT + HTTP client + S0-06 mock transport), `lib` (no-PII logger, idempotency, NetInfo), `i18n` (`fr`, `ar-TN`, `en`), `ui` (HIG/M3 theme, `>=48dp` `TouchButton`, responsive breakpoints)
- **Strict FSD lint:** `npm run lint:fsd` (`steiger ./src --fail-on-warnings`).

## Commands

```bash
npm test              # Jest + RNTL + OpenAPI contract + no-PII/no-secrets + live S0-06 HTTP mock tests
npm run test:coverage # Jest coverage report
npm run typecheck     # TypeScript strict mode (`tsc --noEmit`)
npm run lint:fsd      # Steiger Feature-Sliced Design architectural linter
npm start             # Expo dev server
```

## Connecting to the Backend S0-06 Contract Mock Server
1. Copy `.env.example` to `.env` (never commit `.env`):
   - Set `EXPO_PUBLIC_USE_CONTRACT_MOCK=false`
   - Set `EXPO_PUBLIC_API_BASE_URL=http://127.0.0.1:8000` (or `http://10.0.2.2:8000` on Android emulator; HTTPS required for non-local hosts)
2. Start the backend S0-06 mock server from `departments/development/backend/`.
