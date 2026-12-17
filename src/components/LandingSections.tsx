import React, { useState } from 'react';
import {
  ArrowRight,
  Box,
  Check,
  Copy,
  Cpu,
  GitBranch,
  Layers,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import {
  CASE_STUDIES,
  CaseStudy,
  ORCHESTRATOR_SNIPPETS,
} from '../data/siteContent';
import { CelestriyalLogo } from './CelestriyalLogo';

interface LandingSectionsProps {
  onSelectCaseStudy: (study: CaseStudy) => void;
  onOpenContact: (presetPlan?: string) => void;
  onOpenReleasePost: () => void;
}

type SnippetKey = keyof typeof ORCHESTRATOR_SNIPPETS;

const PARTNERS = [
  'Meridian Cloud',
  'Kestrel FinTech',
  'Aetheris Robotics',
  'Northstar Labs',
  'Halcyon Systems',
  'Vektor Core',
];

export const LandingSections: React.FC<LandingSectionsProps> = ({
  onSelectCaseStudy,
  onOpenContact,
  onOpenReleasePost,
}) => {
  const [activeTab, setActiveTab] = useState<SnippetKey>('deploy');
  const [copied, setCopied] = useState(false);
  const [annualBilling, setAnnualBilling] = useState(true);

  const currentSnippet = ORCHESTRATOR_SNIPPETS[activeTab];

  const handleCopyCommand = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(currentSnippet.command).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="content-sections">
      {/* Trusted Infrastructure & Quiet Velocity Metrics */}
      <section className="section-pad-sm">
        <div className="container">
          <div className="logos-strip" aria-label="Trusted engineering organizations">
            {PARTNERS.map((name) => (
              <span key={name} className="partner-name">
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: 999,
                    background: '#cfd5e6',
                    display: 'inline-block',
                  }}
                />
                {name}
              </span>
            ))}
          </div>

          <div className="metrics-grid">
            <div>
              <div className="metric-value">&lt; 12ms</div>
              <div className="metric-label">
                Global Orchestrator 4.0 control-plane dispatch latency across distributed regions.
              </div>
            </div>
            <div>
              <div className="metric-value">99.998%</div>
              <div className="metric-label">
                Deterministic state uptime verified with cryptographic snapshot rollbacks.
              </div>
            </div>
            <div>
              <div className="metric-value">Zero drift</div>
              <div className="metric-label">
                Exact parity between local developer sandboxes, CI pipelines, and edge clusters.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Solutions Architecture */}
      <section id="solutions" className="section-pad section-surface-tinted">
        <div className="container">
          <div className="section-tag">
            <Layers size={14} />
            <span>Solutions</span>
          </div>
          <h2 className="section-title">Built for teams who ship without noise.</h2>
          <p className="section-lead">
            Every layer of Celestriyal maps to a minimal, composable primitive—giving platform engineers
            complete visibility without brittle YAML chains.
          </p>

          <div className="bento-grid">
            <article className="arch-card">
              <div>
                <div className="arch-icon-box">
                  <GitBranch size={20} />
                </div>
                <h3 className="arch-card-title">Flow Conduit</h3>
                <p className="arch-card-desc">
                  Wraps cleanly around existing GitHub, GitLab, and CI triggers. Dependency graphs
                  resolve incrementally so only affected modules rebuild and propagate.
                </p>
              </div>
              <div className="arch-meta">
                <span>01 · Outer Loop</span>
                <span>Incremental DAG</span>
              </div>
            </article>

            <article className="arch-card">
              <div>
                <div className="arch-icon-box">
                  <Box size={20} />
                </div>
                <h3 className="arch-card-title">Core Primitives</h3>
                <p className="arch-card-desc">
                  Four hardened building blocks—Compute, State, Policy, and Telemetry—verified
                  before every release to eliminate configuration drift at scale.
                </p>
              </div>
              <div className="arch-meta">
                <span>02 · Inner Grid</span>
                <span>Immutable State</span>
              </div>
            </article>

            <article className="arch-card">
              <div>
                <div className="arch-icon-box">
                  <Cpu size={20} />
                </div>
                <h3 className="arch-card-title">Bridge Runtime</h3>
                <p className="arch-card-desc">
                  Low-overhead execution bridge linking developer workstations directly to staged
                  canary rings and production Kubernetes clusters.
                </p>
              </div>
              <div className="arch-meta">
                <span>03 · Active Link</span>
                <span>Zero-Copy Sync</span>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Celestriyal 4.0 & Orchestrator Interactive Console */}
      <section id="orchestrator" className="section-pad">
        <div className="container">
          <div className="section-tag">
            <Terminal size={14} />
            <span>Celestriyal 4.0 + Orchestrator</span>
          </div>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              gap: '20px',
            }}
          >
            <div>
              <h2 className="section-title">Drop into your workflow in minutes.</h2>
              <p className="section-lead">
                Inspect live Orchestrator 4.0 primitives directly. Keep your existing repos,
                containers, and cloud accounts—upgrade only the coordination layer.
              </p>
            </div>
            <button
              type="button"
              className="btn-pill btn-soft"
              onClick={onOpenReleasePost}
            >
              <span>Read 4.0 release notes</span>
              <ArrowRight size={14} />
            </button>
          </div>

          <div className="orchestrator-grid">
            <div className="console-panel">
              <div>
                <div className="console-tabs" role="tablist" aria-label="Orchestrator commands">
                  {(Object.keys(ORCHESTRATOR_SNIPPETS) as SnippetKey[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      role="tab"
                      aria-selected={activeTab === key}
                      className={`console-tab ${activeTab === key ? 'is-active' : ''}`}
                      onClick={() => setActiveTab(key)}
                    >
                      {ORCHESTRATOR_SNIPPETS[key].label}
                    </button>
                  ))}
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    padding: '10px 14px',
                    borderRadius: '12px',
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    marginBottom: '12px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '12.5px',
                  }}
                >
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    <span style={{ color: '#7ea3ff', marginRight: 8 }}>$</span>
                    {currentSnippet.command}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyCommand}
                    style={{
                      border: 'none',
                      background: 'rgba(255,255,255,0.1)',
                      color: '#fff',
                      borderRadius: '8px',
                      padding: '5px 9px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      fontSize: '11.5px',
                      flexShrink: 0,
                    }}
                    aria-label="Copy CLI command"
                  >
                    {copied ? <Check size={12} /> : <Copy size={12} />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>

                <pre className="console-code">{currentSnippet.output}</pre>
              </div>

              <div
                style={{
                  marginTop: '18px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontSize: '12px',
                  color: '#9ba3c4',
                }}
              >
                <span>Orchestrator Daemon · v4.0.2-lts</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <span
                    style={{
                      width: 7,
                      height: 7,
                      borderRadius: 999,
                      background: '#52e3a1',
                      display: 'inline-block',
                    }}
                  />
                  Deterministic Ready
                </span>
              </div>
            </div>

            <div className="workflow-steps-panel">
              <div>
                <h3
                  style={{
                    margin: '0 0 8px',
                    fontFamily: 'var(--font-display)',
                    fontSize: '20px',
                    fontWeight: 700,
                    letterSpacing: '-0.02em',
                  }}
                >
                  Seamless developer integration
                </h3>
                <p style={{ margin: '0 0 20px', fontSize: '14.5px', color: 'var(--ink-muted)', lineHeight: 1.55 }}>
                  Connect once to your repository and Kubernetes control plane. Celestriyal runs quietly
                  beside your existing toolchain.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div className="workflow-step-item">
                    <div className="step-badge">01</div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '14.5px', marginBottom: 3 }}>
                        Zero-config graph discovery
                      </div>
                      <div style={{ fontSize: '13.5px', color: 'var(--ink-muted)', lineHeight: 1.5 }}>
                        Infers service boundaries from Dockerfiles, Cargo, TypeScript, and Helm manifests automatically.
                      </div>
                    </div>
                  </div>

                  <div className="workflow-step-item">
                    <div className="step-badge">02</div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '14.5px', marginBottom: 3 }}>
                        Pre-flight policy guardrails
                      </div>
                      <div style={{ fontSize: '13.5px', color: 'var(--ink-muted)', lineHeight: 1.5 }}>
                        Validates latency SLOs, security posture, and schema compatibility before traffic shifts.
                      </div>
                    </div>
                  </div>

                  <div className="workflow-step-item">
                    <div className="step-badge">03</div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '14.5px', marginBottom: 3 }}>
                        Instant reversible snapshots
                      </div>
                      <div style={{ fontSize: '13.5px', color: 'var(--ink-muted)', lineHeight: 1.5 }}>
                        Every deployment registers an atomic pointer so rollbacks resolve in milliseconds.
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Previous Works / Case Studies */}
      <section id="works" className="section-pad section-surface-tinted">
        <div className="container">
          <div className="section-tag">
            <span>Our Previous Works</span>
          </div>
          <h2 className="section-title">Proven in high-throughput production.</h2>
          <p className="section-lead">
            Explore how infrastructure, fintech, and robotics teams deliver resilient systems with
            Celestriyal 4.0.
          </p>

          <div className="works-grid">
            {CASE_STUDIES.map((study) => (
              <button
                key={study.id}
                type="button"
                className="work-card"
                onClick={() => onSelectCaseStudy(study)}
              >
                <div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: '18px',
                    }}
                  >
                    <span
                      style={{
                        fontSize: '12.5px',
                        fontWeight: 600,
                        color: 'var(--ink-secondary)',
                        padding: '5px 11px',
                        borderRadius: '999px',
                        background: 'var(--surface-pill)',
                      }}
                    >
                      {study.sector}
                    </span>
                    <ArrowRight size={16} style={{ color: 'var(--ink-muted)' }} />
                  </div>

                  <div className="work-stat">{study.metric}</div>
                  <div
                    style={{
                      fontSize: '13px',
                      color: 'var(--ink-muted)',
                      marginBottom: '18px',
                    }}
                  >
                    {study.metricLabel}
                  </div>

                  <h3
                    style={{
                      margin: '0 0 8px',
                      fontFamily: 'var(--font-display)',
                      fontSize: '18px',
                      fontWeight: 700,
                      letterSpacing: '-0.02em',
                      color: 'var(--ink-primary)',
                    }}
                  >
                    {study.client}
                  </h3>
                  <p
                    style={{
                      margin: 0,
                      fontSize: '14px',
                      lineHeight: 1.55,
                      color: 'var(--ink-muted)',
                    }}
                  >
                    {study.title}
                  </p>
                </div>

                <div
                  style={{
                    paddingTop: '14px',
                    borderTop: '1px solid var(--border-hairline)',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: 'var(--ink-primary)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <span>Read case study</span>
                  <ArrowRight size={14} />
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="section-pad">
        <div className="container">
          <div className="pricing-header">
            <div>
              <div className="section-tag">
                <span>Pricing</span>
              </div>
              <h2 className="section-title">Predictable scale, transparent tiers.</h2>
              <p className="section-lead">
                Start quietly in minutes, then expand cleanly across dedicated regions and compliance boundaries.
              </p>
            </div>

            <div className="billing-toggle" role="group" aria-label="Billing interval">
              <button
                type="button"
                className={`billing-btn ${!annualBilling ? 'is-active' : ''}`}
                onClick={() => setAnnualBilling(false)}
              >
                Monthly
              </button>
              <button
                type="button"
                className={`billing-btn ${annualBilling ? 'is-active' : ''}`}
                onClick={() => setAnnualBilling(true)}
              >
                Annual · Save 20%
              </button>
            </div>
          </div>

          <div className="pricing-grid">
            {/* Starter */}
            <div className="price-card">
              <div>
                <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--ink-secondary)' }}>
                  Starter
                </div>
                <div
                  style={{
                    marginTop: '14px',
                    display: 'flex',
                    alignItems: 'baseline',
                    gap: '6px',
                  }}
                >
                  <span
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: '40px',
                      fontWeight: 700,
                      letterSpacing: '-0.03em',
                    }}
                  >
                    $0
                  </span>
                  <span style={{ fontSize: '14px', color: 'var(--ink-muted)' }}>/ forever</span>
                </div>
                <p style={{ marginTop: '10px', fontSize: '14px', color: 'var(--ink-muted)' }}>
                  For solo builders and early prototypes validating deterministic workflows.
                </p>

                <ul className="price-list">
                  <li>
                    <Check size={15} /> Up to 3 active services
                  </li>
                  <li>
                    <Check size={15} /> Orchestrator CLI & local parity
                  </li>
                  <li>
                    <Check size={15} /> 7-day immutable snapshot history
                  </li>
                </ul>
              </div>

              <button
                type="button"
                className="btn-pill btn-soft btn-soft-lg"
                style={{ width: '100%' }}
                onClick={() => onOpenContact('Starter')}
              >
                Start building
              </button>
            </div>

            {/* Velocity (Featured dark card) */}
            <div className="price-card is-featured">
              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <span style={{ fontSize: '14px', fontWeight: 600, color: '#cfd6f4' }}>
                    Velocity
                  </span>
                  <span
                    style={{
                      fontSize: '11.5px',
                      fontWeight: 600,
                      padding: '4px 10px',
                      borderRadius: '999px',
                      background: 'rgba(255,255,255,0.14)',
                      color: '#ffffff',
                    }}
                  >
                    Most popular
                  </span>
                </div>

                <div
                  style={{
                    marginTop: '14px',
                    display: 'flex',
                    alignItems: 'baseline',
                    gap: '6px',
                  }}
                >
                  <span
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: '40px',
                      fontWeight: 700,
                      letterSpacing: '-0.03em',
                    }}
                  >
                    ${annualBilling ? 39 : 49}
                  </span>
                  <span style={{ fontSize: '14px', color: '#aab2d1' }}>/ seat / mo</span>
                </div>
                <p style={{ marginTop: '10px', fontSize: '14px', color: '#b9c1de' }}>
                  Full Celestriyal 4.0 and Orchestrator control plane for growing engineering teams.
                </p>

                <ul className="price-list">
                  <li>
                    <Check size={15} /> Unlimited pipelines & canary guards
                  </li>
                  <li>
                    <Check size={15} /> Multi-region Bridge Runtime sync
                  </li>
                  <li>
                    <Check size={15} /> 90-day snapshot & drift audit trail
                  </li>
                  <li>
                    <Check size={15} /> Priority Slack & engineering support
                  </li>
                </ul>
              </div>

              <button
                type="button"
                className="btn-pill"
                style={{
                  width: '100%',
                  padding: '14px 22px',
                  background: '#ffffff',
                  color: 'var(--ink-primary)',
                  border: '1px solid #ffffff',
                  fontSize: '14.5px',
                }}
                onClick={() => onOpenContact('Velocity')}
              >
                <span>Deploy Velocity</span>
                <ArrowRight size={15} />
              </button>
            </div>

            {/* Enterprise */}
            <div className="price-card">
              <div>
                <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--ink-secondary)' }}>
                  Enterprise
                </div>
                <div
                  style={{
                    marginTop: '14px',
                    display: 'flex',
                    alignItems: 'baseline',
                    gap: '6px',
                  }}
                >
                  <span
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: '40px',
                      fontWeight: 700,
                      letterSpacing: '-0.03em',
                    }}
                  >
                    Custom
                  </span>
                </div>
                <p style={{ marginTop: '10px', fontSize: '14px', color: 'var(--ink-muted)' }}>
                  Dedicated single-tenant Orchestrator clusters with custom SLAs and compliance.
                </p>

                <ul className="price-list">
                  <li>
                    <Check size={15} /> Air-gapped / VPC-isolated control plane
                  </li>
                  <li>
                    <Check size={15} /> SAML SSO, SCIM & hardware attestation
                  </li>
                  <li>
                    <Check size={15} /> SOC2 Type II & ISO-27001 audit export
                  </li>
                  <li>
                    <Check size={15} /> 24/7 dedicated solutions architect
                  </li>
                </ul>
              </div>

              <button
                type="button"
                className="btn-pill btn-dark btn-dark-lg"
                style={{ width: '100%' }}
                onClick={() => onOpenContact('Enterprise')}
              >
                Contact sales
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Enterprise Banner */}
      <section id="enterprise" className="section-pad-sm" style={{ paddingBottom: '104px' }}>
        <div className="container">
          <div className="enterprise-banner">
            <div style={{ maxWidth: '620px' }}>
              <div className="section-tag" style={{ background: '#ffffff' }}>
                <ShieldCheck size={14} />
                <span>Enterprise Assurance</span>
              </div>
              <h2
                style={{
                  margin: '0 0 12px',
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(1.65rem, 3vw, 2.3rem)',
                  fontWeight: 700,
                  letterSpacing: '-0.03em',
                }}
              >
                Ready for mission-critical infrastructure?
              </h2>
              <p style={{ margin: 0, fontSize: '16px', color: 'var(--ink-muted)', lineHeight: 1.6 }}>
                Run Celestriyal inside your own VPC or sovereign cloud boundary with zero external
                control-plane dependencies and sub-second rollback guarantees.
              </p>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
              <button
                type="button"
                className="btn-pill btn-dark btn-dark-lg"
                onClick={() => onOpenContact('Enterprise Architecture Review')}
              >
                <span>Schedule architecture review</span>
                <ArrowRight size={15} />
              </button>
              <a href="#works" className="btn-pill btn-soft btn-soft-lg">
                View case studies
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <a href="#top" className="brand-link" style={{ marginBottom: '14px' }}>
                <CelestriyalLogo size={24} />
                <span>Celestriyal</span>
              </a>
              <p
                style={{
                  margin: '0',
                  maxWidth: '280px',
                  fontSize: '13.5px',
                  lineHeight: 1.6,
                  color: 'var(--ink-muted)',
                }}
              >
                Software engineered for quiet velocity. Built for clarity from local sandbox to
                multi-region production.
              </p>
            </div>

            <div>
              <h4 className="footer-col-title">Platform</h4>
              <ul className="footer-links">
                <li>
                  <a href="#solutions">Solutions</a>
                </li>
                <li>
                  <a href="#orchestrator">Orchestrator 4.0</a>
                </li>
                <li>
                  <a href="#pricing">Pricing</a>
                </li>
                <li>
                  <a href="#enterprise">Enterprise</a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="footer-col-title">Company</h4>
              <ul className="footer-links">
                <li>
                  <a href="#works">Our previous works</a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenReleasePost}
                    style={{
                      border: 'none',
                      background: 'none',
                      padding: 0,
                      font: 'inherit',
                      color: 'inherit',
                    }}
                  >
                    Release notes
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenContact()}
                    style={{
                      border: 'none',
                      background: 'none',
                      padding: 0,
                      font: 'inherit',
                      color: 'inherit',
                    }}
                  >
                    Contact us
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="footer-col-title">Legal & Trust</h4>
              <ul className="footer-links">
                <li>
                  <a href="#enterprise">Security & SOC2</a>
                </li>
                <li>
                  <a href="#enterprise">System Status</a>
                </li>
                <li>
                  <a href="#enterprise">Privacy & Terms</a>
                </li>
              </ul>
            </div>
          </div>

          <div className="footer-bottom">
            <span>© 2026 Celestriyal Inc. All rights reserved.</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 999,
                  background: '#22c55e',
                  display: 'inline-block',
                }}
              />
              All Orchestrator nodes operational
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};
