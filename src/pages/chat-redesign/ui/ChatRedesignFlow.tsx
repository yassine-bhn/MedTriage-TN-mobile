import React, { useState } from 'react';
import { AnalysePage } from './AnalysePage';
import { AppelVocalPage } from './AppelVocalPage';
import { DiscussionPage } from './DiscussionPage';
import { MedecinsPage } from './MedecinsPage';
import { RapportTroisLanguesPage } from './RapportTroisLanguesPage';
import { TranscriptionPage } from './TranscriptionPage';
import { VoixBientotPage } from './VoixBientotPage';

type Step = 'Discussion' | 'AppelVocal' | 'Transcription' | 'Analyse' | 'RapportTroisLangues' | 'Medecins' | 'VoixBientot';

/**
 * CH6 prototype chat redesign flow: inline X-ray/photo attach & analysis inside Discussion,
 * synthetic, no medical claims from voice, transcript confirmation mandatory,
 * no real clinical output in prototype, emergency still SAMU 190.
 * Lives inside the app shell; the SAME MedTriageBar persists on every screen.
 */
export function ChatRedesignFlow() {
  const [step, setStep] = useState<Step>('Discussion');
  const [confirmed, setConfirmed] = useState(false);
  const [openAttachOnDiscussion, setOpenAttachOnDiscussion] = useState(false);

  switch (step) {
    case 'AppelVocal':
      return <AppelVocalPage onHangUp={() => setStep('Discussion')} />;
    case 'Transcription':
      return (
        <TranscriptionPage
          onBack={() => {
            setOpenAttachOnDiscussion(false);
            setStep('Discussion');
          }}
          onAddImage={() => {
            setOpenAttachOnDiscussion(true);
            setStep('Discussion');
          }}
          onConfirm={() => setConfirmed(true)}
          onAnalyze={() => setStep(confirmed ? 'Analyse' : 'Transcription')}
        />
      );
    case 'Analyse':
      return <AnalysePage onViewReport={() => setStep('RapportTroisLangues')} />;
    case 'RapportTroisLangues':
      return (
        <RapportTroisLanguesPage
          onBack={() => {
            setOpenAttachOnDiscussion(false);
            setStep('Discussion');
          }}
          onFindDoctor={() => setStep('Medecins')}
          onVoiceAnalysis={() => setStep('VoixBientot')}
        />
      );
    case 'Medecins':
      return <MedecinsPage onBack={() => setStep('RapportTroisLangues')} />;
    case 'VoixBientot':
      return <VoixBientotPage onBack={() => setStep('RapportTroisLangues')} />;
    case 'Discussion':
    default:
      return <DiscussionPage initialAttachMenuOpen={openAttachOnDiscussion} />;
  }
}
