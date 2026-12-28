
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "./Auth.css";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });

    setMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    const name = formData.name.trim();
    const email = formData.email.trim().toLowerCase();
    const password = formData.password;

    // Required field validation
    if (!name || !email || !password) {
      setMessage("All fields are required.");
      return;
    }

    // Name validation
    if (name.length < 2) {
      setMessage("Name must contain at least 2 characters.");
      return;
    }

    // Email validation
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
      setMessage("Please enter a valid email address.");
      return;
    }

    // Strong password validation
    const passwordPattern =
      /^(?=(?:.*[A-Za-z]){4,})(?=.*\d)(?=.*[^A-Za-z0-9]).{6,}$/;

    if (!passwordPattern.test(password)) {
      setMessage(
        "Password must contain at least 4 letters, 1 number, 1 special character and 6 characters overall."
      );
      return;
    }

    setLoading(true);

    try {
      await axios.post(
        "http://localhost:5000/api/auth/register",
        {
          name,
          email,
          password
        }
      );

      navigate("/login", {
        replace: true,
        state: {
          successMessage: "Registration successful! Please login."
        }
      });

    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>Create Account</h1>
        <p>Join CivicInfra AI and improve your city</p>

        {message && (
          <div className="error-message" role="alert">
            {message}
          </div>
        )}

        <label>Full Name</label>
        <input
          type="text"
          name="name"
          placeholder="Enter your name"
          value={formData.name}
          onChange={handleChange}
          autoComplete="name"
          required
        />

        <label>Email Address</label>
        <input
          type="email"
          name="email"
          placeholder="Enter your email"
          value={formData.email}
          onChange={handleChange}
          autoComplete="email"
          required
        />

        <label>Password</label>
        <input
          type="password"
          name="password"
          placeholder="Example: Civic@123"
          value={formData.password}
          onChange={handleChange}
          autoComplete="new-password"
          minLength={6}
          required
        />

        <p className="password-hint">
          Password: 4 letters, 1 number, 1 special character,
          and at least 6 characters.
        </p>

        <button type="submit" disabled={loading}>
          {loading ? "Creating account..." : "Register"}
        </button>

        <p className="auth-footer">
          Already have an account?{" "}
          <Link to="/login">Login</Link>
        </p>

        <Link to="/" className="back-home">
          Back to Home
        </Link>
      </form>
    </div>
  );
}

export default Register;
