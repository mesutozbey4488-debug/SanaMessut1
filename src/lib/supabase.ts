import { createClient } from '@supabase/supabase-js';

const FALLBACK_URL = 'https://pkvsbxlonyojzjofgodo.supabase.co';
const FALLBACK_ANON_KEY = 'sb_publishable_knbu8PdbVK5JVab6t3enoQ_PyKIqh5e';

export const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL as string | undefined) || FALLBACK_URL;
export const SUPABASE_ANON_KEY = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) || FALLBACK_ANON_KEY;

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
  global: {
    fetch: async (input: RequestInfo | URL, init?: RequestInit) => {
      try {
        return await fetch(input, init);
      } catch (err) {
        const detail = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
        console.error(
          `[Supabase bağlantı hatası] ${new Date().toISOString()} url=${String(input)} sebep=${detail}`,
          err,
        );
        throw err;
      }
    },
  },
});
