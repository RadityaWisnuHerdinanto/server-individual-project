module.exports = {
  testEnvironment: "node",
  testMatch: ["**/__test__/**/*.test.js"],
  collectCoverage: true,
  collectCoverageFrom: [
    "**/*.js",
    "!**/node_modules/**",
    "!**/config/**",
    "!**/www.js**",
    "!**/app.js**",
    "!**/jest.config.js**",
    "!**/coverage/**",
    "!**/migrations/**",
    "!**/models/index.js**",
    "!**/testSocket.js**"
  ],
  coverageThreshold: {
    global: {
      branches: 90,
      functions: 90,
      lines: 90,
      statements: 90,
    },
  },
  verbose: true,
};
