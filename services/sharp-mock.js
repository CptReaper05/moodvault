/**
 * Mock for 'sharp' image processing library
 * Not needed for text-only transformers.js models
 */

// Export empty function to satisfy imports
module.exports = function() {
  throw new Error('Image processing not supported in this environment');
};
