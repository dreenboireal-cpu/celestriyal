import React, { useState, useEffect } from 'react';
import { ArrowRight, CheckCircle2, X } from 'lucide-react';
import { CaseStudy } from '../data/siteContent';

interface ReleaseModalProps {
  open: boolean;
  onClose: () => void;
}

export const ReleasePostModal: React.FC<ReleaseModalProps> = ({ open, onClose }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close modal">
          <X size={16} />
        </button>

        <div className="section-tag" style={{ marginBottom: 14 }}>
          <span>✦ Release Announcement · 4.0</span>
        </div>
        <h3
          style={{
            margin: '0 0 12px',
            fontFamily: 'var(--font-display)',
            fontSize: '24px',
            fontWeight: 700,
            letterSpacing: '-0.025em',
          }}
        >
          Introducing Celestriyal 4.0 and Orchestrator
        </h3>
        <p style={{ margin: '0 0 18px', fontSize: '15px', color: 'var(--ink-muted)', lineHeight: 1.6 }}>
          Celestriyal 4.0 unifies incremental build graphs, cryptographic policy gates, and
          sub-12ms global fleet routing into one cohesive control plane.
        </p>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            padding: '16px',
            borderRadius: '16px',
            background: 'var(--surface-page)',
            border: '1px solid var(--border-hairline)',
            marginBottom: '22px',
            fontSize: '14px',
            color: 'var(--ink-secondary)',
          }}
        >
          <div>• <strong>Deterministic DAG Engine:</strong> 4.2× faster incremental CI promotion.</div>
          <div>• <strong>Canary Guardrails:</strong> Automatic latency & memory regression rollback.</div>
          <div>• <strong>Zero-Config Bridge:</strong> Live parity between local containers and production.</div>
        </div>

        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
          <a
            href="#orchestrator"
            className="btn-pill btn-dark"
            onClick={onClose}
          >
            <span>Explore Orchestrator 4.0</span>
            <ArrowRight size={14} />
          </a>
        </div>
      </div>
    </div>
  );
};

interface CaseStudyModalProps {
  study: CaseStudy | null;
  onClose: () => void;
  onContact: (topic: string) => void;
}

export const CaseStudyModal: React.FC<CaseStudyModalProps> = ({
  study,
  onClose,
  onContact,
}) => {
  useEffect(() => {
    if (!study) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [study, onClose]);

  if (!study) return null;

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close modal">
          <X size={16} />
        </button>

        <div className="section-tag" style={{ marginBottom: 14 }}>
          <span>{study.sector}</span>
        </div>
        <h3
          style={{
            margin: '0 0 6px',
            fontFamily: 'var(--font-display)',
            fontSize: '24px',
            fontWeight: 700,
            letterSpacing: '-0.025em',
          }}
        >
          {study.client}
        </h3>
        <p style={{ margin: '0 0 18px', fontSize: '15px', color: 'var(--ink-secondary)', fontWeight: 500 }}>
          {study.title}
        </p>

        <div
          style={{
            padding: '16px 18px',
            borderRadius: '16px',
            background: 'var(--ink-primary)',
            color: '#ffffff',
            marginBottom: '18px',
          }}
        >
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '30px', fontWeight: 700 }}>
            {study.metric}
          </div>
          <div style={{ fontSize: '13.5px', color: '#c4cce6' }}>{study.metricLabel}</div>
        </div>

        <p style={{ margin: '0 0 18px', fontSize: '14.5px', color: 'var(--ink-muted)', lineHeight: 1.6 }}>
          {study.summary}
        </p>

        <h4 style={{ margin: '0 0 8px', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--ink-secondary)' }}>
          Architecture Highlights
        </h4>
        <ul style={{ margin: '0 0 18px', paddingLeft: '18px', fontSize: '14px', color: 'var(--ink-secondary)', lineHeight: 1.6 }}>
          {study.architecture.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>

        <h4 style={{ margin: '0 0 8px', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--ink-secondary)' }}>
          Verified Outcomes
        </h4>
        <ul style={{ margin: '0 0 22px', paddingLeft: '18px', fontSize: '14px', color: 'var(--ink-secondary)', lineHeight: 1.6 }}>
          {study.outcomes.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>

        <button
          type="button"
          className="btn-pill btn-dark"
          style={{ width: '100%', padding: '13px 20px' }}
          onClick={() => {
            onClose();
            onContact(`Case study follow-up: ${study.client}`);
          }}
        >
          <span>Discuss similar architecture</span>
          <ArrowRight size={15} />
        </button>
      </div>
    </div>
  );
};

interface ContactModalProps {
  open: boolean;
  presetTopic?: string;
  onClose: () => void;
}

export const ContactModal: React.FC<ContactModalProps> = ({
  open,
  presetTopic,
  onClose,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (open) {
      setSubmitted(false);
      if (presetTopic) {
        setMessage(`Interested in: ${presetTopic}`);
      }
    }
  }, [open, presetTopic]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    setSubmitted(true);
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close modal">
          <X size={16} />
        </button>

        {submitted ? (
          <div style={{ textAlign: 'center', padding: '18px 8px' }}>
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: 999,
                background: 'var(--surface-pill)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--ink-primary)',
                marginBottom: 16,
              }}
            >
              <CheckCircle2 size={26} />
            </div>
            <h3
              style={{
                margin: '0 0 10px',
                fontFamily: 'var(--font-display)',
                fontSize: '22px',
                fontWeight: 700,
              }}
            >
              Message received
            </h3>
            <p style={{ margin: '0 0 22px', fontSize: '14.5px', color: 'var(--ink-muted)', lineHeight: 1.6 }}>
              Thanks, {name}. A Celestriyal solutions engineer will reach out to{' '}
              <strong>{email}</strong> shortly.
            </p>
            <button type="button" className="btn-pill btn-dark" onClick={onClose}>
              Back to site
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="section-tag" style={{ marginBottom: 12 }}>
              <span>Contact Celestriyal</span>
            </div>
            <h3
              style={{
                margin: '0 0 8px',
                fontFamily: 'var(--font-display)',
                fontSize: '23px',
                fontWeight: 700,
                letterSpacing: '-0.025em',
              }}
            >
              Talk with an engineering architect
            </h3>
            <p style={{ margin: '0 0 20px', fontSize: '14px', color: 'var(--ink-muted)' }}>
              Tell us about your release workflows, cluster scale, or migration timeline.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label className="field-label" htmlFor="contact-name">
                  Full name
                </label>
                <input
                  id="contact-name"
                  className="field-input"
                  required
                  placeholder="Alex Mercer"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div>
                <label className="field-label" htmlFor="contact-email">
                  Work email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  className="field-input"
                  required
                  placeholder="alex@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div>
                <label className="field-label" htmlFor="contact-company">
                  Company (optional)
                </label>
                <input
                  id="contact-company"
                  className="field-input"
                  placeholder="Meridian Cloud"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                />
              </div>

              <div>
                <label className="field-label" htmlFor="contact-message">
                  How can we help?
                </label>
                <textarea
                  id="contact-message"
                  className="field-input"
                  rows={3}
                  placeholder="Share your stack or Orchestrator 4.0 goals..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  style={{ resize: 'vertical' }}
                />
              </div>

              <button
                type="submit"
                className="btn-pill btn-dark btn-dark-lg"
                style={{ width: '100%', marginTop: '6px' }}
              >
                <span>Send request</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
