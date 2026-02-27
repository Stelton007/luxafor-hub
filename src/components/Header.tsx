import React from 'react';
import { useLuxafor } from '../context/LuxaforProvider';
import { downloadWorkspaceArchive } from '../utils/downloadZip';

interface HeaderProps {
  onOpenSetup: () => void;
}

const operatingSystems = [
  { key: 'windows', label: 'Windows' },
  { key: 'mac', label: 'macOS' },
  { key: 'ios', label: 'iOS' },
  { key: 'android', label: 'Android' }
] as const;

const Header: React.FC<HeaderProps> = ({ onOpenSetup }) => {
  const luxafor = useLuxafor();

  const handleDownload = async () => {
    await downloadWorkspaceArchive(luxafor);
  };

  return (
    <header style={{ padding: '32px 0 24px 0' }}>
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '16px'
          }}
        >
          <div>
            <div className="badge">Luxafor HUB</div>
            <h1 style={{ margin: '12px 0 8px 0', fontSize: '2.25rem' }}>One dashboard for all Luxafor devices</h1>
            <p style={{ margin: 0, maxWidth: '520px', color: 'var(--color-muted)' }}>
              Configure Bluetooth and USB Luxafor devices, orchestrate colors, and focus with smart timers in a
              responsive experience that works on Windows, macOS, iOS, and Android.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
            <button type="button" className="secondary" onClick={onOpenSetup}>
              Open setup
            </button>
            <button type="button" className="primary" onClick={handleDownload}>
              Download ZIP
            </button>
          </div>
        </div>
        <div
          className="card"
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            background: 'linear-gradient(135deg, rgba(255,61,113,0.12), rgba(51,51,255,0.12))'
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center' }}>
            <span style={{ fontWeight: 600, color: 'var(--color-text)' }}>Target platform:</span>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {operatingSystems.map((os) => (
                <button
                  key={os.key}
                  type="button"
                  onClick={() => luxafor.updatePreferences({ operatingSystem: os.key })}
                  className={`secondary ${luxafor.preferences.operatingSystem === os.key ? 'active' : ''}`}
                  style={{
                    borderColor: luxafor.preferences.operatingSystem === os.key ? 'rgba(255, 61, 113, 0.4)' : undefined,
                    background:
                      luxafor.preferences.operatingSystem === os.key
                        ? 'rgba(255, 61, 113, 0.16)'
                        : 'rgba(255, 255, 255, 0.06)'
                  }}
                >
                  {os.label}
                </button>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center' }}>
            <span style={{ color: 'var(--color-muted)' }}>
              OS-specific shortcuts appear on Windows and macOS to give fast access to brightness, quick scenes, and
              advanced pairing options.
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
