import { createBrowserClient } from "@supabase/ssr";
import { env } from "~/env";

/**
 * Browser client for Supabase
 * Use this in React components, client-side pages, and hooks
 * 
 * @example
 * ```tsx
 * import { createClient } from "~/lib/supabase/client";
 * const supabase = createClient();
 * const { data } = await supabase.from('profiles').select('*');
 * ```
 */
export function createClient() {
  return createBrowserClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}
