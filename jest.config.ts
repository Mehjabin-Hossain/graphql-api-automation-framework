import type { Config } from "jest";

const config: Config = {
  preset: "ts-jest",

  testEnvironment: "allure-jest/node",

  testEnvironmentOptions: {
    resultsDir: "allure-results",
  },

  testMatch: ["<rootDir>/tests/**/*.test.ts"],

  setupFiles: ["<rootDir>/tests/setup.ts"],

  testTimeout: 30000,

  collectCoverageFrom: [
    "server/**/*.ts",
    "src/**/*.ts",
    "!**/*.types.ts",
  ],

  coverageDirectory: "coverage",

  reporters: ["default"],
};

export default config;