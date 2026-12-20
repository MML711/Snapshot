// Limits on what people can type, the same numbers as API/rules.js (and, for
// chat messages, the Firestore rules). The forms check these first so people
// get an answer straight away; the API's are the ones that count. Change both
// files together. Picture limits are in utils/images.js.

export const USERNAME = { min: 3, max: 30, pattern: /^[A-Za-z0-9._]+$/ };
export const PASSWORD = { min: 8 };
export const EMAIL = { max: 255, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ };

export const NAME_MAX = 100;
export const CITY_MAX = 100;
export const WEBSITE_MAX = 255;
export const POST_MAX = 2000;
export const COMMENT_MAX = 1000;

// The chat has no API: the Firestore security rules refuse longer messages.
export const CHAT_MESSAGE_MAX = 5000;
