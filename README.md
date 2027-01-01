# Smart Triage Egypt

[![DEPI report documentation checks](https://github.com/Ahmed-Mohamed-610/Smart-Triage-Egypt/actions/workflows/depi-report.yml/badge.svg?branch=main)](https://github.com/Ahmed-Mohamed-610/Smart-Triage-Egypt/actions/workflows/depi-report.yml)

[Explore the bilingual Power BI screenshots](https://ahmed-mohamed-610.github.io/portfolio/demos/depi-report/) · [Read the case study](docs/depi-dashboard/README.md) · [Original team post](https://lnkd.in/p/e2RbPT2v)

## Emergency Department Optimization in Egypt

For the Digital Egypt Pioneers Initiative (DEPI), **Mohamed Attia, Ahmed Khater, Seif El-Sabaa and Ahmed Shebl** worked with mentor **Abdelrahman Elfarsy** to explore emergency department operations. The team constructed an educational dataset informed by hospital visits and conversations with staff. Five Power BI views cover patient flow, non-urgent visits, crowding, critical cases and transfers.

The [report explorer](docs/depi-dashboard/) presents the five published screenshots with Arabic and English explanations. It uses rounded figures transcribed from the images. A visitor can compare shifts and waiting times, but cannot reproduce the Power BI calculations from the screenshots. The dataset and editable report are excluded. The figures cannot establish real patient outcomes or the effects of a proposed intervention.

## Arabic interface study

The team's Smart Triage concept inspired a separate React interface study. The current portfolio edition in this repository uses three fictional card states to demonstrate right-to-left layout, keyboard navigation, preview and reset. It has no health inputs, accounts, remote model, recommendations or data storage. The production page blocks network connections via its content security policy.

**Educational use only.** The gallery cannot assess symptoms or guide care. Earlier revisions in Git history contained an unvalidated model request and unsupported claims. Do not deploy those revisions or supply personal data or credentials.

[Desktop screenshot](docs/actual-desktop.png) · [Mobile screenshot](docs/actual-mobile.png)

## Run locally

Use Node.js 24 and npm. The root app uses React 19, Vite 8 and Tailwind CSS 4. No API key is needed.

```sh
npm ci --ignore-scripts
npm test
npm run lint
npm run build
npm run preview -- --host 127.0.0.1 --port 4362 --strictPort
```

Open http://127.0.0.1:4362/ to try the interface. The production preview avoids hot-reload connections blocked by the offline policy.

The report explorer is a separate static site. Run these commands in another terminal from the repository root and open http://127.0.0.1:8000/.

```sh
node --test docs/depi-dashboard/report.test.cjs
python3 -m http.server 8000 --bind 127.0.0.1 --directory docs/depi-dashboard
```

## Credential safety

This repository intentionally works offline. Do not add API keys, service-account credentials, or other secrets to source files, frontend build variables, screenshots, or public deployment assets. Local environment and key files are ignored by Git. If a future feature requires an external service, keep its credentials in a separately secured backend, not the browser bundle.

## Browser verification

With Python Playwright, Node Playwright and a local Chromium executable installed, leave the Vite preview running and run the following from the repository root. Set the executable path for your system.

```sh
export CHROMIUM_PATH=/usr/bin/chromium
python3 tests/browser_smoke.py --url http://127.0.0.1:4362/ --chromium "$CHROMIUM_PATH" --output dist/checks
node --test docs/depi-dashboard/browser.test.cjs
```

The local review passed five UI tests, three report checks, lint and the production build. Chromium exercised all three preview states and reset at 1440 and 390 pixels wide. Each run recorded three same-origin requests and no page errors. Both bilingual report tests passed at the same widths. These checks cover interface behavior and screenshot consistency only.
