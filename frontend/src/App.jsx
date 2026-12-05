import { Component } from "react";
import { AuthProvider } from "./context/AuthContext.jsx";
import AppRoutes from "./routes/AppRoutes.jsx";

// ── Error Boundary ─────────────────────────────────────
// Catches React render crashes and shows the actual error
// instead of a blank white screen.
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error("=== React Render Crash ===");
    console.error(error);
    console.error(info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: "100vh", backgroundColor: "#F7F3ED",
          display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem",
        }}>
          <div style={{
            backgroundColor: "#FEE2E2", border: "1px solid #FCA5A5", borderRadius: "1rem",
            padding: "2rem", maxWidth: "640px", width: "100%",
          }}>
            <h2 style={{ color: "#991B1B", fontWeight: 700, fontSize: "1.125rem", marginBottom: "0.5rem" }}>
              Application Error
            </h2>
            <p style={{ color: "#7F1D1D", fontSize: "0.875rem", marginBottom: "1rem" }}>
              A rendering error occurred. Check the browser console for the full stack trace.
            </p>
            <pre style={{
              backgroundColor: "#FFF", padding: "1rem", borderRadius: "0.5rem",
              fontSize: "0.75rem", color: "#1F2937", overflowX: "auto", whiteSpace: "pre-wrap",
              border: "1px solid #FCA5A5",
            }}>
              {this.state.error?.toString()}
            </pre>
            <button
              onClick={() => { this.setState({ hasError: false, error: null }); window.location.href = "/login"; }}
              style={{
                marginTop: "1rem", padding: "0.5rem 1.25rem", backgroundColor: "#A67C52",
                color: "#fff", border: "none", borderRadius: "0.5rem", cursor: "pointer", fontSize: "0.875rem",
              }}
            >
              Go to Login
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// ── App ────────────────────────────────────────────────
const App = () => (
  <ErrorBoundary>
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  </ErrorBoundary>
);

export default App;
