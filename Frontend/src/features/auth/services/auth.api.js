import axios from "axios";

const api = axios.create({
  baseURL: "https://instagram-project-6hia.onrender.com/api/auth",
  withCredentials: true,
});

export async function login(identifier, password) {
  const response = await api.post("/login", {
    identifier,
    password,
  });
  return response.data;
}

export async function register(username, email, password) {
  const response = await api.post("/register", {
    username,
    email,
    password,
  });
  return response.data;
}

export async function getMe() {
  const response = await api.get("/get-me");
  return response.data;
}

export async function logout() {
  const response = await api.post("/logout");
  return response.data;
}
