import type { GetServerSidePropsContext } from "next";
import { createClient } from "~/lib/supabase/server";

/**
 * Require authentication for a page
 * Use this in getServerSideProps to protect routes
 * 
 * @example
 * ```tsx
 * export const getServerSideProps = requireAuth(async (context, user) => {
 *   // user is guaranteed to exist here
 *   return { props: { user } };
 * });
 * ```
 */
export function requireAuth<T = any>(
  handler: (
    context: GetServerSidePropsContext,
    user: any
  ) => Promise<{ props?: T; redirect?: any; notFound?: boolean }>
) {
  return async (context: GetServerSidePropsContext) => {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return {
        redirect: {
          destination: `/auth/signin?redirect=${encodeURIComponent(
            context.resolvedUrl
          )}`,
          permanent: false,
        },
      };
    }

    return handler(context, user);
  };
}

/**
 * Optional auth - get user if authenticated, but don't require it
 * Use this when you want user data but the page is still accessible without auth
 * 
 * @example
 * ```tsx
 * export const getServerSideProps = optionalAuth(async (context, user) => {
 *   return { props: { user } }; // user may be null
 * });
 * ```
 */
export function optionalAuth<T = any>(
  handler: (
    context: GetServerSidePropsContext,
    user: any | null
  ) => Promise<{ props?: T; redirect?: any; notFound?: boolean }>
) {
  return async (context: GetServerSidePropsContext) => {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    return handler(context, user);
  };
}
