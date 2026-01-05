/**
 * PIN Lock Service
 * Secure the app with a PIN code
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

const PIN_KEY = '@app_pin';
const PIN_ENABLED_KEY = '@pin_enabled';
const LAST_UNLOCK_KEY = '@last_unlock';
const AUTO_LOCK_TIMEOUT = 5 * 60 * 1000; // 5 minutes

// Simple hash function for PIN (not cryptographic but sufficient for demo)
const hashPin = async (pin) => {
  let hash = 0;
  const str = pin + 'pocket-therapist-salt';
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return hash.toString();
};

export const isPinEnabled = async () => {
  try {
    const enabled = await AsyncStorage.getItem(PIN_ENABLED_KEY);
    return enabled === 'true';
  } catch (error) {
    return false;
  }
};

export const hasPin = async () => {
  try {
    const pin = await AsyncStorage.getItem(PIN_KEY);
    return pin !== null;
  } catch (error) {
    return false;
  }
};

export const setPin = async (pin) => {
  try {
    if (pin.length < 4) {
      return { success: false, error: 'PIN must be at least 4 digits' };
    }
    
    const hashedPin = await hashPin(pin);
    await AsyncStorage.setItem(PIN_KEY, hashedPin);
    await AsyncStorage.setItem(PIN_ENABLED_KEY, 'true');
    
    return { success: true };
  } catch (error) {
    return { success: false, error: 'Failed to set PIN' };
  }
};

export const verifyPin = async (pin) => {
  try {
    const storedPin = await AsyncStorage.getItem(PIN_KEY);
    if (!storedPin) return false;
    
    const hashedPin = await hashPin(pin);
    const isValid = hashedPin === storedPin;
    
    if (isValid) {
      await recordUnlock();
    }
    
    return isValid;
  } catch (error) {
    return false;
  }
};

export const changePin = async (oldPin, newPin) => {
  try {
    const isValid = await verifyPin(oldPin);
    if (!isValid) {
      return { success: false, error: 'Current PIN is incorrect' };
    }
    
    return await setPin(newPin);
  } catch (error) {
    return { success: false, error: 'Failed to change PIN' };
  }
};

export const disablePin = async (pin) => {
  try {
    const isValid = await verifyPin(pin);
    if (!isValid) {
      return { success: false, error: 'PIN is incorrect' };
    }
    
    await AsyncStorage.setItem(PIN_ENABLED_KEY, 'false');
    return { success: true };
  } catch (error) {
    return { success: false, error: 'Failed to disable PIN' };
  }
};

export const removePin = async (pin) => {
  try {
    const isValid = await verifyPin(pin);
    if (!isValid) {
      return { success: false, error: 'PIN is incorrect' };
    }
    
    await AsyncStorage.removeItem(PIN_KEY);
    await AsyncStorage.removeItem(PIN_ENABLED_KEY);
    await AsyncStorage.removeItem(LAST_UNLOCK_KEY);
    
    return { success: true };
  } catch (error) {
    return { success: false, error: 'Failed to remove PIN' };
  }
};

const recordUnlock = async () => {
  try {
    await AsyncStorage.setItem(LAST_UNLOCK_KEY, Date.now().toString());
  } catch (error) {
    console.error('Failed to record unlock:', error);
  }
};

export const setPinEnabled = async (enabled) => {
  try {
    await AsyncStorage.setItem(PIN_ENABLED_KEY, enabled ? 'true' : 'false');
    return { success: true };
  } catch (error) {
    return { success: false, error: 'Failed to set PIN enabled status' };
  }
};

export const shouldLock = async () => {
  try {
    const enabled = await isPinEnabled();
    if (!enabled) return false;
    
    const lastUnlock = await AsyncStorage.getItem(LAST_UNLOCK_KEY);
    if (!lastUnlock) return true;
    
    const elapsed = Date.now() - parseInt(lastUnlock);
    return elapsed > AUTO_LOCK_TIMEOUT;
  } catch (error) {
    return true; // Lock on error for security
  }
};
