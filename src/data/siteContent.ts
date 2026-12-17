export type LocaleCode = 'EN' | 'DE' | 'FR' | 'JA';

export interface LocaleStrings {
  announcementPrefix: string;
  announcementBody: string;
  announcementAction: string;
  navSolutions: string;
  navPricing: string;
  navEnterprise: string;
  contactUs: string;
  ourPreviousWorks: string;
  heroPill: string;
  heroLine1: string;
  heroLine2: string;
  heroLine3: string;
  heroPrimaryCta: string;
  scrollCue: string;
}

export const LOCALE_MAP: Record<LocaleCode, LocaleStrings> = {
  EN: {
    announcementPrefix: 'New:',
    announcementBody: 'Celestriyal 4.0 and Orchestrator are now available',
    announcementAction: 'Read post',
    navSolutions: 'Solutions',
    navPricing: 'Pricing',
    navEnterprise: 'Enterprise',
    contactUs: 'Contact us',
    ourPreviousWorks: 'Our previous works',
    heroPill: 'Seamless integration with existing developer workflows',
    heroLine1: 'Software',
    heroLine2: 'engineered for',
    heroLine3: 'quiet velocity',
    heroPrimaryCta: 'See our previous works',
    scrollCue: 'Scroll to morph into top view',
  },
  DE: {
    announcementPrefix: 'Neu:',
    announcementBody: 'Celestriyal 4.0 und Orchestrator sind jetzt verfügbar',
    announcementAction: 'Beitrag lesen',
    navSolutions: 'Lösungen',
    navPricing: 'Preise',
    navEnterprise: 'Enterprise',
    contactUs: 'Kontakt',
    ourPreviousWorks: 'Unsere Projekte',
    heroPill: 'Nahtlose Integration in bestehende Entwickler-Workflows',
    heroLine1: 'Software',
    heroLine2: 'gebaut für',
    heroLine3: 'ruhiges Tempo',
    heroPrimaryCta: 'Projekte ansehen',
    scrollCue: 'Scrollen für Draufsicht',
  },
  FR: {
    announcementPrefix: 'Nouveau :',
    announcementBody: 'Celestriyal 4.0 et Orchestrator sont disponibles',
    announcementAction: 'Lire l’article',
    navSolutions: 'Solutions',
    navPricing: 'Tarifs',
    navEnterprise: 'Entreprise',
    contactUs: 'Nous contacter',
    ourPreviousWorks: 'Nos réalisations',
    heroPill: 'Intégration fluide aux workflows développeurs existants',
    heroLine1: 'Logiciels',
    heroLine2: 'conçus pour',
    heroLine3: 'la vélocité sereine',
    heroPrimaryCta: 'Voir nos réalisations',
    scrollCue: 'Faites défiler vers la vue de dessus',
  },
  JA: {
    announcementPrefix: '新着:',
    announcementBody: 'Celestriyal 4.0 と Orchestrator をリリースしました',
    announcementAction: '記事を読む',
    navSolutions: 'ソリューション',
    navPricing: '料金',
    navEnterprise: 'エンタープライズ',
    contactUs: 'お問い合わせ',
    ourPreviousWorks: '開発実績',
    heroPill: '既存の開発ワークフローとシームレスに統合',
    heroLine1: '静かな推進力を',
    heroLine2: '生み出す',
    heroLine3: 'ソフトウェア設計',
    heroPrimaryCta: '開発実績を見る',
    scrollCue: 'スクロールしてトップビューへ変形',
  },
};

