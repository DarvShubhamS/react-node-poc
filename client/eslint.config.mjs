import globals from "globals";
import js from "@eslint/js";
import pluginReact from "eslint-plugin-react";
import eslintConfigPrettier from "eslint-config-prettier";

export default [
  // Base configurations
  js.configs.recommended,
  pluginReact.configs.flat.recommended,

  // Configuration for your source files
  {
    files: ["src/**/*.{js,jsx,ts,tsx}"],
    languageOptions: {
      globals: {
        ...globals.browser,
      },
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
    },
    settings: {
      react: {
        version: "detect", // Automatically detect the React version
      },
    },
  },

  // Prettier config must be last to override other formatting rules
  eslintConfigPrettier,
];
