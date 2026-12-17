import { signOut } from "firebase/auth";
import { auth } from "../firebase";

// Everything kept in localStorage for a logged-in user. snap_expiration was
// a guessed expiry time saved by older versions; it's removed too.
const SESSION_KEYS = ["user", "accessToken", "snap_expiration"];

export const clearSession = () => {
  SESSION_KEYS.forEach((key) => localStorage.removeItem(key));
};

// When the saved login token expires, in milliseconds, read from the token
// itself (its "exp" field, set by the API). null if there's no readable token.
export const tokenExpiry = (token = localStorage.getItem("accessToken")) => {
  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const { exp } = JSON.parse(atob(payload));
    return typeof exp === "number" ? exp * 1000 : null;
  } catch {
    return null;
  }
};

let ending = false;

// Ends a session the user didn't close themselves, then reloads on the login
// page, which says why: "expired" when the token's time is up, "ended" when
// the API stopped accepting it (for example, the account was deleted).
// Reloading also clears everything the app was holding in memory.
export const endSession = async (reason = "ended") => {
  if (ending) return; // several requests can fail at once
  ending = true;
  clearSession();
  await signOut(auth).catch(() => {});
  window.location.assign(`/login?session=${reason}`);
};
