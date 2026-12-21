function project(name, options = {}) {
  return {
    displayName: name,
    preset: "jest-expo",
    testMatch: [`<rootDir>/__tests__/${name}/**/*.test.ts?(x)`],
    ...options,
  };
}

module.exports = {
  projects: [
    project("services"),
    project("components", { setupFilesAfterEnv: ["<rootDir>/__tests__/setup/components.tsx"] }),
    project("database"),
  ],
  watchman: false,
  maxWorkers: 2,
  collectCoverageFrom: [
    "{app,components,context,hooks,screens,services}/**/*.{ts,tsx}",
    "content/{localise,en-gb/measurements}.ts",
    "!services/interfaces/**",
    "!**/index.ts",
  ],
  coverageReporters: ["text-summary", "html", "lcovonly"],
};
