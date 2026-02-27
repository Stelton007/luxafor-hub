import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { defaultPresets } from '../data/colorPresets';
import type { ColorPreset } from '../data/colorPresets';
import type {
  LuxaforContextValue,
  LuxaforDevice,
  LuxaforState,
  Preferences,
  TimerSlot,
  TimerState
} from './types';

const STORAGE_KEY = 'luxafor-hub-state-v1';
const VERSION = '1.0.0';

const defaultTimer: TimerState = {
  activeSlotId: null,
  targetDeviceId: null,
  remainingSeconds: 0,
  isRunning: false,
  startedAt: null
};

const defaultPreferences: Preferences = {
  defaultBrightness: 75,
  autoSave: true,
  notifyOnComplete: false,
  operatingSystem: 'windows',
  language: 'en'
};

const initialState: LuxaforState = {
  version: VERSION,
  devices: [],
  presets: defaultPresets,
  preferences: defaultPreferences,
  timerSlots: [
    { id: 'focus-25', label: 'Deep Focus', minutes: 25, colorId: 'busy' },
    { id: 'short-5', label: 'Short Break', minutes: 5, colorId: 'green' },
    { id: 'long-15', label: 'Long Break', minutes: 15, colorId: 'blue' }
  ],
  timer: defaultTimer
};

function safeParseState(value: string | null): LuxaforState | null {
  if (!value) return null;
  try {
    const parsed = JSON.parse(value) as LuxaforState;
    if (!parsed.version) {
      return { ...parsed, version: VERSION };
    }
    return parsed;
  } catch (error) {
    console.warn('Luxafor HUB: Unable to parse stored state', error);
    return null;
  }
}

const LuxaforContext = createContext<LuxaforContextValue | undefined>(undefined);

