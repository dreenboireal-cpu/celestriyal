import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroScrollStage } from './components/HeroScrollStage';
import { LandingSections } from './components/LandingSections';
import {
  CaseStudyModal,
  ContactModal,
  ReleasePostModal,
} from './components/Modals';
import { CaseStudy, LOCALE_MAP, LocaleCode } from './data/siteContent';

export const App: React.FC = () => {
  const [locale, setLocale] = useState<LocaleCode>('EN');
  const [releaseOpen, setReleaseOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [contactTopic, setContactTopic] = useState<string | undefined>(undefined);
  const [selectedStudy, setSelectedStudy] = useState<CaseStudy | null>(null);

  const strings = LOCALE_MAP[locale];

  const openContact = (topic?: string) => {
    setContactTopic(topic);
    setContactOpen(true);
  };

  return (
    <>
      <Navbar
        strings={strings}
        locale={locale}
        onChangeLocale={setLocale}
        onOpenReleasePost={() => setReleaseOpen(true)}
        onOpenContact={() => openContact()}
      />

      <main>
        <HeroScrollStage
          strings={strings}
          onOpenContact={() => openContact()}
        />

        <LandingSections
          onSelectCaseStudy={setSelectedStudy}
          onOpenContact={openContact}
          onOpenReleasePost={() => setReleaseOpen(true)}
        />
      </main>

      <ReleasePostModal
        open={releaseOpen}
        onClose={() => setReleaseOpen(false)}
      />

      <CaseStudyModal
        study={selectedStudy}
        onClose={() => setSelectedStudy(null)}
        onContact={(topic) => openContact(topic)}
      />

      <ContactModal
        open={contactOpen}
        presetTopic={contactTopic}
        onClose={() => setContactOpen(false)}
      />
    </>
  );
};

export default App;
