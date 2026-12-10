import { createClient, type SupabaseClient, type User as SupabaseUser } from '@supabase/supabase-js';
import { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

interface SupabasePublicConfig {
  url?: string;
  publishableKey?: string;
}

let cachedConfig: { url: string; key: string } | null = null;
let cachedClient: SupabaseClient | null = null;

function readFallbackSupabaseConfig(): SupabasePublicConfig {
  const candidates = [path.resolve(process.cwd(), 'supabase-config.json')];
  try {
    if (typeof import.meta?.url === 'string') {
      const currentDir = path.dirname(fileURLToPath(import.meta.url));
      candidates.push(
        path.resolve(currentDir, '../supabase-config.json'),
        path.resolve(currentDir, '../../supabase-config.json')
      );
    }
  } catch {
    // Ignore import.meta resolution failures in bundled runtimes
  }

  for (const candidate of candidates) {
    try {
      if (fs.existsSync(candidate)) {
        const raw = fs.readFileSync(candidate, 'utf8');
        return JSON.parse(raw) as SupabasePublicConfig;
      }
    } catch {
      // Try next candidate
    }
  }
  return {};
}

function getSupabaseAuthVerifier(): SupabaseClient | null {
  const envUrl =
    process.env.SUPABASE_URL?.trim() || process.env.VITE_SUPABASE_URL?.trim() || '';
  const envKey =
    process.env.SUPABASE_PUBLISHABLE_KEY?.trim() ||
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    process.env.SUPABASE_ANON_KEY?.trim() ||
    process.env.VITE_SUPABASE_ANON_KEY?.trim() ||
    '';

  const fileConfig = !envUrl || !envKey ? readFallbackSupabaseConfig() : {};
  const supabaseUrl = envUrl || fileConfig.url?.trim() || '';
  const supabaseKey = envKey || fileConfig.publishableKey?.trim() || '';

  if (!supabaseUrl || !supabaseKey) {
    return null;
  }

  if (!cachedClient || cachedConfig?.url !== supabaseUrl || cachedConfig?.key !== supabaseKey) {
    cachedConfig = { url: supabaseUrl, key: supabaseKey };
    cachedClient = createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }

  return cachedClient;
}

export interface AuthRequest extends Request {
  user?: SupabaseUser;
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: Missing authentication token.' });
    return;
  }

  const token = authHeader.split('Bearer ')[1]?.trim();
  if (!token) {
    res.status(401).json({ error: 'Unauthorized: Empty authentication token.' });
    return;
  }

  const supabaseAuthVerifier = getSupabaseAuthVerifier();
  if (!supabaseAuthVerifier) {
    res.status(500).json({
      error: 'Server configuration error: Supabase URL or publishable key is not configured.',
    });
    return;
  }

  try {
    const { data, error } = await supabaseAuthVerifier.auth.getUser(token);
    if (error || !data?.user) {
      res.status(401).json({ error: 'Unauthorized: Invalid or expired Supabase session.' });
      return;
    }
    req.user = data.user;
    next();
  } catch (err) {
    console.error('Error verifying Supabase access token:', err);
    res.status(401).json({ error: 'Unauthorized: Unable to verify session.' });
  }
};
