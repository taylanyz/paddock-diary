import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Hand-compacted canvas drawings; tsc does not check these, so catch typos here.
    files: ["src/features/circuit-posters/art/**/*.js"],
    languageOptions: { globals: { document: "readonly", Path2D: "readonly", AudioContext: "readonly", requestAnimationFrame: "readonly" } },
    rules: { "@typescript-eslint/no-unused-expressions": "off", "no-undef": "error" },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Design drafts, not part of the app.
    "taslaklar/**",
  ]),
]);

export default eslintConfig;
