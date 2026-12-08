import { createClient } from '@supabase/supabase-js';
import { Request, Response, NextFunction } from 'express';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import supabaseConfig from '../../supabase-config.json';

const supabaseUrl = process.env.VITE_SUPABASE_URL?.trim() || supabaseConfig.url;
const supabaseKey =
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() || supabaseConfig.publishableKey;

const supabaseAuthVerifier = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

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
