/* eslint-env node */
module.exports = {
  root: true,
  env: { browser: true, es2022: true },
  extends: ["eslint:recommended"],
  parser: "@typescript-eslint/parser",
  parserOptions: { ecmaVersion: "latest", sourceType: "module" },
  plugins: ["@typescript-eslint", "react-hooks"],
  ignorePatterns: ["dist", "node_modules"],
  rules: {
    "no-unused-vars": "off",
    "@typescript-eslint/no-unused-vars": "error",
    "react-hooks/rules-of-hooks": "error",
    "react-hooks/exhaustive-deps": "warn",
    "no-restricted-syntax": [
      "error",
      {
        selector: "Literal[value=/\\b(ml|mr|pl|pr)-\\d/]",
        message: "Use logical spacing utilities (ms-/me-/ps-/pe-) instead of physical left/right.",
      },
      {
        selector: "Literal[value=/\\btext-(left|right)\\b/]",
        message: "Use text-start/text-end instead of text-left/text-right.",
      },
      {
        selector: "Literal[value=/\\b(left|right)-\\d/]",
        message: "Use start-*/end-* instead of physical left-*/right-*.",
      },
    ],
  },
};
