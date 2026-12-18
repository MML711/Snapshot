// Connection options for a MySQL server on this computer, from API/.env.
// Used by the API (connect.js) and by `npm run db:setup`.
//
// MySQL 8 logs users in with caching_sha2_password. Until the server has
// cached a user's password (after every MySQL restart, and for a new user),
// logging in needs the server's RSA public key, and mysql2 won't fetch it
// over a connection without TLS, since someone on the network could swap
// the key. With MySQL on this computer there is no network in between, so
// fetching it is allowed for local hosts only. Before, every request failed
// after a MySQL restart until someone logged in with another tool.
const LOCAL_HOSTS = ["localhost", "127.0.0.1", "::1"];

export const localOptions = () => ({
  host: process.env.MYSQL_HOST,
  user: process.env.MYSQL_USER,
  password: process.env.MYSQL_PASSWORD,
  allowPublicKeyRetrieval: LOCAL_HOSTS.includes(process.env.MYSQL_HOST),
});
