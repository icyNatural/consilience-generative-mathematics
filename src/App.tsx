import React from 'react';
import { ConsilienceProvider, useConsilience } from './store/ConsilienceContext';
import { TopBar } from './components/TopBar';
import { TerritoryDrawer } from './components/TerritoryDrawer';
import { LexiconPopover } from './components/LexiconPopover';
import { FieldNotebookModal } from './components/FieldNotebookModal';
import { InstrumentStage } from './instruments/InstrumentStage';
import { AtlasView } from './views/AtlasView';
import { LexiconView } from './views/LexiconView';
import { SandboxView } from './views/SandboxView';

const AppContent: React.FC = () => {
  const { mode } = useConsilience();

  return (
    <div className="app-shell">
      <TopBar />
      {mode === 'instrument' && <InstrumentStage />}
      {mode === 'atlas' && <AtlasView />}
      {mode === 'lexicon' && <LexiconView />}
      {mode === 'sandbox' && <SandboxView />}
      <TerritoryDrawer />
      <LexiconPopover />
      <FieldNotebookModal />
    </div>
  );
};

export function App() {
  return (
    <ConsilienceProvider>
      <AppContent />
    </ConsilienceProvider>
  );
}

export default App;
