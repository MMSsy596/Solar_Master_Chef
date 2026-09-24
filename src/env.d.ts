/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_ENABLE_QA_FIXTURES?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
