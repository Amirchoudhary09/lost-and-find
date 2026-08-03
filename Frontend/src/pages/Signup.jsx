import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useSnackbar } from "notistack";
import axios from "axios";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import { api } from "../config";

export default function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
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

  const submitData = async (e) => {
    e.preventDefault();
    if (!name || !email || !password || !confirmPassword) {
      enqueueSnackbar("Please fill in all fields", { variant: "warning" });
      return;
    }
    if (password !== confirmPassword) {
      enqueueSnackbar("Passwords do not match", { variant: "error" });
      return;
    }
    try {
      setBtnLoading(true);
      const res = await axios.post(`${api}/auth/signup`, {
        name,
        email,
        password,
      });
      login(res.data);
      enqueueSnackbar(`Successfully registered! Welcome, ${res.data.name}!`, {
        variant: "success",
      });
      navigate("/find");
    } catch (err) {
      console.error(err);
      enqueueSnackbar(err.response?.data?.message || "Registration Failed", {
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
        <h1 className="lfh1">Sign Up</h1>
        <div className="form-container">
          <h2>Create a new account</h2>
          <form className="form" onSubmit={submitData}>
            <div className="input-container">
              <label>Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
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
              <label>Confirm Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
            <div className="input-container">
              <button type="submit" className="submitbtn" disabled={btnLoading}>
                {btnLoading ? "Registering..." : "Sign Up"}
              </button>
            </div>
          </form>

          <p style={{ marginTop: "15px", color: "white" }}>
            Already have an account?{" "}
            <Link to="/login" style={{ color: "orange", textDecoration: "underline" }}>
              Login
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
