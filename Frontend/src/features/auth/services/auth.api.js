import axios from "axios";

const apiBaseUrl =
  import.meta.env.VITE_API_URL || "https://instagram-project-70l8.onrender.com";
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
