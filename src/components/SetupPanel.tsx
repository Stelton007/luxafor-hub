import React, { useEffect, useRef, useState } from 'react';
import { useLuxafor } from '../context/LuxaforProvider';

interface SetupPanelProps {
  open: boolean;
  onClose: () => void;
}

const SetupPanel: React.FC<SetupPanelProps> = ({ open, onClose }) => {
  const { preferences, updatePreferences, version, devices, presets, timerSlots, hydrateFromImport } = useLuxafor();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importMessage, setImportMessage] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setImportError(null);
    setImportMessage(null);
    try {
      const { default: JSZip } = await import('jszip');
      const zip = await JSZip.loadAsync(file);
      const entry = zip.file('luxafor-hub-settings.json');
      if (!entry) {
        throw new Error('Archive missing luxafor-hub-settings.json');
      }
      const json = await entry.async('string');
      const data = JSON.parse(json);
      hydrateFromImport(data);
      setImportMessage('Configuration imported successfully.');
    } catch (error) {
      setImportError(error instanceof Error ? error.message : 'Unable to import configuration.');
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const requestNotificationPermission = async () => {
    if (!('Notification' in window)) {
      setImportError('Notifications are not supported by this browser.');
      return;
    }
    const permission = await Notification.requestPermission();
    setImportMessage(`Notification permission: ${permission}`);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(10, 11, 16, 0.78)',
        backdropFilter: 'blur(16px)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '24px',
        zIndex: 30
      }}
    >
      <div
        style={{
          width: 'min(760px, 100%)',
          maxHeight: '90vh',
          overflowY: 'auto',
          borderRadius: 'var(--radius-lg)',
          padding: '32px',
          background: 'rgba(18,18,22,0.95)',
          border: '1px solid rgba(255,255,255,0.08)',
          boxShadow: '0 24px 48px rgba(0,0,0,0.4)',
          display: 'grid',
          gap: '24px'
        }}
      >
        <header style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', alignItems: 'flex-start' }}>
          <div>
            <h2 style={{ margin: 0 }}>Setup</h2>
            <p style={{ margin: '4px 0 0 0', color: 'var(--color-muted)' }}>
              Manage preferences, storage, and import Luxafor HUB bundles.
            </p>
          </div>
          <button type="button" className="secondary" onClick={onClose}>
            Close
          </button>
        </header>

        <section style={{ display: 'grid', gap: '12px' }}>
          <h3 style={{ margin: 0 }}>Overview</h3>
          <div style={{ display: 'grid', gap: '12px', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))' }}>
            <div className="card" style={{ padding: '16px' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--color-muted)' }}>Version</span>
              <strong style={{ fontSize: '1.5rem' }}>{version}</strong>
            </div>
            <div className="card" style={{ padding: '16px' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--color-muted)' }}>Devices</span>
              <strong style={{ fontSize: '1.5rem' }}>{devices.length}</strong>
            </div>
            <div className="card" style={{ padding: '16px' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--color-muted)' }}>Color presets</span>
              <strong style={{ fontSize: '1.5rem' }}>{presets.length}</strong>
            </div>
            <div className="card" style={{ padding: '16px' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--color-muted)' }}>Timer slots</span>
              <strong style={{ fontSize: '1.5rem' }}>{timerSlots.length}</strong>
            </div>
          </div>
        </section>

        <section style={{ display: 'grid', gap: '16px' }}>
          <h3 style={{ margin: 0 }}>Preferences</h3>
          <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Automatic save to device</span>
            <input
              type="checkbox"
              checked={preferences.autoSave}
              onChange={(event) => updatePreferences({ autoSave: event.target.checked })}
            />
          </label>
          <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Notify when a focus timer completes</span>
            <input
              type="checkbox"
              checked={preferences.notifyOnComplete}
              onChange={(event) => updatePreferences({ notifyOnComplete: event.target.checked })}
            />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span>Default brightness {preferences.defaultBrightness}%</span>
            <input
              type="range"
              min={0}
              max={100}
              value={preferences.defaultBrightness}
              onChange={(event) => updatePreferences({ defaultBrightness: Number(event.target.value) })}
            />
          </label>
          <button type="button" className="secondary" onClick={requestNotificationPermission}>
            Request notification permission
          </button>
        </section>

        <section style={{ display: 'grid', gap: '12px' }}>
          <h3 style={{ margin: 0 }}>Import bundle</h3>
          <p style={{ margin: 0, color: 'var(--color-muted)' }}>
            Import a previously exported ZIP file to restore your presets and timer flows.
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/zip"
            onChange={handleImport}
            style={{ padding: '12px 16px', background: 'rgba(255,255,255,0.04)' }}
          />
          {importMessage && <span style={{ color: 'var(--color-success)' }}>{importMessage}</span>}
          {importError && <span style={{ color: 'var(--color-danger)' }}>{importError}</span>}
        </section>
      </div>
    </div>
  );
};

export default SetupPanel;
