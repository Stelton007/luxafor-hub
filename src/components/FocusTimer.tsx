import React, { useMemo, useState } from 'react';
import { useLuxafor } from '../context/LuxaforProvider';

function formatTime(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, '0');
  const seconds = Math.floor(totalSeconds % 60)
    .toString()
    .padStart(2, '0');
  return `${minutes}:${seconds}`;
}

const FocusTimer: React.FC = () => {
  const {
    devices,
    presets,
    timerSlots,
    timer,
    startTimer,
    pauseTimer,
    resetTimer,
    addTimerSlot,
    removeTimerSlot
  } = useLuxafor();
  const [label, setLabel] = useState('Focus sprint');
  const [minutes, setMinutes] = useState(25);
  const [colorId, setColorId] = useState(timerSlots[0]?.colorId ?? presets[0]?.id ?? 'busy');
  const [message, setMessage] = useState<string | null>(null);
  const [targetDeviceId, setTargetDeviceId] = useState('');

  const activeSlot = useMemo(() => timerSlots.find((slot) => slot.id === timer.activeSlotId) ?? null, [timer, timerSlots]);
  const activePreset = useMemo(
    () => (activeSlot ? presets.find((preset) => preset.id === activeSlot.colorId) ?? null : null),
    [activeSlot, presets]
  );

  const activeDevice = useMemo(
    () => devices.find((device) => device.id === timer.targetDeviceId) ?? null,
    [devices, timer.targetDeviceId]
  );
  const countdown = timer.remainingSeconds || (activeSlot ? activeSlot.minutes * 60 : 0);


  React.useEffect(() => {
    if (!devices.length) {
      setTargetDeviceId('');
      return;
    }
    if (!devices.some((device) => device.id === targetDeviceId)) {
      setTargetDeviceId(devices[0].id);
    }
  }, [devices, targetDeviceId]);

  const handleCreateSlot = (event: React.FormEvent) => {
    event.preventDefault();
    if (minutes <= 0) {
      setMessage('Duration must be greater than zero minutes.');
      return;
    }
    const slot = addTimerSlot({ label, minutes, colorId });
    setMessage(`${slot.label} ready. Start it from the list below.`);
    setLabel('Focus sprint');
    setMinutes(25);
  };

  return (
    <div style={{ display: 'grid', gap: '32px' }}>
      <header>
        <h2 style={{ margin: 0 }}>Focus Timer</h2>
        <p style={{ margin: '4px 0 0 0', color: 'var(--color-muted)' }}>
          Create focus and break blocks tied to Luxafor colors for effortless status automation.
        </p>
      </header>

      <section
        style={{
          display: 'grid',
          gap: '24px',
          padding: '24px',
          borderRadius: 'var(--radius-lg)',
          background: 'linear-gradient(135deg, rgba(0,0,0,0.65), rgba(255,61,113,0.18))',
          border: '1px solid rgba(255,255,255,0.08)'
        }}
      >
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
          <div
            style={{
              width: '120px',
              height: '120px',
              borderRadius: '32px',
              background: activePreset?.hex ?? '#222',
              boxShadow: activePreset ? `0 0 60px ${activePreset.hex}88` : 'none'
            }}
            aria-hidden
          />
          <div style={{ flex: 1, minWidth: '240px' }}>
            <span style={{ color: 'var(--color-muted)', fontSize: '0.85rem' }}>
              {activeSlot ? activeSlot.label : 'Select a timer to get started'}
            </span>
            <h3 style={{ fontSize: '3rem', margin: '4px 0' }}>{formatTime(countdown)}</h3>
            {activePreset && (
              <p style={{ margin: 0, color: 'var(--color-muted)' }}>
                Linked color: {activePreset.name} · {activePreset.subtitle}
              </p>
            )}
            {activeDevice && (
              <p style={{ margin: '4px 0 0 0', color: 'var(--color-muted)' }}>
                Device: {activeDevice.name}
              </p>
            )}
          </div>
        </div>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="primary"
            onClick={() => (activeSlot && targetDeviceId ? startTimer(activeSlot.id, targetDeviceId) : null)}
            disabled={!activeSlot || !targetDeviceId}
          >
            Start
          </button>
          <button type="button" className="secondary" onClick={pauseTimer}>
            Pause
          </button>
          <button type="button" className="secondary" onClick={resetTimer}>
            Reset
          </button>
        </div>
      </section>

      <section style={{ display: 'grid', gap: '16px' }}>
        <h3 style={{ margin: 0 }}>Choose device</h3>
        <label style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxWidth: '420px' }}>
          <span>Apply timer changes to</span>
          <select
            value={targetDeviceId}
            onChange={(event) => setTargetDeviceId(event.target.value)}
            disabled={!devices.length}
          >
            {!devices.length && <option value="">No devices available</option>}
            {devices.map((device) => (
              <option key={device.id} value={device.id}>
                {device.name} · {device.connection.toUpperCase()}
              </option>
            ))}
          </select>
        </label>
      </section>

      <section style={{ display: 'grid', gap: '16px' }}>
        <h3 style={{ margin: 0 }}>Focus recipes</h3>
        <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
          {timerSlots.map((slot) => {
            const preset = presets.find((item) => item.id === slot.colorId);
            return (
              <article
                key={slot.id}
                style={{
                  borderRadius: 'var(--radius-md)',
                  padding: '20px',
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.05)',
                  display: 'grid',
                  gap: '12px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span
                    aria-hidden
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '12px',
                      background: preset?.hex ?? '#333',
                      boxShadow: preset ? `0 0 24px ${preset.hex}66` : 'none'
                    }}
                  />
                  <div>
                    <h4 style={{ margin: 0 }}>{slot.label}</h4>
                    <p style={{ margin: '4px 0 0 0', color: 'var(--color-muted)', fontSize: '0.85rem' }}>
                      {slot.minutes} minute(s)
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  className="primary"
                  onClick={() => (targetDeviceId ? startTimer(slot.id, targetDeviceId) : null)}
                  disabled={!targetDeviceId}
                >
                  Start this flow
                </button>
                {timerSlots.length > 1 && (
                  <button
                    type="button"
                    className="secondary"
                    onClick={() => removeTimerSlot(slot.id)}
                    style={{ color: 'var(--color-danger)', borderColor: 'rgba(255,93,93,0.4)' }}
                  >
                    Remove
                  </button>
                )}
              </article>
            );
          })}
        </div>
      </section>

      <section
        style={{
          background: 'rgba(255,255,255,0.03)',
          borderRadius: 'var(--radius-md)',
          padding: '20px',
          display: 'grid',
          gap: '16px'
        }}
      >
        <h3 style={{ margin: 0 }}>Add a new timer slot</h3>
        <form
          onSubmit={handleCreateSlot}
          style={{ display: 'grid', gap: '16px', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}
        >
          <label style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span>Label</span>
            <input value={label} onChange={(event) => setLabel(event.target.value)} required />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span>Duration (minutes)</span>
            <input
              type="number"
              min={1}
              max={180}
              value={minutes}
              onChange={(event) => setMinutes(Number(event.target.value))}
              required
            />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span>Linked color</span>
            <select value={colorId} onChange={(event) => setColorId(event.target.value)}>
              {presets.map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.name} · {preset.subtitle}
                </option>
              ))}
            </select>
          </label>
          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button type="submit" className="primary" style={{ width: '100%' }}>
              Save timer
            </button>
          </div>
        </form>
        {message && <span style={{ color: 'var(--color-success)' }}>{message}</span>}
      </section>
    </div>
  );
};

export default FocusTimer;
