import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, Check } from 'lucide-react';
import { CelestriyalScene } from './CelestriyalScene';
import { LocaleStrings } from '../data/siteContent';

interface HeroScrollStageProps {
  strings: LocaleStrings;
  onOpenContact: () => void;
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};

export const HeroScrollStage: React.FC<HeroScrollStageProps> = ({
  strings,
  onOpenContact,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef<number>(0);
  const [uiProgress, setUiProgress] = useState(0);

  useEffect(() => {
    let ticking = false;

    const updateFromScroll = () => {
      ticking = false;
      const el = stageRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const raw = clamp(-rect.top / scrollable, 0, 1);
      progressRef.current = raw;
      setUiProgress(raw);
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateFromScroll);
      }
    };

    updateFromScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const jumpToStage = (targetFraction: number) => {
    const el = stageRef.current;
    if (!el) return;
    const top = el.offsetTop;
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    window.scrollTo({
      top: top + scrollable * targetFraction,
      behavior: 'smooth',
    });
  };

  // Opacity & motion derivations for smooth UI transitions
  const heroFade = 1 - smoothstep(0.01, 0.22, uiProgress);
  const heroLift = (1 - heroFade) * -36;

  // Background gradient fades out cleanly to pure white for Image 2 Top View
  const bgOpacity = 1 - smoothstep(0.45, 0.78, uiProgress);

  // Mid-scroll kinetic caption
  const kineticCaptionAlpha =
    smoothstep(0.2, 0.34, uiProgress) * (1 - smoothstep(0.5, 0.64, uiProgress));

  // Top-view logo reveal caption
  const topCaptionAlpha = smoothstep(0.68, 0.84, uiProgress);

  const activeStage = uiProgress < 0.22 ? 0 : uiProgress < 0.64 ? 1 : 2;

  return (
    <section id="top" ref={stageRef} className="scroll-stage-outer">
      <div className="scroll-stage-sticky">
        {/* Studio radial gradient (fades smoothly to pure white for top view) */}
        <div
          className="stage-bg-gradient"
          style={{ opacity: bgOpacity }}
          aria-hidden="true"
        />

        {/* Interactive Three.js WebGL 3D Stage */}
        <CelestriyalScene progressRef={progressRef} />

        {/* Hero Left Content (Reference Image 1) */}
        <div className="container hero-overlay">
          <div
            className="hero-left"
            style={{
              opacity: heroFade,
              transform: `translate3d(0, ${heroLift}px, 0)`,
              pointerEvents: heroFade > 0.15 ? 'auto' : 'none',
            }}
          >
            <a href="#orchestrator" className="hero-badge">
              <Check size={14} strokeWidth={2.4} style={{ color: 'var(--ink-primary)' }} />
              <span>{strings.heroPill}</span>
              <ArrowRight size={14} />
            </a>

            <h1 className="hero-title">
              {strings.heroLine1}
              <br />
              {strings.heroLine2}
              <br />
              {strings.heroLine3}
            </h1>

            <div className="hero-cta-row">
              <a href="#works" className="btn-pill btn-dark btn-dark-lg">
                <span>{strings.heroPrimaryCta}</span>
                <ArrowRight size={16} />
              </a>
              <button
                type="button"
                className="btn-pill btn-soft btn-soft-lg"
                onClick={onOpenContact}
              >
                {strings.contactUs}
              </button>
            </div>
          </div>
        </div>

        {/* Mid-scroll kinetic assembly caption */}
        <div
          className="stage-chapter-caption"
          style={{
            opacity: kineticCaptionAlpha,
            transform: `translate3d(0, ${(1 - kineticCaptionAlpha) * 14}px, 0)`,
          }}
          aria-hidden={kineticCaptionAlpha < 0.05}
        >
          <div className="chapter-eyebrow">01 / Kinetic Assembly</div>
          <h2 className="chapter-heading">Modular subsystems in deterministic motion</h2>
          <p className="chapter-sub">
            Conduit, compute primitives, and bridge runtime articulate smoothly as the camera orbits overhead.
          </p>
        </div>

        {/* Top-view alignment caption (Reference Image 2 state) */}
        <div
          className="stage-chapter-caption"
          style={{
            opacity: topCaptionAlpha,
            transform: `translate3d(0, ${(1 - topCaptionAlpha) * 14}px, 0)`,
          }}
          aria-hidden={topCaptionAlpha < 0.05}
        >
          <div className="chapter-eyebrow">02 / Top View · 90° Zenith</div>
          <h2 className="chapter-heading">Every layer resolves into one core geometry</h2>
          <p className="chapter-sub">
            Zero drift from blueprint to production—scroll further to explore the platform.
          </p>
        </div>

        {/* Subtle bottom-left scroll hint at landing state */}
        <div
          className="scroll-cue"
          style={{ opacity: heroFade * 0.85 }}
          aria-hidden="true"
        >
          <ArrowDown size={14} />
          <span>{strings.scrollCue}</span>
        </div>

        {/* Interactive Camera Stage Switcher */}
        <div className="stage-rail" role="group" aria-label="3D camera scroll stages">
          <button
            type="button"
            className={`stage-rail-btn ${activeStage === 0 ? 'is-active' : ''}`}
            onClick={() => jumpToStage(0)}
          >
            01 Isometric
          </button>
          <button
            type="button"
            className={`stage-rail-btn ${activeStage === 1 ? 'is-active' : ''}`}
            onClick={() => jumpToStage(0.36)}
          >
            02 Kinetic
          </button>
          <button
            type="button"
            className={`stage-rail-btn ${activeStage === 2 ? 'is-active' : ''}`}
            onClick={() => jumpToStage(0.86)}
          >
            03 Top View
          </button>
        </div>
      </div>
    </section>
  );
};
