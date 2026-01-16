import Head from "next/head";
import { useRouter } from "next/router";
import { useAuth } from "~/contexts/AuthContext";

export default function TestAuth() {
  const router = useRouter();
  const { user, session, loading, initialized, signOut } = useAuth();

  const handleSignOut = async () => {
    const { error } = await signOut();
    if (error) {
      console.error("Sign out error:", error);
      alert(`Error: ${error.message}`);
    } else {
      console.log("Signed out successfully");
    }
  };

  if (!initialized || loading) {
    return (
      <>
        <Head>
          <title>Auth Test - Loading...</title>
        </Head>
        <div
          style={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div>Loading auth state...</div>
        </div>
      </>
    );
  }

  return (
    <>
      <Head>
        <title>Auth Test - Guardian Angel</title>
        <meta name="description" content="Test authentication state" />
      </Head>
      <div style={{ padding: "2rem", maxWidth: "800px", margin: "0 auto" }}>
        <h1>Authentication Test Page</h1>

        <div
          style={{
            marginTop: "2rem",
            padding: "1.5rem",
            border: "1px solid #e0e0e0",
            borderRadius: "8px",
            backgroundColor: user ? "#efe" : "#fee",
          }}
        >
          <h2 style={{ marginTop: 0 }}>
            {user ? "✅ Authenticated" : "❌ Not Authenticated"}
          </h2>

          {user ? (
            <div>
              <h3>User Information:</h3>
              <ul style={{ listStyle: "none", padding: 0 }}>
                <li style={{ marginBottom: "0.5rem" }}>
                  <strong>Email:</strong> {user.email}
                </li>
                <li style={{ marginBottom: "0.5rem" }}>
                  <strong>User ID:</strong> {user.id}
                </li>
                <li style={{ marginBottom: "0.5rem" }}>
                  <strong>Email Verified:</strong>{" "}
                  {user.email_confirmed_at ? "Yes" : "No"}
                </li>
                <li style={{ marginBottom: "0.5rem" }}>
                  <strong>Created At:</strong>{" "}
                  {user.created_at
                    ? new Date(user.created_at).toLocaleString()
                    : "N/A"}
                </li>
                <li style={{ marginBottom: "0.5rem" }}>
                  <strong>Last Sign In:</strong>{" "}
                  {user.last_sign_in_at
                    ? new Date(user.last_sign_in_at).toLocaleString()
                    : "N/A"}
                </li>
              </ul>

              <h3>Session Information:</h3>
              <ul style={{ listStyle: "none", padding: 0 }}>
                <li style={{ marginBottom: "0.5rem" }}>
                  <strong>Session Active:</strong> {session ? "Yes" : "No"}
                </li>
                {session && (
                  <>
                    <li style={{ marginBottom: "0.5rem" }}>
                      <strong>Access Token:</strong>{" "}
                      {session.access_token
                        ? `${session.access_token.substring(0, 20)}...`
                        : "N/A"}
                    </li>
                    <li style={{ marginBottom: "0.5rem" }}>
                      <strong>Expires At:</strong>{" "}
                      {session.expires_at
                        ? new Date(session.expires_at * 1000).toLocaleString()
                        : "N/A"}
                    </li>
                  </>
                )}
              </ul>

              <div style={{ marginTop: "1.5rem" }}>
                <button
                  onClick={handleSignOut}
                  style={{
                    padding: "0.75rem 1.5rem",
                    backgroundColor: "#c33",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    fontSize: "1rem",
                    cursor: "pointer",
                    marginRight: "1rem",
                  }}
                >
                  Sign Out
                </button>
              </div>
            </div>
          ) : (
            <div>
              <p>You are not currently signed in.</p>
              <div style={{ marginTop: "1.5rem" }}>
                <button
                  onClick={() => router.push("/auth/signin")}
                  style={{
                    padding: "0.75rem 1.5rem",
                    backgroundColor: "#0070f3",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    fontSize: "1rem",
                    cursor: "pointer",
                    marginRight: "1rem",
                  }}
                >
                  Go to Sign In
                </button>
                <button
                  onClick={() => router.push("/auth/signup")}
                  style={{
                    padding: "0.75rem 1.5rem",
                    backgroundColor: "#0070f3",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    fontSize: "1rem",
                    cursor: "pointer",
                  }}
                >
                  Go to Sign Up
                </button>
              </div>
            </div>
          )}
        </div>

        <div style={{ marginTop: "2rem", padding: "1.5rem", backgroundColor: "#f5f5f5", borderRadius: "8px" }}>
          <h3>Quick Navigation:</h3>
          <ul>
            <li>
              <a href="/auth/signin" style={{ color: "#0070f3" }}>
                Sign In Page
              </a>
            </li>
            <li>
              <a href="/auth/signup" style={{ color: "#0070f3" }}>
                Sign Up Page
              </a>
            </li>
            <li>
              <a href="/auth/forgot-password" style={{ color: "#0070f3" }}>
                Forgot Password Page
              </a>
            </li>
            <li>
              <a href="/" style={{ color: "#0070f3" }}>
                Home Page
              </a>
            </li>
          </ul>
        </div>

        <div style={{ marginTop: "2rem", padding: "1.5rem", backgroundColor: "#fff3cd", borderRadius: "8px" }}>
          <h3>Testing Checklist:</h3>
          <ul>
            <li>✅ Check if user is authenticated</li>
            <li>✅ View user information</li>
            <li>✅ View session information</li>
            <li>✅ Test sign out functionality</li>
            <li>✅ Navigate to auth pages</li>
          </ul>
        </div>
      </div>
    </>
  );
}
