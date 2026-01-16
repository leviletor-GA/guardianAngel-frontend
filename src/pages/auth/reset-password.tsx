import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import Link from "next/link";
import { useAuth } from "~/contexts/AuthContext";

export default function ResetPassword() {
  const router = useRouter();
  const { updatePassword, loading } = useAuth();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    // Check if we have the hash in the URL (Supabase sends it as a hash fragment)
    // In Next.js, we need to handle this client-side
    if (typeof window !== "undefined") {
      const hash = window.location.hash;
      if (!hash && !router.query.access_token) {
        setError("Invalid or expired reset link");
      }
    }
  }, [router.query]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    // Validation
    if (!password || !confirmPassword) {
      setError("All fields are required");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    try {
      const { user, error: updateError } = await updatePassword(password);

      if (updateError) {
        setError(updateError.message || "Failed to update password");
        return;
      }

      if (user) {
        setSuccess(true);
        // Redirect to sign in after a short delay
        setTimeout(() => {
          router.push("/auth/signin");
        }, 2000);
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred");
    }
  };

  return (
    <>
      <Head>
        <title>Reset Password - Guardian Angel</title>
        <meta name="description" content="Reset your password" />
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
            Reset Password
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

          {success && (
            <div style={{
              padding: "0.75rem",
              marginBottom: "1rem",
              backgroundColor: "#efe",
              color: "#3c3",
              borderRadius: "4px",
              border: "1px solid #cfc"
            }}>
              Password updated successfully! Redirecting to sign in...
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: "1rem" }}>
              <label htmlFor="password" style={{ display: "block", marginBottom: "0.5rem" }}>
                New Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading || success}
                minLength={6}
                style={{
                  width: "100%",
                  padding: "0.75rem",
                  border: "1px solid #ccc",
                  borderRadius: "4px",
                  fontSize: "1rem"
                }}
              />
            </div>

            <div style={{ marginBottom: "1.5rem" }}>
              <label htmlFor="confirmPassword" style={{ display: "block", marginBottom: "0.5rem" }}>
                Confirm New Password
              </label>
              <input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                disabled={loading || success}
                minLength={6}
                style={{
                  width: "100%",
                  padding: "0.75rem",
                  border: "1px solid #ccc",
                  borderRadius: "4px",
                  fontSize: "1rem"
                }}
              />
            </div>

            <button
              type="submit"
              disabled={loading || success}
              style={{
                width: "100%",
                padding: "0.75rem",
                backgroundColor: loading || success ? "#ccc" : "#0070f3",
                color: "white",
                border: "none",
                borderRadius: "4px",
                fontSize: "1rem",
                cursor: loading || success ? "not-allowed" : "pointer",
                marginBottom: "1rem"
              }}
            >
              {loading ? "Updating..." : success ? "Password Updated!" : "Update Password"}
            </button>
          </form>

          <p style={{ textAlign: "center", marginTop: "1rem" }}>
            <Link href="/auth/signin" style={{ color: "#0070f3" }}>
              Back to Sign In
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}
