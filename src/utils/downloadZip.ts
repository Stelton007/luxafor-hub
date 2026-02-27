import type { LuxaforState } from '../context/types';

export async function downloadWorkspaceArchive(state: LuxaforState) {
  const [{ default: JSZip }, { saveAs }] = await Promise.all([
    import('jszip'),
    import('file-saver')
  ]);

  const zip = new JSZip();
  const metadata = {
    exportedAt: new Date().toISOString(),
    version: state.version,
    deviceCount: state.devices.length,
    timerSlots: state.timerSlots.length
  };

  zip.file(
    'luxafor-hub-settings.json',
    JSON.stringify(
      {
        metadata,
        devices: state.devices,
        presets: state.presets,
        preferences: state.preferences,
        timerSlots: state.timerSlots
      },
      null,
      2
    )
  );

  zip.file(
    'README.txt',
    `Luxafor HUB portable export\n\nVersion: ${state.version}\nDevices: ${state.devices.length}\nTimer slots: ${state.timerSlots.length}\n\nImport instructions:\n1. Visit https://www.abm.dk/lux\n2. Open the Setup panel in Luxafor HUB\n3. Choose "Import configuration" and select this archive.`
  );

  const blob = await zip.generateAsync({ type: 'blob' });
  saveAs(blob, `luxafor-hub-${state.version}.zip`);
}
