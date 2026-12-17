import { rateLimit, ipKeyGenerator } from "express-rate-limit";

// Limits on guessing passwords at login. Only failed attempts count
// (skipSuccessfulRequests), so people who type their password right are
// never slowed down. Once a limit is reached, the API answers 429 until the
// window has passed, even to the right password.
//
// The counts are kept in memory: they reset when the API restarts, and each
// API process keeps its own. That's enough for one server; several would
// need a shared store such as Redis.
//
// Behind a hosting provider's proxy, set TRUST_PROXY (see index.js), or
// every visitor shares the proxy's address and one person can lock out all.

const FIFTEEN_MINUTES = 15 * 60 * 1000;

const limit = (options, message) =>
  rateLimit({
    windowMs: FIFTEEN_MINUTES,
    skipSuccessfulRequests: true,
    standardHeaders: "draft-8", // RateLimit and RateLimit-Policy headers
    legacyHeaders: false,
    // The same shape as every other error: a JSON string the client shows.
    handler: (req, res) => res.status(429).json(message),
    ...options,
  });

// The sender's address. IPv6 addresses are grouped by their /56 network, so
// one machine can't dodge the limit by changing the end of its address.
const address = (req) => ipKeyGenerator(req.ip);

const email = (req) =>
  typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";

// 10 failed logins per account and address in 15 minutes...
const loginPerAccount = limit(
  { limit: 10, keyGenerator: (req) => `${address(req)}|${email(req)}` },
  "Too many failed logins for this account. Please wait 15 minutes and try again."
);

// ...and 50 per address, whichever account, so one address can't try a few
// passwords on each of many accounts.
const loginPerAddress = limit(
  { limit: 50, keyGenerator: address },
  "Too many failed logins. Please wait 15 minutes and try again."
);

export const loginLimits = [loginPerAddress, loginPerAccount];
