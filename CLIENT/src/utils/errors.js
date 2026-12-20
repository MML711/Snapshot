// Turns any error from the API, Firebase or our own checks into a short
// message that can be shown to the user as it is.

// An error whose message is already written for the user, such as a form
// check that failed before anything was sent.
export class UserError extends Error {}

const FIREBASE_MESSAGES = {
  "auth/email-already-in-use": "That email is already registered",
  "auth/invalid-email": "Email isn't valid",
  "auth/weak-password": "Password must be at least 8 characters",
  "auth/invalid-credential": "Wrong email or password",
  "auth/wrong-password": "Wrong email or password",
  "auth/user-not-found": "Wrong email or password",
  "auth/too-many-requests":
    "Too many attempts. Please wait a few minutes and try again.",
  "auth/network-request-failed":
    "Can't reach Firebase. Check your internet connection.",
  "storage/unauthorized":
    "The upload was refused. Images must be PNG, JPEG, GIF or WebP, under 10 MB.",
  "permission-denied": "You don't have permission to do that.",
  unavailable: "Can't reach Firebase. Check your internet connection.",
};

const FALLBACK = "Something went wrong. Please try again.";

export const errorMessage = (err) => {
  if (!err) return "";
  if (err instanceof UserError) return err.message;

  // Axios: the API answers with a short message string.
  if (err.isAxiosError) {
    const data = err.response?.data;
    if (typeof data === "string" && data && data.length < 200) return data;
    if (!err.response) return "Can't reach the server. Is the API running?";
    return FALLBACK;
  }

  // Firebase errors carry a code such as "auth/email-already-in-use".
  return FIREBASE_MESSAGES[err.code] || FALLBACK;
};
