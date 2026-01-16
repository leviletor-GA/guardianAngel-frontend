import { useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { useAuth } from "~/contexts/AuthContext";

export default function ForgotPassword() {
  const { resetPassword, loading } = useAuth();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!email) {
      setError("Email is required");
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("Please enter a valid email address");
      return;
    }

    try {
      const { success: resetSuccess, error: resetError } = await resetPassword(
        email
      );

      if (resetError) {
        setError(resetError.message || "Failed to send password reset email");
        return;
      }

      if (resetSuccess) {
        setSuccess(true);
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred");
    }
  };

  return (
    <>
      <Head>
        <title>Forgot Password - Guardian Angel</title>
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
            Forgot Password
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
              Password reset email sent! Check your inbox for instructions.
            </div>
          )}

          {!success ? (
            <>
              <p style={{ marginBottom: "1.5rem", color: "#666" }}>
                Enter your email address and we'll send you a link to reset your password.
              </p>

              <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: "1.5rem" }}>
                  <label htmlFor="email" style={{ display: "block", marginBottom: "0.5rem" }}>
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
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

                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    width: "100%",
                    padding: "0.75rem",
                    backgroundColor: loading ? "#ccc" : "#0070f3",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    fontSize: "1rem",
                    cursor: loading ? "not-allowed" : "pointer",
                    marginBottom: "1rem"
                  }}
                >
                  {loading ? "Sending..." : "Send Reset Link"}
                </button>
              </form>
            </>
          ) : (
            <p style={{ textAlign: "center", marginTop: "1rem" }}>
              <Link href="/auth/signin" style={{ color: "#0070f3" }}>
                Back to Sign In
              </Link>
            </p>
          )}

          <p style={{ textAlign: "center", marginTop: "1rem" }}>
            Remember your password?{" "}
            <Link href="/auth/signin" style={{ color: "#0070f3" }}>
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}
