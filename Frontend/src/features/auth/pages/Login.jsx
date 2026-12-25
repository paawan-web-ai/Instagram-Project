import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../style/auth.scss";
import { useAuth } from "../hooks/useAuth";

const Login = () => {
  const { loading, handleLogin } = useAuth();

  const [identifier, setidentifier] = useState("");
  const [password, setpassword] = useState("");

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    await handleLogin(identifier, password);

    // console.log("user LoggedIN");

    navigate("/home");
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
          <img src="\src\assets\auth assests\insta-icon.png" alt="" />
        </div>
        <div className="left-content">
          <h2>
            See everyday moments from your <span>close friends.</span>
          </h2>
          <img src="\src\assets\auth assests\left-img-login.webp" alt="" />
        </div>
      </div>
      <div className="login-right">
        <div className="upper-content">
          <h2>Login</h2>
          <form onSubmit={handleSubmit}>
            <input
              value={identifier}
              onInput={(e) => {
                setidentifier(e.target.value);
              }}
              type="text"
              placeholder="username or email"
            />
            <input
              value={password}
              onInput={(e) => {
                setpassword(e.target.value);
              }}
              type="password"
              placeholder="Password"
            />
            <div className="button-submit">
              <button className="login">Log in</button>
              <button className="forget-password">Forget password</button>
            </div>
          </form>
        </div>
        <div className="bottom-content">
          <div className="fb-login">
            <button className="login-with-fb">
              <span>
                <img
                  src="\src\assets\auth assests\login-with-facebook.webp"
                  alt=""
                />
              </span>
              Log in with Facebook{" "}
            </button>
            <Link to="/register" className="create-account">
              Create new account
            </Link>
          </div>
          <img src="\src\assets\auth assests\meta.webp" alt="" />
        </div>
      </div>
    </main>
  );
};

export default Login;
