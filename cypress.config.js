const { defineConfig } = require("cypress");

module.exports = defineConfig({
  e2e: {
    baseUrl: "http://localhost:8080",
    supportFile: "cypress/support/e2e.js",
    specPattern: "cypress/e2e/**/*.cy.js",
    setupNodeEvents(on, config) {
      // espaço reservado para plugins/eventos futuros
      return config;
    },
  },
  defaultCommandTimeout: 8000,
  retries: {
    runMode: 1,
    openMode: 0,
  },
});
