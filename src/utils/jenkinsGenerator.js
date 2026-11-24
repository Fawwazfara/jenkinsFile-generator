(function (globalScope) {
  function q(value) {
    return `'${String(value ?? '').replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
  }

  function formatGroovyMap(entries, indent = 4) {
    const pad = ' '.repeat(indent);
    if (!entries.length) return '[:]';
    const lines = entries.map(([k, v]) => `${pad}${k}: ${v}`);
    return `[\n${lines.join(',\n')}\n${' '.repeat(Math.max(0, indent - 4))}]`;
  }

  function formatInlineMap(entries) {
    return `[ ${entries.map(([k, v]) => `${k}: ${v}`).join(', ')} ]`;
  }

  function parseTags(raw) {
    return String(raw || '')
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
  }

  function buildCheckoutEntries(state) {
    const entries = [];
    if (state.checkout.branch.trim()) entries.push(['branch', q(state.checkout.branch.trim())]);
    if (state.checkout.credentialsId.trim()) entries.push(['credentialsId', q(state.checkout.credentialsId.trim())]);
    return entries;
  }

  function buildStackEntries(state) {
    const entries = [];
    if (state.type === 'laravel') {
      const l = state.laravel;
      if (l.phpImage !== 'php:8.4-cli') entries.push(['phpImage', q(l.phpImage)]);
      if (l.withNode) entries.push(['withNode', 'true']);
      if (!l.lintEnabled) entries.push(['lint', '[ enabled: false ]']);
      if (l.staticAnalysisEnabled) entries.push(['staticAnalysis', '[ enabled: true ]']);
      if (!l.testEnabled) {
        entries.push(['test', '[ enabled: false ]']);
      } else if (l.testCmd.trim() && l.testCmd.trim() !== 'php artisan key:generate --env=testing && php artisan test') {
        entries.push(['test', formatInlineMap([['cmd', q(l.testCmd.trim())]])]);
      }
    } else if (state.type === 'nodejs') {
      const n = state.nodejs;
      if (n.nodeImage !== 'node:20-alpine') entries.push(['nodeImage', q(n.nodeImage)]);
      if (n.packageManager !== 'npm') entries.push(['packageManager', q(n.packageManager)]);
      if (!n.lintEnabled) entries.push(['lint', '[ enabled: false ]']);
      if (n.buildEnabled) entries.push(['build', '[ enabled: true ]']);
      if (!n.testEnabled) {
        entries.push(['test', '[ enabled: false ]']);
      } else if (n.testCmd.trim() && n.testCmd.trim() !== 'npm test') {
        entries.push(['test', formatInlineMap([['cmd', q(n.testCmd.trim())]])]);
      }
    } else if (state.type === 'go') {
      const g = state.go;
      if (g.goImage !== 'golang:1.23-alpine') entries.push(['goImage', q(g.goImage)]);
      if (!g.lintEnabled) entries.push(['lint', '[ enabled: false ]']);
      if (!g.testEnabled) entries.push(['test', '[ enabled: false ]']);
      if (g.archiveCoverage) entries.push(['archiveCoverage', 'true']);
      if (g.buildEnabled) {
        const bEntries = [['enabled', 'true']];
        if (g.buildOutput.trim() && g.buildOutput.trim() !== 'bin/app') {
          bEntries.push(['output', q(g.buildOutput.trim())]);
        }
        entries.push(['build', formatInlineMap(bEntries)]);
      }
    }
    return entries;
  }

  function buildSecurityEntries(state, includeType = false) {
    const s = state.security;
    const entries = [];
    if (includeType) entries.push(['type', q(state.type)]);
    if (!s.failOnFindings) entries.push(['failOnFindings', 'false']);

    const glEntries = [];
    if (!s.gitleaksEnabled) {
      glEntries.push(['enabled', 'false']);
    } else if (s.useBundledConfig) {
      glEntries.push(['useBundledConfig', 'true']);
    }
    if (glEntries.length) entries.push(['gitleaks', formatInlineMap(glEntries)]);

    const daEntries = [];
    if (!s.dependencyAuditEnabled) {
      daEntries.push(['enabled', 'false']);
    } else {
      if (s.dependencyAuditFailOnError) daEntries.push(['failOnError', 'true']);
      if (state.type === 'nodejs' && s.auditLevel && s.auditLevel !== 'high') {
        daEntries.push(['level', q(s.auditLevel)]);
      }
    }
    if (daEntries.length) entries.push(['dependencyAudit', formatInlineMap(daEntries)]);

    if (s.trivyEnabled) {
      const tvEntries = [['enabled', 'true']];
      if (s.trivySeverity && s.trivySeverity !== 'CRITICAL') tvEntries.push(['severity', q(s.trivySeverity)]);
      if (s.trivyIgnoreUnfixed) tvEntries.push(['ignoreUnfixed', 'true']);
      if (!s.trivyFailOnFindings) tvEntries.push(['failOnFindings', 'false']);
      if (s.trivyArchiveReport) tvEntries.push(['archiveReport', 'true']);
      entries.push(['trivy', formatInlineMap(tvEntries)]);
    }

    return entries;
  }

  function buildDockerEntries(state) {
    const d = state.docker;
    const entries = [];
    if (d.registry.trim()) entries.push(['registry', q(d.registry.trim())]);
    if (d.credentialsId.trim()) entries.push(['credentialsId', q(d.credentialsId.trim())]);
    if (d.imageName.trim()) entries.push(['imageName', q(d.imageName.trim())]);

    const tags = parseTags(d.additionalTags);
    if (tags.length) entries.push(['additionalTags', `[${tags.map(q).join(', ')}]`]);
    if (d.dockerfile.trim() && d.dockerfile.trim() !== 'Dockerfile') entries.push(['dockerfile', q(d.dockerfile.trim())]);
    if (d.context.trim() && d.context.trim() !== '.') entries.push(['context', q(d.context.trim())]);
    if (!d.push) entries.push(['push', 'false']);
    if (d.pullBaseImage) entries.push(['pullBaseImage', 'true']);
    if (d.buildx) {
      entries.push(['buildx', 'true']);
      if (d.platform.trim()) entries.push(['platform', q(d.platform.trim())]);
    }
    if (d.lintDockerfileEnabled) {
      const lintEntries = [['enabled', 'true']];
      if (d.lintDockerfileFailOnError) lintEntries.push(['failOnError', 'true']);
      entries.push(['lintDockerfile', formatInlineMap(lintEntries)]);
    }
    if (d.scanImageEnabled) {
      const scanEntries = [['enabled', 'true']];
      if (d.scanSeverity && d.scanSeverity !== 'HIGH,CRITICAL') scanEntries.push(['severity', q(d.scanSeverity)]);
      if (d.scanIgnoreUnfixed) scanEntries.push(['ignoreUnfixed', 'true']);
      if (!d.scanFailOnFindings) scanEntries.push(['failOnFindings', 'false']);
      if (d.scanArchiveReport) scanEntries.push(['archiveReport', 'true']);
      entries.push(['scanImage', formatInlineMap(scanEntries)]);
    }
    return entries;
  }

  function buildDeployEntries(state) {
    const dep = state.deploy;
    if (!dep.enabled) return [];
    const entries = [
      ['enabled', 'true'],
      ['strategy', q(dep.strategy)],
    ];
    if (dep.strategy === 'webhook') {
      if (dep.webhookUrl.trim()) entries.push(['webhookUrl', q(dep.webhookUrl.trim())]);
      if (dep.credentialsId.trim()) entries.push(['credentialsId', q(dep.credentialsId.trim())]);
    } else {
      if (dep.host.trim()) entries.push(['host', q(dep.host.trim())]);
      if (dep.user.trim() && dep.user.trim() !== 'deploy') entries.push(['user', q(dep.user.trim())]);
      if (Number(dep.port) && Number(dep.port) !== 22) entries.push(['port', String(Number(dep.port))]);
      if (dep.credentialsId.trim()) entries.push(['credentialsId', q(dep.credentialsId.trim())]);
      if (dep.strategy === 'ssh-compose') {
        if (dep.remoteDir.trim() && dep.remoteDir.trim() !== '/opt/app') entries.push(['remoteDir', q(dep.remoteDir.trim())]);
        if (dep.composeFile.trim() && dep.composeFile.trim() !== 'docker-compose.yml') entries.push(['composeFile', q(dep.composeFile.trim())]);
        if (dep.service.trim()) entries.push(['service', q(dep.service.trim())]);
      } else if (dep.strategy === 'ssh-command' && dep.command.trim()) {
        entries.push(['command', q(dep.command.trim())]);
      }
    }
    if (dep.healthCheckUrl.trim()) entries.push(['healthCheckUrl', q(dep.healthCheckUrl.trim())]);
    return entries;
  }

  function buildNotificationEntries(state) {
    const n = state.notifications;
    if (!n.enabled) return [];
    const entries = [
      ['enabled', 'true'],
      ['provider', q(n.provider)],
    ];
    if (n.credentialsId.trim()) entries.push(['credentialsId', q(n.credentialsId.trim())]);
    if (!n.onSuccess) entries.push(['onSuccess', 'false']);
    if (!n.onFailure) entries.push(['onFailure', 'false']);
    return entries;
  }

  function generateSimpleJenkinsfile(state) {
    const libRef = `${state.libraryName.trim() || 'shared-library'}@${state.libraryVersion.trim() || 'main'}`;
    const args = [['type', q(state.type)]];

    if (state.agent.trim()) args.push(['agent', q(state.agent.trim())]);
    if (state.workDir.trim()) args.push(['workDir', q(state.workDir.trim())]);

    if (state.skipCheckout) {
      args.push(['skipCheckout', 'true']);
    } else {
      const checkoutEntries = buildCheckoutEntries(state);
      if (checkoutEntries.length) args.push(['checkout', formatInlineMap(checkoutEntries)]);
    }

    const stackEntries = buildStackEntries(state);
    if (stackEntries.length) args.push([state.type, formatGroovyMap(stackEntries, 8)]);

    if (state.skipSecurity) {
      args.push(['skipSecurity', 'true']);
    } else {
      const secEntries = buildSecurityEntries(state, false);
      if (secEntries.length) args.push(['security', formatGroovyMap(secEntries, 8)]);
    }

    if (state.skipDocker) {
      args.push(['skipDocker', 'true']);
    } else {
      const dockerEntries = buildDockerEntries(state);
      if (dockerEntries.length) args.push(['docker', formatGroovyMap(dockerEntries, 8)]);
    }

    const deployEntries = buildDeployEntries(state);
    if (deployEntries.length) args.push(['deploy', formatGroovyMap(deployEntries, 8)]);

    const notifyEntries = buildNotificationEntries(state);
    if (notifyEntries.length) args.push(['notifications', formatGroovyMap(notifyEntries, 8)]);

    const body = args.map(([k, v]) => `    ${k}: ${v}`).join(',\n');
    return `@Library(${q(libRef)}) _\n\nappPipeline(\n${body}\n)\n`;
  }

  function generateModularJenkinsfile(state) {
    const libRef = `${state.libraryName.trim() || 'shared-library'}@${state.libraryVersion.trim() || 'main'}`;
    const agentExpr = state.agent.trim() ? `{ label ${q(state.agent.trim())} }` : 'any';
    const workDir = state.workDir.trim();
    const buildStepName = state.type === 'laravel' ? 'buildLaravel' : state.type === 'go' ? 'buildGo' : 'buildNodeJS';

    const stages = [];

    if (!state.skipCheckout) {
      const checkoutEntries = buildCheckoutEntries(state);
      const argStr = checkoutEntries.length ? formatInlineMap(checkoutEntries).slice(1, -1).trim() : '';
      stages.push(`        stage('Checkout') {\n            steps {\n                script {\n                    checkoutCode(${argStr})\n                }\n            }\n        }`);
    }

    const stackEntries = buildStackEntries(state);
    if (workDir) stackEntries.unshift(['workDir', q(workDir)]);
    const stackArgStr = stackEntries.length
      ? `\n                        ${stackEntries.map(([k, v]) => `${k}: ${v}`).join(',\n                        ')}\n                    `
      : '';
    stages.push(`        stage('Build & Test') {\n            steps {\n                script {\n                    ${buildStepName}(${stackArgStr})\n                }\n            }\n        }`);

    if (!state.skipSecurity) {
      const secEntries = buildSecurityEntries(state, true);
      if (workDir) secEntries.push(['workDir', q(workDir)]);
      const secArgStr = secEntries.map(([k, v]) => `${k}: ${v}`).join(',\n                        ');
      stages.push(`        stage('Security Scan') {\n            steps {\n                script {\n                    securityScan(\n                        ${secArgStr}\n                    )\n                }\n            }\n        }`);
    }

    if (!state.skipDocker) {
      const dockerEntries = buildDockerEntries(state);
      if (workDir) dockerEntries.unshift(['workDir', q(workDir)]);
      const dockerArgStr = dockerEntries.map(([k, v]) => `${k}: ${v}`).join(',\n                        ');
      stages.push(`        stage('Docker Build & Push') {\n            steps {\n                script {\n                    pushedImages = dockerBuildPush(\n                        ${dockerArgStr}\n                    )\n                }\n            }\n        }`);
    }

    if (state.deploy.enabled) {
      const deployEntries = buildDeployEntries(state);
      if (!state.skipDocker) {
        deployEntries.push(['image', "pushedImages ? pushedImages.first() : ''"]);
      }
      const deployArgStr = deployEntries.map(([k, v]) => `${k}: ${v}`).join(',\n                        ');
      stages.push(`        stage('Deploy') {\n            steps {\n                script {\n                    deployApp(\n                        ${deployArgStr}\n                    )\n                }\n            }\n        }`);
    }

    let postBlock = '';
    if (state.notifications.enabled) {
      const nEntries = buildNotificationEntries(state);
      const baseNotify = nEntries.map(([k, v]) => `${k}: ${v}`).join(', ');
      postBlock = `\n    post {\n        success {\n            script {\n                notifyBuild(${baseNotify}, status: 'SUCCESS')\n            }\n        }\n        failure {\n            script {\n                notifyBuild(${baseNotify}, status: 'FAILURE')\n            }\n        }\n    }`;
    }

    return `@Library(${q(libRef)}) _

pipeline {
    agent ${agentExpr}
    stages {
${stages.join('\n')}
    }${postBlock}
}
`;
  }

  function getPipelineFlowSteps(state) {
    const steps = [];
    steps.push({ id: 'checkout', label: 'Checkout', active: !state.skipCheckout });

    const stackLabel = state.type === 'laravel' ? 'Laravel Build/Test' : state.type === 'go' ? 'Go Build/Test' : 'Node Build/Test';
    steps.push({ id: 'build', label: stackLabel, active: true });

    steps.push({
      id: 'gitleaks',
      label: 'Gitleaks',
      active: !state.skipSecurity && state.security.gitleaksEnabled,
      gate: !state.skipSecurity && state.security.gitleaksEnabled && state.security.failOnFindings,
    });
    steps.push({
      id: 'audit',
      label: 'Dep Audit',
      active: !state.skipSecurity && state.security.dependencyAuditEnabled,
      gate: !state.skipSecurity && state.security.dependencyAuditEnabled && state.security.dependencyAuditFailOnError,
    });
    if (!state.skipSecurity && state.security.trivyEnabled) {
      steps.push({
        id: 'trivy-fs',
        label: `Trivy Code (${state.security.trivySeverity})`,
        active: true,
        gate: state.security.trivyFailOnFindings,
      });
    }

    if (!state.skipDocker) {
      if (state.docker.lintDockerfileEnabled) {
        steps.push({
          id: 'hadolint',
          label: 'Hadolint',
          active: true,
          gate: state.docker.lintDockerfileFailOnError,
        });
      }
      steps.push({ id: 'docker-build', label: state.docker.buildx ? 'Docker Buildx' : 'Docker Build', active: true });
      if (state.docker.scanImageEnabled) {
        steps.push({
          id: 'trivy',
          label: `Trivy (${state.docker.scanSeverity})`,
          active: true,
          gate: state.docker.scanFailOnFindings,
        });
      }
      if (state.docker.push) {
        steps.push({ id: 'push', label: 'Registry Push', active: true });
      }
    }

    if (state.deploy.enabled) {
      steps.push({ id: 'deploy', label: `Deploy (${state.deploy.strategy})`, active: true });
    }

    if (state.notifications.enabled) {
      steps.push({ id: 'notify', label: `Notify (${state.notifications.provider})`, active: true });
    }

    return steps;
  }

  function getRequiredCredentials(state) {
    const creds = [];
    if (!state.skipCheckout && state.checkout.credentialsId.trim()) {
      creds.push({
        id: state.checkout.credentialsId.trim(),
        type: 'SSH / Username-Password',
        purpose: 'Akses clone repository Git',
      });
    }
    if (!state.skipDocker && state.docker.push) {
      creds.push({
        id: state.docker.credentialsId.trim() || 'docker-registry-creds',
        type: 'Username with password',
        purpose: state.docker.registry.includes('ghcr.io')
          ? 'Push ke GHCR (GitHub Username + PAT scope write:packages)'
          : `Push image ke ${state.docker.registry || 'docker.io'}`,
      });
    }
    if (state.deploy.enabled) {
      creds.push({
        id: state.deploy.credentialsId.trim() || '(Belum diisi)',
        type: state.deploy.strategy === 'webhook' ? 'Secret text (opsional)' : 'SSH Username with private key',
        purpose: `Deploy (${state.deploy.strategy})`,
        missing: state.deploy.strategy !== 'webhook' && !state.deploy.credentialsId.trim(),
      });
    }
    if (state.notifications.enabled) {
      creds.push({
        id: state.notifications.credentialsId.trim() || '(Belum diisi)',
        type: 'Secret text',
        purpose: `Webhook URL notifikasi ${state.notifications.provider}`,
        missing: !state.notifications.credentialsId.trim(),
      });
    }
    return creds;
  }

  function getValidationWarnings(state) {
    const warnings = [];
    if (!state.skipDocker && state.docker.push && !state.docker.imageName.trim()) {
      warnings.push({
        field: 'docker.imageName',
        message: 'Image Name kosong — pipeline akan menurunkannya dari nama repo/job Jenkins.',
        severity: 'info',
      });
    }
    if (state.deploy.enabled) {
      if (state.deploy.strategy === 'webhook' && !state.deploy.webhookUrl.trim()) {
        warnings.push({
          field: 'deploy.webhookUrl',
          message: 'Deploy strategy webhook aktif, tapi Webhook URL belum diisi.',
          severity: 'error',
        });
      }
      if (state.deploy.strategy !== 'webhook' && !state.deploy.host.trim()) {
        warnings.push({
          field: 'deploy.host',
          message: 'Deploy SSH aktif, tapi Host/IP server tujuan belum diisi.',
          severity: 'error',
        });
      }
      if (state.deploy.strategy === 'ssh-command' && !state.deploy.command.trim()) {
        warnings.push({
          field: 'deploy.command',
          message: 'Strategy ssh-command membutuhkan perintah deploy.',
          severity: 'error',
        });
      }
    }
    if (!state.skipDocker && state.docker.scanImageEnabled && state.docker.buildx && state.docker.platform.includes(',')) {
      warnings.push({
        field: 'docker.buildx',
        message: 'Buildx multi-platform otomatis push manifest sebelum Trivy scan remote berjalan.',
        severity: 'info',
      });
    }
    return warnings;
  }

  const api = {
    generateSimpleJenkinsfile,
    generateModularJenkinsfile,
    getPipelineFlowSteps,
    getRequiredCredentials,
    getValidationWarnings,
  };
  globalScope.JenkinsGenerator = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