function generateId(prefix: string) {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

function mergePresets(base: ColorPreset[], next: ColorPreset[]): ColorPreset[] {
  const known = new Map(base.map((preset) => [preset.id, preset]));
  next.forEach((preset) => {
    known.set(preset.id, preset);
  });
  return Array.from(known.values());
}

export const LuxaforProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [state, setState] = useState<LuxaforState>(() => {
    if (typeof window === 'undefined') return initialState;
    const stored = safeParseState(window.localStorage.getItem(STORAGE_KEY));
    if (!stored) return initialState;
    return {
      ...initialState,
      ...stored,
      presets: mergePresets(defaultPresets, stored.presets || []),
      timerSlots: stored.timerSlots?.length ? stored.timerSlots : initialState.timerSlots,
      preferences: { ...defaultPreferences, ...stored.preferences },
      timer: { ...defaultTimer, ...stored.timer }
    };
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !state.preferences.autoSave) {
      return;
    }
    const serialisable = { ...state };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(serialisable));
  }, [state]);

  useEffect(() => {
    if (!state.timer.isRunning) return;
    const interval = window.setInterval(() => {
      setState((current) => {
        if (!current.timer.isRunning) return current;
        const remaining = Math.max(current.timer.remainingSeconds - 1, 0);
        if (remaining === 0) {
          if (current.preferences.notifyOnComplete && 'Notification' in window) {
            if (Notification.permission === 'granted') {
              new Notification('Luxafor HUB', {
                body: 'Timer complete. Take a moment to choose your next focus.',
                icon: '/luxafor.svg'
              });
            }
          }
        }
        return {
          ...current,
          timer: {
            ...current.timer,
            remainingSeconds: remaining,
            isRunning: remaining === 0 ? false : current.timer.isRunning,
            startedAt: remaining === 0 ? null : current.timer.startedAt,
            activeSlotId: remaining === 0 ? null : current.timer.activeSlotId,
            targetDeviceId: remaining === 0 ? null : current.timer.targetDeviceId
          }
        };
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [state.timer.isRunning, state.preferences.notifyOnComplete]);

  const addDevice = useCallback<LuxaforContextValue['addDevice']>((device) => {
    const normalized = device.name.trim();
    if (!normalized.toUpperCase().startsWith('LUX')) {
      return null;
    }
    const newDevice: LuxaforDevice = {
      ...device,
      id: generateId('device'),
      name: normalized,
      colorId: device.colorId || defaultPresets[1]?.id || 'on',
      brightness: device.brightness ?? state.preferences.defaultBrightness,
      lastUpdated: new Date().toISOString()
    };
    setState((current) => ({ ...current, devices: [...current.devices, newDevice] }));
    return newDevice;
  }, [state.preferences.defaultBrightness]);

  const removeDevice = useCallback<LuxaforContextValue['removeDevice']>((id) => {
    setState((current) => ({
      ...current,
      devices: current.devices.filter((device) => device.id !== id)
    }));
  }, []);

  const updateDevice = useCallback<LuxaforContextValue['updateDevice']>((id, partial) => {
    setState((current) => ({
      ...current,
      devices: current.devices.map((device) =>
        device.id === id
          ? {
              ...device,
              ...partial,
              lastUpdated: new Date().toISOString()
            }
          : device
      )
    }));
  }, []);

  const hydrateFromImport = useCallback<LuxaforContextValue['hydrateFromImport']>((payload) => {
    setState((current) => ({
      ...current,
      version: payload.version ?? current.version,
      devices: payload.devices
        ? payload.devices.map((device) => ({
            ...device,
            brightness: Math.min(Math.max(device.brightness ?? current.preferences.defaultBrightness, 0), 100),
            lastUpdated: device.lastUpdated ?? new Date().toISOString()
          }))
        : current.devices,
      presets: payload.presets ? mergePresets(defaultPresets, payload.presets) : current.presets,
      preferences: payload.preferences
        ? { ...current.preferences, ...payload.preferences }
        : current.preferences,
      timerSlots: payload.timerSlots?.length ? payload.timerSlots : current.timerSlots,
      timer: payload.timer ? { ...current.timer, ...payload.timer } : current.timer
    }));
  }, []);

  const addCustomPreset = useCallback<LuxaforContextValue['addCustomPreset']>((preset) => {
    const id = generateId('custom');
    const customPreset: ColorPreset = {
      ...preset,
      id,
      name: preset.name.trim() || 'Custom',
      isCustom: true
    };
    setState((current) => ({ ...current, presets: [...current.presets, customPreset] }));
    return customPreset;
  }, []);

  const updatePreset = useCallback<LuxaforContextValue['updatePreset']>((id, partial) => {
    setState((current) => ({
      ...current,
      presets: current.presets.map((preset) =>
        preset.id === id
          ? {
              ...preset,
              ...partial
            }
          : preset
      )
    }));
  }, []);

  const setDeviceColor = useCallback<LuxaforContextValue['setDeviceColor']>((deviceId, colorId) => {
    updateDevice(deviceId, { colorId });
  }, [updateDevice]);

  const setDeviceBrightness = useCallback<LuxaforContextValue['setDeviceBrightness']>((deviceId, brightness) => {
    updateDevice(deviceId, { brightness: Math.min(Math.max(brightness, 0), 100) });
  }, [updateDevice]);

  const updatePreferences = useCallback<LuxaforContextValue['updatePreferences']>((partial) => {
    setState((current) => ({
      ...current,
      preferences: { ...current.preferences, ...partial }
    }));
  }, []);

  const addTimerSlot = useCallback<LuxaforContextValue['addTimerSlot']>((slot) => {
    const timerSlot: TimerSlot = { ...slot, id: generateId('slot') };
    setState((current) => ({ ...current, timerSlots: [...current.timerSlots, timerSlot] }));
    return timerSlot;
  }, []);

  const removeTimerSlot = useCallback<LuxaforContextValue['removeTimerSlot']>((id) => {
    setState((current) => ({
      ...current,
      timerSlots: current.timerSlots.filter((slot) => slot.id !== id),
      timer: current.timer.activeSlotId === id ? defaultTimer : current.timer
    }));
  }, []);

  const updateTimerSlot = useCallback<LuxaforContextValue['updateTimerSlot']>((id, partial) => {
    setState((current) => ({
      ...current,
      timerSlots: current.timerSlots.map((slot) => (slot.id === id ? { ...slot, ...partial } : slot))
    }));
  }, []);

  const startTimer = useCallback<LuxaforContextValue['startTimer']>((slotId, deviceId) => {
    setState((current) => {
      const slot = current.timerSlots.find((item) => item.id === slotId);
      const device = current.devices.find((item) => item.id === deviceId);
      if (!slot || !device) return current;
      return {
        ...current,
        devices: current.devices.map((item) =>
          item.id === deviceId
            ? {
                ...item,
                colorId: slot.colorId,
                lastUpdated: new Date().toISOString()
              }
            : item
        ),
        timer: {
          activeSlotId: slotId,
          targetDeviceId: deviceId,
          remainingSeconds: slot.minutes * 60,
          isRunning: true,
          startedAt: new Date().toISOString()
        }
      };
    });
  }, []);

  const pauseTimer = useCallback(() => {
    setState((current) => ({
      ...current,
      timer: { ...current.timer, isRunning: false }
    }));
  }, []);

  const resetTimer = useCallback(() => {
    setState((current) => ({
      ...current,
      timer: defaultTimer
    }));
  }, []);

  const value = useMemo<LuxaforContextValue>(
    () => ({
      ...state,
      addDevice,
      removeDevice,
      updateDevice,
      hydrateFromImport,
      addCustomPreset,
      updatePreset,
      setDeviceColor,
      setDeviceBrightness,
      updatePreferences,
      addTimerSlot,
      removeTimerSlot,
      updateTimerSlot,
      startTimer,
      pauseTimer,
      resetTimer
    }),
    [
      state,
      addDevice,
      removeDevice,
      updateDevice,
      hydrateFromImport,
      addCustomPreset,
      updatePreset,
      setDeviceColor,
      setDeviceBrightness,
      updatePreferences,
      addTimerSlot,
      removeTimerSlot,
      updateTimerSlot,
      startTimer,
      pauseTimer,
      resetTimer
    ]
  );

  return <LuxaforContext.Provider value={value}>{children}</LuxaforContext.Provider>;
};

export function useLuxafor() {
  const context = useContext(LuxaforContext);
  if (!context) {
    throw new Error('useLuxafor must be used within LuxaforProvider');
  }
  return context;
}
