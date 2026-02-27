import React, { useState } from 'react';
import { LuxaforProvider } from './context/LuxaforProvider';
import { useLuxafor } from './context/LuxaforProvider';
import Header from './components/Header';
import SetupPanel from './components/SetupPanel';
import DeviceManager from './components/DeviceManager';
import ColorLibrary from './components/ColorLibrary';
import FocusTimer from './components/FocusTimer';
import TabNavigation, { TabKey } from './components/TabNavigation';

const AppContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabKey>('devices');
  const [isSetupOpen, setIsSetupOpen] = useState(false);
  const luxafor = useLuxafor();

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header onOpenSetup={() => setIsSetupOpen(true)} />
      <main style={{ flex: 1, padding: '32px 0' }}>
        <div className="container">
          <TabNavigation activeTab={activeTab} onTabChange={setActiveTab} />
          <section className="card" aria-live="polite">
            {activeTab === 'devices' && <DeviceManager />}
            {activeTab === 'colors' && <ColorLibrary />}
            {activeTab === 'timer' && <FocusTimer />}
          </section>
        </div>
      </main>
      <footer style={{ padding: '24px 0', textAlign: 'center', color: 'var(--color-muted)' }}>
        Luxafor HUB &bull; Version {luxafor.version}
      </footer>
      <SetupPanel open={isSetupOpen} onClose={() => setIsSetupOpen(false)} />
    </div>
  );
};

const App: React.FC = () => (
  <LuxaforProvider>
    <AppContent />
  </LuxaforProvider>
);

export default App;
