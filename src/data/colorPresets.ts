export interface ColorPreset {
  id: string;
  name: string;
  subtitle: string;
  hex: string;
  isCustom?: boolean;
}

export const defaultPresets: ColorPreset[] = [
  { id: 'off', name: 'Off', subtitle: 'Offline', hex: '#000000' },
  { id: 'on', name: 'On', subtitle: 'Available', hex: '#c0c0c0' },
  { id: 'busy', name: 'Busy', subtitle: 'Busy', hex: '#ff0000' },
  { id: 'green', name: 'Green', subtitle: 'Available', hex: '#00ff00' },
  { id: 'blue', name: 'Blue', subtitle: 'In a Meeting', hex: '#0000ff' },
  { id: 'yellow-brb', name: 'Yellow', subtitle: 'Be Right Back', hex: '#ffff00' },
  { id: 'yellow-away', name: 'Yellow', subtitle: 'Away', hex: '#ffff00' },
  { id: 'cyan', name: 'Cyan', subtitle: 'Busy', hex: '#00ffff' },
  { id: 'magenta', name: 'Magenta', subtitle: 'Do Not Disturb', hex: '#ff00ff' }
];
