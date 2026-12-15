import axios from "axios";
import { signOut } from "firebase/auth";
import { auth } from "./firebase";
import { clearSession } from "./utils/session";

// The API client for everything except login and register.
export const makeRequest = axios.create({
  baseURL: `${process.env.REACT_APP_SERVER_URL}/api/`,
  withCredentials: true,
});

// Adds the token saved at login to every request, read fresh each time so a
// new login takes effect straight away.
makeRequest.interceptors.request.use((config) => {
  const accessToken = localStorage.getItem("accessToken");
  if (accessToken) config.headers.accessToken = accessToken;
  return config;
});

// A 401 means the token has expired or is no longer valid: end the session
// and go back to the login page instead of showing errors everywhere.
makeRequest.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401 && localStorage.getItem("accessToken")) {
      clearSession();
      await signOut(auth).catch(() => {});
      window.location.assign("/login");
    }
    return Promise.reject(error);
  }
);

export default makeRequest;
