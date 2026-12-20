import { HttpError } from "./middleware/errors.js";
import { EMAIL, PASSWORD, USERNAME } from "./rules.js";

// Small input checks shared by the controllers. Each one returns the clean
// value or throws a 400 with a message the client can show as it is.

const fail = (message) => {
  throw new HttpError(400, message);
};

const isEmpty = (value) =>
  value === undefined ||
  value === null ||
  (typeof value === "string" && value.trim() === "");

// A positive whole number, such as an id from the URL, query or body.
export const toId = (value, field) => {
  const id = Number(value);
  if (isEmpty(value) || !Number.isSafeInteger(id) || id <= 0) {
    fail(`${field} must be a valid id`);
  }
  return id;
};

// Trimmed text. An optional field that's missing or blank comes back as null.
export const toText = (value, field, { min = 1, max, optional = false } = {}) => {
  if (isEmpty(value)) {
    if (optional) return null;
    fail(`${field} is required`);
  }
  if (typeof value !== "string") fail(`${field} must be text`);

  const text = value.trim();
  if (text.length < min) fail(`${field} must be at least ${min} characters`);
  if (max && text.length > max) fail(`${field} must be at most ${max} characters`);
  return text;
};

// An http(s) link. Images must be https: Firebase Storage download URLs are.
export const toUrl = (value, field, { optional = false, httpsOnly = false } = {}) => {
  const text = toText(value, field, { max: 2048, optional });
  if (text === null) return null;

  let url;
  try {
    url = new URL(text);
  } catch {
    fail(`${field} must be a valid link`);
  }
  const allowed = httpsOnly ? ["https:"] : ["https:", "http:"];
  if (!allowed.includes(url.protocol)) fail(`${field} must be a valid link`);
  return text;
};

export const toEmail = (value) => {
  const email = toText(value, "Email", { max: EMAIL.max });
  if (!EMAIL.pattern.test(email)) fail("Email isn't valid");
  return email;
};

// See USERNAME in rules.js.
export const toUsername = (value) => {
  const username = toText(value, "Username", {
    min: USERNAME.min,
    max: USERNAME.max,
  });
  if (!USERNAME.pattern.test(username)) {
    fail("Username can only use letters, numbers, dots and underscores");
  }
  return username;
};

// Not trimmed: spaces are part of a password. See PASSWORD in rules.js.
export const toPassword = (value) => {
  if (typeof value !== "string" || value.length === 0) fail("Password is required");
  if (value.length < PASSWORD.min) {
    fail(`Password must be at least ${PASSWORD.min} characters`);
  }
  if (Buffer.byteLength(value, "utf8") > PASSWORD.maxBytes) fail("Password is too long");
  return value;
};
