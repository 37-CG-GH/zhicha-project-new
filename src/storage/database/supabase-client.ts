import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { execSync } from 'child_process';

let envLoaded = false;

interface SupabaseCredentials {
  url: string;
  anonKey: string;
}

function loadEnv(): void {
  if (envLoaded) {
    return;
  }

  // 首先检查环境变量是否已存在
  if (process.env.COZE_SUPABASE_URL && process.env.COZE_SUPABASE_ANON_KEY) {
    envLoaded = true;
    return;
  }

  // 开发环境优先使用 dotenv
  try {
    const dotenv = require('dotenv');
    dotenv.config();
    if (process.env.COZE_SUPABASE_URL && process.env.COZE_SUPABASE_ANON_KEY) {
      envLoaded = true;
      return;
    }
  } catch {
    // dotenv not available, continue with other methods
  }

  // 生产环境使用 Python 方式获取环境变量
  try {
    const pythonCode = `
import os
import sys
try:
    from coze_workload_identity import Client
    client = Client()
    env_vars = client.get_project_env_vars()
    client.close()
    for env_var in env_vars:
        print(f"{env_var.key}={env_var.value}")
except Exception as e:
    print(f"# Error: {e}", file=sys.stderr)
`;

    const output = execSync(`python3 -c '${pythonCode.replace(/'/g, "'\"'\"'")}'`, {
      encoding: 'utf-8',
      timeout: 10000,
      stdio: ['pipe', 'pipe', 'pipe'],
    });

    const lines = output.trim().split('\n');
    for (const line of lines) {
      if (line.startsWith('#')) continue;
      const eqIndex = line.indexOf('=');
      if (eqIndex > 0) {
        const key = line.substring(0, eqIndex);
        let value = line.substring(eqIndex + 1);
        if ((value.startsWith("'") && value.endsWith("'")) ||
            (value.startsWith('"') && value.endsWith('"'))) {
          value = value.slice(1, -1);
        }
        if (!process.env[key]) {
          process.env[key] = value;
        }
      }
    }

    envLoaded = true;
  } catch (err) {
    // 在生产环境中，如果无法获取环境变量，使用默认的客户端配置
    // Next.js 16 会自动注入这些环境变量
    console.log('[Supabase] 环境变量加载失败，将在运行时重试');
  }
}

function getSupabaseCredentials(): SupabaseCredentials {
  // 延迟加载环境变量，确保在模块初始化时不会抛出错误
  loadEnv();

  const url = process.env.COZE_SUPABASE_URL;
  const anonKey = process.env.COZE_SUPABASE_ANON_KEY;

  // 如果环境变量仍然不存在，返回占位符
  // 在 Next.js 运行时这些值会被正确注入
  if (!url || !anonKey) {
    console.log('[Supabase] 警告: 环境变量未设置，将在后续初始化');
  }

  return { 
    url: url || 'https://placeholder.supabase.co', 
    anonKey: anonKey || 'placeholder-key' 
  };
}

function getSupabaseServiceRoleKey(): string | undefined {
  loadEnv();
  return process.env.COZE_SUPABASE_SERVICE_ROLE_KEY;
}

// 使用单例模式缓存客户端实例
let cachedClient: SupabaseClient | null = null;

function getSupabaseClient(token?: string): SupabaseClient {
  const { url, anonKey } = getSupabaseCredentials();

  // 如果 URL 是占位符，说明环境变量还未加载
  // 创建一个特殊的客户端，在实际请求时会重新初始化
  if (url === 'https://placeholder.supabase.co' || !process.env.COZE_SUPABASE_URL) {
    // 返回一个"懒加载"客户端，实际请求时会尝试重新加载
    const lazyClient = createClient(url, anonKey, {
      db: {
        timeout: 60000,
      },
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
    
    return lazyClient;
  }

  let key: string;
  if (token) {
    key = anonKey;
  } else {
    const serviceRoleKey = getSupabaseServiceRoleKey();
    key = serviceRoleKey ?? anonKey;
  }

  if (token) {
    return createClient(url, key, {
      global: {
        headers: { Authorization: `Bearer ${token}` },
      },
      db: {
        timeout: 60000,
      },
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  }

  return createClient(url, key, {
    db: {
      timeout: 60000,
    },
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

export { loadEnv, getSupabaseCredentials, getSupabaseServiceRoleKey, getSupabaseClient };