export interface CaseStudy {
  id: string;
  client: string;
  sector: string;
  metric: string;
  metricLabel: string;
  title: string;
  summary: string;
  architecture: string[];
  outcomes: string[];
}

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'meridian',
    client: 'Meridian Cloud',
    sector: 'Distributed Infrastructure',
    metric: '4.2×',
    metricLabel: 'Faster release cadence across 180 microservices',
    title: 'Zero-friction deployment pipelines across multi-region Kubernetes',
    summary:
      'Meridian replaced brittle CI YAML chains with Celestriyal Orchestrator 4.0, unifying build graphs, policy gates, and canary rollouts into one deterministic control plane.',
    architecture: [
      'Declarative build & release graph synced directly with Git branches',
      'Sub-12ms policy verification prior to every production cluster push',
      'Automated canary health scoring with instant state rollback',
    ],
    outcomes: [
      'Release velocity increased 4.2× in 90 days',
      'Change failure rate reduced from 6.4% to 0.3%',
      'Zero manual deployment interventions over 14 months',
    ],
  },
  {
    id: 'kestrel',
    client: 'Kestrel FinTech',
    sector: 'Core Ledger & Payments',
    metric: '99.998%',
    metricLabel: 'Verified deterministic state uptime',
    title: 'High-assurance ledger migrations with zero maintenance windows',
    summary:
      'Handling 40,000 settlements per second left Kestrel zero tolerance for drift. Celestriyal provided immutable deployment snapshots and real-time shadow verification.',
    architecture: [
      'Dual-track shadow execution comparing legacy and v4 state streams',
      'Hardware-attested artifact provenance across all compliance environments',
      'Continuous audit telemetry streamed directly to SOC2 compliance logs',
    ],
    outcomes: [
      'Completed 3 core database upgrades with zero user-facing downtime',
      'Audit evidence preparation cut from 3 weeks to 14 minutes',
      'Latency p99 held flat at 11.4ms during peak traffic',
    ],
  },
  {
    id: 'aetheris',
    client: 'Aetheris Robotics',
    sector: 'Autonomous Fleet Systems',
    metric: '11ms',
    metricLabel: 'Global orchestrator dispatch latency',
    title: 'Coordinating over-the-air firmware and cloud telemetry at scale',
    summary:
      'Aetheris needed a single developer workflow linking local hardware simulators to 12,000 deployed warehouse units with strict safety rollbacks.',
    architecture: [
      'Staged ring deployments gated by live edge health heartbeats',
      'Unified local-to-fleet container parity via Bridge Runtime',
      'Delta-compressed artifact streaming for constrained factory networks',
    ],
    outcomes: [
      'Firmware rollout time dropped from 18 hours to 22 minutes',
      '100% deterministic rollback capability on any telemetry anomaly',
      'Developer onboarding reduced from 5 days to under 40 minutes',
    ],
  },
];

export const ORCHESTRATOR_SNIPPETS = {
  deploy: {
    label: 'Deploy',
    command: 'celestriyal orchestrate --env prod --verify-drift',
    output: `▸ Celestriyal Orchestrator v4.0.2
▸ Graph resolved: 4 core modules · 0 drift warnings
  [conduit]   Syncing workflow triggers (GitHub -> Edge)...  4.1ms
  [cubes]     Verifying compute · state · policy · trace...  6.8ms
  [bridge]    Promoting immutable build #4092a to canary... 11.2ms
✓ Quiet velocity verified. 100% healthy across 14 clusters.`,
  },
  canary: {
    label: 'Canary',
    command: 'celestriyal rollout --traffic 10% --guard p99<18ms',
    output: `▸ Canary Guard Active (window: 120s)
  Baseline p99: 11.4ms  |  Canary p99: 11.1ms (-2.6%)
  Error budget: 0.00%   |  Memory delta: -4.2 MB
▸ Auto-advancing traffic split: 10% -> 50% -> 100%
✓ Promotion complete without human intervention.`,
  },
  rollback: {
    label: 'Rollback',
    command: 'celestriyal snapshot restore --rev 4091f --instant',
    output: `▸ Snapshot #4091f signature verified (SHA-256)
▸ Re-routing Bridge Runtime pointers across 3 regions...
  us-east-1  drained in 38ms
  eu-west-2  drained in 41ms
  ap-south-1 drained in 44ms
✓ Production state cleanly restored in 44ms total.`,
  },
  audit: {
    label: 'Audit',
    command: 'celestriyal trace --last 24h --format compliance',
    output: `▸ Cryptographic Provenance Report (SOC2 / ISO-27001)
  Signed commits verified: 142 / 142
  Policy gate bypasses:    0
  Active drift anomalies:  0
✓ Exported signed bundle -> ./celestriyal-audit-2026-12.json`,
  },
} as const;
