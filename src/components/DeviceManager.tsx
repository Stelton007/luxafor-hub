import React, { useEffect, useMemo, useState } from 'react';
import { useLuxafor } from '../context/LuxaforProvider';
import type { DeviceConnection } from '../context/types';
import { formatDistanceToNow } from 'date-fns';

const DeviceManager: React.FC = () => {
  const {
    devices,
    presets,
    addDevice,
    removeDevice,
    updateDevice,
    setDeviceColor,
    setDeviceBrightness,
    preferences
  } = useLuxafor();
  const [name, setName] = useState('LUX-');
  const [connection, setConnection] = useState<DeviceConnection>('bluetooth');
  const [colorId, setColorId] = useState(presets[1]?.id ?? 'on');
  const [brightness, setBrightness] = useState(preferences.defaultBrightness);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);

  const sortedDevices = useMemo(
    () =>
      [...devices].sort((a, b) => a.name.localeCompare(b.name)).map((device) => ({
        ...device,
        color: presets.find((preset) => preset.id === device.colorId) || presets[0]
      })),
    [devices, presets]
  );

  useEffect(() => {
    if (!presets.find((preset) => preset.id === colorId)) {
      setColorId(presets[0]?.id ?? 'on');
    }
  }, [colorId, presets]);

  const handleAddDevice = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    const trimmed = name.trim();
    if (!trimmed.toUpperCase().startsWith('LUX')) {
      setError('Device names must start with “LUX”.');
      return;
    }
    const created = addDevice({
      name: trimmed,
      connection,
      colorId,
      brightness
    });
    if (!created) {
      setError('Unable to add device. Please ensure the name begins with “LUX”.');
      return;
    }
    setInfo(`${created.name} added to your workspace.`);
    setName('LUX-');
    setBrightness(preferences.defaultBrightness);
  };

  const handleScan = async () => {
    setError(null);
    setInfo(null);
    if (!('bluetooth' in navigator) || !navigator.bluetooth || !navigator.bluetooth.requestDevice) {
      setError('Web Bluetooth is not supported on this device. Use manual pairing instead.');
      return;
    }
    try {
      setIsScanning(true);
      const device = await navigator.bluetooth.requestDevice({
        filters: [{ namePrefix: 'LUX' }],
        optionalServices: []
      });
      if (device.name) {
        setName(device.name);
        setConnection('bluetooth');
        setInfo(`Found ${device.name}. Complete the pairing to save it.`);
      } else {
        setInfo('Bluetooth device found. Enter the device name to register it.');
      }
    } catch (scanError) {
      setError(scanError instanceof Error ? scanError.message : 'Unable to complete Bluetooth scan.');
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <div style={{ display: 'grid', gap: '32px' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px' }}>
        <div>
          <h2 style={{ margin: 0 }}>Devices</h2>
          <p style={{ margin: '4px 0 0 0', color: 'var(--color-muted)' }}>
            Pair Luxafor Bluetooth or USB hardware and manage each device independently.
          </p>
        </div>
        <button type="button" className="secondary" onClick={handleScan} disabled={isScanning}>
          {isScanning ? 'Scanning…' : 'Scan for Bluetooth devices'}
        </button>
      </header>

      <form
        onSubmit={handleAddDevice}
        style={{
          display: 'grid',
          gap: '16px',
          background: 'rgba(255,255,255,0.03)',
          borderRadius: 'var(--radius-md)',
          padding: '20px'
        }}
      >
        <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span>Device name</span>
            <input value={name} onChange={(event) => setName(event.target.value)} placeholder="LUX-" required />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span>Connection type</span>
            <select value={connection} onChange={(event) => setConnection(event.target.value as DeviceConnection)}>
              <option value="bluetooth">Bluetooth</option>
              <option value="usb">USB</option>
            </select>
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span>Preset color</span>
            <select value={colorId} onChange={(event) => setColorId(event.target.value)}>
              {presets.map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.name} · {preset.subtitle}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <span>Brightness {brightness}%</span>
          <input
            type="range"
            min={0}
            max={100}
            value={brightness}
            onChange={(event) => setBrightness(Number(event.target.value))}
          />
        </label>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
          <button type="submit" className="primary">
            Add device
          </button>
          {error && <span style={{ color: 'var(--color-danger)' }}>{error}</span>}
          {info && <span style={{ color: 'var(--color-success)' }}>{info}</span>}
        </div>
      </form>

      <div style={{ display: 'grid', gap: '16px' }}>
        {sortedDevices.length === 0 ? (
          <p style={{ color: 'var(--color-muted)', margin: 0 }}>No Luxafor devices yet. Add a device to get started.</p>
        ) : (
          sortedDevices.map((device) => (
            <article
              key={device.id}
              style={{
                display: 'grid',
                gap: '16px',
                padding: '20px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid rgba(255,255,255,0.06)',
                background: 'rgba(0,0,0,0.25)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px' }}>
                <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                  <span
                    aria-hidden
                    style={{
                      width: '46px',
                      height: '46px',
                      borderRadius: '16px',
                      background: device.color?.hex,
                      boxShadow: `0 0 32px ${device.color?.hex}55`
                    }}
                  />
                  <div>
                    <h3 style={{ margin: 0 }}>{device.name}</h3>
                    <p style={{ margin: '4px 0 0 0', color: 'var(--color-muted)' }}>
                      {device.connection.toUpperCase()} • {device.color?.name} • Brightness {device.brightness}%
                    </p>
                    <p style={{ margin: '4px 0 0 0', color: 'var(--color-muted)', fontSize: '0.85rem' }}>
                      Updated {formatDistanceToNow(new Date(device.lastUpdated), { addSuffix: true })}
                    </p>
                  </div>
                </div>
                <button type="button" className="secondary" onClick={() => removeDevice(device.id)}>
                  Remove
                </button>
              </div>
              <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))' }}>
                <label style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <span>Device name</span>
                  <input
                    value={device.name}
                    onChange={(event) => {
                      const nextName = event.target.value;
                      if (!nextName.trim() || !nextName.toUpperCase().startsWith('LUX')) {
                        return;
                      }
                      updateDevice(device.id, { name: nextName });
                    }}
                  />
                </label>
                <label style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <span>Connection</span>
                  <select
                    value={device.connection}
                    onChange={(event) => updateDevice(device.id, { connection: event.target.value as DeviceConnection })}
                  >
                    <option value="bluetooth">Bluetooth</option>
                    <option value="usb">USB</option>
                  </select>
                </label>
                <label style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <span>Scene color</span>
                  <select value={device.colorId} onChange={(event) => setDeviceColor(device.id, event.target.value)}>
                    {presets.map((preset) => (
                      <option key={preset.id} value={preset.id}>
                        {preset.name} · {preset.subtitle}
                      </option>
                    ))}
                  </select>
                </label>
                <label style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <span>Brightness {device.brightness}%</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={device.brightness}
                    onChange={(event) => setDeviceBrightness(device.id, Number(event.target.value))}
                  />
                </label>
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  );
};

export default DeviceManager;
