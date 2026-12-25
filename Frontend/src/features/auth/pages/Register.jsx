import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../style/auth.scss";
import { useAuth } from "../hooks/useAuth";
import metaLogo from "../../../assets/auth assests/meta.webp";

const Register = () => {
  const { loading, handleRegister } = useAuth();
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((currentForm) => ({ ...currentForm, [name]: value }));
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    try {
      await handleRegister(form.username, form.email, form.password);
      navigate("/home");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to create your account. Please try again.",
      );
    }
  };

  if (loading) {
    return (
      <main className="loading">
        <h1>Loading...</h1>
      </main>
    );
  }

  return (
    <main className="register">
      <div className="main-register">
        <img src={metaLogo} alt="Meta" />
        <h2>Get started on Instagram</h2>
        <p>Sign up to see photos and videos from your friends.</p>
        <form onSubmit={handleSubmit} noValidate>
          <label htmlFor="username">Username</label>
          <input
            type="text"
            name="username"
            id="username"
            placeholder="Username"
            value={form.username}
            onChange={handleChange}
            autoComplete="username"
            required
          />
          <label htmlFor="email">Email</label>
          <input
            type="email"
            name="email"
            id="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
            autoComplete="email"
            required
          />
          <label htmlFor="password">Password</label>
          <input
            type="password"
            name="password"
            id="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
            autoComplete="new-password"
            required
          />

          <div className="form-btn">
            <p className="terms-copy">
              By tapping Submit, you agree to create an account and to our
              terms, conditions, and policies. Our privacy policy describes how
              we may use the information we collect when you create an account.
            </p>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="register-submit" type="submit">
              Submit
            </button>
            <Link to="/login" className="already-have-acc">
              I already have an account
            </Link>
          </div>
        </form>
      </div>
    </main>
  );
};

export default Register;
