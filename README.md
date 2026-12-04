# Self-Service Jenkinsfile Generator

A **zero-dependency, 100% client-side** web tool (Vanilla JS, HTML, CSS — no framework, no `npm install`, no build step) for generating production-ready `Jenkinsfile` configurations backed by a **Jenkins Shared Library**.

Built to eliminate Groovy DSL boilerplate for engineering teams using [`shared-library-jenkins`](https://github.com/Fawwazfara/shared-library-jenkins).

---

## Key Capabilities

- **Multi-Stack Support**
  - **Laravel / PHP**: Composer, Laravel Pint, PHPStan (`staticAnalysis`), Artisan/PHPUnit tests, and optional Vite/Node asset builds (`withNode`).
  - **Node.js (NestJS / Express)**: `npm`, `yarn`, or `pnpm` support, lint, TypeScript/production build, and unit tests.
  - **Go (Fiber)**: `golangci-lint`, `go test -race` with coverage archival, and static binary compilation (`go build`).
- **Scale Presets**
  - **Simple / MVP**: Fast CI focused on linting, unit tests, and non-blocking secret/dependency checks.
  - **Team / Standard**: Adds strict Gitleaks gates, production builds, and Docker Build & Push (`ghcr.io` / `docker.io`).
  - **Large Scale / Enterprise**: Full DevSecOps pipeline with strict dependency audits, Hadolint Dockerfile linting, Trivy FS & Container Image Critical CVE gates, Docker Buildx multi-arch (`linux/amd64,linux/arm64`), and build notifications.
- **Multiple Output Formats**
  - **Concise `Jenkinsfile`** (single `pipeline { ... }` library call) & **Modular `Jenkinsfile`** (explicit `stage(...)` blocks).
  - Multi-stage **`Dockerfile`** templates per stack and bundled **`gitleaks.toml`** allowlist template.
  - Live pipeline stage flow visualizer, validation warnings, required Jenkins credentials summary, inline manual editor with one-click re-sync, copy, and file download.
- **UX & Accessibility**
  - Bilingual interface (**English** & **Indonesian**) via the header `EN | ID` switch.
  - Guided setup flow with prerequisites check or **one-click direct access** to the split-pane generator.
  - Responsive layout (`360px` to desktop) with WCAG AA contrast and `prefers-reduced-motion` support.

---

## Related Repository

This generator targets the Groovy Shared Library hosted at:
- **Shared Library Repo:** [Fawwazfara/shared-library-jenkins](https://github.com/Fawwazfara/shared-library-jenkins)

---

## Project Structure

```text
jenkinsfile-generator/
├── index.html                  # App entry point (Google Fonts + deferred scripts)
├── styles.css                  # Dual-theme styling (Professional UI + hidden Shrine mode)
└── src/
    ├── app.js                  # UI rendering, bilingual copy (ID/EN), and DOM events
    ├── data/
    │   ├── presets.js          # Stack definitions and MVP / Standard / Enterprise presets
    │   └── templates.js        # Multi-stage Dockerfile & gitleaks.toml templates
    └── utils/
        └── jenkinsGenerator.js # Pure Groovy Jenkinsfile, flow, credentials, & validator logic
```

---

## Running Locally (Zero Build Step)

### Option 1: Local Static Server (Recommended)

```bash
python3 -m http.server 4173
```

Open `http://localhost:4173` in your browser.

### Option 2: Direct File

Open `index.html` directly in any modern browser.

---

## Notes

- All generation happens locally in the browser; no credentials or pipeline data leave your device.
- Includes an optional hidden Easter-egg theme (*Grand Narukami Shrine*, fan-made and non-commercial, not affiliated with or endorsed by HoYoverse), accessible via `?mode=shrine` or the subtle `✦` trigger in the footer.
