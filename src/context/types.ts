import type { ColorPreset } from '../data/colorPresets';

export type DeviceConnection = 'bluetooth' | 'usb';

export interface LuxaforDevice {
  id: string;
  name: string;
  connection: DeviceConnection;
  colorId: string;
  brightness: number;
  lastUpdated: string;
}

export interface TimerSlot {
  id: string;
  label: string;
  minutes: number;
  colorId: string;
}

export interface TimerState {
  activeSlotId: string | null;
  targetDeviceId: string | null;
  remainingSeconds: number;
  isRunning: boolean;
  startedAt: string | null;
}

export interface Preferences {
  defaultBrightness: number;
  autoSave: boolean;
  notifyOnComplete: boolean;
  operatingSystem: 'windows' | 'mac' | 'ios' | 'android';
  language: 'en';
}

export interface LuxaforState {
  version: string;
  devices: LuxaforDevice[];
  presets: ColorPreset[];
  preferences: Preferences;
  timerSlots: TimerSlot[];
  timer: TimerState;
}

export interface LuxaforContextValue extends LuxaforState {
  addDevice: (device: Omit<LuxaforDevice, 'id' | 'lastUpdated'>) => LuxaforDevice | null;
  removeDevice: (id: string) => void;
  updateDevice: (id: string, partial: Partial<LuxaforDevice>) => void;
  hydrateFromImport: (payload: Partial<LuxaforState>) => void;
  addCustomPreset: (preset: Omit<ColorPreset, 'id' | 'isCustom'>) => ColorPreset;
  updatePreset: (id: string, partial: Partial<ColorPreset>) => void;
  setDeviceColor: (deviceId: string, colorId: string) => void;
  setDeviceBrightness: (deviceId: string, brightness: number) => void;
  updatePreferences: (partial: Partial<Preferences>) => void;
  addTimerSlot: (slot: Omit<TimerSlot, 'id'>) => TimerSlot;
  removeTimerSlot: (id: string) => void;
  updateTimerSlot: (id: string, partial: Partial<TimerSlot>) => void;
  startTimer: (slotId: string, deviceId: string) => void;
  pauseTimer: () => void;
  resetTimer: () => void;
}
