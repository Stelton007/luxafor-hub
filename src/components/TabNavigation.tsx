import React from 'react';
import { ComputerDesktopIcon, SwatchIcon, ClockIcon } from '@heroicons/react/24/outline';

export type TabKey = 'devices' | 'colors' | 'timer';

interface TabNavigationProps {
  activeTab: TabKey;
  onTabChange: (key: TabKey) => void;
}

const tabs: { key: TabKey; label: string; description: string; icon: React.ReactNode }[] = [
  {
    key: 'devices',
    label: 'Devices',
    description: 'Pair and orchestrate Bluetooth or USB Luxafor lights',
    icon: <ComputerDesktopIcon width={22} height={22} />
  },
  {
    key: 'colors',
    label: 'Color Studio',
    description: 'Assign presets or craft custom colors with brightness control',
    icon: <SwatchIcon width={22} height={22} />
  },
  {
    key: 'timer',
    label: 'Focus Timer',
    description: 'Create Pomodoro-inspired flows linked to Luxafor colors',
    icon: <ClockIcon width={22} height={22} />
  }
];

const TabNavigation: React.FC<TabNavigationProps> = ({ activeTab, onTabChange }) => {
  return (
    <nav className="tab-group" aria-label="Primary">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          type="button"
          className={`tab-button ${activeTab === tab.key ? 'active' : ''}`}
          onClick={() => onTabChange(tab.key)}
          aria-pressed={activeTab === tab.key}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '12px',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'rgba(255,255,255,0.08)'
              }}
            >
              {tab.icon}
            </span>
            <span style={{ textAlign: 'left' }}>
              <span style={{ display: 'block', fontWeight: 600 }}>{tab.label}</span>
              <span style={{ display: 'block', color: 'var(--color-muted)', fontSize: '0.85rem' }}>{tab.description}</span>
            </span>
          </span>
        </button>
      ))}
    </nav>
  );
};

export default TabNavigation;
