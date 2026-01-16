import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import { createClient } from "~/lib/supabase/client";

export default function AuthCallback() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        const supabase = createClient();
        
        // Handle the OAuth callback or magic link
        // Supabase automatically handles the session from the URL hash/query params
        const { data, error: authError } = await supabase.auth.getSession();

        if (authError) {
          setError(authError.message || "Authentication failed");
          setLoading(false);
          return;
        }

        if (data.session) {
          // Successfully authenticated, redirect to home or dashboard
          const redirectTo = router.query.redirect as string || "/";
          router.push(redirectTo);
        } else {
          setError("No session found");
          setLoading(false);
        }
      } catch (err: any) {
        setError(err.message || "An unexpected error occurred");
        setLoading(false);
      }
    };

    handleAuthCallback();
  }, [router]);

  return (
    <>
      <Head>
        <title>Authenticating... - Guardian Angel</title>
        <meta name="description" content="Completing authentication" />
      </Head>
      <div style={{ 
        minHeight: "100vh", 
        display: "flex", 
        alignItems: "center", 
        justifyContent: "center",
        padding: "20px"
      }}>
        <div style={{
          width: "100%",
          maxWidth: "400px",
          padding: "2rem",
          textAlign: "center"
        }}>
          {loading && !error && (
            <>
              <div style={{ marginBottom: "1rem", fontSize: "3rem" }}>⏳</div>
              <h1>Authenticating...</h1>
              <p style={{ color: "#666", marginTop: "1rem" }}>
                Please wait while we complete your authentication.
              </p>
            </>
          )}

          {error && (
            <>
              <div style={{ marginBottom: "1rem", fontSize: "3rem" }}>❌</div>
              <h1>Authentication Failed</h1>
              <p style={{ color: "#c33", marginTop: "1rem" }}>
                {error}
              </p>
              <button
                onClick={() => router.push("/auth/signin")}
                style={{
                  marginTop: "1.5rem",
                  padding: "0.75rem 1.5rem",
                  backgroundColor: "#0070f3",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  fontSize: "1rem",
                  cursor: "pointer"
                }}
              >
                Go to Sign In
              </button>
            </>
          )}
        </div>
      </div>
    </>
  );
}
