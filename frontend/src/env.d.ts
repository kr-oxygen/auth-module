/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly REACT_APP_API_URL?: string;
}

interface ProcessEnv {
  REACT_APP_API_URL?: string;
}

declare const process: { env: ProcessEnv } | undefined;
