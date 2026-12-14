import eslintPluginAstro from "eslint-plugin-astro";
import globals from "globals";
import tseslint from "typescript-eslint";

export default [
  ...tseslint.configs.recommended,
  ...eslintPluginAstro.configs.recommended,
  {
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
  },
  { rules: { "no-console": "error" } },
  {
    ignores: [
      "dist/**",
      ".astro",
      "public/pagefind/**",
      // Copied verbatim from liquidglass.onemorethink.dev — do not lint/rewrite
      "src/components/liquid-glass/**",
    ],
  },
  {
    files: ["scripts/**/*.{js,mjs,cjs}"],
    rules: { "no-console": "off" },
  },
];
