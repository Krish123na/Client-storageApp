import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "./Auth.css";
import { GoogleLogin } from "@react-oauth/google";
import { loginWithGoogle } from "./apis/loginWithGoogle";
import { BASE_URL } from "./config";

const Login = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [serverError, setServerError] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (serverError) {
      setServerError("");
    }
    setFormData((prevFormData) => ({
      ...prevFormData,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${BASE_URL}/user/login`, {
        method: "POST",
        body: JSON.stringify(formData),
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
      });

      const data = await response.json();
      if (!response.ok || data.error) {
        setServerError(data.error || "Login failed");
      } else {
        navigate("/");
      }
    } catch (error) {
      console.error("Error:", error);
      setServerError("Something went wrong. Please try again.");
    }
  };

  const hasError = Boolean(serverError);

  return (
    <div className="container">
      <h2 className="heading">Login</h2>
      <form className="form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="email" className="label">
            Email
          </label>
          <input
            className={`input ${hasError ? "input-error" : ""}`}
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Enter your email"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="password" className="label">
            Password
          </label>
          <input
            className={`input ${hasError ? "input-error" : ""}`}
            type="password"
            id="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Enter your password"
            required
          />
          {serverError && <span className="error-msg">{serverError}</span>}
        </div>

        <button type="submit" className="submit-button">
          Login
        </button>
      </form>

      <p className="link-text">
        Don&apos;t have an account? <Link to="/register">Register</Link>
      </p>
      <div className="or">
        <span>Or</span>
      </div>
      <GoogleLogin
        onSuccess={async (credentialResponse) => {
          try {
            const data = await loginWithGoogle(credentialResponse.credential);
            if (data.error) {
              setServerError(data.error);
              return;
            }
            navigate("/");
          } catch (err) {
            setServerError("Google login failed. Please try again.");
          }
        }}
        shape="pill"
        theme="filled_blue"
        text="continue_with"
        onError={() => {
          setServerError("Google login failed.");
        }}
      />
    </div>
  );
};

export default Login;
