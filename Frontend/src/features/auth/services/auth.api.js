import axios from "axios";

// Use the frontend origin in production so Safari does not treat the auth
// cookie as a third-party cookie. Vercel rewrites /api/* to the backend.
const apiBaseUrl = "";
const requestConfig = { withCredentials: true };

export async function login(identifier, password) {
  const response = await axios.post(
    `${apiBaseUrl}/api/auth/login`,
    {
      identifier,
      password,
    },
    requestConfig,
  );
  return response.data;
}

export async function register(username, email, password) {
  const response = await axios.post(
    `${apiBaseUrl}/api/auth/register`,
    {
      username,
      email,
      password,
    },
    requestConfig,
  );
  return response.data;
}

export async function getMe() {
  const response = await axios.get(
    `${apiBaseUrl}/api/auth/get-me`,
    requestConfig,
  );
  return response.data;
}

export async function logout() {
  const response = await axios.post(
    `${apiBaseUrl}/api/auth/logout`,
    {},
    requestConfig,
  );
  return response.data;
}
