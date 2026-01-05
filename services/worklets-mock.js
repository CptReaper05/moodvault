// Mock for react-native-worklets on web
// Worklets are not compatible with web platform

// Suppress any worklets errors
if (typeof window !== 'undefined') {
  try {
    // Prevent worklets from throwing errors
    const originalError = Error;
    // This is a no-op mock - worklets won't work on web but won't crash
  } catch (e) {
    // Ignore
  }
}

// Mock all worklets exports to prevent errors
const noop = () => {};
const identity = (x) => x;

// Default export
const WorkletsModule = {
  runOnJS: identity,
  runOnUI: identity,
  createWorklet: identity,
  installCoreFunctions: noop,
  assertWorkletsVersion: () => true,
  createSerializable: () => ({}),
  createSerializableObject: () => ({}),
  createSerializableNative: () => ({}),
};

export default WorkletsModule;

// Named exports
export const runOnJS = (fn) => fn;
export const runOnUI = (fn) => fn;
export const createWorklet = (fn) => fn;
export const installCoreFunctions = noop;

// Reanimated-compatible exports
// SharedValue mock - must have set, get, and value properties
const createSharedValue = (initialValue) => {
  let _value = initialValue;
  const sharedValue = {
    value: _value,
    get: () => _value,
    set: (newValue) => {
      _value = newValue;
      if (sharedValue.value !== undefined) {
        sharedValue.value = _value;
      }
    },
    addListener: () => {},
    removeListener: () => {},
    _value: _value,
  };
  // Make value reactive
  Object.defineProperty(sharedValue, 'value', {
    get: () => _value,
    set: (newValue) => { _value = newValue; },
    enumerable: true,
    configurable: true,
  });
  return sharedValue;
};

export const useSharedValue = (value) => createSharedValue(value);
export const useAnimatedStyle = (style) => style;
export const withTiming = (value) => value;
export const withSpring = (value) => value;
export const withRepeat = (value) => value;
export const withSequence = (...values) => values[values.length - 1];
export const withDelay = (delay, value) => value;
export const cancelAnimation = noop;
export const Easing = {
  linear: (t) => t,
  ease: (t) => t,
  quad: (t) => t * t,
  cubic: (t) => t * t * t,
  poly: (n) => (t) => Math.pow(t, n),
  sin: (t) => 1 - Math.cos((t * Math.PI) / 2),
  circle: (t) => 1 - Math.sqrt(1 - t * t),
  exp: (t) => Math.pow(2, 10 * (t - 1)),
  elastic: () => 1,
  back: () => 1,
  bounce: () => 1,
  bezier: () => 1,
  in: (easing) => easing,
  out: (easing) => easing,
  inOut: (easing) => easing,
};

// Threads module mock
export const Threads = {
  spawn: (fn) => Promise.resolve(),
  terminate: noop,
};

// Serializable mock
export const createSerializableObject = () => ({});
export const createSerializableNative = () => ({});
export const createSerializable = () => ({}); // Main function reanimated uses

// Version assertion (required by reanimated)
export const assertWorkletsVersion = () => {
  // No-op on web - worklets not supported
  return true;
};

// CommonJS export support (for require() calls)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    ...WorkletsModule,
    runOnJS: identity,
    runOnUI: identity,
    createWorklet: identity,
    installCoreFunctions: noop,
    assertWorkletsVersion: () => true,
    useSharedValue: (value) => {
      let _value = value;
      return {
        value: _value,
        get: () => _value,
        set: (newValue) => { _value = newValue; },
        addListener: () => {},
        removeListener: () => {},
      };
    },
    useAnimatedStyle: (style) => style,
    withTiming: (value) => value,
    withSpring: (value) => value,
    withRepeat: (value) => value,
    withSequence: (...values) => values[values.length - 1],
    withDelay: (delay, value) => value,
    cancelAnimation: noop,
    Easing,
    Threads,
    createSerializableObject: () => ({}),
    createSerializableNative: () => ({}),
    createSerializable: () => ({}), // Main function reanimated uses
  };
}

