(function (globalScope) {
  const STACK_DEFINITIONS = {
    laravel: {
      id: 'laravel',
      label: 'Laravel / PHP',
      shortLabel: 'Laravel',
      tagline: 'Composer + Pint + PHPStan + Artisan Test (+ opsional Vite/Node)',
      defaultImageName: 'my-org/laravel-app',
    },
    nodejs: {
      id: 'nodejs',
      label: 'Node.js',
      shortLabel: 'Node.js',
      tagline: 'NestJS / Express dengan npm, yarn, atau pnpm',
      defaultImageName: 'my-org/node-api',
    },
    go: {
      id: 'go',
      label: 'Go (Fiber)',
      shortLabel: 'Go',
      tagline: 'Go modules + golangci-lint + go test -race + build binary',
      defaultImageName: 'my-org/fiber-api',
    },
  };

  const LEVEL_PRESETS = {
    mvp: {
      id: 'mvp',
      label: 'Sederhana / MVP',
      badge: 'Level 1 · Fast CI',
      description:
        'Cocok untuk prototype, tugas, atau API kecil. Fokus di lint, unit test, dan cek secret bocor tanpa menunggu build Docker.',
      highlights: [
        'Lint & Unit Test aktif',
        'Gitleaks secret scan aktif (warning mode)',
        'Dependency audit aktif (non-blocking)',
        'Docker & Deploy dimatikan agar eksekusi cepat',
      ],
    },
    standard: {
      id: 'standard',
      label: 'Menengah / Tim',
      badge: 'Level 2 · Standard CI/CD',
      description:
        'Ideal untuk aplikasi tim yang sudah deploy dengan container. Menambahkan strict Gitleaks, build produksi, serta Docker Build & Push.',
      highlights: [
        'Semua cek dasar + build produksi',
        'Gitleaks strict (gagalkan build jika ada secret bocor)',
        'Docker Build & Push ke Docker Hub / GHCR',
        'Tag otomatis Git SHA + tag latest',
      ],
    },
    enterprise: {
      id: 'enterprise',
      label: 'Skala Besar / Enterprise',
      badge: 'Level 3 · Full DevSecOps',
      description:
        'Untuk layanan produksi kritis. Mengaktifkan Static Analysis ketat, Hadolint, Trivy CVE Gate (gagalkan push/deploy jika ada CVE Critical), serta Buildx multi-arch.',
      highlights: [
        'Static Analysis ketat & archive coverage/report',
        'Dependency Audit strict (failOnError: true)',
        'Hadolint Dockerfile lint + Trivy CVE Critical Gate',
        'Docker Buildx multi-platform (amd64 + arm64)',
      ],
    },
  };

  const CONFIG_DEFAULTS = {
    libraryName: 'shared-library',
    libraryVersion: 'main',
    type: 'nodejs',
    agent: 'docker',
    workDir: '',
    skipCheckout: false,
    checkout: {
      branch: '',
      credentialsId: '',
    },
    laravel: {
      phpImage: 'php:8.4-cli',
      withNode: false,
      lintEnabled: true,
      staticAnalysisEnabled: false,
      testEnabled: true,
      testCmd: 'php artisan key:generate --env=testing && php artisan test',
    },
    nodejs: {
      nodeImage: 'node:20-alpine',
      packageManager: 'npm',
      lintEnabled: true,
      buildEnabled: false,
      testEnabled: true,
      testCmd: 'npm test',
    },
    go: {
      goImage: 'golang:1.23-alpine',
      lintEnabled: true,
      testEnabled: true,
      archiveCoverage: false,
      buildEnabled: false,
      buildOutput: 'bin/app',
    },
    skipSecurity: false,
    security: {
      failOnFindings: true,
      gitleaksEnabled: true,
      useBundledConfig: true,
      dependencyAuditEnabled: true,
      dependencyAuditFailOnError: false,
      auditLevel: 'high',
      trivyEnabled: false,
      trivySeverity: 'CRITICAL',
      trivyIgnoreUnfixed: true,
      trivyFailOnFindings: true,
      trivyArchiveReport: false,
    },
    skipDocker: false,
    docker: {
      registry: 'ghcr.io',
      credentialsId: 'ghcr-creds',
      imageName: 'my-org/node-api',
      additionalTags: 'latest',
      dockerfile: 'Dockerfile',
      context: '.',
      push: true,
      buildx: false,
      platform: 'linux/amd64,linux/arm64',
      pullBaseImage: false,
      lintDockerfileEnabled: false,
      lintDockerfileFailOnError: false,
      scanImageEnabled: false,
      scanSeverity: 'CRITICAL',
      scanIgnoreUnfixed: true,
      scanFailOnFindings: true,
      scanArchiveReport: false,
    },
    deploy: {
      enabled: false,
      strategy: 'ssh-compose',
      host: '',
      port: 22,
      user: 'deploy',
      credentialsId: 'prod-ssh-key',
      remoteDir: '/opt/app',
      composeFile: 'docker-compose.yml',
      service: '',
      command: '',
      webhookUrl: '',
      healthCheckUrl: '',
    },
    notifications: {
      enabled: false,
      provider: 'slack',
      credentialsId: 'slack-webhook-url',
      onSuccess: true,
      onFailure: true,
    },
  };

  function buildPresetState(stack, level, prev = {}) {
    const baseImageName = STACK_DEFINITIONS[stack]?.defaultImageName || 'my-org/app';
    const next = {
      ...CONFIG_DEFAULTS,
      libraryName: prev.libraryName || CONFIG_DEFAULTS.libraryName,
      libraryVersion: prev.libraryVersion || CONFIG_DEFAULTS.libraryVersion,
      agent: prev.agent !== undefined ? prev.agent : 'docker',
      workDir: prev.workDir || '',
      type: stack,
      level,
      checkout: { ...CONFIG_DEFAULTS.checkout },
      laravel: { ...CONFIG_DEFAULTS.laravel },
      nodejs: { ...CONFIG_DEFAULTS.nodejs },
      go: { ...CONFIG_DEFAULTS.go },
      security: { ...CONFIG_DEFAULTS.security },
      docker: { ...CONFIG_DEFAULTS.docker, imageName: baseImageName },
      deploy: { ...CONFIG_DEFAULTS.deploy },
      notifications: { ...CONFIG_DEFAULTS.notifications },
    };

    if (level === 'mvp') {
      next.skipSecurity = false;
      next.security.failOnFindings = false;
      next.security.gitleaksEnabled = true;
      next.security.dependencyAuditEnabled = true;
      next.security.dependencyAuditFailOnError = false;
      next.skipDocker = true;
      next.deploy.enabled = false;
      next.notifications.enabled = false;
    } else if (level === 'standard') {
      next.skipSecurity = false;
      next.security.failOnFindings = true;
      next.security.gitleaksEnabled = true;
      next.security.dependencyAuditEnabled = true;
      next.security.dependencyAuditFailOnError = false;

      next.laravel.withNode = stack === 'laravel';
      next.nodejs.buildEnabled = true;
      next.go.buildEnabled = true;

      next.skipDocker = false;
      next.docker.scanImageEnabled = false;
      next.docker.lintDockerfileEnabled = false;
      next.docker.buildx = false;
    } else if (level === 'enterprise') {
      next.skipSecurity = false;
      next.security.failOnFindings = true;
      next.security.gitleaksEnabled = true;
      next.security.useBundledConfig = true;
      next.security.dependencyAuditEnabled = true;
      next.security.dependencyAuditFailOnError = true;
      next.security.auditLevel = 'critical';
      next.security.trivyEnabled = true;
      next.security.trivySeverity = 'CRITICAL';
      next.security.trivyFailOnFindings = true;
      next.security.trivyArchiveReport = true;

      next.laravel.withNode = true;
      next.laravel.staticAnalysisEnabled = true;
      next.nodejs.buildEnabled = true;
      next.go.buildEnabled = true;
      next.go.archiveCoverage = true;

      next.skipDocker = false;
      next.docker.pullBaseImage = true;
      next.docker.lintDockerfileEnabled = true;
      next.docker.lintDockerfileFailOnError = true;
      next.docker.scanImageEnabled = true;
      next.docker.scanSeverity = 'CRITICAL';
      next.docker.scanIgnoreUnfixed = true;
      next.docker.scanFailOnFindings = true;
      next.docker.scanArchiveReport = true;
      next.docker.buildx = true;
      next.docker.platform = 'linux/amd64,linux/arm64';

      next.notifications.enabled = true;
    }

    return next;
  }

  const api = { STACK_DEFINITIONS, LEVEL_PRESETS, CONFIG_DEFAULTS, buildPresetState };
  globalScope.JenkinsPresets = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
