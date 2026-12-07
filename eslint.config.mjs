import { dirname } from "path";
import { createRequire } from "module";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// pnpm doesn't hoist eslint-config-next's plugins, so resolve them from its own folder.
const nextConfigDir = dirname(createRequire(import.meta.url).resolve("eslint-config-next"));
const compat = new FlatCompat({ baseDirectory: __dirname, resolvePluginsRelativeTo: nextConfigDir });

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    ignores: [".next/**", "out/**", "build/**", "next-env.d.ts"],
  },
];

export default eslintConfig;
