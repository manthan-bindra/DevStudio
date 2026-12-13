module.exports = {
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["<rootDir>/src/test/setup.js"],
  moduleNameMapper: {
    // Vite's import.meta.env does not exist in Jest, so tests use a mock config.
    "^\\./apiConfig$": "<rootDir>/src/test/config.mock.js",
    "\\.css$": "<rootDir>/src/test/style.mock.js",
  },
};
