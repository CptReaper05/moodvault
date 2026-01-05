const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

// Add Firebase to source extensions
config.resolver.sourceExts = [...config.resolver.sourceExts, 'mjs', 'cjs'];

// Configure transformer to handle import.meta
config.transformer = {
  ...config.transformer,
  getTransformOptions: async () => ({
    transform: {
      experimentalImportSupport: false,
      inlineRequires: true,
    },
  }),
};

// Add path alias for @/
config.resolver.alias = {
  '@': path.resolve(__dirname),
};

// Resolve expo-sqlite conditionally based on platform
config.resolver.resolveRequest = (context, moduleName, platform) => {
  // Redirect expo-sqlite to a mock on web
  if (moduleName === 'expo-sqlite' && platform === 'web') {
    return {
      filePath: path.resolve(__dirname, 'services', 'db-mock.js'),
      type: 'sourceFile',
    };
  }
  
  // Mock sharp (image processing library not needed for text-only transformers.js)
  if (moduleName === 'sharp') {
    return {
      filePath: path.resolve(__dirname, 'services', 'sharp-mock.js'),
      type: 'sourceFile',
    };
  }
  
  // Mock onnxruntime-node (we use transformers.js WebGL backend instead)
  if (moduleName === 'onnxruntime-node') {
    return {
      type: 'empty',
    };
  }
  
  // Mock react-native-worklets on web (not compatible with web)
  // This must be done before reanimated tries to load it
  if (moduleName === 'react-native-worklets' && platform === 'web') {
    return {
      filePath: path.resolve(__dirname, 'services', 'worklets-mock.js'),
      type: 'sourceFile',
    };
  }
  
  // Also catch worklets imports from reanimated
  if (moduleName.includes('worklets') && platform === 'web') {
    return {
      filePath: path.resolve(__dirname, 'services', 'worklets-mock.js'),
      type: 'sourceFile',
    };
  }
  
  // Mock react-native-reanimated on web to prevent worklets errors
  if (moduleName === 'react-native-reanimated' && platform === 'web') {
    return {
      filePath: path.resolve(__dirname, 'services', 'reanimated-mock.js'),
      type: 'sourceFile',
    };
  }
  
  // Default resolver (will use the alias we set above)
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
