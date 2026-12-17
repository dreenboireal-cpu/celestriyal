import React, { useState, useEffect, useRef } from 'react';
import { ArrowRight, ChevronDown, Menu, X } from 'lucide-react';
import { CelestriyalLogo } from './CelestriyalLogo';
import { LocaleCode, LocaleStrings } from '../data/siteContent';

interface NavbarProps {
  strings: LocaleStrings;
  locale: LocaleCode;
  onChangeLocale: (code: LocaleCode) => void;
  onOpenReleasePost: () => void;
  onOpenContact: () => void;
}

const LOCALES: { code: LocaleCode; label: string }[] = [
  { code: 'EN', label: 'English' },
  { code: 'DE', label: 'Deutsch' },
  { code: 'FR', label: 'Français' },
  { code: 'JA', label: '日本語' },
];

export const Navbar: React.FC<NavbarProps> = ({
  strings,
  locale,
  onChangeLocale,
  onOpenReleasePost,
  onOpenContact,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const langRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  return (
    <header className={`site-chrome ${scrolled ? 'is-scrolled' : ''}`}>
      {/* Announcement Bar matching Reference Image 1 */}
      <div className="announcement-bar">
        <span className="announcement-sparkle" aria-hidden="true">
          ✦
        </span>
        <span>
          <strong style={{ fontWeight: 600, color: 'var(--ink-primary)' }}>
            {strings.announcementPrefix}
          </strong>{' '}
          {strings.announcementBody}
        </span>
        <span aria-hidden="true" style={{ opacity: 0.4 }}>
          ·
        </span>
        <button
          type="button"
          className="announcement-read"
          onClick={onOpenReleasePost}
        >
          {strings.announcementAction}
          <ArrowRight size={13} />
        </button>
      </div>

      {/* Main Nav */}
      <div className="container">
        <nav className="main-nav" aria-label="Main navigation">
          <a href="#top" className="brand-link">
            <CelestriyalLogo size={26} />
            <span>Celestriyal</span>
          </a>

          <div className="nav-links">
            <a href="#solutions" className="nav-link">
              {strings.navSolutions}
            </a>
            <a href="#pricing" className="nav-link">
              {strings.navPricing}
            </a>
            <a href="#enterprise" className="nav-link">
              {strings.navEnterprise}
            </a>
          </div>

          <div className="nav-actions">
            <button
              type="button"
              className="btn-pill btn-soft"
              onClick={onOpenContact}
            >
              {strings.contactUs}
            </button>
            <a href="#works" className="btn-pill btn-dark">
              {strings.ourPreviousWorks}
            </a>

            <div className="lang-select-wrap" ref={langRef}>
              <button
                type="button"
                className="lang-btn"
                aria-expanded={langOpen}
                aria-label="Select language"
                onClick={() => setLangOpen((o) => !o)}
              >
                <span>{locale}</span>
                <ChevronDown size={14} />
              </button>

              {langOpen && (
                <div className="lang-menu" role="menu">
                  {LOCALES.map((item) => (
                    <button
                      key={item.code}
                      type="button"
                      role="menuitem"
                      className={`lang-option ${item.code === locale ? 'is-active' : ''}`}
                      onClick={() => {
                        onChangeLocale(item.code);
                        setLangOpen(false);
                      }}
                    >
                      <span>{item.label}</span>
                      <span style={{ opacity: 0.55, fontSize: '11px' }}>{item.code}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              className="mobile-menu-btn"
              aria-label="Toggle navigation menu"
              onClick={() => setMobileOpen((o) => !o)}
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </nav>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div
            style={{
              padding: '16px 0 22px',
              borderTop: '1px solid var(--border-hairline)',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
              background: 'rgba(255,255,255,0.96)',
            }}
          >
            <a
              href="#solutions"
              className="nav-link"
              onClick={() => setMobileOpen(false)}
            >
              {strings.navSolutions}
            </a>
            <a
              href="#pricing"
              className="nav-link"
              onClick={() => setMobileOpen(false)}
            >
              {strings.navPricing}
            </a>
            <a
              href="#enterprise"
              className="nav-link"
              onClick={() => setMobileOpen(false)}
            >
              {strings.navEnterprise}
            </a>
            <div style={{ display: 'flex', gap: '10px', paddingTop: '6px' }}>
              <button
                type="button"
                className="btn-pill btn-soft"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenContact();
                }}
              >
                {strings.contactUs}
              </button>
              <a
                href="#works"
                className="btn-pill btn-dark"
                onClick={() => setMobileOpen(false)}
              >
                {strings.ourPreviousWorks}
              </a>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
