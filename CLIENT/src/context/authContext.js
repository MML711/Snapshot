import { createContext, useCallback, useEffect, useState } from "react";
import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import axios from "axios";
import { auth } from "../firebase";
import { makeRequest } from "../axios";
import { ensureChatProfile } from "../utils/chatProfile";
import { clearSession } from "../utils/session";

export const AuthContext = createContext();

export const AuthContextProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(
    JSON.parse(localStorage.getItem("user")) || null
  );

  // Logs in to the API (posts, profiles) and to Firebase (chat). Nothing is
  // saved unless both succeed, so the app never runs half logged in.
  const login = useCallback(async ({ email, password }) => {
    const res = await axios.post(
      `${process.env.REACT_APP_SERVER_URL}/api/auth/login`,
      { email, password }
    );
    const { user: firebaseUser } = await signInWithEmailAndPassword(
      auth,
      email,
      password
    );

    // Creates the chat documents if registration didn't get that far. The
    // rest of the app works without them, so this doesn't block the login.
    try {
      await ensureChatProfile(
        firebaseUser,
        res.data.info.username,
        res.data.info.profilePic
      );
    } catch (err) {
      console.error("Couldn't set up the chat profile:", err);
    }

    const expiration = new Date();
    expiration.setHours(expiration.getHours() + 15);
    localStorage.setItem("accessToken", res.data.accessToken);
    localStorage.setItem("snap_expiration", expiration.toISOString());
    setCurrentUser(res.data.info);
  }, []);

  // Clears the session first, so logging out works even when the API or
  // Firebase can't be reached.
  const logout = useCallback(async () => {
    setCurrentUser(null);
    clearSession();
    await Promise.allSettled([signOut(auth), makeRequest.post("/auth/logout")]);
  }, []);

  const isUpdated = useCallback(async (id) => {
    const res = await makeRequest.get("/users/find/" + id);
    setCurrentUser(res.data);
  }, []);

  useEffect(() => {
    if (currentUser) localStorage.setItem("user", JSON.stringify(currentUser));
  }, [currentUser]);

  // Log out when the token expires (it's valid for 15 hours).
  useEffect(() => {
    if (!currentUser) return undefined;

    const expiresAt = new Date(localStorage.getItem("snap_expiration")).getTime();
    const remaining = expiresAt - Date.now();
    if (!(remaining > 0)) {
      logout();
      return undefined;
    }

    const timer = setTimeout(logout, remaining);
    return () => clearTimeout(timer);
  }, [currentUser, logout]);

  return (
    <AuthContext.Provider value={{ currentUser, login, logout, isUpdated }}>
      {children}
    </AuthContext.Provider>
  );
};
