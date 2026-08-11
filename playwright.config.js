const { defineConfig } = require("@playwright/test");

module.exports = defineConfig({
  testDir: "./tests/e2e",

  use: {
    baseURL: process.env.BASE_URL || String.fromCharCode(104,116,116,112,58,47,47,108,111,99,97,108,104,111,115,116,58,51,48,48,48),
    headless: true,
    screenshot: "only-on-failure",
    video: "retain-on-failure"
  }
});
