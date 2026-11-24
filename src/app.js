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
    { id: 'build', label: 'Dasar & Test', icon: 'wrench' },
    { id: 'security', label: 'Keamanan & Trivy', icon: 'shield' },
    { id: 'docker', label: 'Docker & Image', icon: 'container' },
    { id: 'deploy', label: 'Deploy & Notif', icon: 'rocket' },
  ];

  const OUTPUT_TABS = [
    { id: 'simple', label: 'Ringkas', filename: 'Jenkinsfile' },
    { id: 'modular', label: 'Modular', filename: 'Jenkinsfile' },
    { id: 'dockerfile', label: 'Dockerfile', filename: 'Dockerfile' },
    { id: 'gitleaks', label: 'gitleaks.toml', filename: 'gitleaks.toml' },
  ];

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

  function renderHeader() {
    const pct = Math.round((currentPage / 4) * 100);
    return `
      <header class="topbar">
        <div class="container">
          <div class="topbar-inner">
            <div class="brand">
              <span class="brand-icon">${ICONS.terminal}</span>
              <span>
                <span class="brand-name">Jenkinsfile Generator</span>
                <span class="brand-sub">Self-Service CI/CD · shared-library@main</span>
              </span>
            </div>

            <div class="progress-box" aria-label="Progres langkah ${currentPage} dari 4">
              <span class="progress-label">Langkah ${currentPage} / 4</span>
              <div class="progress-track" role="progressbar" aria-valuenow="${currentPage}" aria-valuemin="1" aria-valuemax="4">
                <div class="progress-fill" style="width:${pct}%"></div>
              </div>
            </div>
          </div>
        </div>
      </header>
    `;
  }

  // Halaman 1: Landing Page
  function renderPage1() {
    return `
      <div class="page-wrap ${animatePage ? 'anim-box-open' : ''}">
        <section class="hero-clay">
          <span class="page-kicker">Jenkins Shared Library · Tanpa Backend</span>
          <h1 class="hero-title">Buat Jenkinsfile Siap Pakai dalam Hitungan Menit</h1>
          <p class="hero-subtitle">
            Web ini membantu Anda dan tim memakai <strong>Jenkins Shared Library</strong> secara mandiri
            tanpa menghafal sintaks Groovy. Ikuti prasyarat singkat, pilih stack aplikasi, centang fitur CI/CD
            yang dibutuhkan, lalu salin atau edit hasilnya.
          </p>

          <div class="hero-cta-wrap">
            <button type="button" class="clay-btn clay-btn-primary clay-btn-lg" data-go-page="2">
              <span>Mulai</span>
              ${ICONS.arrowRight}
            </button>
            <span class="hero-note">4 langkah singkat · 100% di browser Anda</span>
          </div>

          <div class="hero-features">
            <div class="feature-clay">
              <div class="feature-icon blue">${ICONS.boxes}</div>
              <h3>Multi-Stack</h3>
              <p>Mendukung Laravel/PHP, Node.js (NestJS/Express), dan Go (Fiber).</p>
            </div>
            <div class="feature-clay">
              <div class="feature-icon mint">${ICONS.shield}</div>
              <h3>DevSecOps Gate</h3>
              <p>Gitleaks cek secret bocor, audit dependensi, serta Trivy CVE Critical untuk kode &amp; image.</p>
            </div>
            <div class="feature-clay">
              <div class="feature-icon peach">${ICONS.sparkles}</div>
              <h3>Rekomendasi Skala</h3>
              <p>Preset otomatis untuk proyek MVP sederhana hingga standar produksi Enterprise.</p>
            </div>
          </div>
        </section>
      </div>
    `;
  }

  // Halaman 2: Prasyarat
  function renderPage2() {
    return `
      <div class="page-wrap narrow ${animatePage ? 'anim-box-open' : ''}">
        <div class="page-header">
          <span class="page-kicker">Langkah 2 dari 4 · Prasyarat</span>
          <h1 class="page-title">Persiapkan Jenkins Anda Terlebih Dahulu</h1>
          <p class="page-desc">
            Pastikan tiga hal dasar ini sudah siap di server Jenkins dan repository aplikasi sebelum memakai skrip yang dihasilkan.
          </p>
        </div>

        <div class="prereq-grid">
          <article class="prereq-card">
            <div>
              <div class="prereq-top">
                <span class="prereq-num">01</span>
                <button type="button" class="check-chip" data-prereq="library" aria-pressed="${prereqChecked.library}">
                  ${ICONS.check} ${prereqChecked.library ? 'Siap' : 'Tandai'}
                </button>
              </div>
              <h3>Daftarkan Global Trusted Pipeline Library</h3>
              <p>
                Masuk ke <strong>Manage Jenkins → System → Global Pipeline Libraries</strong>, lalu daftarkan
                repository <code class="mono">shared-library</code> agar bisa dipanggil oleh project mana pun.
              </p>
            </div>
            <div class="kv-clay">
              <span>Name</span><strong>${esc(state.libraryName)}</strong>
              <span>Version</span><strong>${esc(state.libraryVersion)}</strong>
              <span>Retrieval</span><strong>Modern SCM → Git</strong>
            </div>
          </article>

          <article class="prereq-card">
            <div>
              <div class="prereq-top">
                <span class="prereq-num">02</span>
                <button type="button" class="check-chip" data-prereq="agent" aria-pressed="${prereqChecked.agent}">
                  ${ICONS.check} ${prereqChecked.agent ? 'Siap' : 'Tandai'}
                </button>
              </div>
              <h3>Agent Docker &amp; Credentials</h3>
              <p>
                Pastikan Jenkins agent memiliki akses Docker (<code class="mono">/var/run/docker.sock</code>).
                Semua tool build, test, dan scan dijalankan di dalam container.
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
                  ${ICONS.check} ${prereqChecked.rootfile ? 'Siap' : 'Tandai'}
                </button>
              </div>
              <h3>Buat File Jenkinsfile di Root Project</h3>
              <p>
                Siapkan file bernama <code class="mono">Jenkinsfile</code> di root folder repository aplikasi Anda
                (atau tentukan <code class="mono">workDir</code> bila memakai monorepo).
              </p>
            </div>
            <div class="kv-clay">
              <span>Nama File</span><strong>Jenkinsfile</strong>
              <span>Lokasi</span><strong>Root Repository</strong>
              <span>Isi Skrip</span><strong>Di-generate di Langkah 4</strong>
            </div>
          </article>
        </div>

        <div class="wizard-nav">
          <button type="button" class="clay-btn" data-go-page="1">
            ${ICONS.arrowLeft}
            <span>Kembali</span>
          </button>
          <button type="button" class="clay-btn clay-btn-primary" data-go-page="3">
            <span>Lanjut: Pilih Stack</span>
            ${ICONS.arrowRight}
          </button>
        </div>
      </div>
    `;
  }

  // Halaman 3: Pilih Stack & Skala Project
  function renderPage3() {
    return `
      <div class="page-wrap narrow ${animatePage ? 'anim-box-open' : ''}">
        <div class="page-header">
          <span class="page-kicker">Langkah 3 dari 4 · Profil Proyek</span>
          <h1 class="page-title">Pilih Stack &amp; Skala Project Anda</h1>
          <p class="page-desc">
            Pilihan stack menentukan runner dan tool build, sedangkan skala project mengisi rekomendasi tahap CI/CD secara otomatis.
          </p>
        </div>

        <div class="step3-section">
          <h2 class="section-label">1. Stack Aplikasi Utama</h2>
          <div class="grid-3">
            ${Object.values(STACK_DEFINITIONS)
              .map(
                (s) => `
              <button type="button" class="select-card" data-stack="${s.id}" aria-pressed="${state.type === s.id}">
                <div class="select-card-head">
                  <span class="select-icon">${ICONS.boxes}</span>
                  ${state.type === s.id ? `<span style="color:var(--clay-lilac-text)">${ICONS.check}</span>` : ''}
                </div>
                <div>
                  <h3 class="select-title">${esc(s.label)}</h3>
                  <p class="select-desc">${esc(s.tagline)}</p>
                </div>
              </button>`
              )
              .join('')}
          </div>
          <div class="soft-note">
            <strong>Project gabungan / monorepo?</strong> Untuk Laravel + frontend Vite/Node, pilih <strong>Laravel</strong>
            (opsi <code class="mono">withNode</code> tersedia di langkah berikut). Untuk monorepo multi-service, Anda bisa mengatur
            <code class="mono">workDir</code> per service pada halaman generator.
          </div>
        </div>

        <div class="step3-section">
          <h2 class="section-label">2. Rekomendasi Skala Project</h2>
          <div class="grid-3">
            ${Object.values(LEVEL_PRESETS)
              .map(
                (p) => `
              <button type="button" class="select-card" data-level="${p.id}" aria-pressed="${state.level === p.id}">
                <div class="select-card-head">
                  <span class="level-badge">${esc(p.badge)}</span>
                  ${state.level === p.id ? `<span style="color:var(--clay-lilac-text)">${ICONS.check}</span>` : ''}
                </div>
                <div>
                  <h3 class="select-title">${esc(p.label)}</h3>
                  <p class="select-desc">${esc(p.description)}</p>
                </div>
              </button>`
              )
              .join('')}
          </div>
        </div>

        <div class="wizard-nav">
          <button type="button" class="clay-btn" data-go-page="2">
            ${ICONS.arrowLeft}
            <span>Kembali</span>
          </button>
          <button type="button" class="clay-btn clay-btn-primary" data-go-page="4">
            <span>Lanjut: Pilih CI/CD &amp; Generate</span>
            ${ICONS.arrowRight}
          </button>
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
          ${toggleHtml({ path: 'laravel.withNode', checked: state.laravel.withNode, label: 'Build Frontend (withNode)', description: 'Jalankan npm install & npm run build untuk aset Vite/Mix.', badge: 'Fullstack' })}
          ${toggleHtml({ path: 'laravel.lintEnabled', checked: state.laravel.lintEnabled, label: 'Code Style (Laravel Pint)', description: 'Cek kerapian kode PHP.' })}
          ${toggleHtml({ path: 'laravel.staticAnalysisEnabled', checked: state.laravel.staticAnalysisEnabled, label: 'Static Analysis (PHPStan)', description: 'Deteksi error tipe level=max.', badge: 'Enterprise' })}
          ${toggleHtml({ path: 'laravel.testEnabled', checked: state.laravel.testEnabled, label: 'Artisan / PHPUnit Test', description: 'Jalankan unit & feature test.' })}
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
          ${toggleHtml({ path: 'nodejs.lintEnabled', checked: state.nodejs.lintEnabled, label: 'Lint Kode', description: 'Jalankan npm run lint sebelum test.' })}
          ${toggleHtml({ path: 'nodejs.buildEnabled', checked: state.nodejs.buildEnabled, label: 'Build Produksi', description: 'Kompilasi TypeScript / NestJS (npm run build).' })}
          ${toggleHtml({ path: 'nodejs.testEnabled', checked: state.nodejs.testEnabled, label: 'Unit Test', description: 'Jalankan test suite aplikasi.' })}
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
          ${toggleHtml({ path: 'go.lintEnabled', checked: state.go.lintEnabled, label: 'golangci-lint', description: 'Lint statis standar Go.' })}
          ${toggleHtml({ path: 'go.testEnabled', checked: state.go.testEnabled, label: 'Go Test (-race + coverage)', description: 'Jalankan go test ./... dengan race detector.' })}
          ${toggleHtml({ path: 'go.archiveCoverage', checked: state.go.archiveCoverage, label: 'Archive coverage.out', description: 'Simpan laporan coverage ke artifact Jenkins.' })}
          ${toggleHtml({ path: 'go.buildEnabled', checked: state.go.buildEnabled, label: 'Compile Binary (go build)', description: 'Pastikan binary ter-compile sebelum Docker.' })}
        `;
      }

      return `
        <div class="group-stack ${animClass}">
          <div class="grid-2">
            ${textFieldHtml({ id: 'cfg-agent', path: 'agent', label: 'Jenkins Agent Label', value: state.agent, placeholder: 'docker' })}
            ${textFieldHtml({ id: 'cfg-workdir', path: 'workDir', label: 'Monorepo Subfolder (workDir)', value: state.workDir, placeholder: 'kosong = root repo' })}
          </div>
          ${toggleHtml({ path: 'skipCheckout', checked: !state.skipCheckout, label: 'Checkout Kode dari Git', description: 'Ambil source code repository di awal pipeline.' })}
          ${
            !state.skipCheckout
              ? `<div class="grid-2">
                  ${textFieldHtml({ id: 'cfg-branch', path: 'checkout.branch', label: 'Branch Target (opsional)', value: state.checkout.branch, placeholder: 'Sesuai SCM job' })}
                  ${textFieldHtml({ id: 'cfg-gitcred', path: 'checkout.credentialsId', label: 'Git Credentials ID', value: state.checkout.credentialsId, placeholder: 'github-ssh' })}
                </div>`
              : ''
          }
          ${stackFields}
        </div>
      `;
    }

    if (configTab === 'security') {
      return `
        <div class="group-stack ${animClass}">
          ${toggleHtml({ path: 'skipSecurity', checked: !state.skipSecurity, label: 'Aktifkan Stage Security Scan', description: 'Cek secret bocor, kerentanan dependency, dan Trivy CVE pada source code.' })}
          ${
            !state.skipSecurity
              ? `
                ${toggleHtml({ path: 'security.gitleaksEnabled', checked: state.security.gitleaksEnabled, label: 'Cek Secret Bocor (Gitleaks)', description: 'Deteksi token, API key, atau password yang ikut ter-commit.', badge: 'Secret Scan' })}
                ${toggleHtml({ path: 'security.failOnFindings', checked: state.security.failOnFindings, disabled: !state.security.gitleaksEnabled, label: 'Gagalkan Pipeline Jika Ada Kebocoran', description: 'Hentikan build seketika saat Gitleaks menemukan secret.', badge: 'Gate', badgeTone: 'danger' })}
                ${toggleHtml({ path: 'security.useBundledConfig', checked: state.security.useBundledConfig, disabled: !state.security.gitleaksEnabled, label: 'Gunakan gitleaks.toml Bawaan Library', description: 'Pakai allowlist lockfile & test data dari shared-library.' })}
                ${toggleHtml({ path: 'security.dependencyAuditEnabled', checked: state.security.dependencyAuditEnabled, label: 'Audit Kerentanan Dependency', description: 'Jalankan composer audit / npm audit / govulncheck.' })}
                ${toggleHtml({ path: 'security.dependencyAuditFailOnError', checked: state.security.dependencyAuditFailOnError, disabled: !state.security.dependencyAuditEnabled, label: 'Gagalkan Jika Audit Dependency Bermasalah', description: 'Default hanya peringatan; aktifkan untuk strict gate.' })}
                ${
                  state.type === 'nodejs'
                    ? selectFieldHtml({
                        id: 'cfg-auditlevel',
                        path: 'security.auditLevel',
                        label: 'Level Minimum Audit Node.js',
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
                <div class="soft-note" style="margin-top:4px;">
                  <strong>Trivy Source Code Scan (<code class="mono">trivy fs</code>)</strong> — Memindai kode, lockfile, dan konfigurasi repo terhadap CVE Kritis tanpa perlu menunggu build Docker.
                </div>
                ${toggleHtml({ path: 'security.trivyEnabled', checked: state.security.trivyEnabled, label: 'Trivy Code CVE Scan (trivy fs)', description: 'Periksa CVE Kritis pada kode/dependency repository Anda.', badge: 'Trivy FS' })}
                ${
                  state.security.trivyEnabled
                    ? `
                      ${toggleHtml({ path: 'security.trivyFailOnFindings', checked: state.security.trivyFailOnFindings, label: 'Gagalkan Build Jika Kode Ada CVE', description: 'Blokir pipeline bila Trivy FS menemukan kerentanan.', badge: 'CVE Gate', badgeTone: 'danger' })}
                      <div class="grid-2">
                        ${selectFieldHtml({
                          id: 'cfg-trivyfs-sev',
                          path: 'security.trivySeverity',
                          label: 'Severity Target Trivy FS',
                          value: state.security.trivySeverity,
                          options: [
                            { value: 'CRITICAL', label: 'CRITICAL saja (Default)' },
                            { value: 'HIGH,CRITICAL', label: 'HIGH, CRITICAL' },
                            { value: 'MEDIUM,HIGH,CRITICAL', label: 'MEDIUM, HIGH, CRITICAL' },
                          ],
                        })}
                        ${toggleHtml({ path: 'security.trivyIgnoreUnfixed', checked: state.security.trivyIgnoreUnfixed, label: 'Ignore Unfixed CVE', description: 'Abaikan CVE yang belum ada patch.' })}
                      </div>
                      ${toggleHtml({ path: 'security.trivyArchiveReport', checked: state.security.trivyArchiveReport, label: 'Simpan trivy-fs-report.json', description: 'Arsipkan laporan scan kode di Jenkins.' })}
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
          ${toggleHtml({ path: 'skipDocker', checked: !state.skipDocker, label: 'Aktifkan Build & Push Docker Image', description: 'Bangun image container dan kirim ke Docker Hub atau GHCR.' })}
          ${
            state.skipDocker
              ? `<div class="soft-note" style="margin-top:0;">
                  Build Docker sedang dimatikan. Jika ingin cek CVE Kritis langsung di source code tanpa Docker, aktifkan <strong>Trivy Code CVE Scan (trivy fs)</strong> di tab <strong>Keamanan &amp; Trivy</strong>.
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
                  ${textFieldHtml({ id: 'cfg-dimg', path: 'docker.imageName', label: 'Nama Image', value: state.docker.imageName, placeholder: 'my-org/app-name' })}
                  ${textFieldHtml({ id: 'cfg-dtags', path: 'docker.additionalTags', label: 'Additional Tags (pisah koma)', value: state.docker.additionalTags, placeholder: 'latest' })}
                </div>
                ${toggleHtml({ path: 'docker.scanImageEnabled', checked: state.docker.scanImageEnabled, label: 'Trivy Container Image Scan (trivy image)', description: 'Periksa CVE pada OS & library di dalam Docker image sebelum push.', badge: 'Trivy Image' })}
                ${
                  state.docker.scanImageEnabled
                    ? `
                      ${toggleHtml({ path: 'docker.scanFailOnFindings', checked: state.docker.scanFailOnFindings, label: 'Gagalkan Push & Deploy Jika Image Ada CVE', description: 'Blokir push ke registry jika ditemukan CVE.', badge: 'CVE Gate', badgeTone: 'danger' })}
                      <div class="grid-2">
                        ${selectFieldHtml({
                          id: 'cfg-sev',
                          path: 'docker.scanSeverity',
                          label: 'Severity Target Trivy Image',
                          value: state.docker.scanSeverity,
                          options: [
                            { value: 'CRITICAL', label: 'CRITICAL saja' },
                            { value: 'HIGH,CRITICAL', label: 'HIGH, CRITICAL' },
                            { value: 'MEDIUM,HIGH,CRITICAL', label: 'MEDIUM, HIGH, CRITICAL' },
                          ],
                        })}
                        ${toggleHtml({ path: 'docker.scanIgnoreUnfixed', checked: state.docker.scanIgnoreUnfixed, label: 'Ignore Unfixed CVE', description: 'Abaikan celah tanpa patch.' })}
                      </div>
                      ${toggleHtml({ path: 'docker.scanArchiveReport', checked: state.docker.scanArchiveReport, label: 'Simpan trivy-report.json', description: 'Arsipkan hasil scan image di Jenkins.' })}
                    `
                    : ''
                }
                ${toggleHtml({ path: 'docker.lintDockerfileEnabled', checked: state.docker.lintDockerfileEnabled, label: 'Lint Dockerfile (Hadolint)', description: 'Cek best-practice Dockerfile sebelum build.' })}
                ${toggleHtml({ path: 'docker.push', checked: state.docker.push, label: 'Push ke Registry', description: 'Upload image setelah lolos Trivy.' })}
                ${toggleHtml({ path: 'docker.buildx', checked: state.docker.buildx, label: 'Docker Buildx Multi-Platform', description: 'Build multi-architecture (amd64 & arm64).' })}
                ${state.docker.buildx ? textFieldHtml({ id: 'cfg-plat', path: 'docker.platform', label: 'Target Platform', value: state.docker.platform, placeholder: 'linux/amd64,linux/arm64' }) : ''}
              `
          }
        </div>
      `;
    }

    return `
      <div class="group-stack ${animClass}">
        ${toggleHtml({ path: 'deploy.enabled', checked: state.deploy.enabled, label: 'Aktifkan Stage Deploy (CD)', description: 'Jalankan deployment otomatis setelah build & scan lolos.' })}
        ${
          state.deploy.enabled
            ? `
              ${selectFieldHtml({
                id: 'cfg-dstrat',
                path: 'deploy.strategy',
                label: 'Strategi Deploy',
                value: state.deploy.strategy,
                options: [
                  { value: 'ssh-compose', label: 'SSH + Docker Compose' },
                  { value: 'ssh-command', label: 'SSH Custom Command' },
                  { value: 'webhook', label: 'Webhook (Coolify/Portainer/dll)' },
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
              ${textFieldHtml({ id: 'cfg-dhc', path: 'deploy.healthCheckUrl', label: 'Health Check URL (opsional)', value: state.deploy.healthCheckUrl, placeholder: 'https://api.example.com/health' })}
            `
            : ''
        }

        ${toggleHtml({ path: 'notifications.enabled', checked: state.notifications.enabled, label: 'Kirim Notifikasi Build', description: 'Beritahu tim saat pipeline sukses atau gagal.' })}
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
    const flow = getPipelineFlowSteps(state);
    const warnings = getValidationWarnings(state);
    const credentials = getRequiredCredentials(state);
    const code = getActiveCode();
    const lines = code.split('\n');
    const tabMeta = OUTPUT_TABS.find((t) => t.id === outputTab) || OUTPUT_TABS[0];
    const hasManualEdit = typeof manualEdits[outputTab] === 'string';

    return `
      <div class="flow-strip" aria-label="Urutan stage aktif">
        ${flow
          .map(
            (s) =>
              `<span class="flow-chip ${!s.active ? 'off' : s.gate ? 'gate' : ''}">${esc(s.label)}</span>`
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
        <div class="out-tabs" role="tablist" aria-label="Pilih output file">
          ${OUTPUT_TABS.map(
            (t) => `
            <button type="button" class="out-tab" role="tab" aria-selected="${outputTab === t.id}" data-out-tab="${t.id}">
              ${esc(t.label)}
            </button>`
          ).join('')}
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          <button type="button" class="clay-btn ${editMode ? 'clay-btn-mint' : ''}" id="toggle-edit-btn" style="min-height:38px;padding:6px 12px;">
            ${ICONS.edit} <span>${editMode ? 'Selesai Edit' : 'Edit Manual'}</span>
          </button>
          <button type="button" class="clay-btn" id="copy-btn" style="min-height:38px;padding:6px 12px;">
            ${isCopied ? `${ICONS.check} <span>Tersalin</span>` : `${ICONS.copy} <span>Copy</span>`}
          </button>
          <button type="button" class="clay-btn clay-btn-primary" id="download-btn" style="min-height:38px;padding:6px 12px;">
            ${ICONS.download} <span>Download</span>
          </button>
        </div>
      </div>

      <span class="sr-only" aria-live="polite">${isCopied ? `Kode ${tabMeta.filename} disalin ke clipboard` : ''}</span>

      <div class="code-frame">
        <div class="code-bar">
          <span>${esc(tabMeta.filename)} ${hasManualEdit ? '· Diedit Manual' : ''}</span>
          <div style="display:flex;align-items:center;gap:10px;">
            ${hasManualEdit ? '<button type="button" id="sync-auto-btn" class="out-tab" style="min-height:28px;padding:2px 8px;">Sync Ulang</button>' : ''}
            <span>${lines.length} baris</span>
          </div>
        </div>
        ${
          editMode
            ? `<textarea id="manual-code-editor" class="code-editor pane-scroll" spellcheck="false" aria-label="Editor manual ${esc(tabMeta.filename)}">${esc(code)}</textarea>`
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

      ${
        credentials.length > 0
          ? `<div class="soft-note" style="margin-top:0;">
              <strong>Credentials Jenkins dibutuhkan:</strong>
              ${credentials.map((c) => `<code class="mono">${esc(c.id)}</code>`).join(' · ')}
            </div>`
          : ''
      }
    `;
  }

  // Halaman 4: Split 2 Kolom dengan scroll terpisah & pas di layar
  function renderPage4() {
    const stackLabel = STACK_DEFINITIONS[state.type]?.label || state.type;
    const levelLabel = LEVEL_PRESETS[state.level]?.label || state.level;

    return `
      <div class="page-wrap">
        <div class="p4-bar">
          <div class="p4-bar-left">
            <button type="button" class="clay-btn" data-go-page="3" style="min-height:40px;padding:7px 14px;">
              ${ICONS.arrowLeft}
              <span>Kembali</span>
            </button>
            <div>
              <h1 class="p4-title">Pilih Tahap CI/CD &amp; Salin Jenkinsfile</h1>
            </div>
            <span class="page-kicker" style="margin:0;">${esc(stackLabel)} · ${esc(levelLabel)}${isCustomized ? ' (Custom)' : ''}</span>
          </div>
          <button type="button" class="clay-btn" id="reset-btn" style="min-height:40px;padding:7px 14px;">Reset Default</button>
        </div>

        <div class="split-layout">
          <section class="config-panel pane-scroll ${animatePage ? 'anim-split-left' : ''}" id="left-config-panel" aria-label="Pengaturan pipeline CI/CD">
            <div class="cat-tabs" role="tablist" aria-label="Kategori konfigurasi">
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
                  <span>${esc(tab.label)}</span>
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

  function renderApp() {
    const leftScroll = document.getElementById('left-config-panel')?.scrollTop || 0;
    const rightScroll = document.getElementById('right-output-panel')?.scrollTop || 0;

    const root = document.getElementById('app');
    let pageHtml = '';
    if (currentPage === 1) pageHtml = renderPage1();
    else if (currentPage === 2) pageHtml = renderPage2();
    else if (currentPage === 3) pageHtml = renderPage3();
    else pageHtml = renderPage4();

    animatePage = false;
    animateTab = false;

    root.innerHTML = `
      <div class="app-shell">
        ${renderHeader()}
        <main class="stage-main">
          <div class="container">${pageHtml}</div>
        </main>
        <footer class="footer">
          <div class="container">
            100% Static Client-Side · Zero npm dependencies · Powered by shared-library
          </div>
        </footer>
      </div>
    `;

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

  document.addEventListener('click', (e) => {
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
        bar.textContent = `${meta.filename} · Diedit Manual`;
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
