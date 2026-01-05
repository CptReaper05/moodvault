// Mock for react-native-reanimated on web
// Reanimated works differently on web and doesn't need worklets

// Create a simple mock that provides basic reanimated functionality
const noop = () => {};
const identity = (x) => x;

// SharedValue mock
const createSharedValue = (initialValue) => {
  let _value = initialValue;
  return {
    value: _value,
    get: () => _value,
    set: (newValue) => {
      _value = newValue;
    },
    addListener: noop,
    removeListener: noop,
  };
};

// Export all reanimated functions
module.exports = {
  default: {
    useSharedValue: createSharedValue,
    useAnimatedStyle: identity,
    withTiming: identity,
    withSpring: identity,
    withRepeat: identity,
    withSequence: identity,
    withDelay: identity,
    cancelAnimation: noop,
    Easing: {
      linear: identity,
      ease: identity,
      in: identity,
      out: identity,
      inOut: identity,
    },
  },
  useSharedValue: createSharedValue,
  useAnimatedStyle: identity,
  withTiming: identity,
  withSpring: identity,
  withRepeat: identity,
  withSequence: identity,
  withDelay: identity,
  cancelAnimation: noop,
  Easing: {
    linear: identity,
    ease: identity,
    in: identity,
    out: identity,
    inOut: identity,
  },
  runOnJS: identity,
  runOnUI: identity,
};

