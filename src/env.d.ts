/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_ENABLE_QA_FIXTURES?: string;
  readonly VITE_ENABLE_RESEARCH_LAB?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
