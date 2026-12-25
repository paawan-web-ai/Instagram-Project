import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../style/auth.scss";
import { useAuth } from "../hooks/useAuth";
import instaIcon from "../../../assets/auth assests/insta-icon.png";
import leftLoginImage from "../../../assets/auth assests/left-img-login.webp";
import facebookIcon from "../../../assets/auth assests/login-with-facebook.webp";
import metaLogo from "../../../assets/auth assests/meta.webp";

const Login = () => {
  const { loading, handleLogin } = useAuth();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    try {
      await handleLogin(identifier, password);
      navigate("/home");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to log in. Please check your details and try again.",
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
    <main className="login-page">
      <div className="login-left">
        <div className="login-insta-icon">
          <img src={instaIcon} alt="Instagram" />
        </div>
        <div className="left-content">
          <h2>
            See everyday moments from your <span>close friends.</span>
          </h2>
          <img src={leftLoginImage} alt="Friends sharing a moment" />
        </div>
      </div>

      <div className="login-right">
        <div className="upper-content">
          <h2>Login</h2>
          <form onSubmit={handleSubmit} noValidate>
            <input
              value={identifier}
              onChange={(event) => {
                setIdentifier(event.target.value);
                setError("");
              }}
              type="text"
              name="identifier"
              placeholder="Username or email"
              autoComplete="username"
              aria-label="Username or email"
              required
            />
            <input
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setError("");
              }}
              type="password"
              name="password"
              placeholder="Password"
              autoComplete="current-password"
              aria-label="Password"
              required
            />
            {error && <p className="form-error" role="alert">{error}</p>}
            <div className="button-submit">
              <button className="login" type="submit">
                Log in
              </button>
              <button className="forget-password" type="button">
                Forgot password?
              </button>
            </div>
          </form>
        </div>

        <div className="bottom-content">
          <div className="fb-login">
            <button className="login-with-fb" type="button">
              <span>
                <img src={facebookIcon} alt="" />
              </span>
              Log in with Facebook
            </button>
            <Link to="/register" className="create-account">
              Create new account
            </Link>
          </div>
          <img src={metaLogo} alt="Meta" />
        </div>
      </div>
    </main>
  );
};

export default Login;
