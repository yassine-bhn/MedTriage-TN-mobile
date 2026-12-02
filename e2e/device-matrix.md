# MedTriage-TN Mobile Device Matrix (S5-20 / `mobile-testing`)

> `proposal` · `not verified`. Actual analytics distribution `TBD` before release. Real patient data forbidden.

| Tier | Share | iOS Targets | Android Targets | Environment |
|---|---|---|---|---|
| **P0 (PR & Core)** | 60% | iPhone 15 / iOS 18 Simulator, iPad Air (Tablet split-view) | Pixel 8 / Android 15 Emulator (API 35), Mid-range Android (`< $200` class) | Local / CI Emulator + Simulator |
| **P1 (Nightly)** | 30% | iPhone SE (3rd gen, compact screen & Dynamic Type) | Samsung Galaxy A-series (Android 14, TalkBack + 200% font scale) | Device Farm (`TBD`) |
| **P2 (Release)** | 10% | Older iOS (`TBD` min OS), iPad landscape | Foldable / Android Tablet (Navigation Rail + Split-View) | Device Farm (`TBD`) |

## Required Non-Functional Verification (before release)
- Touch targets `>= 44pt` (iOS) / `>= 48dp` (Android), spacing `>= 8dp`.
- VoiceOver (iOS) & TalkBack (Android) navigation across Role Select, Triage, Transcript Confirm, Emergency SAMU 190, Doctor Queue, Doctor Review, and About screens.
- Dynamic Type (iOS) and `200%` font scale (Android) without clipping.
- Offline banner & `FAILED` manual retry verified under airplane mode / disconnected network.
- Permission denial flows verified for `expo-audio` microphone and `expo-image-picker` camera/library.
