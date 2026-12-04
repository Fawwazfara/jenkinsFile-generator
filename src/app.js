(function () {
  const { STACK_DEFINITIONS, LEVEL_PRESETS, buildPresetState } = window.JenkinsPresets;
  const { DOCKERFILE_TEMPLATES, GITLEAKS_TEMPLATE } = window.JenkinsTemplates;
  const {
    generateSimpleJenkinsfile,
    generateModularJenkinsfile,
    getPipelineFlowSteps,
    getRequiredCredentials,
    getValidationWarnings,
  } = window.JenkinsGenerator;

  const ICONS = {
    torii: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6.5c4.5 1.3 13.5 1.3 18 0"/><path d="M5 10.5h14"/><path d="M7.5 7.5V20"/><path d="M16.5 7.5V20"/><path d="M12 7.5v3"/></svg>',
    gohei: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="4" x2="12" y2="22"/><path d="M12 5L7 8.5L10.5 11.5L6.5 15L9.5 17"/><path d="M12 5L17 8.5L13.5 11.5L17.5 15L14.5 17"/></svg>',
    terminal: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="4 17 10 11 4 5"/><line x1="12" x2="20" y1="19" y2="19"/></svg>',
    arrowRight: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',
    arrowLeft: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>',
    check: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
    boxes: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>',
    shield: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>',
    sparkles: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/></svg>',
    wrench: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>',
    container: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 7.7c0-.6-.4-1.2-.8-1.5l-6.3-3.9a1.72 1.72 0 0 0-1.7 0l-10.3 6c-.5.2-.9.8-.9 1.4v6.6c0 .5.4 1.2.8 1.5l6.3 3.9a1.72 1.72 0 0 0 1.7 0l10.3-6c.5-.3.9-1 .9-1.5Z"/><path d="M10 21.9V14L2.1 9.1"/><path d="m10 14 11.9-6.9"/></svg>',
    rocket: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/></svg>',
    copy: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>',
    download: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>',
    edit: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    warn: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>',
    info: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>',
  };

  const CONFIG_TABS = [
    { id: 'build', label: 'Dasar & Test', labelEn: 'Build & Test', icon: 'wrench' },
    { id: 'security', label: 'Keamanan & Trivy', labelEn: 'Security & Trivy', icon: 'shield' },
    { id: 'docker', label: 'Docker & Image', labelEn: 'Docker & Image', icon: 'container' },
    { id: 'deploy', label: 'Deploy & Notif', labelEn: 'Deploy & Notify', icon: 'rocket' },
  ];

  const OUTPUT_TABS = [
    { id: 'simple', label: 'Ringkas', labelEn: 'Concise', filename: 'Jenkinsfile' },
    { id: 'modular', label: 'Modular', labelEn: 'Modular', filename: 'Jenkinsfile' },
    { id: 'dockerfile', label: 'Dockerfile', labelEn: 'Dockerfile', filename: 'Dockerfile' },
    { id: 'gitleaks', label: 'gitleaks.toml', labelEn: 'gitleaks.toml', filename: 'gitleaks.toml' },
  ];

  const STACK_EN = {
    laravel: { tagline: 'Composer + Pint + PHPStan + Artisan Test (+ optional Vite/Node)' },
    nodejs: { tagline: 'NestJS / Express with npm, yarn, or pnpm' },
    go: { tagline: 'Go modules + golangci-lint + go test -race + binary build' },
  };

  const LEVEL_EN = {
    mvp: {
      label: 'Simple / MVP',
      badge: 'Level 1 · Fast CI',
      description: 'Great for prototypes, assignments, or small APIs. Focuses on lint, unit tests, and secret scanning without waiting for Docker builds.',
      highlights: [
        'Lint & Unit Tests enabled',
        'Gitleaks secret scan enabled (warning mode)',
        'Dependency audit enabled (non-blocking)',
        'Docker & Deploy disabled for faster runs',
      ],
    },
    standard: {
      label: 'Team / Standard',
      badge: 'Level 2 · Standard CI/CD',
      description: 'Ideal for team apps deployed with containers. Adds strict Gitleaks, production build, and Docker Build & Push.',
      highlights: [
        'All basic checks + production build',
        'Strict Gitleaks (fail build on leaked secrets)',
        'Docker Build & Push to Docker Hub / GHCR',
        'Auto-tag with Git SHA + latest tag',
      ],
    },
    enterprise: {
      label: 'Large Scale / Enterprise',
      badge: 'Level 3 · Full DevSecOps',
      description: 'For critical production services. Enables strict Static Analysis, Hadolint, Trivy CVE Gate (block push/deploy on Critical CVEs), and multi-arch Buildx.',
      highlights: [
        'Strict Static Analysis & archived coverage/reports',
        'Strict Dependency Audit (failOnError: true)',
        'Hadolint Dockerfile lint + Trivy Critical CVE Gate',
        'Docker Buildx multi-platform (amd64 + arm64)',
      ],
    },
  };

  let uiTheme = 'pro';
  try {
    const params = new URLSearchParams(window.location.search);
    const paramMode = params.get('mode') || params.get('theme');
    if (paramMode === 'shrine' || paramMode === 'pro') {
      uiTheme = paramMode;
    } else if (localStorage.getItem('jenkins_ui_theme') === 'shrine') {
      uiTheme = 'shrine';
    }
  } catch (_) {}

  function isShrineMode() {
    return uiTheme === 'shrine';
  }

  let currentLang = 'id';
  try {
    if (localStorage.getItem('narukami_lang') === 'en') currentLang = 'en';
  } catch (_) {}

  function tx(idText, enText) {
    return currentLang === 'en' ? enText : idText;
  }

  let currentPage = 1;
  let animatePage = false;
  let animateTab = false;
  let configTab = 'build';
  let outputTab = 'simple';
  let editMode = false;
  let manualEdits = {};
  let state = buildPresetState('nodejs', 'standard');
  let isCustomized = false;
  let prereqChecked = { library: false, agent: false, rootfile: false };
  let isCopied = false;
  let copiedTimer = null;

  function esc(val) {
    return String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getByPath(obj, path) {
    return path.split('.').reduce((acc, p) => (acc ? acc[p] : undefined), obj);
  }

  function setByPath(obj, path, value) {
    const parts = path.split('.');
    let cursor = obj;
    for (let i = 0; i < parts.length - 1; i++) {
      cursor = cursor[parts[i]];
    }
    cursor[parts[parts.length - 1]] = value;
  }

  function toggleHtml({ path, label, description, checked, badge, badgeTone = 'accent', disabled = false }) {
    return `
      <button
        type="button"
        class="clay-toggle"
        role="switch"
        aria-checked="${checked ? 'true' : 'false'}"
        data-toggle-path="${esc(path)}"
        ${disabled ? 'disabled' : ''}
      >
        <div>
          <div class="toggle-title">
            ${isShrineMode() ? `<span class="gohei-indicator" aria-hidden="true">${ICONS.gohei}</span>` : ''}
            <span>${esc(label)}</span>
            ${badge ? `<span class="pill-tag ${badgeTone === 'danger' ? 'danger' : ''}">${esc(badge)}</span>` : ''}
          </div>
          ${description ? `<p class="toggle-sub">${esc(description)}</p>` : ''}
        </div>
        <span class="clay-switch" aria-hidden="true"><span class="clay-switch-knob"></span></span>
      </button>
    `;
  }

  function textFieldHtml({ id, path, label, value, placeholder = '', helper = '' }) {
    return `
      <div class="field">
        <label for="${esc(id)}">${esc(label)}</label>
        <input id="${esc(id)}" type="text" data-input-path="${esc(path)}" value="${esc(value)}" placeholder="${esc(placeholder)}" />
        ${helper ? `<p class="field-help">${esc(helper)}</p>` : ''}
      </div>
    `;
  }

  function selectFieldHtml({ id, path, label, value, options, helper = '' }) {
    return `
      <div class="field">
        <label for="${esc(id)}">${esc(label)}</label>
        <select id="${esc(id)}" data-select-path="${esc(path)}">
          ${options
            .map((o) => `<option value="${esc(o.value)}" ${o.value === value ? 'selected' : ''}>${esc(o.label)}</option>`)
            .join('')}
        </select>
        ${helper ? `<p class="field-help">${esc(helper)}</p>` : ''}
      </div>
    `;
  }

  function renderYaeStoryBox({ image = 'yae', speaker = 'Yae Miko', role = 'Guuji Grand Narukami Shrine', text = '', alt = 'Yae Miko' }) {
    const safeImg = esc(image);
    return `
      <aside class="yae-story-wrap" aria-label="Pesan dari ${esc(speaker)}">
        <div class="yae-avatar">
          <img
            src="./src/images/${safeImg}.webp"
            alt="${esc(alt)}"
            width="144"
            height="144"
            loading="eager"
            decoding="async"
            onerror="if(!this.dataset.fb){this.dataset.fb='png';this.src='./src/images/${safeImg}.png';}else if(this.dataset.fb==='png'){this.dataset.fb='jpg';this.classList.add('yae-jpg-fallback');this.src='./src/images/${safeImg}.jpg';}else{this.onerror=null;}"
          />
        </div>
        <div class="yae-story-box">
          <div class="yae-speaker-plate">
            <span class="yae-speaker-name">${esc(speaker)}</span>
            ${role ? `<span class="yae-speaker-role">${esc(role)}</span>` : ''}
          </div>
          <p class="yae-story-text" data-full-text="${esc(text)}">${esc(text)}</p>
        </div>
      </aside>
    `;
  }

  function renderHeader() {
    const shrine = isShrineMode();
    const total = shrine ? 5 : 4;
    const steps = Array.from({ length: total }, (_, idx) => idx + 1);
    const miniToriiSvg =
      '<svg viewBox="0 0 28 24" fill="none" aria-hidden="true"><path d="M2 5.5C8 8 20 8 26 5.5L24.8 8.2C19.4 10 8.6 10 3.2 8.2L2 5.5Z" fill="currentColor"/><rect x="5" y="10.8" width="18" height="2.2" rx="0.8" fill="currentColor"/><path d="M8.5 8.5L7.4 22H10L10.8 8.8Z" fill="currentColor"/><path d="M19.5 8.5L20.6 22H18L17.2 8.8Z" fill="currentColor"/><rect x="13" y="8.4" width="2" height="3" fill="currentColor"/></svg>';
    const shideSvg =
      '<svg viewBox="0 0 18 32" fill="none" aria-hidden="true"><path d="M9 0L14 7L6 13L13 20L5 27L9 32L3 26L10 20L3 13L11 7L7 0H9Z" fill="currentColor"/></svg>';
    const shideItems = shrine
      ? Array.from({ length: 7 }, (_, i) => `<span class="shide-paper s${i + 1}">${shideSvg}</span>`).join('')
      : '';

    const progressIndicator = shrine
      ? `
        <div
          class="progress-torii-list"
          role="progressbar"
          aria-valuenow="${currentPage}"
          aria-valuemin="1"
          aria-valuemax="${total}"
          aria-label="${tx(`Progres langkah ${currentPage} dari ${total}`, `Step ${currentPage} of ${total} progress`)}"
        >
          ${steps
            .map((n) => {
              const cls = n < currentPage ? 'done' : n === currentPage ? 'current' : 'upcoming';
              return `<span class="torii-step ${cls}" aria-hidden="true">${miniToriiSvg}</span>`;
            })
            .join('')}
        </div>
      `
      : `
        <div
          class="pro-progress-steps"
          role="progressbar"
          aria-valuenow="${currentPage}"
          aria-valuemin="1"
          aria-valuemax="${total}"
          aria-label="${tx(`Progres langkah ${currentPage} dari ${total}`, `Step ${currentPage} of ${total} progress`)}"
        >
          ${steps
            .map((n) => {
              const cls = n < currentPage ? 'done' : n === currentPage ? 'current' : '';
              return `<span class="pro-progress-node ${cls}" aria-hidden="true"></span>`;
            })
            .join('')}
        </div>
      `;

    return `
      <header class="topbar">
        <div class="container">
          <div class="topbar-inner">
            <div class="brand">
              <span class="brand-icon" aria-hidden="true">${shrine ? ICONS.torii : ICONS.terminal}</span>
              <span class="brand-text">
                <span class="brand-name">${shrine ? 'Narukami Jenkinsfile' : 'Jenkinsfile Generator'}</span>
                <span class="brand-sub">Self-Service CI/CD · shared-library@main</span>
              </span>
            </div>

            <div class="topbar-controls">
              <div class="lang-switch" role="group" aria-label="${tx('Pilih bahasa', 'Select language')}">
                <button type="button" class="lang-btn" data-lang="id" aria-pressed="${currentLang === 'id'}">ID</button>
                <button type="button" class="lang-btn" data-lang="en" aria-pressed="${currentLang === 'en'}">EN</button>
              </div>

              <div class="progress-box" aria-label="${tx(`Progres langkah ${currentPage} dari ${total}`, `Step ${currentPage} of ${total} progress`)}">
                <span class="progress-label">${
                  shrine
                    ? tx(`Bab ${currentPage} / ${total}`, `Chapter ${currentPage} / ${total}`)
                    : tx(`Langkah ${currentPage} / ${total}`, `Step ${currentPage} / ${total}`)
                }</span>
                ${progressIndicator}
              </div>
            </div>
          </div>
        </div>
        ${shrine ? `<div class="shide-strip" aria-hidden="true">${shideItems}</div>` : ''}
      </header>
    `;
  }

  // Halaman 1: Landing Page
  function renderPage1() {
    const shrine = isShrineMode();
    const generatorPage = shrine ? 5 : 4;
    const totalSteps = shrine ? 5 : 4;

    if (!shrine) {
      const previewFlow = getPipelineFlowSteps(state);
      const previewCodeLines = generateSimpleJenkinsfile(state).split('\n').slice(0, 14);
      const stackLabel = STACK_DEFINITIONS[state.type]?.shortLabel || state.type;

      return `
        <div class="page-wrap ${animatePage ? 'anim-box-open' : ''}">
          <section class="pro-hero-split">
            <div class="pro-hero-copy">
              <p class="pro-hero-eyebrow">shared-library@main · Groovy Pipeline DSL</p>
              <h1 class="pro-hero-title">${tx(
                'Generator Jenkinsfile untuk tim multi-stack',
                'Jenkinsfile generator for multi-stack teams'
              )}</h1>
              <p class="pro-hero-subtitle">
                ${tx(
                  'Susun konfigurasi <code class="mono">Jenkins Shared Library</code> tanpa menghafal sintaks Groovy. Pilih stack, atur gate keamanan, lalu salin skrip siap pakai untuk Laravel, Node.js, atau Go.',
                  'Configure <code class="mono">Jenkins Shared Library</code> pipelines without memorizing Groovy syntax. Pick a stack, toggle security gates, and export ready-to-run CI/CD scripts for Laravel, Node.js, or Go.'
                )}
              </p>

              <div class="pro-hero-actions">
                <button type="button" class="clay-btn clay-btn-primary clay-btn-lg" data-go-page="2">
                  <span>${tx('Mulai Panduan', 'Start Guided Setup')}</span>
                  ${ICONS.arrowRight}
                </button>
                <button type="button" class="clay-btn clay-btn-lg hero-direct-btn" data-go-page="${generatorPage}">
                  <span>${tx('Langsung ke Generator', 'Open Generator')}</span>
                </button>
              </div>

              <dl class="pro-hero-facts">
                <div>
                  <dt>${tx('Stack', 'Stacks')}</dt>
                  <dd>Laravel, Node.js, Go</dd>
                </div>
                <div>
                  <dt>${tx('Keamanan', 'Security')}</dt>
                  <dd>Gitleaks, Audit, Trivy</dd>
                </div>
                <div>
                  <dt>${tx('Ekspor', 'Output')}</dt>
                  <dd>Simple &amp; Modular DSL</dd>
                </div>
              </dl>
            </div>

            <div class="pro-hero-visual" aria-label="${tx('Pratinjau langsung Jenkinsfile', 'Live Jenkinsfile preview')}">
              <div class="pro-preview-window">
                <div class="pro-preview-top">
                  <span class="pro-preview-file">Jenkinsfile · ${esc(stackLabel)}</span>
                  <span class="pro-preview-meta">${tx('Pratinjau langsung', 'Live preview')}</span>
                </div>
                <div class="pro-preview-rail" aria-hidden="true">
                  ${previewFlow
                    .filter((s) => s.active)
                    .map(
                      (s) =>
                        `<span class="pro-rail-step ${s.gate ? 'gate' : ''}"><span class="pro-rail-dot"></span>${esc(s.label)}</span>`
                    )
                    .join('')}
                </div>
                <div class="code-frame pro-preview-code">
                  <div class="code-scroll">
                    <pre class="code-pre"><code>${previewCodeLines
                      .map(
                        (line, i) =>
                          `<div class="code-line"><span class="code-ln">${i + 1}</span><span class="code-txt">${esc(line || ' ')}</span></div>`
                      )
                      .join('')}</code></pre>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      `;
    }

    return `
      <div class="page-wrap ${animatePage ? 'anim-box-open' : ''}">
        <section class="hero-clay">
          <span class="page-kicker">${tx('Jenkins Shared Library · Tanpa Backend', 'Jenkins Shared Library · Zero Backend')}</span>
          <h1 class="hero-title">${tx('Buat Jenkinsfile Siap Pakai dalam Hitungan Menit', 'Generate a Production-Ready Jenkinsfile in Minutes')}</h1>
          <p class="hero-subtitle">
            ${tx(
              'Web ini membantu Anda dan tim memakai <strong>Jenkins Shared Library</strong> secara mandiri tanpa menghafal sintaks Groovy. Ikuti prasyarat singkat, pilih stack aplikasi, centang fitur CI/CD yang dibutuhkan, lalu salin atau edit hasilnya.',
              'This tool helps you and your team adopt <strong>Jenkins Shared Library</strong> effortlessly without memorizing Groovy syntax. Check quick prerequisites, pick your stack, toggle the CI/CD stages you need, then copy or edit the output.'
            )}
          </p>

          ${renderYaeStoryBox({
            image: 'yae',
            speaker: 'Yae Miko',
            role: tx('Guuji Grand Narukami Shrine', 'Guuji of the Grand Narukami Shrine'),
            text: tx(
              'Selamat datang di puncak Gunung Yougou, kecilku. Biar kutuliskan gulungan Jenkinsfile yang rapi agar pipeline timmu berjalan mulus tanpa drama.',
              'Welcome to the summit of Mt. Yougou, little one. Allow me to ink a crisp Jenkinsfile scroll so your team’s pipeline runs smoothly without drama.'
            ),
            alt: tx('Yae Miko menulis gulungan Jenkinsfile', 'Yae Miko writing a Jenkinsfile scroll'),
          })}

          <div class="hero-cta-wrap">
            <div class="hero-cta-row">
              <button type="button" class="clay-btn clay-btn-primary clay-btn-lg" data-go-page="2">
                <span>${tx('Mulai', 'Get Started')}</span>
                ${ICONS.arrowRight}
              </button>
              <button type="button" class="clay-btn clay-btn-lg hero-direct-btn" data-go-page="${generatorPage}">
                ${ICONS.terminal}
                <span>${tx('Langsung ke Generator', 'Open Generator Directly')}</span>
              </button>
            </div>
            <span class="hero-note">${tx(`${totalSteps} langkah singkat atau langsung lompat ke generator · 100% di browser Anda`, `${totalSteps} quick steps or jump straight to the generator · 100% client-side`)}</span>
          </div>

          <div class="hero-features">
            <div class="feature-clay">
              <div class="feature-icon blue">${ICONS.boxes}</div>
              <h3>Multi-Stack</h3>
              <p>${tx('Mendukung Laravel/PHP, Node.js (NestJS/Express), dan Go (Fiber).', 'Supports Laravel/PHP, Node.js (NestJS/Express), and Go (Fiber).')}</p>
            </div>
            <div class="feature-clay">
              <div class="feature-icon mint">${ICONS.shield}</div>
              <h3>DevSecOps Gate</h3>
              <p>${tx('Gitleaks cek secret bocor, audit dependensi, serta Trivy CVE Critical untuk kode &amp; image.', 'Gitleaks secret scanning, dependency audits, and Trivy Critical CVE gates for code &amp; container images.')}</p>
            </div>
            <div class="feature-clay">
              <div class="feature-icon peach">${ICONS.sparkles}</div>
              <h3>${tx('Rekomendasi Skala', 'Scale Presets')}</h3>
              <p>${tx('Preset otomatis untuk proyek MVP sederhana hingga standar produksi Enterprise.', 'Auto-configured presets from lightweight MVP projects to Enterprise production standards.')}</p>
            </div>
          </div>
        </section>
      </div>
    `;
  }

  // Halaman 2 (Shrine Only): Peringatan & Semangat Belajar dari Yae Miko
  function renderShrineAdvisoryPage() {
    return `
      <div class="page-wrap ${animatePage ? 'anim-box-open' : ''}">
        <div class="page-back-row">
          <button type="button" class="clay-btn topbar-back-btn" data-go-page="1">
            ${ICONS.arrowLeft}
            <span>${tx('Kembali', 'Back')}</span>
          </button>
        </div>

        <div class="page-wrap narrow">
          <div class="page-header">
            <span class="page-kicker">${tx('Langkah 2 dari 5 · Pesan Guuji', 'Step 2 of 5 · Guuji’s Advisory')}</span>
            <h1 class="page-title">${tx('Sebelum Melangkah, Ada Pesan Penting untukmu', 'Before You Proceed, a Quick Word of Wisdom')}</h1>
            <p class="page-desc">
              ${tx(
                'Catatan jujur sebelum kamu menyalin skrip dan menjalankan pipeline Jenkins di environment milikmu sendiri.',
                'An honest heads-up before you copy the scripts and run the Jenkins pipeline in your own environment.'
              )}
            </p>
          </div>

          ${renderYaeStoryBox({
            image: 'yae3',
            speaker: 'Yae Miko',
            role: tx('Peringatan Kecil dari Kuil', 'A Little Shrine Warning'),
            text: tx(
              'Fufu~ Jangan buru-buru dulu, kecilku. Perlu kubisikkan satu hal: semua konfigurasi di web ini lahir dari hasil utak-atik di laptop pribadi. Jadi saat kamu mengikuti langkah-langkahnya atau menyalin kodenya nanti, kemungkinan besar kamu akan bertemu banyak error — entah dari environment lokal, versi tool, izin Docker, atau hal tak terduga lainnya. Tapi jangan menyerah, ya! Justru dari banyaknya error yang kita hadapi itulah kita belajar, memahami cara kerjanya, dan bertumbuh menjadi lebih tangguh.',
              'Fufu~ Don’t rush ahead just yet, little one. Let me whisper a little warning: everything in this generator was forged from tinkering on a personal laptop. So when you follow these steps or copy-paste the code, you will likely run into quite a few errors — whether from your local environment, tool versions, Docker permissions, or other surprises. Still, never give up! It is precisely through the many errors we face that we learn, truly understand how things work, and grow stronger.'
            ),
            alt: tx('Yae Miko memberi peringatan ramah', 'Yae Miko giving a friendly warning'),
          })}

          <div class="advisory-scroll" role="note" aria-label="${tx('Catatan mental sebelum mulai', 'Mindset notes before starting')}">
            <div class="advisory-item">
              <span class="advisory-mark" aria-hidden="true">壱</span>
              <div>
                <h2>${tx('Hasil Utak-Atik Laptop Pribadi', 'Built from Personal Laptop Tinkering')}</h2>
                <p>
                  ${tx(
                    'Pengaturan Jenkins, agent Docker, path, maupun credential di mesinmu bisa berbeda. Wajar jika perlu sedikit penyesuaian.',
                    'Jenkins setup, Docker agents, paths, and credentials on your machine may differ. Needing tweaks along the way is completely normal.'
                  )}
                </p>
              </div>
            </div>
            <div class="advisory-item">
              <span class="advisory-mark" aria-hidden="true">弐</span>
              <div>
                <h2>${tx('Copy-Paste Itu Titik Awal, Bukan Akhir', 'Copy-Paste Is a Starting Point, Not the Finish Line')}</h2>
                <p>
                  ${tx(
                    'Jika build gagal atau merah di tengah jalan, cek log console Jenkins dan sesuaikan dengan kondisi environment lokal atau servermu.',
                    'If a build turns red mid-run, inspect the Jenkins console output and adapt the config to match your local or server environment.'
                  )}
                </p>
              </div>
            </div>
            <div class="advisory-item">
              <span class="advisory-mark" aria-hidden="true">参</span>
              <div>
                <h2>${tx('Setiap Error Adalah Pelajaran Berharga', 'Every Error Is a Valuable Lesson')}</h2>
                <p>
                  ${tx(
                    'Jangan takut gagal. Dari setiap error yang berhasil kamu pecahkan, di situlah skill DevOps dan pemahamanmu bertumbuh.',
                    'Don’t fear failure. Every error you debug and conquer is where your DevOps intuition and real understanding grow.'
                  )}
                </p>
              </div>
            </div>
          </div>

          <div class="wizard-nav">
            <button type="button" class="clay-btn" data-go-page="1">
              ${ICONS.arrowLeft}
              <span>${tx('Kembali', 'Back')}</span>
            </button>
            <button type="button" class="clay-btn clay-btn-primary" data-go-page="3">
              <span>${tx('Siap Belajar &amp; Lanjut ke Prasyarat', 'Ready to Learn &amp; Continue')}</span>
              ${ICONS.arrowRight}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  // Halaman Prasyarat (Step 2 di Pro, Step 3 di Shrine)
  function renderPrerequisitesPage() {
    const shrine = isShrineMode();
    const stepNum = shrine ? 3 : 2;
    const totalSteps = shrine ? 5 : 4;
    const backPage = stepNum - 1;
    const nextPage = stepNum + 1;

    return `
      <div class="page-wrap ${animatePage ? 'anim-box-open' : ''}">
        <div class="page-back-row">
          <button type="button" class="clay-btn topbar-back-btn" data-go-page="${backPage}">
            ${ICONS.arrowLeft}
            <span>${tx('Kembali', 'Back')}</span>
          </button>
        </div>

        <div class="page-wrap narrow">
          <div class="page-header">
          <span class="page-kicker">${tx(`Langkah ${stepNum} dari ${totalSteps} · Prasyarat`, `Step ${stepNum} of ${totalSteps} · Prerequisites`)}</span>
          <h1 class="page-title">${tx('Persiapkan Jenkins Anda Terlebih Dahulu', 'Prepare Your Jenkins Server First')}</h1>
          <p class="page-desc">
            ${tx(
              'Pastikan tiga hal dasar ini sudah siap di server Jenkins dan repository aplikasi sebelum memakai skrip yang dihasilkan.',
              'Make sure these three essentials are ready on your Jenkins server and application repository before using the generated script.'
            )}
          </p>
        </div>

        ${
          shrine
            ? renderYaeStoryBox({
                image: 'yae2',
                speaker: 'Yae Miko',
                role: tx('Catatan Persiapan Kuil', 'Shrine Preparation Notes'),
                text: tx(
                  'Ritual yang baik selalu dimulai dengan persiapan yang teliti. Tandai ketiga prasyarat di bawah bila server Jenkins-mu sudah siap.',
                  'Every proper ritual begins with careful preparation. Mark each prerequisite below once your Jenkins server is ready.'
                ),
                alt: tx('Yae Miko memeriksa prasyarat', 'Yae Miko checking prerequisites'),
              })
            : ''
        }

        <div class="prereq-grid">
          <article class="prereq-card">
            <div>
              <div class="prereq-top">
                <span class="prereq-num">01</span>
                <button type="button" class="check-chip" data-prereq="library" aria-pressed="${prereqChecked.library}">
                  ${ICONS.check} ${prereqChecked.library ? tx('Siap', 'Ready') : tx('Tandai', 'Mark')}
                </button>
              </div>
              <h3>${tx('Daftarkan Global Trusted Pipeline Library', 'Register Global Trusted Pipeline Library')}</h3>
              <p>
                ${tx(
                  'Masuk ke <strong>Manage Jenkins → System → Global Trusted Pipeline Libraries</strong>, lalu daftarkan repository <code class="mono">shared-library-jenkins</code> dengan metode <strong>Modern SCM → Git</strong> agar bisa dipanggil oleh project mana pun.',
                  'Go to <strong>Manage Jenkins → System → Global Trusted Pipeline Libraries</strong>, then register the <code class="mono">shared-library-jenkins</code> repository using <strong>Modern SCM → Git</strong> so any project can invoke it.'
                )}
              </p>
            </div>
            <div class="kv-clay">
              <span>Name</span><strong>${esc(state.libraryName)}</strong>
              <span>Version</span><strong>${esc(state.libraryVersion)}</strong>
              <span>Retrieval</span><strong>Modern SCM → Git</strong>
              <span>Project Repo</span><a class="kv-link" href="https://github.com/Fawwazfara/shared-library-jenkins" target="_blank" rel="noopener noreferrer">https://github.com/Fawwazfara/shared-library-jenkins</a>
            </div>
          </article>

          <article class="prereq-card">
            <div>
              <div class="prereq-top">
                <span class="prereq-num">02</span>
                <button type="button" class="check-chip" data-prereq="agent" aria-pressed="${prereqChecked.agent}">
                  ${ICONS.check} ${prereqChecked.agent ? tx('Siap', 'Ready') : tx('Tandai', 'Mark')}
                </button>
              </div>
              <h3>${tx('Agent Docker &amp; Credentials', 'Docker Agent &amp; Credentials')}</h3>
              <p>
                ${tx(
                  'Pastikan Jenkins agent memiliki akses Docker (<code class="mono">/var/run/docker.sock</code>). Semua tool build, test, dan scan dijalankan di dalam container.',
                  'Ensure your Jenkins agent has Docker access (<code class="mono">/var/run/docker.sock</code>). All build, test, and security scan tools run inside containers.'
                )}
              </p>
            </div>
            <div class="kv-clay">
              <span>DinD Env</span><strong>HOST_JENKINS_HOME</strong>
              <span>Registry</span><strong>Username &amp; Password</strong>
              <span>SSH/Hook</span><strong>SSH Key / Secret Text</strong>
            </div>
          </article>

          <article class="prereq-card">
            <div>
              <div class="prereq-top">
                <span class="prereq-num">03</span>
                <button type="button" class="check-chip" data-prereq="rootfile" aria-pressed="${prereqChecked.rootfile}">
                  ${ICONS.check} ${prereqChecked.rootfile ? tx('Siap', 'Ready') : tx('Tandai', 'Mark')}
                </button>
              </div>
              <h3>${tx('Buat File Jenkinsfile di Root Project', 'Create Jenkinsfile at Project Root')}</h3>
              <p>
                ${tx(
                  'Siapkan file bernama <code class="mono">Jenkinsfile</code> di root folder repository aplikasi Anda (atau tentukan <code class="mono">workDir</code> bila memakai monorepo).',
                  'Prepare a file named <code class="mono">Jenkinsfile</code> at the root of your app repository (or set <code class="mono">workDir</code> if using a monorepo).'
                )}
              </p>
            </div>
            <div class="kv-clay">
              <span>${tx('Nama File', 'Filename')}</span><strong>Jenkinsfile</strong>
              <span>${tx('Lokasi', 'Location')}</span><strong>Root Repository</strong>
              <span>${tx('Isi Skrip', 'Script Content')}</span><strong>${tx(`Di-generate di Langkah ${totalSteps}`, `Generated in Step ${totalSteps}`)}</strong>
            </div>
          </article>
        </div>

        <div class="wizard-nav">
          <button type="button" class="clay-btn" data-go-page="${backPage}">
            ${ICONS.arrowLeft}
            <span>${tx('Kembali', 'Back')}</span>
          </button>
          <button type="button" class="clay-btn clay-btn-primary" data-go-page="${nextPage}">
            <span>${tx('Lanjut: Pilih Stack', 'Next: Choose Stack')}</span>
            ${ICONS.arrowRight}
          </button>
        </div>
        </div>
      </div>
    `;
  }

  // Halaman Pilih Stack & Skala Project (Step 3 di Pro, Step 4 di Shrine)
  function renderProfilePage() {
    const shrine = isShrineMode();
    const stepNum = shrine ? 4 : 3;
    const totalSteps = shrine ? 5 : 4;
    const backPage = stepNum - 1;
    const nextPage = stepNum + 1;

    const stackSection = shrine
      ? `
        <div class="step3-section">
          <h2 class="section-label">${tx('1. Stack Aplikasi Utama · Jimat Omamori', '1. Primary Application Stack · Omamori Charm')}</h2>
          <div class="omamori-grid">
            ${Object.values(STACK_DEFINITIONS)
              .map((s) => {
                const tagline = currentLang === 'en' && STACK_EN[s.id] ? STACK_EN[s.id].tagline : s.tagline;
                return `
              <button type="button" class="omamori-card" data-stack="${s.id}" aria-pressed="${state.type === s.id}">
                <span class="omamori-cord" aria-hidden="true"></span>
                <span class="omamori-pouch">
                  <span class="omamori-knot" aria-hidden="true"></span>
                  <span class="omamori-head">
                    <span class="select-icon">${ICONS.boxes}</span>
                    ${state.type === s.id ? `<span class="omamori-selected-badge" aria-hidden="true">✦</span>` : ''}
                  </span>
                  <span class="omamori-body">
                    <span class="select-title">${esc(s.label)}</span>
                    <span class="select-desc">${esc(tagline)}</span>
                  </span>
                </span>
                <span class="omamori-tassel" aria-hidden="true"></span>
              </button>`;
              })
              .join('')}
          </div>
      `
      : `
        <div class="step3-section">
          <h2 class="section-label">${tx('1. Stack Aplikasi Utama', '1. Primary Application Stack')}</h2>
          <div class="grid-3">
            ${Object.values(STACK_DEFINITIONS)
              .map((s) => {
                const tagline = currentLang === 'en' && STACK_EN[s.id] ? STACK_EN[s.id].tagline : s.tagline;
                return `
              <button type="button" class="select-card" data-stack="${s.id}" aria-pressed="${state.type === s.id}">
                <div class="select-card-head">
                  <span class="select-icon">${ICONS.boxes}</span>
                  ${state.type === s.id ? `<span class="select-check" aria-hidden="true">${ICONS.check}</span>` : ''}
                </div>
                <div>
                  <h3 class="select-title">${esc(s.label)}</h3>
                  <p class="select-desc">${esc(tagline)}</p>
                </div>
              </button>`;
              })
              .join('')}
          </div>
      `;

    const levelSection = shrine
      ? `
        <div class="step3-section">
          <h2 class="section-label">${tx('2. Rekomendasi Skala Project · Omikuji', '2. Recommended Project Scale · Omikuji')}</h2>
          <div class="omikuji-grid">
            ${Object.values(LEVEL_PRESETS)
              .map((p) => {
                const enPreset = currentLang === 'en' ? LEVEL_EN[p.id] : null;
                const pLabel = enPreset ? enPreset.label : p.label;
                const pBadge = enPreset ? enPreset.badge : p.badge;
                const pDesc = enPreset ? enPreset.description : p.description;
                const pHighlights = enPreset ? enPreset.highlights : p.highlights || [];
                const fortuneMap = {
                  mvp: tx('小吉 · Cepat', '小吉 · Fast'),
                  standard: tx('中吉 · Seimbang', '中吉 · Balanced'),
                  enterprise: tx('大吉 · Penuh', '大吉 · Full'),
                };
                const fortuneLabel = fortuneMap[p.id] || tx('吉 · Rekomendasi', '吉 · Recommended');
                return `
              <div class="omikuji-slot">
                <button type="button" class="omikuji-card" data-level="${p.id}" aria-pressed="${state.level === p.id}">
                  <span class="omikuji-kop">御神籤 · OMIKUJI</span>
                  <span class="omikuji-body">
                    <span class="omikuji-fortune">${esc(fortuneLabel)}</span>
                    <span class="omikuji-tier">${esc(pBadge)}</span>
                    <span class="omikuji-title">${esc(pLabel)}</span>
                    <span class="omikuji-desc">${esc(pDesc)}</span>
                  </span>
                  ${state.level === p.id ? `<span class="omikuji-hanko" aria-label="${tx('Terpilih', 'Selected')}">選</span>` : ''}
                </button>
                <details class="omikuji-info-drawer">
                  <summary class="omikuji-info-btn" data-info-preset="${p.id}" aria-label="${tx('Penjelasan', 'Details')} ${esc(pLabel)}">!</summary>
                  <div class="omikuji-drawer-body">
                    <strong>${esc(pLabel)}</strong>
                    <ul>
                      ${pHighlights.map((h) => `<li>${esc(h)}</li>`).join('')}
                    </ul>
                  </div>
                </details>
              </div>`;
              })
              .join('')}
          </div>
        </div>
      `
      : `
        <div class="step3-section">
          <h2 class="section-label">${tx('2. Rekomendasi Skala Project', '2. Recommended Project Scale')}</h2>
          <div class="grid-3">
            ${Object.values(LEVEL_PRESETS)
              .map((p) => {
                const enPreset = currentLang === 'en' ? LEVEL_EN[p.id] : null;
                const pLabel = enPreset ? enPreset.label : p.label;
                const pBadge = enPreset ? enPreset.badge : p.badge;
                const pDesc = enPreset ? enPreset.description : p.description;
                const pHighlights = enPreset ? enPreset.highlights : p.highlights || [];
                return `
              <div class="pro-preset-slot">
                <button type="button" class="select-card" data-level="${p.id}" aria-pressed="${state.level === p.id}">
                  <div class="select-card-head">
                    <span class="level-badge">${esc(pBadge)}</span>
                    ${state.level === p.id ? `<span class="select-check" aria-hidden="true">${ICONS.check}</span>` : ''}
                  </div>
                  <div>
                    <h3 class="select-title">${esc(pLabel)}</h3>
                    <p class="select-desc">${esc(pDesc)}</p>
                  </div>
                </button>
                <details class="omikuji-info-drawer pro-info-drawer">
                  <summary class="omikuji-info-btn" data-info-preset="${p.id}" aria-label="${tx('Penjelasan', 'Details')} ${esc(pLabel)}">i</summary>
                  <div class="omikuji-drawer-body">
                    <strong>${esc(pLabel)}</strong>
                    <ul>
                      ${pHighlights.map((h) => `<li>${esc(h)}</li>`).join('')}
                    </ul>
                  </div>
                </details>
              </div>`;
              })
              .join('')}
          </div>
        </div>
      `;

    return `
      <div class="page-wrap ${animatePage ? 'anim-box-open' : ''}">
        <div class="page-back-row">
          <button type="button" class="clay-btn topbar-back-btn" data-go-page="${backPage}">
            ${ICONS.arrowLeft}
            <span>${tx('Kembali', 'Back')}</span>
          </button>
        </div>

        <div class="page-wrap narrow">
          <div class="page-header">
          <span class="page-kicker">${tx(`Langkah ${stepNum} dari ${totalSteps} · Profil Proyek`, `Step ${stepNum} of ${totalSteps} · Project Profile`)}</span>
          <h1 class="page-title">${tx('Pilih Stack &amp; Skala Project Anda', 'Choose Your Stack &amp; Project Scale')}</h1>
          <p class="page-desc">
            ${tx(
              'Pilihan stack menentukan runner dan tool build, sedangkan skala project mengisi rekomendasi tahap CI/CD secara otomatis.',
              'Your stack determines the container runner and build tools, while project scale pre-fills recommended CI/CD stages automatically.'
            )}
          </p>
        </div>

        ${
          shrine
            ? renderYaeStoryBox({
                image: 'yae1',
                speaker: 'Yae Miko',
                role: tx('Pemilihan Gulungan', 'Scroll Selection'),
                text: tx(
                  'Pilih stack utama dan skala proyekmu. Aku sudah menyiapkan preset dari MVP kilat hingga gerbang DevSecOps penuh.',
                  'Choose your main stack and project scale. I have prepared presets ranging from a swift MVP to a full DevSecOps gate.'
                ),
                alt: tx('Yae Miko memegang kartu preset', 'Yae Miko holding preset cards'),
              })
            : ''
        }

        ${stackSection}
          <div class="soft-note">
            ${tx(
              '<strong>Project gabungan / monorepo?</strong> Untuk Laravel + frontend Vite/Node, pilih <strong>Laravel</strong> (opsi <code class="mono">withNode</code> tersedia di langkah berikut). Untuk monorepo multi-service, Anda bisa mengatur <code class="mono">workDir</code> per service pada halaman generator.',
              '<strong>Fullstack / monorepo project?</strong> For Laravel + Vite/Node frontend, choose <strong>Laravel</strong> (the <code class="mono">withNode</code> option is available in the next step). For multi-service monorepos, set <code class="mono">workDir</code> per service on the generator page.'
            )}
          </div>
        </div>

        ${levelSection}

        <div class="wizard-nav">
          <button type="button" class="clay-btn" data-go-page="${backPage}">
            ${ICONS.arrowLeft}
            <span>${tx('Kembali', 'Back')}</span>
          </button>
          <button type="button" class="clay-btn clay-btn-primary" data-go-page="${nextPage}">
            <span>${tx('Lanjut: Pilih CI/CD &amp; Generate', 'Next: Configure CI/CD &amp; Generate')}</span>
            ${ICONS.arrowRight}
          </button>
        </div>
        </div>
      </div>
    `;
  }

  function renderConfigTabBody() {
    const animClass = animateTab ? 'anim-tab-pop' : '';

    if (configTab === 'build') {
      let stackFields = '';
      if (state.type === 'laravel') {
        stackFields = `
          <div class="grid-2">
            ${selectFieldHtml({
              id: 'cfg-php',
              path: 'laravel.phpImage',
              label: 'PHP Image',
              value: state.laravel.phpImage,
              options: [
                { value: 'php:8.4-cli', label: 'php:8.4-cli (Default)' },
                { value: 'php:8.3-cli', label: 'php:8.3-cli' },
                { value: 'php:8.2-cli', label: 'php:8.2-cli' },
              ],
            })}
            ${textFieldHtml({ id: 'cfg-ltest', path: 'laravel.testCmd', label: 'Test Command', value: state.laravel.testCmd })}
          </div>
          ${toggleHtml({ path: 'laravel.withNode', checked: state.laravel.withNode, label: 'Build Frontend (withNode)', description: tx('Jalankan npm install & npm run build untuk aset Vite/Mix.', 'Run npm install & npm run build for Vite/Mix assets.'), badge: 'Fullstack' })}
          ${toggleHtml({ path: 'laravel.lintEnabled', checked: state.laravel.lintEnabled, label: 'Code Style (Laravel Pint)', description: tx('Cek kerapian kode PHP.', 'Check PHP code formatting.') })}
          ${toggleHtml({ path: 'laravel.staticAnalysisEnabled', checked: state.laravel.staticAnalysisEnabled, label: 'Static Analysis (PHPStan)', description: tx('Deteksi error tipe level=max.', 'Detect type issues at level=max.'), badge: 'Enterprise' })}
          ${toggleHtml({ path: 'laravel.testEnabled', checked: state.laravel.testEnabled, label: 'Artisan / PHPUnit Test', description: tx('Jalankan unit & feature test.', 'Run unit & feature tests.') })}
        `;
      } else if (state.type === 'nodejs') {
        stackFields = `
          <div class="grid-2">
            ${selectFieldHtml({
              id: 'cfg-node',
              path: 'nodejs.nodeImage',
              label: 'Node Image',
              value: state.nodejs.nodeImage,
              options: [
                { value: 'node:20-alpine', label: 'node:20-alpine (LTS)' },
                { value: 'node:22-alpine', label: 'node:22-alpine' },
                { value: 'node:18-alpine', label: 'node:18-alpine' },
              ],
            })}
            ${selectFieldHtml({
              id: 'cfg-pm',
              path: 'nodejs.packageManager',
              label: 'Package Manager',
              value: state.nodejs.packageManager,
              options: [
                { value: 'npm', label: 'npm' },
                { value: 'yarn', label: 'yarn' },
                { value: 'pnpm', label: 'pnpm' },
              ],
            })}
          </div>
          ${textFieldHtml({ id: 'cfg-ntest', path: 'nodejs.testCmd', label: 'Test Command', value: state.nodejs.testCmd })}
          ${toggleHtml({ path: 'nodejs.lintEnabled', checked: state.nodejs.lintEnabled, label: tx('Lint Kode', 'Lint Code'), description: tx('Jalankan npm run lint sebelum test.', 'Run npm run lint before tests.') })}
          ${toggleHtml({ path: 'nodejs.buildEnabled', checked: state.nodejs.buildEnabled, label: tx('Build Produksi', 'Production Build'), description: tx('Kompilasi TypeScript / NestJS (npm run build).', 'Compile TypeScript / NestJS (npm run build).') })}
          ${toggleHtml({ path: 'nodejs.testEnabled', checked: state.nodejs.testEnabled, label: 'Unit Test', description: tx('Jalankan test suite aplikasi.', 'Run the application test suite.') })}
        `;
      } else {
        stackFields = `
          <div class="grid-2">
            ${selectFieldHtml({
              id: 'cfg-go',
              path: 'go.goImage',
              label: 'Go Image',
              value: state.go.goImage,
              options: [
                { value: 'golang:1.23-alpine', label: 'golang:1.23-alpine (Default)' },
                { value: 'golang:1.22-alpine', label: 'golang:1.22-alpine' },
                { value: 'golang:1.23', label: 'golang:1.23 (Debian)' },
              ],
            })}
            ${textFieldHtml({ id: 'cfg-goout', path: 'go.buildOutput', label: 'Binary Output Path', value: state.go.buildOutput })}
          </div>
          ${toggleHtml({ path: 'go.lintEnabled', checked: state.go.lintEnabled, label: 'golangci-lint', description: tx('Lint statis standar Go.', 'Standard Go static linter.') })}
          ${toggleHtml({ path: 'go.testEnabled', checked: state.go.testEnabled, label: 'Go Test (-race + coverage)', description: tx('Jalankan go test ./... dengan race detector.', 'Run go test ./... with race detector.') })}
          ${toggleHtml({ path: 'go.archiveCoverage', checked: state.go.archiveCoverage, label: 'Archive coverage.out', description: tx('Simpan laporan coverage ke artifact Jenkins.', 'Save coverage report as a Jenkins artifact.') })}
          ${toggleHtml({ path: 'go.buildEnabled', checked: state.go.buildEnabled, label: 'Compile Binary (go build)', description: tx('Pastikan binary ter-compile sebelum Docker.', 'Ensure binary compiles cleanly before Docker.') })}
        `;
      }

      return `
        <div class="group-stack ${animClass}">
          <div class="grid-2">
            ${textFieldHtml({ id: 'cfg-agent', path: 'agent', label: 'Jenkins Agent Label', value: state.agent, placeholder: 'docker' })}
            ${textFieldHtml({ id: 'cfg-workdir', path: 'workDir', label: 'Monorepo Subfolder (workDir)', value: state.workDir, placeholder: tx('kosong = root repo', 'empty = repo root') })}
          </div>
          ${toggleHtml({ path: 'skipCheckout', checked: !state.skipCheckout, label: tx('Checkout Kode dari Git', 'Git Source Checkout'), description: tx('Ambil source code repository di awal pipeline.', 'Fetch repository source code at the start of the pipeline.') })}
          ${
            !state.skipCheckout
              ? `<div class="grid-2">
                  ${textFieldHtml({ id: 'cfg-branch', path: 'checkout.branch', label: tx('Branch Target (opsional)', 'Target Branch (optional)'), value: state.checkout.branch, placeholder: tx('Sesuai SCM job', 'Default SCM job branch') })}
                  ${textFieldHtml({ id: 'cfg-gitcred', path: 'checkout.credentialsId', label: 'Git Credentials ID', value: state.checkout.credentialsId, placeholder: 'github-ssh' })}
                </div>`
              : ''
          }
          ${isShrineMode() ? '<div class="shimenawa-divider" aria-hidden="true"><span>✦</span></div>' : '<hr class="pro-divider" />'}
          ${stackFields}
        </div>
      `;
    }

    if (configTab === 'security') {
      return `
        <div class="group-stack ${animClass}">
          ${toggleHtml({ path: 'skipSecurity', checked: !state.skipSecurity, label: tx('Aktifkan Stage Security Scan', 'Enable Security Scan Stage'), description: tx('Cek secret bocor, kerentanan dependency, dan Trivy CVE pada source code.', 'Scan for leaked secrets, vulnerable dependencies, and Trivy source CVEs.') })}
          ${
            !state.skipSecurity
              ? `
                ${toggleHtml({ path: 'security.gitleaksEnabled', checked: state.security.gitleaksEnabled, label: tx('Cek Secret Bocor (Gitleaks)', 'Secret Leak Scan (Gitleaks)'), description: tx('Deteksi token, API key, atau password yang ikut ter-commit.', 'Detect committed tokens, API keys, or passwords.'), badge: 'Secret Scan' })}
                ${toggleHtml({ path: 'security.failOnFindings', checked: state.security.failOnFindings, disabled: !state.security.gitleaksEnabled, label: tx('Gagalkan Pipeline Jika Ada Kebocoran', 'Fail Pipeline on Secret Leaks'), description: tx('Hentikan build seketika saat Gitleaks menemukan secret.', 'Immediately halt the build if Gitleaks finds a secret.'), badge: 'Gate', badgeTone: 'danger' })}
                ${toggleHtml({ path: 'security.useBundledConfig', checked: state.security.useBundledConfig, disabled: !state.security.gitleaksEnabled, label: tx('Gunakan gitleaks.toml Bawaan Library', 'Use Library Bundled gitleaks.toml'), description: tx('Pakai allowlist lockfile & test data dari shared-library.', 'Use lockfile & test-data allowlist from shared-library.') })}
                ${toggleHtml({ path: 'security.dependencyAuditEnabled', checked: state.security.dependencyAuditEnabled, label: tx('Audit Kerentanan Dependency', 'Dependency Vulnerability Audit'), description: tx('Jalankan composer audit / npm audit / govulncheck.', 'Run composer audit / npm audit / govulncheck.') })}
                ${toggleHtml({ path: 'security.dependencyAuditFailOnError', checked: state.security.dependencyAuditFailOnError, disabled: !state.security.dependencyAuditEnabled, label: tx('Gagalkan Jika Audit Dependency Bermasalah', 'Fail Build on Dependency Audit Issues'), description: tx('Default hanya peringatan; aktifkan untuk strict gate.', 'Warning-only by default; enable for a strict gate.') })}
                ${
                  state.type === 'nodejs'
                    ? selectFieldHtml({
                        id: 'cfg-auditlevel',
                        path: 'security.auditLevel',
                        label: tx('Level Minimum Audit Node.js', 'Node.js Minimum Audit Level'),
                        value: state.security.auditLevel,
                        options: [
                          { value: 'low', label: 'low' },
                          { value: 'moderate', label: 'moderate' },
                          { value: 'high', label: 'high (Default)' },
                          { value: 'critical', label: 'critical' },
                        ],
                      })
                    : ''
                }
                ${isShrineMode() ? '<div class="shimenawa-divider" aria-hidden="true"><span>✦</span></div>' : '<hr class="pro-divider" />'}
                <div class="soft-note" style="margin-top:4px;">
                  ${tx(
                    '<strong>Trivy Source Code Scan (<code class="mono">trivy fs</code>)</strong> — Memindai kode, lockfile, dan konfigurasi repo terhadap CVE Kritis tanpa perlu menunggu build Docker.',
                    '<strong>Trivy Source Code Scan (<code class="mono">trivy fs</code>)</strong> — Scans code, lockfiles, and repo configs for Critical CVEs without waiting for a Docker build.'
                  )}
                </div>
                ${toggleHtml({ path: 'security.trivyEnabled', checked: state.security.trivyEnabled, label: 'Trivy Code CVE Scan (trivy fs)', description: tx('Periksa CVE Kritis pada kode/dependency repository Anda.', 'Check for Critical CVEs in your repository code/dependencies.'), badge: 'Trivy FS' })}
                ${
                  state.security.trivyEnabled
                    ? `
                      ${toggleHtml({ path: 'security.trivyFailOnFindings', checked: state.security.trivyFailOnFindings, label: tx('Gagalkan Build Jika Kode Ada CVE', 'Fail Build if Source Has CVEs'), description: tx('Blokir pipeline bila Trivy FS menemukan kerentanan.', 'Block pipeline when Trivy FS detects vulnerabilities.'), badge: 'CVE Gate', badgeTone: 'danger' })}
                      <div class="grid-2">
                        ${selectFieldHtml({
                          id: 'cfg-trivyfs-sev',
                          path: 'security.trivySeverity',
                          label: tx('Severity Target Trivy FS', 'Trivy FS Target Severity'),
                          value: state.security.trivySeverity,
                          options: [
                            { value: 'CRITICAL', label: tx('CRITICAL saja (Default)', 'CRITICAL only (Default)') },
                            { value: 'HIGH,CRITICAL', label: 'HIGH, CRITICAL' },
                            { value: 'MEDIUM,HIGH,CRITICAL', label: 'MEDIUM, HIGH, CRITICAL' },
                          ],
                        })}
                        ${toggleHtml({ path: 'security.trivyIgnoreUnfixed', checked: state.security.trivyIgnoreUnfixed, label: 'Ignore Unfixed CVE', description: tx('Abaikan CVE yang belum ada patch.', 'Ignore CVEs without a fix yet.') })}
                      </div>
                      ${toggleHtml({ path: 'security.trivyArchiveReport', checked: state.security.trivyArchiveReport, label: tx('Simpan trivy-fs-report.json', 'Archive trivy-fs-report.json'), description: tx('Arsipkan laporan scan kode di Jenkins.', 'Archive source scan report in Jenkins.') })}
                    `
                    : ''
                }
              `
              : ''
          }
        </div>
      `;
    }

    if (configTab === 'docker') {
      return `
        <div class="group-stack ${animClass}">
          ${toggleHtml({ path: 'skipDocker', checked: !state.skipDocker, label: tx('Aktifkan Build & Push Docker Image', 'Enable Docker Image Build & Push'), description: tx('Bangun image container dan kirim ke Docker Hub atau GHCR.', 'Build container image and push to Docker Hub or GHCR.') })}
          ${
            state.skipDocker
              ? `<div class="soft-note" style="margin-top:0;">
                  ${tx(
                    'Build Docker sedang dimatikan. Jika ingin cek CVE Kritis langsung di source code tanpa Docker, aktifkan <strong>Trivy Code CVE Scan (trivy fs)</strong> di tab <strong>Keamanan &amp; Trivy</strong>.',
                    'Docker build is currently disabled. To scan for Critical CVEs directly in source code without Docker, enable <strong>Trivy Code CVE Scan (trivy fs)</strong> under the <strong>Security &amp; Trivy</strong> tab.'
                  )}
                </div>`
              : `
                <div class="grid-2">
                  ${selectFieldHtml({
                    id: 'cfg-reg',
                    path: 'docker.registry',
                    label: 'Container Registry',
                    value: state.docker.registry,
                    options: [
                      { value: 'ghcr.io', label: 'GitHub Container Registry (ghcr.io)' },
                      { value: 'docker.io', label: 'Docker Hub (docker.io)' },
                    ],
                  })}
                  ${textFieldHtml({ id: 'cfg-dcreds', path: 'docker.credentialsId', label: 'Registry Credentials ID', value: state.docker.credentialsId, placeholder: 'ghcr-creds' })}
                  ${textFieldHtml({ id: 'cfg-dimg', path: 'docker.imageName', label: tx('Nama Image', 'Image Name'), value: state.docker.imageName, placeholder: 'my-org/app-name' })}
                  ${textFieldHtml({ id: 'cfg-dtags', path: 'docker.additionalTags', label: tx('Additional Tags (pisah koma)', 'Additional Tags (comma-separated)'), value: state.docker.additionalTags, placeholder: 'latest' })}
                </div>
                ${isShrineMode() ? '<div class="shimenawa-divider" aria-hidden="true"><span>✦</span></div>' : '<hr class="pro-divider" />'}
                ${toggleHtml({ path: 'docker.scanImageEnabled', checked: state.docker.scanImageEnabled, label: 'Trivy Container Image Scan (trivy image)', description: tx('Periksa CVE pada OS & library di dalam Docker image sebelum push.', 'Scan OS & libraries inside the Docker image for CVEs before push.'), badge: 'Trivy Image' })}
                ${
                  state.docker.scanImageEnabled
                    ? `
                      ${toggleHtml({ path: 'docker.scanFailOnFindings', checked: state.docker.scanFailOnFindings, label: tx('Gagalkan Push & Deploy Jika Image Ada CVE', 'Block Push & Deploy on Image CVEs'), description: tx('Blokir push ke registry jika ditemukan CVE.', 'Block registry push if CVEs are found.'), badge: 'CVE Gate', badgeTone: 'danger' })}
                      <div class="grid-2">
                        ${selectFieldHtml({
                          id: 'cfg-sev',
                          path: 'docker.scanSeverity',
                          label: tx('Severity Target Trivy Image', 'Trivy Image Target Severity'),
                          value: state.docker.scanSeverity,
                          options: [
                            { value: 'CRITICAL', label: tx('CRITICAL saja', 'CRITICAL only') },
                            { value: 'HIGH,CRITICAL', label: 'HIGH, CRITICAL' },
                            { value: 'MEDIUM,HIGH,CRITICAL', label: 'MEDIUM, HIGH, CRITICAL' },
                          ],
                        })}
                        ${toggleHtml({ path: 'docker.scanIgnoreUnfixed', checked: state.docker.scanIgnoreUnfixed, label: 'Ignore Unfixed CVE', description: tx('Abaikan celah tanpa patch.', 'Ignore unpatched vulnerabilities.') })}
                      </div>
                      ${toggleHtml({ path: 'docker.scanArchiveReport', checked: state.docker.scanArchiveReport, label: tx('Simpan trivy-report.json', 'Archive trivy-report.json'), description: tx('Arsipkan hasil scan image di Jenkins.', 'Archive container scan report in Jenkins.') })}
                    `
                    : ''
                }
                ${toggleHtml({ path: 'docker.lintDockerfileEnabled', checked: state.docker.lintDockerfileEnabled, label: 'Lint Dockerfile (Hadolint)', description: tx('Cek best-practice Dockerfile sebelum build.', 'Check Dockerfile best practices before building.') })}
                ${toggleHtml({ path: 'docker.push', checked: state.docker.push, label: tx('Push ke Registry', 'Push to Registry'), description: tx('Upload image setelah lolos Trivy.', 'Upload image after passing Trivy.') })}
                ${toggleHtml({ path: 'docker.buildx', checked: state.docker.buildx, label: 'Docker Buildx Multi-Platform', description: tx('Build multi-architecture (amd64 & arm64).', 'Build multi-architecture images (amd64 & arm64).') })}
                ${state.docker.buildx ? textFieldHtml({ id: 'cfg-plat', path: 'docker.platform', label: 'Target Platform', value: state.docker.platform, placeholder: 'linux/amd64,linux/arm64' }) : ''}
              `
          }
        </div>
      `;
    }

    return `
      <div class="group-stack ${animClass}">
        ${toggleHtml({ path: 'deploy.enabled', checked: state.deploy.enabled, label: tx('Aktifkan Stage Deploy (CD)', 'Enable Deploy Stage (CD)'), description: tx('Jalankan deployment otomatis setelah build & scan lolos.', 'Run automated deployment after build & scans pass.') })}
        ${
          state.deploy.enabled
            ? `
              ${selectFieldHtml({
                id: 'cfg-dstrat',
                path: 'deploy.strategy',
                label: tx('Strategi Deploy', 'Deploy Strategy'),
                value: state.deploy.strategy,
                options: [
                  { value: 'ssh-compose', label: 'SSH + Docker Compose' },
                  { value: 'ssh-command', label: 'SSH Custom Command' },
                  { value: 'webhook', label: tx('Webhook (Coolify/Portainer/dll)', 'Webhook (Coolify/Portainer/etc.)') },
                ],
              })}
              ${
                state.deploy.strategy === 'webhook'
                  ? `
                    ${textFieldHtml({ id: 'cfg-dwh', path: 'deploy.webhookUrl', label: 'Webhook URL', value: state.deploy.webhookUrl, placeholder: 'https://deploy.example.com/hook' })}
                    ${textFieldHtml({ id: 'cfg-dwcreds', path: 'deploy.credentialsId', label: 'Bearer Token Credential ID', value: state.deploy.credentialsId, placeholder: 'deploy-token' })}
                  `
                  : `
                    <div class="grid-2">
                      ${textFieldHtml({ id: 'cfg-dhost', path: 'deploy.host', label: 'Host / IP Server', value: state.deploy.host, placeholder: '10.0.0.15' })}
                      ${textFieldHtml({ id: 'cfg-duser', path: 'deploy.user', label: 'SSH User', value: state.deploy.user, placeholder: 'deploy' })}
                    </div>
                    <div class="grid-2">
                      ${textFieldHtml({ id: 'cfg-dscreds', path: 'deploy.credentialsId', label: 'SSH Credential ID', value: state.deploy.credentialsId, placeholder: 'prod-ssh-key' })}
                      ${
                        state.deploy.strategy === 'ssh-compose'
                          ? textFieldHtml({ id: 'cfg-ddir', path: 'deploy.remoteDir', label: 'Remote Folder', value: state.deploy.remoteDir, placeholder: '/opt/app' })
                          : textFieldHtml({ id: 'cfg-dcmd', path: 'deploy.command', label: 'Remote Command', value: state.deploy.command, placeholder: 'systemctl restart myapp' })
                      }
                    </div>
                  `
              }
              ${textFieldHtml({ id: 'cfg-dhc', path: 'deploy.healthCheckUrl', label: tx('Health Check URL (opsional)', 'Health Check URL (optional)'), value: state.deploy.healthCheckUrl, placeholder: 'https://api.example.com/health' })}
            `
            : ''
        }

        ${isShrineMode() ? '<div class="shimenawa-divider" aria-hidden="true"><span>✦</span></div>' : '<hr class="pro-divider" />'}
        ${toggleHtml({ path: 'notifications.enabled', checked: state.notifications.enabled, label: tx('Kirim Notifikasi Build', 'Send Build Notifications'), description: tx('Beritahu tim saat pipeline sukses atau gagal.', 'Notify your team when a pipeline succeeds or fails.') })}
        ${
          state.notifications.enabled
            ? `
              <div class="grid-2">
                ${selectFieldHtml({
                  id: 'cfg-nprov',
                  path: 'notifications.provider',
                  label: 'Provider',
                  value: state.notifications.provider,
                  options: [
                    { value: 'slack', label: 'Slack' },
                    { value: 'discord', label: 'Discord' },
                    { value: 'webhook', label: 'Generic JSON Webhook' },
                  ],
                })}
                ${textFieldHtml({ id: 'cfg-ncreds', path: 'notifications.credentialsId', label: 'Webhook Secret Credential ID', value: state.notifications.credentialsId, placeholder: 'slack-webhook-url' })}
              </div>
            `
            : ''
        }
      </div>
    `;
  }

  function getGeneratedCodeForTab(tabId) {
    if (tabId === 'simple') return generateSimpleJenkinsfile(state);
    if (tabId === 'modular') return generateModularJenkinsfile(state);
    if (tabId === 'dockerfile') return DOCKERFILE_TEMPLATES[state.type] || DOCKERFILE_TEMPLATES.nodejs;
    return GITLEAKS_TEMPLATE;
  }

  function getActiveCode() {
    if (typeof manualEdits[outputTab] === 'string') {
      return manualEdits[outputTab];
    }
    return getGeneratedCodeForTab(outputTab);
  }

  function renderRightOutputPanel() {
    const shrine = isShrineMode();
    const flow = getPipelineFlowSteps(state);
    const warnings = getValidationWarnings(state);
    const credentials = getRequiredCredentials(state);
    const code = getActiveCode();
    const lines = code.split('\n');
    const tabMeta = OUTPUT_TABS.find((t) => t.id === outputTab) || OUTPUT_TABS[0];
    const hasManualEdit = typeof manualEdits[outputTab] === 'string';

    const codeFrameMarkup = `
        <div class="code-frame">
          <div class="code-bar">
            <span>${esc(tabMeta.filename)} ${hasManualEdit ? tx('· Diedit Manual', '· Edited Manually') : ''}</span>
            <div style="display:flex;align-items:center;gap:10px;">
              ${hasManualEdit ? `<button type="button" id="sync-auto-btn" class="out-tab" style="min-height:28px;padding:2px 8px;">${tx('Sync Ulang', 'Re-sync')}</button>` : ''}
              <span>${lines.length} ${tx('baris', 'lines')}</span>
            </div>
          </div>
          ${
            editMode
              ? `<textarea id="manual-code-editor" class="code-editor pane-scroll" spellcheck="false" aria-label="${tx('Editor manual', 'Manual editor')} ${esc(tabMeta.filename)}">${esc(code)}</textarea>`
              : `<div class="code-scroll pane-scroll">
                  <pre class="code-pre"><code>${lines
                    .map(
                      (line, i) =>
                        `<div class="code-line"><span class="code-ln">${i + 1}</span><span class="code-txt">${esc(line || ' ')}</span></div>`
                    )
                    .join('')}</code></pre>
                </div>`
          }
        </div>
    `;

    return `
      <div class="flow-strip" aria-label="${tx('Urutan stage aktif', 'Active pipeline stage flow')}">
        ${flow
          .map(
            (s) =>
              `<span class="flow-chip ${!s.active ? 'off' : s.gate ? 'gate' : ''}">${shrine ? '<span class="flow-gate-cap" aria-hidden="true"></span>' : ''}<span>${esc(s.label)}</span></span>`
          )
          .join('')}
      </div>

      ${warnings
        .map(
          (w) => `
        <div class="warn-pill ${w.severity === 'error' ? 'error' : ''}">
          <span style="flex-shrink:0;margin-top:2px;">${w.severity === 'error' ? ICONS.warn : ICONS.info}</span>
          <span>${esc(w.message)}</span>
        </div>`
        )
        .join('')}

      <div class="output-top">
        <div class="out-tabs" role="tablist" aria-label="${tx('Pilih output file', 'Select output file')}">
          ${OUTPUT_TABS.map(
            (t) => `
            <button type="button" class="out-tab" role="tab" aria-selected="${outputTab === t.id}" data-out-tab="${t.id}">
              ${esc(currentLang === 'en' && t.labelEn ? t.labelEn : t.label)}
            </button>`
          ).join('')}
        </div>
        <div class="output-actions">
          <button type="button" class="clay-btn ${editMode ? 'clay-btn-mint' : ''}" id="toggle-edit-btn" style="min-height:38px;padding:6px 12px;">
            ${ICONS.edit} <span>${editMode ? tx('Selesai Edit', 'Done Editing') : tx('Edit Manual', 'Manual Edit')}</span>
          </button>
          <span class="copy-btn-wrap">
            <button type="button" class="clay-btn" id="copy-btn" style="min-height:38px;padding:6px 12px;">
              ${isCopied ? `${ICONS.check} <span>${tx('Tersalin', 'Copied')}</span>` : `${ICONS.copy} <span>Copy</span>`}
            </button>
            ${
              isCopied
                ? shrine
                  ? `<span class="omamori-toast" role="status"><span class="omamori-toast-cord" aria-hidden="true"></span>${tx('Tersalin', 'Copied')}</span>`
                  : `<span class="pro-toast" role="status">${tx('Tersalin', 'Copied')}</span>`
                : ''
            }
          </span>
          <button type="button" class="clay-btn clay-btn-primary" id="download-btn" style="min-height:38px;padding:6px 12px;">
            ${ICONS.download} <span>Download</span>
          </button>
        </div>
      </div>

      <span class="sr-only" aria-live="polite">${isCopied ? tx(`Kode ${tabMeta.filename} disalin ke clipboard`, `${tabMeta.filename} copied to clipboard`) : ''}</span>

      ${
        shrine
          ? `<div class="ema-frame">
              <div class="ema-cord" aria-hidden="true">
                <svg viewBox="0 0 120 26" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M18 24 Q60 2 102 24" stroke="#e11d48" stroke-width="2.5" stroke-linecap="round" />
                  <path d="M18 24 Q60 2 102 24" stroke="#f5c36c" stroke-width="1" stroke-dasharray="4 4" stroke-linecap="round" />
                  <circle cx="60" cy="8" r="4" fill="#f5c36c" />
                </svg>
              </div>
              ${codeFrameMarkup}
            </div>`
          : codeFrameMarkup
      }

      ${
        credentials.length > 0
          ? `<div class="soft-note" style="margin-top:0;">
              <strong>${tx('Credentials Jenkins dibutuhkan:', 'Required Jenkins Credentials:')}</strong>
              ${credentials.map((c) => `<code class="mono">${esc(c.id)}</code>`).join(' · ')}
            </div>`
          : ''
      }
    `;
  }

  // Halaman Generator (Step 4 di Pro, Step 5 di Shrine)
  function renderGeneratorPage() {
    const shrine = isShrineMode();
    const backPage = shrine ? 4 : 3;
    const stackLabel = STACK_DEFINITIONS[state.type]?.label || state.type;
    const levelLabel =
      (currentLang === 'en' && LEVEL_EN[state.level]?.label) ||
      LEVEL_PRESETS[state.level]?.label ||
      state.level;

    return `
      <div class="page-wrap">
        <div class="p4-bar">
          <div class="p4-bar-left">
            <button type="button" class="clay-btn" data-go-page="${backPage}" style="min-height:40px;padding:7px 14px;">
              ${ICONS.arrowLeft}
              <span>${tx('Kembali', 'Back')}</span>
            </button>
            <div>
              <h1 class="p4-title">${tx('Pilih Tahap CI/CD &amp; Salin Jenkinsfile', 'Configure CI/CD Stages &amp; Copy Jenkinsfile')}</h1>
            </div>
            <span class="page-kicker" style="margin:0;">${esc(stackLabel)} · ${esc(levelLabel)}${isCustomized ? ' (Custom)' : ''}</span>
          </div>
          <button type="button" class="clay-btn" id="reset-btn" style="min-height:40px;padding:7px 14px;">${tx('Reset Default', 'Reset Default')}</button>
        </div>

        <div class="split-layout">
          <section class="config-panel pane-scroll ${animatePage ? 'anim-split-left' : ''}" id="left-config-panel" aria-label="${tx('Pengaturan pipeline CI/CD', 'CI/CD pipeline configuration')}">
            <div class="cat-tabs" role="tablist" aria-label="${tx('Kategori konfigurasi', 'Configuration categories')}">
              ${CONFIG_TABS.map(
                (tab) => `
                <button
                  type="button"
                  class="cat-tab"
                  role="tab"
                  aria-selected="${configTab === tab.id}"
                  data-config-tab="${tab.id}"
                >
                  ${ICONS[tab.icon] || ''}
                  <span>${esc(currentLang === 'en' && tab.labelEn ? tab.labelEn : tab.label)}</span>
                </button>`
              ).join('')}
            </div>

            <div id="config-tab-body">${renderConfigTabBody()}</div>
          </section>

          <aside class="output-panel pane-scroll ${animatePage ? 'anim-split-right' : ''}" id="right-output-panel" aria-label="Hasil generate Jenkinsfile">
            ${renderRightOutputPanel()}
          </aside>
        </div>
      </div>
    `;
  }

  function renderProBackdrop() {
    return '<div class="pro-backdrop" aria-hidden="true"></div>';
  }

  function renderShrineBackdrop() {
    const isCalm = currentPage === 5 || currentPage === 6;
    const petalSvg =
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.2C15.8 5.8 19.6 10.6 17.8 16.4C16.6 20.1 13.7 21.4 12 18.6C10.3 21.4 7.4 20.1 6.2 16.4C4.4 10.6 8.2 5.8 12 2.2Z"/></svg>';

    const petals = Array.from({ length: 14 }, (_, idx) => {
      return `<span class="sakura-petal p${idx + 1}" aria-hidden="true">${petalSvg}</span>`;
    }).join('');

    const kitsunebi = Array.from({ length: 5 }, (_, idx) => {
      return `<span class="kitsunebi kb${idx + 1}" aria-hidden="true"></span>`;
    }).join('');

    return `
      <div class="shrine-backdrop ${isCalm ? 'calm' : ''}" aria-hidden="true">
        <!-- Layer 1: Night Sky Gradient & Electro Moon -->
        <div class="shrine-layer shrine-sky">
          <div class="shrine-stars"></div>
          <div class="shrine-moon-wrap">
            <div class="shrine-moon-halo"></div>
            <div class="shrine-moon"></div>
          </div>
        </div>

        <!-- Layer 2: Misty Mountains & Distant Grand Narukami Shrine Roof on Ridge -->
        <div class="shrine-layer shrine-mountains-wrap">
          <svg class="shrine-mountains" viewBox="0 0 1440 520" preserveAspectRatio="xMidYMax slice" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="mtFar" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#2c1648" stop-opacity="0.72" />
                <stop offset="100%" stop-color="#120920" stop-opacity="0.96" />
              </linearGradient>
              <linearGradient id="mtMid" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#221139" stop-opacity="0.9" />
                <stop offset="100%" stop-color="#10091b" stop-opacity="1" />
              </linearGradient>
              <linearGradient id="mistBand" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stop-color="#a855f7" stop-opacity="0" />
                <stop offset="35%" stop-color="#c084fc" stop-opacity="0.16" />
                <stop offset="70%" stop-color="#f472b6" stop-opacity="0.12" />
                <stop offset="100%" stop-color="#a855f7" stop-opacity="0" />
              </linearGradient>
            </defs>

            <!-- Far Mt. Yougou ridge -->
            <path d="M-20 420 Q180 265 360 315 T740 250 Q940 210 1120 285 T1460 295 L1460 520 L-20 520 Z" fill="url(#mtFar)" />

            <!-- Grand Narukami Shrine main hall roof perched on the ridge -->
            <g class="shrine-ridge-hall" transform="translate(656, 178)">
              <!-- Warm lantern glow behind shrine eaves -->
              <ellipse cx="78" cy="54" rx="54" ry="20" fill="#f5c36c" opacity="0.14" />
              <!-- Upper irimoya roof with upturned eaves -->
              <path d="M12 36 C44 26 112 26 144 36 L154 44 C114 38 42 38 2 44 Z" fill="#180d29" stroke="#f5c36c" stroke-opacity="0.28" stroke-width="1" />
              <path d="M26 32 L54 14 L102 14 L130 32 Z" fill="#1f1134" />
              <!-- Golden ridge & chigi finials -->
              <rect x="50" y="11" width="56" height="4" rx="2" fill="#f5c36c" opacity="0.6" />
              <path d="M46 4 L55 15 M110 4 L101 15" stroke="#f5c36c" stroke-width="2" stroke-linecap="round" opacity="0.65" />
              <!-- Lower veranda roof -->
              <path d="M0 54 C42 46 114 46 156 54 L164 60 C118 55 38 55 -8 60 Z" fill="#150b24" />
              <!-- Pillars & warm sanctuary light -->
              <rect x="30" y="42" width="96" height="28" fill="#12081f" />
              <rect x="68" y="47" width="20" height="14" rx="2" fill="#f5c36c" opacity="0.65" />
              <rect x="44" y="49" width="12" height="10" rx="1.5" fill="#f5c36c" opacity="0.38" />
              <rect x="100" y="49" width="12" height="10" rx="1.5" fill="#f5c36c" opacity="0.38" />
            </g>

            <!-- Drifting mountain mist -->
            <ellipse cx="460" cy="340" rx="420" ry="42" fill="url(#mistBand)" />
            <ellipse cx="1040" cy="365" rx="380" ry="38" fill="url(#mistBand)" />

            <!-- Midground dark ridge -->
            <path d="M-20 465 Q230 345 480 398 T990 362 Q1220 340 1460 405 L1460 520 L-20 520 Z" fill="url(#mtMid)" />
          </svg>
        </div>

        <!-- Layer 3: Foreground Shrine Ground — Large Vermilion Torii, 2 Stone Lanterns, Kitsune Statue -->
        <div class="shrine-layer shrine-architecture-wrap">
          <svg class="shrine-architecture" viewBox="0 0 1440 520" preserveAspectRatio="xMidYMax slice" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="toriiRed" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#e11d48" />
                <stop offset="55%" stop-color="#be123c" />
                <stop offset="100%" stop-color="#6d0e28" />
              </linearGradient>
              <linearGradient id="toriiDark" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#1c112b" />
                <stop offset="100%" stop-color="#0d0717" />
              </linearGradient>
              <radialGradient id="lanternGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="#fde68a" stop-opacity="0.92" />
                <stop offset="40%" stop-color="#f5c36c" stop-opacity="0.35" />
                <stop offset="100%" stop-color="#f5c36c" stop-opacity="0" />
              </radialGradient>
            </defs>

            <!-- Large Vermilion Torii (Left-Center Anchor) -->
            <g class="shrine-torii-main" transform="translate(88, 128)">
              <!-- Slightly inward-leaning pillars (hashira) -->
              <polygon points="122,92 146,92 128,394 100,394" fill="url(#toriiRed)" />
              <polygon points="354,92 378,92 400,394 372,394" fill="url(#toriiRed)" />
              <!-- Stone base collars (nemaki) -->
              <polygon points="94,358 134,358 138,396 90,396" fill="url(#toriiDark)" />
              <polygon points="366,358 406,358 410,396 362,396" fill="url(#toriiDark)" />

              <!-- Nuki (lower tie beam extending past pillars) -->
              <rect x="64" y="138" width="372" height="22" rx="3" fill="url(#toriiRed)" />
              <!-- Kusabi (dark wedge blocks on nuki) -->
              <rect x="112" y="135" width="34" height="28" rx="2" fill="#231230" />
              <rect x="354" y="135" width="34" height="28" rx="2" fill="#231230" />

              <!-- Gakuzuka (center tablet between shimaki and nuki) -->
              <rect x="234" y="96" width="32" height="48" rx="3" fill="#1b0e29" stroke="#f5c36c" stroke-width="1.5" stroke-opacity="0.65" />
              <line x1="250" y1="106" x2="250" y2="134" stroke="#f5c36c" stroke-width="1.5" stroke-opacity="0.55" />

              <!-- Shimaki (curved secondary lintel) -->
              <path d="M30 84 Q250 110 470 84 L462 104 Q250 126 38 104 Z" fill="url(#toriiRed)" />

              <!-- Kasagi (curved dark roof cap with upturned tips) -->
              <path d="M8 62 C90 90 410 90 492 62 L478 86 C398 108 102 108 22 86 Z" fill="#180d27" />
              <path d="M14 66 C94 92 406 92 486 66" stroke="#f5c36c" stroke-width="1.5" stroke-opacity="0.35" />
            </g>

            <!-- Stone Lantern 1 (Left of Torii) -->
            <g class="shrine-lantern" transform="translate(80, 356)">
              <circle cx="28" cy="48" r="46" fill="url(#lanternGlow)" />
              <path d="M4 34 L28 18 L52 34 Z" fill="#221435" />
              <rect x="16" y="34" width="24" height="24" rx="2" fill="#1b102b" />
              <rect x="21" y="39" width="14" height="14" rx="2" fill="#f5c36c" opacity="0.9" />
              <rect x="12" y="58" width="32" height="8" rx="2" fill="#221435" />
              <rect x="21" y="66" width="14" height="72" fill="#1a0f2a" />
              <path d="M10 138 L46 138 L52 164 L4 164 Z" fill="#140b21" />
            </g>

            <!-- Stone Lantern 2 (Right of Torii) -->
            <g class="shrine-lantern" transform="translate(564, 368)">
              <circle cx="26" cy="44" r="44" fill="url(#lanternGlow)" />
              <path d="M4 32 L26 16 L48 32 Z" fill="#221435" />
              <rect x="15" y="32" width="22" height="22" rx="2" fill="#1b102b" />
              <rect x="20" y="37" width="12" height="12" rx="2" fill="#f5c36c" opacity="0.88" />
              <rect x="11" y="54" width="30" height="7" rx="2" fill="#221435" />
              <rect x="19" y="61" width="14" height="68" fill="#1a0f2a" />
              <path d="M9 129 L43 129 L48 152 L4 152 Z" fill="#140b21" />
            </g>

            <!-- Guardian Kitsune Fox Statue (Right Foreground Pedestal) -->
            <g class="shrine-kitsune" transform="translate(1158, 336)">
              <!-- Soft electro aura around statue -->
              <ellipse cx="64" cy="96" rx="72" ry="62" fill="#a855f7" opacity="0.08" />
              <!-- Stone pedestal -->
              <path d="M12 152 L116 152 L126 184 L2 184 Z" fill="#170d27" />
              <rect x="20" y="138" width="88" height="16" rx="3" fill="#211336" />
              <!-- Sweeping fox tail -->
              <path d="M78 138 C118 132 132 94 114 58 C105 42 94 46 95 62 C96 82 88 104 72 118 Z" fill="#231438" />
              <!-- Seated kitsune body -->
              <path d="M36 138 C36 106 42 84 54 70 L78 72 C86 92 86 116 82 138 Z" fill="#1f1232" />
              <!-- Kitsune head & snout -->
              <path d="M44 64 C42 48 56 38 72 44 C82 48 84 60 76 68 L48 70 L32 62 Z" fill="#24153a" />
              <!-- Pointed fox ears -->
              <polygon points="52,44 58,18 68,42" fill="#24153a" />
              <polygon points="66,44 78,20 80,48" fill="#1c102e" />
              <!-- Glowing electro eye -->
              <circle cx="54" cy="56" r="2.2" fill="#d8b4fe" opacity="0.9" />
              <!-- Vermilion sacred bib (yodarekake) -->
              <path d="M46 72 Q62 96 76 74 Z" fill="#e11d48" opacity="0.72" />
            </g>
          </svg>
        </div>

        <!-- Layer 4: Sacred Sakura Branch & Organic Glowing Blossoms (Top-Right Corner) -->
        <div class="shrine-layer shrine-sakura-corner">
          <svg class="shrine-sakura-svg" viewBox="0 0 560 440" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <radialGradient id="sakuraGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="#f472b6" stop-opacity="0.42" />
                <stop offset="55%" stop-color="#a855f7" stop-opacity="0.16" />
                <stop offset="100%" stop-color="#10091b" stop-opacity="0" />
              </radialGradient>
              <linearGradient id="blossomPink" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#fbcfe8" />
                <stop offset="55%" stop-color="#f472b6" />
                <stop offset="100%" stop-color="#be185d" />
              </linearGradient>
              <linearGradient id="blossomDeep" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#f472b6" />
                <stop offset="100%" stop-color="#831843" />
              </linearGradient>
            </defs>

            <!-- Soft luminous pink canopy halo -->
            <circle cx="420" cy="110" r="210" fill="url(#sakuraGlow)" />
            <circle cx="270" cy="145" r="140" fill="url(#sakuraGlow)" />

            <!-- Thick gnarled Sacred Sakura branches entering from top-right -->
            <path d="M568 18 C488 52 414 78 336 116 C276 146 218 164 148 166" stroke="#241230" stroke-width="22" stroke-linecap="round" />
            <path d="M568 18 C488 52 414 78 336 116 C276 146 218 164 148 166" stroke="#3b1d4c" stroke-width="8" stroke-linecap="round" opacity="0.55" />
            <path d="M446 72 C414 128 386 178 324 226 C294 248 264 260 232 268" stroke="#241230" stroke-width="13" stroke-linecap="round" />
            <path d="M352 108 C312 84 266 64 214 54" stroke="#241230" stroke-width="10" stroke-linecap="round" />
            <path d="M492 52 C486 122 470 184 440 248" stroke="#241230" stroke-width="11" stroke-linecap="round" />

            <!-- Organic layered blossom clusters (deep layer) -->
            <g fill="url(#blossomDeep)" opacity="0.62">
              <path d="M380 42 C412 16 462 20 486 52 C516 58 532 96 510 126 C496 156 446 164 416 142 C382 146 352 116 360 82 C356 62 366 48 380 42 Z" />
              <path d="M210 38 C238 18 282 28 296 60 C324 72 326 112 296 130 C272 152 226 146 206 118 C178 112 174 72 198 54 C200 46 204 41 210 38 Z" />
              <path d="M116 134 C142 114 184 122 196 150 C220 162 218 198 190 212 C164 228 124 216 114 188 C94 176 96 146 116 134 Z" />
              <path d="M258 194 C290 176 334 188 346 220 C368 238 358 278 326 286 C296 302 254 286 248 254 C228 238 234 206 258 194 Z" />
              <path d="M402 186 C432 168 474 178 486 210 C508 228 498 268 468 278 C438 292 400 274 394 244 C376 228 382 198 402 186 Z" />
            </g>

            <!-- Organic layered blossom clusters (bright glowing pink layer) -->
            <g fill="url(#blossomPink)" opacity="0.78">
              <path d="M406 58 C432 38 472 44 486 72 C510 82 512 114 488 130 C468 148 426 144 410 120 C388 112 388 78 406 58 Z" />
              <path d="M242 64 C264 48 298 54 308 78 C328 88 324 118 302 128 C282 142 248 134 238 112 C218 102 222 76 242 64 Z" />
              <path d="M142 152 C162 138 192 146 200 168 C216 178 212 204 190 212 C170 222 142 212 136 190 C122 180 126 160 142 152 Z" />
              <path d="M286 216 C308 202 340 212 346 236 C362 248 354 276 330 282 C308 292 278 278 274 256 C260 244 268 224 286 216 Z" />
              <path d="M428 208 C450 194 478 204 486 226 C500 238 492 264 470 270 C448 278 422 266 418 244 C406 234 412 216 428 208 Z" />
            </g>

            <!-- Delicate bright blossom highlights -->
            <g fill="#fce7f3" opacity="0.82">
              <circle cx="442" cy="84" r="5" />
              <circle cx="468" cy="104" r="3.5" />
              <circle cx="276" cy="88" r="4.5" />
              <circle cx="174" cy="176" r="4" />
              <circle cx="318" cy="244" r="4.5" />
              <circle cx="456" cy="236" r="3.8" />
              <circle cx="386" cy="148" r="3.2" />
            </g>
          </svg>
        </div>

        <!-- Layer 5: Floating Electro Kitsune-bi Orbs (5) -->
        <div class="kitsunebi-field">${kitsunebi}</div>

        <!-- Layer 6: Falling Sakura Petals (14 true notched petals; reduced to 4 in .calm) -->
        <div class="sakura-field">${petals}</div>
      </div>
    `;
  }

  let dialogRafId = null;

  function runYaeTypewriter(shouldAnimate) {
    if (dialogRafId) {
      cancelAnimationFrame(dialogRafId);
      dialogRafId = null;
    }
    const el = document.querySelector('.yae-story-text[data-full-text]');
    if (!el) return;
    const fullText = el.getAttribute('data-full-text') || '';
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!shouldAnimate || reduceMotion || !fullText) {
      el.textContent = fullText;
      return;
    }

    const duration = 540;
    const start = performance.now();
    el.textContent = '';

    function tick(now) {
      const progress = Math.min(1, (now - start) / duration);
      const count = Math.max(1, Math.floor(progress * fullText.length));
      el.textContent = fullText.slice(0, count);
      if (progress < 1) {
        dialogRafId = requestAnimationFrame(tick);
      } else {
        el.textContent = fullText;
        dialogRafId = null;
      }
    }

    dialogRafId = requestAnimationFrame(tick);
  }

  function renderApp() {
    const leftScroll = document.getElementById('left-config-panel')?.scrollTop || 0;
    const rightScroll = document.getElementById('right-output-panel')?.scrollTop || 0;
    const shrine = isShrineMode();
    const shouldAnimateDialog = shrine && (animatePage || !document.body.dataset.yaeMounted);

    const root = document.getElementById('app');
    let pageHtml = '';
    if (shrine) {
      if (currentPage === 1) pageHtml = renderPage1();
      else if (currentPage === 2) pageHtml = renderShrineAdvisoryPage();
      else if (currentPage === 3) pageHtml = renderPrerequisitesPage();
      else if (currentPage === 4) pageHtml = renderProfilePage();
      else pageHtml = renderGeneratorPage();
    } else {
      if (currentPage === 1) pageHtml = renderPage1();
      else if (currentPage === 2) pageHtml = renderPrerequisitesPage();
      else if (currentPage === 3) pageHtml = renderProfilePage();
      else pageHtml = renderGeneratorPage();
    }

    animatePage = false;
    animateTab = false;

    document.documentElement.setAttribute('data-theme', uiTheme);
    document.title = shrine
      ? 'Narukami Jenkinsfile Generator — Grand Narukami Shrine Edition'
      : 'Self-Service Jenkinsfile Generator — Multi-Stack CI/CD';

    const secretTitle = shrine
      ? tx('Kembali ke mode profesional', 'Switch to Professional mode')
      : tx('Beralih ke mode tersembunyi', 'Switch display mode');

    root.innerHTML = `
      ${shrine ? renderShrineBackdrop() : renderProBackdrop()}
      <div class="app-shell">
        ${renderHeader()}
        <main class="stage-main">
          <div class="container">${pageHtml}</div>
        </main>
        <footer class="footer">
          <div class="container footer-inner">
            <span>100% Static Client-Side · Zero Dependencies</span>
            <button
              type="button"
              class="secret-theme-trigger"
              data-toggle-theme
              aria-label="${esc(secretTitle)}"
              title="${esc(secretTitle)}"
            >✦</button>
            <span>${
              shrine
                ? 'Fan-made, non-commercial. Not affiliated with or endorsed by HoYoverse.'
                : 'Jenkins Shared Library CI/CD Generator'
            }</span>
          </div>
        </footer>
      </div>
    `;

    document.documentElement.lang = currentLang;
    document.body.dataset.yaeMounted = '1';
    if (shrine) {
      runYaeTypewriter(shouldAnimateDialog);
    }

    const leftEl = document.getElementById('left-config-panel');
    const rightEl = document.getElementById('right-output-panel');
    if (leftEl && leftScroll) leftEl.scrollTop = leftScroll;
    if (rightEl && rightScroll) rightEl.scrollTop = rightScroll;
  }

  function refreshOutputPanelOnly() {
    const panel = document.getElementById('right-output-panel');
    if (!panel) return;
    const scrollTop = panel.scrollTop;
    panel.innerHTML = renderRightOutputPanel();
    panel.scrollTop = scrollTop;
  }

  function copyCode() {
    const code = getActiveCode();
    const onDone = () => {
      isCopied = true;
      refreshOutputPanelOnly();
      clearTimeout(copiedTimer);
      copiedTimer = setTimeout(() => {
        isCopied = false;
        refreshOutputPanelOnly();
      }, 1800);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).then(onDone).catch(() => fallbackCopy(code, onDone));
    } else {
      fallbackCopy(code, onDone);
    }
  }

  function fallbackCopy(text, onDone) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      onDone();
    } finally {
      document.body.removeChild(ta);
    }
  }

  function downloadCode() {
    const meta = OUTPUT_TABS.find((t) => t.id === outputTab) || OUTPUT_TABS[0];
    const blob = new Blob([getActiveCode()], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = meta.filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  let isThemeTransitioning = false;

  function applyThemeSwitch(nextTheme) {
    const prevShrine = isShrineMode();
    uiTheme = nextTheme;
    if (prevShrine && uiTheme === 'pro') {
      if (currentPage === 2 || currentPage === 3) currentPage = 2;
      else if (currentPage === 4) currentPage = 3;
      else if (currentPage >= 5) currentPage = 4;
    } else if (!prevShrine && uiTheme === 'shrine') {
      if (currentPage === 2) currentPage = 3;
      else if (currentPage === 3) currentPage = 4;
      else if (currentPage >= 4) currentPage = 5;
    }
    animatePage = true;
    try {
      localStorage.setItem('jenkins_ui_theme', uiTheme);
    } catch (_) {}
    renderApp();
  }

  function runBubbleThemeTransition(triggerEl) {
    if (isThemeTransitioning) return;
    const nextTheme = isShrineMode() ? 'pro' : 'shrine';
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduceMotion || !triggerEl) {
      applyThemeSwitch(nextTheme);
      return;
    }

    isThemeTransitioning = true;
    const rect = triggerEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const radius = Math.ceil(Math.hypot(Math.max(cx, vw - cx), Math.max(cy, vh - cy))) + 48;

    const curtain = document.createElement('div');
    curtain.className = `theme-bubble-curtain ${nextTheme === 'shrine' ? 'to-shrine' : 'to-pro'}`;
    curtain.setAttribute('aria-hidden', 'true');

    const orb = document.createElement('span');
    orb.className = 'theme-bubble-orb';
    orb.style.left = `${cx}px`;
    orb.style.top = `${cy}px`;
    orb.style.width = `${radius * 2}px`;
    orb.style.height = `${radius * 2}px`;
    curtain.appendChild(orb);
    document.body.appendChild(curtain);

    // Force initial layout before expanding smoothly via transform
    orb.getBoundingClientRect();
    requestAnimationFrame(() => {
      curtain.classList.add('expanding');
    });

    let switched = false;
    const finishExpand = () => {
      if (switched) return;
      switched = true;
      applyThemeSwitch(nextTheme);
      requestAnimationFrame(() => {
        curtain.classList.add('revealing');
        setTimeout(() => {
          curtain.remove();
          isThemeTransitioning = false;
        }, 320);
      });
    };

    orb.addEventListener('transitionend', finishExpand, { once: true });
    setTimeout(finishExpand, 520);
  }

  document.addEventListener('click', (e) => {
    const themeToggleBtn = e.target.closest('[data-toggle-theme]');
    if (themeToggleBtn) {
      runBubbleThemeTransition(themeToggleBtn);
      return;
    }

    const langBtn = e.target.closest('[data-lang]');
    if (langBtn) {
      const nextLang = langBtn.getAttribute('data-lang') === 'en' ? 'en' : 'id';
      if (nextLang !== currentLang) {
        currentLang = nextLang;
        try {
          localStorage.setItem('narukami_lang', currentLang);
        } catch (_) {}
        renderApp();
      }
      return;
    }

    const pageBtn = e.target.closest('[data-go-page]');
    if (pageBtn) {
      animatePage = true;
      currentPage = Number(pageBtn.getAttribute('data-go-page')) || 1;
      isCopied = false;
      renderApp();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const prereqBtn = e.target.closest('[data-prereq]');
    if (prereqBtn) {
      const k = prereqBtn.getAttribute('data-prereq');
      prereqChecked[k] = !prereqChecked[k];
      renderApp();
      return;
    }

    const stackBtn = e.target.closest('[data-stack]');
    if (stackBtn) {
      isCustomized = false;
      manualEdits = {};
      state = buildPresetState(stackBtn.getAttribute('data-stack'), state.level || 'standard', state);
      renderApp();
      return;
    }

    const levelBtn = e.target.closest('[data-level]');
    if (levelBtn) {
      isCustomized = false;
      manualEdits = {};
      state = buildPresetState(state.type, levelBtn.getAttribute('data-level'), state);
      renderApp();
      return;
    }

    const cfgTabBtn = e.target.closest('[data-config-tab]');
    if (cfgTabBtn) {
      configTab = cfgTabBtn.getAttribute('data-config-tab');
      animateTab = true;
      renderApp();
      return;
    }

    const outTabBtn = e.target.closest('[data-out-tab]');
    if (outTabBtn) {
      outputTab = outTabBtn.getAttribute('data-out-tab');
      isCopied = false;
      refreshOutputPanelOnly();
      return;
    }

    if (e.target.closest('#toggle-edit-btn')) {
      editMode = !editMode;
      refreshOutputPanelOnly();
      if (editMode) {
        document.getElementById('manual-code-editor')?.focus();
      }
      return;
    }

    if (e.target.closest('#sync-auto-btn')) {
      delete manualEdits[outputTab];
      refreshOutputPanelOnly();
      return;
    }

    const toggleBtn = e.target.closest('[data-toggle-path]');
    if (toggleBtn && !toggleBtn.disabled) {
      const path = toggleBtn.getAttribute('data-toggle-path');
      setByPath(state, path, !getByPath(state, path));
      isCustomized = true;
      renderApp();
      return;
    }

    if (e.target.closest('#copy-btn')) {
      copyCode();
      return;
    }

    if (e.target.closest('#download-btn')) {
      downloadCode();
      return;
    }

    if (e.target.closest('#reset-btn')) {
      isCustomized = false;
      manualEdits = {};
      editMode = false;
      state = buildPresetState(state.type || 'nodejs', 'standard');
      renderApp();
    }
  });

  document.addEventListener('input', (e) => {
    if (e.target.id === 'manual-code-editor') {
      manualEdits[outputTab] = e.target.value;
      const bar = document.querySelector('.code-bar span');
      if (bar) {
        const meta = OUTPUT_TABS.find((t) => t.id === outputTab) || OUTPUT_TABS[0];
        bar.textContent = `${meta.filename} ${tx('· Diedit Manual', '· Edited Manually')}`;
      }
      return;
    }

    const input = e.target.closest('[data-input-path]');
    if (!input) return;
    setByPath(state, input.getAttribute('data-input-path'), input.value);
    isCustomized = true;
    refreshOutputPanelOnly();
  });

  document.addEventListener('change', (e) => {
    const select = e.target.closest('[data-select-path]');
    if (!select) return;
    setByPath(state, select.getAttribute('data-select-path'), select.value);
    isCustomized = true;
    renderApp();
  });

  renderApp();
})();
