import { useState } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import Link from "next/link";
import { useAuth } from "~/contexts/AuthContext";

export default function SignIn() {
  const router = useRouter();
  const { signIn, signInWithMagicLink, loading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [magicLinkSent, setMagicLinkSent] = useState(false);
  const [useMagicLink, setUseMagicLink] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMagicLinkSent(false);

    if (!email) {
      setError("Email is required");
      return;
    }

    if (useMagicLink) {
      try {
        const { success, error: magicLinkError } = await signInWithMagicLink(
          email
        );

        if (magicLinkError) {
          setError(magicLinkError.message || "Failed to send magic link");
          return;
        }

        if (success) {
          setMagicLinkSent(true);
        }
      } catch (err: any) {
        setError(err.message || "An unexpected error occurred");
      }
      return;
    }

    // Email/password sign in
    if (!password) {
      setError("Password is required");
      return;
    }

    try {
      const { user, session, error: signInError } = await signIn(
        email,
        password
      );

      if (signInError) {
        setError(signInError.message || "Invalid email or password");
        return;
      }

      if (user && session) {
        // Redirect to home or the page they came from
        const redirectTo = (router.query.redirect as string) || "/";
        router.push(redirectTo);
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred");
    }
  };

  return (
    <>
      <Head>
        <title>Sign In - Guardian Angel</title>
        <meta name="description" content="Sign in to your account" />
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
          border: "1px solid #e0e0e0",
          borderRadius: "8px",
          boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
        }}>
          <h1 style={{ marginBottom: "1.5rem", textAlign: "center" }}>
            Sign In
          </h1>

          {error && (
            <div style={{
              padding: "0.75rem",
              marginBottom: "1rem",
              backgroundColor: "#fee",
              color: "#c33",
              borderRadius: "4px",
              border: "1px solid #fcc"
            }}>
              {error}
            </div>
          )}

          {magicLinkSent && (
            <div style={{
              padding: "0.75rem",
              marginBottom: "1rem",
              backgroundColor: "#efe",
              color: "#3c3",
              borderRadius: "4px",
              border: "1px solid #cfc"
            }}>
              Magic link sent! Check your email.
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: "1rem" }}>
              <label htmlFor="email" style={{ display: "block", marginBottom: "0.5rem" }}>
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading || magicLinkSent}
                style={{
                  width: "100%",
                  padding: "0.75rem",
                  border: "1px solid #ccc",
                  borderRadius: "4px",
                  fontSize: "1rem"
                }}
              />
            </div>

            {!useMagicLink && (
              <div style={{ marginBottom: "1rem" }}>
                <label htmlFor="password" style={{ display: "block", marginBottom: "0.5rem" }}>
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={loading}
                  style={{
                    width: "100%",
                    padding: "0.75rem",
                    border: "1px solid #ccc",
                    borderRadius: "4px",
                    fontSize: "1rem"
                  }}
                />
              </div>
            )}

            <div style={{ marginBottom: "1rem" }}>
              <label style={{ display: "flex", alignItems: "center", cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={useMagicLink}
                  onChange={(e) => setUseMagicLink(e.target.checked)}
                  disabled={loading}
                  style={{ marginRight: "0.5rem" }}
                />
                <span>Sign in with magic link (passwordless)</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading || magicLinkSent}
              style={{
                width: "100%",
                padding: "0.75rem",
                backgroundColor: loading || magicLinkSent ? "#ccc" : "#0070f3",
                color: "white",
                border: "none",
                borderRadius: "4px",
                fontSize: "1rem",
                cursor: loading || magicLinkSent ? "not-allowed" : "pointer",
                marginBottom: "1rem"
              }}
            >
              {loading
                ? "Signing in..."
                : magicLinkSent
                ? "Check Your Email"
                : useMagicLink
                ? "Send Magic Link"
                : "Sign In"}
            </button>
          </form>

          {!useMagicLink && (
            <p style={{ textAlign: "center", marginBottom: "1rem" }}>
              <Link href="/auth/forgot-password" style={{ color: "#0070f3" }}>
                Forgot password?
              </Link>
            </p>
          )}

          <p style={{ textAlign: "center", marginTop: "1rem" }}>
            Don't have an account?{" "}
            <Link href="/auth/signup" style={{ color: "#0070f3" }}>
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}
