// Mock expo-sqlite for web platform
// This file is used by Metro bundler when targeting web

export const openDatabaseAsync = () => {
  throw new Error('SQLite not available on web - using AsyncStorage fallback');
};

export default {
  openDatabaseAsync
};
