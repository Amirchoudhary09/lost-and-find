import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useSnackbar } from "notistack";
import axios from "axios";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import { api, googleClientId } from "../config";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [btnLoading, setBtnLoading] = useState(false);
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      navigate("/");
    }
  }, [user, navigate]);

  // Load Google Script dynamically to avoid timing/lifecycle issues
  useEffect(() => {
    const scriptId = "google-gsi-client";
    let script = document.getElementById(scriptId);

    const initializeGoogle = () => {
      /* global google */
      if (typeof google !== "undefined") {
        try {
          google.accounts.id.initialize({
            client_id: googleClientId,
            callback: handleGoogleCredentialResponse,
          });
          google.accounts.id.renderButton(
            document.getElementById("google-login-btn"),
            { theme: "outline", size: "large", width: 500 }
          );
        } catch (err) {
          console.error("Google Init Error:", err);
        }
      }
    };

    if (!script) {
      script = document.createElement("script");
      script.id = scriptId;
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      script.onload = initializeGoogle;
      document.body.appendChild(script);
    } else {
      initializeGoogle();
    }

    return () => {
      // Keep script in body to avoid reloading on multiple mounts, but clean up listeners
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleGoogleCredentialResponse = async (response) => {
    try {
      setBtnLoading(true);
      const res = await axios.post(`${api}/auth/google`, {
        credential: response.credential,
      });
      login(res.data);
      enqueueSnackbar(`Welcome back, ${res.data.name}!`, { variant: "success" });
      navigate("/find");
    } catch (err) {
      console.error(err);
      enqueueSnackbar(err.response?.data?.message || "Google Sign-In Failed", {
        variant: "error",
      });
    } finally {
      setBtnLoading(false);
    }
  };

  const submitData = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      enqueueSnackbar("Please fill in all fields", { variant: "warning" });
      return;
    }
    try {
      setBtnLoading(true);
      const res = await axios.post(`${api}/auth/login`, { email, password });
      login(res.data);
      enqueueSnackbar(`Welcome back, ${res.data.name}!`, { variant: "success" });
      navigate("/find");
    } catch (err) {
      console.error(err);
      enqueueSnackbar(err.response?.data?.message || "Login Failed", {
        variant: "error",
      });
    } finally {
      setBtnLoading(false);
    }
  };

  // Development Bypass Login via Backend API (obtains a real signed JWT token)
  const handleDevBypass = async () => {
    try {
      setBtnLoading(true);
      const res = await axios.post(`${api}/auth/demo`);
      login(res.data);
      enqueueSnackbar("Logged in as Demo User!", { variant: "info" });
      navigate("/find");
    } catch (err) {
      console.error(err);
      enqueueSnackbar(err.response?.data?.message || "Demo Login Failed", {
        variant: "error",
      });
    } finally {
      setBtnLoading(false);
    }
  };

  return (
    <main id="postItem">
      <Navbar />
      <section>
        <h1 className="lfh1">Login</h1>
        <div className="form-container">
          <h2>Access your Lost and Found account</h2>
          <form className="form" onSubmit={submitData}>
            <div className="input-container">
              <label>Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="input-container">
              <label>Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <div className="input-container">
              <button type="submit" className="submitbtn" disabled={btnLoading}>
                {btnLoading ? "Signing in..." : "Login"}
              </button>
            </div>
          </form>

          <div style={{ margin: "10px 0", color: "gray" }}>or</div>

          <div className="input-container" style={{ display: "flex", justifyContent: "center", marginBottom: "20px" }}>
            <div id="google-login-btn" style={{ width: "100%", maxWidth: "500px" }}></div>
          </div>

          <p style={{ marginTop: "15px", color: "white" }}>
            Don't have an account?{" "}
            <Link to="/signup" style={{ color: "orange", textDecoration: "underline" }}>
              Sign Up
            </Link>
          </p>

          <button
            onClick={handleDevBypass}
            style={{
              marginTop: "20px",
              background: "transparent",
              border: "1px dashed gray",
              color: "gray",
              cursor: "pointer",
              padding: "5px 10px",
              borderRadius: "4px",
            }}
          >
            Demo Quick Bypass
          </button>
        </div>
      </section>
    </main>
  );
}
