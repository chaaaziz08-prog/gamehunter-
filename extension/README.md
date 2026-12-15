# GameHunter AI — Epic Claim Assistant

A Manifest V3 browser assistant derived from the Epic claim method in Free Game Claimer.
Original project: https://github.com/spin311/epic-free-games-claim
License: GPL-3.0; see LICENSE. Source is included under `src/`.

## Install

1. Unzip this package.
2. Open `chrome://extensions` in Chrome, Edge, Brave, Arc, or Opera.
3. Enable Developer mode.
4. Choose Load unpacked and select this folder (the folder containing manifest.json).
5. Sign in to Epic yourself, open a free game's `en-US` product page, and choose Start safe claim.

## Security behavior

- Uses only the existing Epic browser session. It never reads or stores passwords, cookies, tokens, or payment details.
- Re-checks the displayed order total immediately before every Add to library / Place Order click.
- Activates those buttons only when exactly one readable monetary total is present and its value is zero.
- Stops for CAPTCHA, age gates, Cloudflare, 2FA, region restrictions, sign-in, or an unreadable checkout.
- Records success only after Epic displays an order confirmation, its post-purchase launcher prompt, or a new In Library state.
- Stores only the last 20 local result titles/statuses. It does not sync results to the GameHunter AI web app.
- Never purchases a paid game and never bypasses store protections.

## Source build

From this directory with Bun installed:

```sh
bun build src/content.ts --target=browser --outfile=content.js
bun build src/background.ts --target=browser --outfile=background.js
```

The compiled scripts are already included. No real store order is part of the tests.
