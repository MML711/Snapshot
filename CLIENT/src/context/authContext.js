import { createContext, useCallback, useEffect, useState } from "react";
import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { auth } from "../firebase";
import { makeRequest } from "../axios";
import { ensureChatProfile } from "../utils/chatProfile";
import { clearSession, endSession, tokenExpiry } from "../utils/session";
import { queryClient } from "../queryClient";

// setTimeout can't wait longer than about 24.8 days; longer waits fire at once.
const MAX_TIMEOUT = 2 ** 31 - 1;

export const AuthContext = createContext();

// Logged in means a token and a user are both saved. A user left behind
// without a token, by a session that ended, doesn't count.
const savedUser = () => {
  if (!localStorage.getItem("accessToken")) return null;
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch {
    return null;
  }
};

export const AuthContextProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(savedUser);

  // Logs in to the API (posts, profiles) and to Firebase (chat). Nothing is
  // saved unless both succeed, so the app never runs half logged in.
  const login = useCallback(async ({ email, password }) => {
    const res = await makeRequest.post("/auth/login", { email, password });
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

    localStorage.setItem("accessToken", res.data.accessToken);
    queryClient.clear();
    setCurrentUser(res.data.info);
  }, []);

  // Clears the session first, so logging out works even when the API or
  // Firebase can't be reached.
  const logout = useCallback(async () => {
    setCurrentUser(null);
    clearSession();
    queryClient.clear();
    await Promise.allSettled([signOut(auth), makeRequest.post("/auth/logout")]);
  }, []);

  // Reloads your own profile from the API, so the name and pictures shown
  // match what's saved. Edit Profile calls it after saving.
  const refreshUser = useCallback(async (id) => {
    const res = await makeRequest.get("/users/find/" + id);
    setCurrentUser(res.data);
  }, []);

  // Once per visit, instead of trusting the copy saved at login, which may
  // be days old or changed in another browser. If it fails, the saved copy
  // stays; a 401 ends the session (see axios.js). An answer that arrives
  // after logging out is ignored.
  const userId = currentUser?.id;
  useEffect(() => {
    if (!userId) return undefined;
    let current = true;
    makeRequest
      .get("/users/find/" + userId)
      .then((res) => current && setCurrentUser(res.data))
      .catch(() => {});
    return () => {
      current = false;
    };
  }, [userId]);

  // Keeps the saved copy in step, but never writes it back once the session
  // has ended (the token is gone). Before, a user written back after
  // endSession counted as logged in on the login page, which ended the
  // session again: an endless reload in development.
  useEffect(() => {
    if (currentUser && localStorage.getItem("accessToken")) {
      localStorage.setItem("user", JSON.stringify(currentUser));
    }
  }, [currentUser]);

  // End the session when the token expires, at the time the token itself
  // gives. When the timer fires, the token is read again, in case a newer one
  // was saved meanwhile (for example, a login in another tab).
  const loggedIn = !!currentUser;
  useEffect(() => {
    if (!loggedIn) return undefined;

    let timer;
    const check = () => {
      const expiresAt = tokenExpiry();
      if (expiresAt === null) return endSession("ended");
      const remaining = expiresAt - Date.now();
      if (remaining <= 0) return endSession("expired");
      timer = setTimeout(check, Math.min(remaining, MAX_TIMEOUT));
    };
    check();
    return () => clearTimeout(timer);
  }, [loggedIn]);

  return (
    <AuthContext.Provider value={{ currentUser, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};
