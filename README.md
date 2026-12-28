# Smart Triage Egypt — Arabic interface design gallery

**Non-clinical, offline educational UI demonstration.** This repository preserves the history of Ahmed Khater's original Arabic RTL interface concept; the current app deliberately replaces the unvalidated symptom and remote-model workflow with a safe, fixed catalogue of fictional display states. It is not a clinical tool, health service, triage system, diagnosis or treatment adviser.

The burgundy/gold visual identity, Arabic-first RTL layout, interactive cards, preview and reset flows remain as a front-end study. The current UI has no symptom selection, free-text forms, personal records, model requests, medical recommendations, or health outputs.

## What is presented

- A responsive Arabic RTL landing section and component gallery.
- Three fixed, clearly labelled fictional display states, selectable by keyboard or mouse; preview, change selection, and reset.
- A strict local-only design: no API calls, accounts, storage, third-party fonts or credentials. Production HTML specifies `connect-src 'none'`.
- Reduced-motion support, visible keyboard focus, semantic controls and clear limitations.

## Run locally

Node.js 24 was used for the previous audit; install a supported modern Node version and use the repository lockfile:

```sh
npm ci
npm run test
npm run lint
npm run build
npm run preview
```

Open the local Preview address printed by Vite. The production build runs with local assets; development hot reload may be blocked by the strict network policy. Use only fictional UI states. No account or API key is needed.

## Historical context and limitations

The original experimental source remains in Git history. It contained a model-request flow and claims about clinical data/precision without supporting provenance or clinical validation. Those claims and the request flow are excluded from the current application. Do not deploy older revisions or supply health data to them. The current gallery does not evaluate people, collect health records, predict urgency, or produce medical decisions. The tests check front-end states and absence of network/input code in the active source; they do not demonstrate clinical accuracy, regulatory compliance, medical safety, or production availability.

Original project: Ahmed Khater's Smart-Triage-Egypt repository. This edition is a portfolio demonstration of non-clinical UI design, retaining attribution and history.

## Verification evidence from this revision

![Actual RTL desktop interface after selecting example 03](docs/actual-desktop.png)

[Actual mobile screenshot at 390 px](docs/actual-mobile.png).

- Node 24.24.0 / npm 11.21.3; locked installation with `npm ci --ignore-scripts --no-audit --no-fund` succeeded.
- Five Node unit tests passed, Oxlint exited 0, Vite production build succeeded.
- Chromium browser smoke tests at desktop 1440×900 and mobile 390×844 exercised all three choices and preview states, reset, RTL, absence of input/form elements, and width/overflow checks. The local preview made exactly three same-origin asset requests and had zero browser page errors at each viewport.
- Browser test source: `tests/browser_smoke.py`. With Python Playwright installed and a local Chromium executable, run against the local preview: `python tests/browser_smoke.py --url http://127.0.0.1:4198/ --chromium /path/to/chromium`.
- Screenshots are from the actual browser-rendered production build, captured locally after clicking through the examples. No publication or clinical validation is implied.
