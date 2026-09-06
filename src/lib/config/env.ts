interface SupabaseConfig {
  url: string;
  anonKey: string;
}

interface AIConfig {
  workersAi?: {
    accountId: string;
    apiToken: string;
  };
  groq: {
    apiKey: string;
  };
  openrouter: {
    apiKey: string;
  };
}

interface JobApisConfig {
  adzuna: {
    appId: string;
    appKey: string;
  };
  serpapi: {
    apiKey: string;
  };
  remotive: {
    apiUrl: string;
  };
  remoteok: {
    apiUrl: string;
  };
  wwr: {
    apiUrl: string;
  };
  jooble: {
    apiUrl: string;
  };
}

interface CloudflareConfig {
  accountId?: string;
  apiToken?: string;
}

export interface EnvConfig {
  supabase: SupabaseConfig;
  betterAuthUrl: string;
  ai: AIConfig;
  jobApis: JobApisConfig;
  cloudflare: CloudflareConfig;
}

class EnvironmentError extends Error {
  constructor(variableName: string) {
    super(`Missing required environment variable: ${variableName}`);
    this.name = 'EnvironmentError';
  }
}

function getRequiredVar(name: string): string {
  const value = process.env[name];
  if (!value || value.trim() === '') {
    throw new EnvironmentError(name);
  }
  return value;
}

function getOptionalVar(name: string, fallback: string): string {
  return process.env[name] || fallback;
}

export function getEnvConfig(): EnvConfig {
  return {
    supabase: {
      url: getRequiredVar('SUPABASE_URL'),
      anonKey: getRequiredVar('SUPABASE_ANON_KEY'),
    },
    betterAuthUrl: getOptionalVar('BETTER_AUTH_URL', 'http://acharylab.140.245.227.176.nip.io/api/auth'),
    ai: {
      workersAi: (() => {
        const accountId = process.env.WORKERS_AI_ACCOUNT_ID;
        const apiToken = process.env.WORKERS_AI_API_TOKEN;
        return accountId && apiToken ? { accountId, apiToken } : undefined;
      })(),
      groq: {
        apiKey: getRequiredVar('GROQ_API_KEY'),
      },
      openrouter: {
        apiKey: getRequiredVar('OPENROUTER_API_KEY'),
      },
    },
    jobApis: {
      adzuna: {
        appId: getRequiredVar('ADZUNA_APP_ID'),
        appKey: getRequiredVar('ADZUNA_APP_KEY'),
      },
      serpapi: {
        apiKey: getRequiredVar('SERPAPI_KEY'),
      },
      remotive: {
        apiUrl: getOptionalVar('REMOTIVE_API_URL', 'https://remotive.com/api/remote-jobs'),
      },
      remoteok: {
        apiUrl: getOptionalVar('REMOTEOK_API_URL', 'https://remoteok.com/api'),
      },
      wwr: {
        apiUrl: getOptionalVar('WWR_API_URL', 'https://weworkremotely.com/api'),
      },
      jooble: {
        apiUrl: getOptionalVar('JOOBLE_API_URL', 'https://jooble.org/api/'),
      },
    },
    cloudflare: {
      accountId: getOptionalVar('CLOUDFLARE_ACCOUNT_ID', ''),
      apiToken: getOptionalVar('CLOUDFLARE_API_TOKEN', ''),
    },
  };
}

let cachedConfig: EnvConfig | null = null;

export function getEnv(): EnvConfig {
  if (!cachedConfig) {
    cachedConfig = getEnvConfig();
  }
  return cachedConfig;
}

const DANGEROUS_VAULT_KEYS = new Set([
  'default-vault-key-change-in-production',
  'changeme',
  '',
]);

export function validateEnvironment(): void {
  try {
    getEnv();
  } catch (error) {
    if (error instanceof EnvironmentError) {
      console.error(`[ENV] ${error.message}`);
      console.error('[ENV] Please set all required environment variables in .env.local');
    }
    throw error;
  }

  const vaultKey = process.env.CREDENTIAL_VAULT_KEY;
  if (!vaultKey || DANGEROUS_VAULT_KEYS.has(vaultKey.trim().toLowerCase())) {
    console.error('[ENV] CREDENTIAL_VAULT_KEY is missing or set to a default placeholder.');
    console.error('[ENV] Refusing to start — generate a real key: openssl rand -hex 32');
    throw new Error('CREDENTIAL_VAULT_KEY must be a real secret, not a placeholder');
  }
}
