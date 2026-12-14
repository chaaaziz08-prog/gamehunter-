# GameHunter AI

Arabic-first, mobile-ready free PC game discovery and collection tracker. The web app includes English LTR support, an authenticated dashboard, real offer discovery, a personal library, claim tracking, store health, notifications, automation preferences, and a data-grounded AI assistant.

## What is live

- Real discovery from Epic's public promotion feed and GamerPower's public giveaway feed.
- Officially verified Epic free-to-keep offers are separated from third-party reports.
- Manual and daily scanning; the daily job runs at 05:00 UTC, equivalent to 06:00 Africa/Algiers.
- Personal library, claim queue, claim history, notification preferences, and per-user access rules.
- Arabic RTL by default and English LTR on demand.
- AI answers grounded in current offers, library, queue, stores, settings, and scan records.

## Claiming and ownership truth

No currently connected store provides an authorized automatic claim operation or ownership-verification integration. Every store therefore reports `claim_supported=false` and `ownership_check_supported=false`; the app does not simulate a successful claim.

The queue only accepts verified free-to-keep offers. Users open the official store page, complete any required sign-in, CAPTCHA, or two-factor verification there, and then confirm the result in GameHunter AI. That confirmation is stored as `self_reported`, with `ownership_verified=false`. It never becomes store-verified automatically.

The app never purchases games, stores store passwords in ordinary forms, exposes session credentials, or bypasses store protections. Automatic claiming remains unavailable until a store connection and supported claim/ownership operations can be implemented and verified without violating these rules.

## Android and PWA

The installable web manifest, mobile-safe navigation, application icon, splash configuration, push-notification configuration, external store links, and Capacitor package identity are prepared:

- App name: `GameHunter AI`
- Package ID: `com.gamehunter.ai`
- Web output: `dist/client`

No Android project or APK has been generated or tested in this environment. The Capacitor configuration alone is not an Android build.

## Checks

```sh
oj typecheck -b --noEmit
bunx vitest run --maxWorkers=2
```

The tests cover route matching, the 06:00 Algiers schedule, claim eligibility, and the 24-hour expiring-offer notification window.
