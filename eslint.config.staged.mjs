import { defineConfig } from "eslint/config";

import baseConfig from "./eslint.config.mjs";

// Pre-commit variant used by lint-staged: the full rule set minus the
// type-aware rules. Building the TypeScript program for those costs seconds
// on every commit, even for a single file; they still run in `pnpm run lint`,
// `pnpm run verify` and CI, so nothing reaches main unchecked.
export default defineConfig([
  ...baseConfig,
  {
    files: ["src/**/*.{ts,tsx}"],
    languageOptions: {
      parserOptions: { projectService: false },
    },
    rules: {
      "@typescript-eslint/no-floating-promises": "off",
      "@typescript-eslint/no-misused-promises": "off",
    },
  },
]);
