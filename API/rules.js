// Limits on what people can type, in one place. The client keeps the same
// numbers in CLIENT/src/utils/rules.js, so its forms can check first and stop
// people typing past a limit; these are the ones that count. Change both
// files together. Column sizes are in db/schema.sql.

// Letters, numbers, dots and underscores. It's also the name people search
// for in the chat, so it has to be unique and easy to type.
export const USERNAME = { min: 3, max: 30, pattern: /^[A-Za-z0-9._]+$/ };

// bcrypt only reads the first 72 bytes, so longer passwords are refused
// rather than silently cut.
export const PASSWORD = { min: 8, maxBytes: 72 };

export const EMAIL = { max: 255, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ };

export const NAME_MAX = 100;
export const CITY_MAX = 100;
export const WEBSITE_MAX = 255;
export const POST_MAX = 2000;
export const COMMENT_MAX = 1000;
