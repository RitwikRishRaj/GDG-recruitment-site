import { defineConfig, globalIgnores } from "eslint/config";
import nextCoreWebVitals from "eslint-config-next/core-web-vitals";

export default defineConfig([
  // Keep the starter on the flat config export that actually runs under the pinned ESLint/Next toolchain.
  ...nextCoreWebVitals,
  // 21st.dev Frosted Folder Lookbook (adapted): its curried onHover(k, v) handler factory and ref-callback helper only
  // touch refs when an event or commit happens, which the React Compiler ref rule can't see.
  { files: ["src/components/ui/frosted-folder-lookbook.tsx"], rules: { "react-hooks/refs": "off" } },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", ".claude/**"]),
]);
