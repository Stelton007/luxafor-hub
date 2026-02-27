import React, { useMemo, useState } from 'react';
import { useLuxafor } from '../context/LuxaforProvider';

function applyBrightness(hex: string, brightness: number) {
  const value = hex.replace('#', '');
  const bigint = parseInt(value, 16);
  const r = (bigint >> 16) & 255;
  const g = (bigint >> 8) & 255;
  const b = bigint & 255;
  const factor = brightness / 100;
  const toHex = (component: number) => Math.round(component * factor).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

const ColorLibrary: React.FC = () => {
  const { presets, devices, addCustomPreset, updatePreset } = useLuxafor();
  const [brightness, setBrightness] = useState(100);
  const [name, setName] = useState('Custom scene');
  const [subtitle, setSubtitle] = useState('Describe the mood');
  const [hex, setHex] = useState('#ff3d71');
  const [feedback, setFeedback] = useState<string | null>(null);

  const groupedPresets = useMemo(
    () =>
      presets.map((preset) => ({
        ...preset,
        usage: devices.filter((device) => device.colorId === preset.id)
      })),
    [devices, presets]
  );

  const handleAdd = (event: React.FormEvent) => {
    event.preventDefault();
    const preset = addCustomPreset({ name, subtitle, hex });
    setFeedback(`${preset.name} saved. Apply it from the device view.`);
    setName('Custom scene');
    setSubtitle('Describe the mood');
    setHex('#ff3d71');
  };

  return (
    <div style={{ display: 'grid', gap: '32px' }}>
      <header>
        <h2 style={{ margin: 0 }}>Color Studio</h2>
        <p style={{ margin: '4px 0 0 0', color: 'var(--color-muted)' }}>
          Use the official Luxafor palette or craft new signals with a live preview and brightness control.
        </p>
      </header>

      <section style={{ display: 'grid', gap: '16px' }}>
        <label style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxWidth: '320px' }}>
          <span>Preview brightness {brightness}%</span>
          <input type="range" min={10} max={100} value={brightness} onChange={(event) => setBrightness(Number(event.target.value))} />
        </label>
        <div
          style={{
            display: 'grid',
            gap: '16px',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))'
          }}
        >
          {groupedPresets.map((preset) => (
            <article
              key={preset.id}
              style={{
                borderRadius: 'var(--radius-md)',
                padding: '20px',
                display: 'grid',
                gap: '12px',
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.04)'
              }}
            >
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <span
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    background: applyBrightness(preset.hex, brightness),
                    boxShadow: `0 0 26px ${preset.hex}66`
                  }}
                />
                <div>
                  <h3 style={{ margin: 0 }}>{preset.name}</h3>
                  <p style={{ margin: '4px 0 0 0', color: 'var(--color-muted)' }}>{preset.subtitle}</p>
                  <code style={{ fontSize: '0.85rem', opacity: 0.8 }}>{preset.hex.toUpperCase()}</code>
                </div>
              </div>
              {preset.isCustom && (
                <label style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <span>Adjust custom color</span>
                  <input
                    type="color"
                    value={preset.hex}
                    onChange={(event) => updatePreset(preset.id, { hex: event.target.value })}
                  />
                </label>
              )}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--color-muted)' }}>
                  Used by {preset.usage.length > 0 ? `${preset.usage.length} device(s)` : 'no devices yet'}
                </span>
                {preset.usage.length > 0 && (
                  <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '0.8rem', color: 'var(--color-muted)' }}>
                    {preset.usage.map((device) => (
                      <li key={device.id}>{device.name}</li>
                    ))}
                  </ul>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section
        style={{
          background: 'rgba(255, 255, 255, 0.03)',
          borderRadius: 'var(--radius-md)',
          padding: '20px',
          display: 'grid',
          gap: '16px'
        }}
      >
        <h3 style={{ margin: 0 }}>Create a custom color</h3>
        <p style={{ margin: 0, color: 'var(--color-muted)' }}>
          Custom colors are saved with the preset list, making it easy to apply them to any Luxafor device.
        </p>
        <form
          onSubmit={handleAdd}
          style={{ display: 'grid', gap: '16px', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}
        >
          <label style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span>Name</span>
            <input value={name} onChange={(event) => setName(event.target.value)} required />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span>Subtitle</span>
            <input value={subtitle} onChange={(event) => setSubtitle(event.target.value)} required />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span>Color</span>
            <input type="color" value={hex} onChange={(event) => setHex(event.target.value)} />
          </label>
          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button type="submit" className="primary" style={{ width: '100%' }}>
              Save custom color
            </button>
          </div>
        </form>
        {feedback && <span style={{ color: 'var(--color-success)' }}>{feedback}</span>}
      </section>
    </div>
  );
};

export default ColorLibrary;
