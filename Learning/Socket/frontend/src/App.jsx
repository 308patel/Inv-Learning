import { useState, useEffect } from "react";
import Login from "./components/Login";
import Signup from "./components/Signup";
import Dashboard from "./components/Dashboard";
import { API_BASE_URL } from "./config";
import "./App.css";

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isRegistering, setIsRegistering] = useState(false);
  const [prefilledEmail, setPrefilledEmail] = useState("");

  // Check if user is logged in on mount
  useEffect(() => {
    const fetchUserProfile = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_BASE_URL}/users/loggedInUser`, {
          method: "GET",
          headers: {
            "Authorization": token, // Passing the raw JWT token
          },
        });

        if (response.ok) {
          const data = await response.json();
          if (data && data.status === 200) {
            setUser(data.data);
          } else {
            localStorage.removeItem("token");
          }
        } else {
          // If token is invalid or expired
          localStorage.removeItem("token");
        }
      } catch (error) {
        console.error("Error fetching user profile:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, []);

  const handleLoginSuccess = (userData) => {
    setUser(userData);
  };

  const handleSignupSuccess = (email) => {
    setPrefilledEmail(email);
    setIsRegistering(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  if (loading) {
    return (
      <div className="app-container" style={{ justifyContent: "center", alignItems: "center" }}>
        <div className="avatar" style={{ width: 60, height: 60, fontSize: 24, animation: "pulse-glow 1.5s infinite" }}>
          CS
        </div>
        <p style={{ marginTop: 16, color: "var(--text-secondary)" }}>Loading session...</p>
      </div>
    );
  }

  return (
    <div className="app-container">
      {user ? (
        <Dashboard user={user} onLogout={handleLogout} />
      ) : isRegistering ? (
        <Signup
          onSignupSuccess={handleSignupSuccess}
          onToggleForm={() => setIsRegistering(false)}
        />
      ) : (
        <Login
          initialEmail={prefilledEmail}
          onLoginSuccess={handleLoginSuccess}
          onToggleForm={() => setIsRegistering(true)}
        />
      )}
    </div>
  );
}

export default App;
