# Smart Triage Egypt — Arabic interface prototype

**Status: unvalidated concept, not a medical service or a live clinical tool.**

A React/Vite front-end study exploring Arabic, right-to-left healthcare-interface design. The original work includes a landing page, selection controls, progress and result states, and a dashboard layout. The code also contains an experimental language-model request; it has not been evaluated or approved for clinical use.

> **Do not use this app for health questions, triage, diagnosis, choosing treatment or deciding when or where to seek care. Do not enter patient or other personal information, supply an API key, or deploy the existing request flow.** A portfolio demonstration should be a separately isolated, offline UI-only edition using fictional non-medical states.

## DEPI team dashboard case study

[![DEPI report documentation checks](https://github.com/Ahmed-Mohamed-610/Smart-Triage-Egypt/actions/workflows/depi-report.yml/badge.svg?branch=main)](https://github.com/Ahmed-Mohamed-610/Smart-Triage-Egypt/actions/workflows/depi-report.yml)

[Open the verified educational report explorer](https://ahmed-mohamed-610.github.io/portfolio/demos/depi-report/) · [Case study and team attribution](docs/depi-dashboard/README.md)

The report explorer presents five original, published team dashboard images and aggregate values. Its checks cover report structure and scope only; this does not validate the experimental clinical interface or any decision logic.

## Technical structure

- React 19, Vite 8 and Tailwind CSS 4.
- Responsive RTL layout, reusable visual components, animated state transitions.
- `src/App.jsx`: original UI, front-end state and experimental request flow.
- `src/index.css`: Tailwind entry point.
- `vite.config.js`: development and production build configuration.

## Build-only review

Run from the repository directory with a supported Node version (original review used Node 24):

```bash
npm ci
npm run build
npm run lint
```

These commands compile and statically inspect the front end; **they do not verify safety, clinical accuracy or privacy**. Do not set any live API credentials or use the interface with personal information. No live model requests were performed in the review.

Observed review results:
- Vite production build succeeds.
- Oxlint returns exit code 0 with three warnings: unused scroll state, missing hook dependency, duplicate style key.
- No automated application tests or clinical validation artifacts are present.

## Release blockers

1. The original page and model prompt claim a 30,000-patient dataset, clinical precision and operational statistics. No underlying dataset, provenance, evaluation report or clinical verification is included in this repository. These claims are unsupported and must not be presented as measured results.
2. The front end constructs a third-party API request from entered health-related fields. That request is neither a privacy-preserving local operation nor proof of compliance. A safe educational preview must use fictional content and must not collect or transmit personal records.
3. The client-side VITE-prefixed API credential is unsuitable for secrets. See [Vite's environment-variable documentation](https://vite.dev/guide/env-and-mode.html#protecting-secrets).
4. The original response flow uses model-generated JSON to display urgency and action content. A build success does not establish correctness of those outputs; no live healthcare tool should be released without a qualified clinical/safety review, appropriate privacy/security safeguards, and validated clinical evidence.

## Attribution

Original public project: Ahmed Khater's `Smart-Triage-Egypt` repository. This is an AI-assisted README/metadata audit revision; the original clinical decision/request logic was not modified. No clinical certification or regulatory compliance is asserted.
