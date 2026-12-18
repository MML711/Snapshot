// The demo data script's Firebase calls, made over Firebase's REST APIs with
// Node's fetch. The script signs in as each demo person with their password,
// so the security rules apply to it exactly as to the app: it can only do
// what that person could do in the browser, and needs no admin key.

const AUTH_URL = "https://identitytoolkit.googleapis.com/v1/accounts";

export class FirebaseError extends Error {
  constructor(message, { status, code } = {}) {
    super(message);
    this.status = status;
    this.code = code || "";
  }
}

// Firestore keeps typed values ({ stringValue: "hi" }); these convert plain
// values to that form and back.
const encode = (value) => {
  if (value === null || value === undefined) return { nullValue: null };
  if (value instanceof Date) return { timestampValue: value.toISOString() };
  if (typeof value === "string") return { stringValue: value };
  if (typeof value === "boolean") return { booleanValue: value };
  if (typeof value === "number") {
    return Number.isInteger(value) ? { integerValue: String(value) } : { doubleValue: value };
  }
  if (Array.isArray(value)) return { arrayValue: { values: value.map(encode) } };
  return { mapValue: { fields: encodeFields(value) } };
};
const encodeFields = (object) =>
  Object.fromEntries(Object.entries(object).map(([key, value]) => [key, encode(value)]));

const decode = (value) => {
  if ("mapValue" in value) return decodeFields(value.mapValue.fields || {});
  if ("arrayValue" in value) return (value.arrayValue.values || []).map(decode);
  if ("timestampValue" in value) return new Date(value.timestampValue);
  if ("integerValue" in value) return Number(value.integerValue);
  if ("nullValue" in value) return null;
  return Object.values(value)[0];
};
const decodeFields = (fields) =>
  Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, decode(value)]));

// A field name in a Firestore field path. Chat IDs can start with a digit,
// which needs backquotes.
const fieldName = (name) =>
  /^[A-Za-z_][A-Za-z_0-9]*$/.test(name) ? name : "`" + name.replace(/[`\\]/g, "\\$&") + "`";

// Sends a request and returns its JSON answer; a refusal becomes a
// FirebaseError with Firebase's own reason (e.g. PERMISSION_DENIED).
const request = async (url, options, what) => {
  const res = await fetch(url, options);
  const text = await res.text();
  let body = {};
  try {
    body = text ? JSON.parse(text) : {};
  } catch {
    body = { error: { message: text.slice(0, 200) } };
  }
  if (!res.ok) {
    const code = body.error?.message || body.error?.status || `HTTP ${res.status}`;
    throw new FirebaseError(`${what}: ${code}`, { status: res.status, code });
  }
  return body;
};

export const connectFirebase = ({ apiKey, projectId, storageBucket }) => {
  const documents = `projects/${projectId}/databases/(default)/documents`;
  const firestoreUrl = `https://firestore.googleapis.com/v1/${documents}`;
  const storageUrl = `https://firebasestorage.googleapis.com/v0/b/${storageBucket}/o`;

  const auth = (method, body) =>
    request(
      `${AUTH_URL}:${method}?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      },
      `Firebase sign-in for ${body.email || "a demo person"}`
    );

  // One signed-in demo person: what the seed can do as them.
  const asPerson = (signedIn, created) => {
    const { idToken, localId: uid } = signedIn;
    const firestoreHeaders = { Authorization: `Bearer ${idToken}` };
    const storageHeaders = { Authorization: `Firebase ${idToken}` };

    return {
      uid,
      created,

      // Their Firebase profile: the name and picture the chat shows for
      // their own messages.
      async profile() {
        const { users } = await request(
          `${AUTH_URL}:lookup?key=${encodeURIComponent(apiKey)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ idToken }),
          },
          "Firebase profile"
        );
        return { displayName: users[0].displayName || "", photoUrl: users[0].photoUrl || "" };
      },

      updateProfile: (changes) =>
        request(
          `${AUTH_URL}:update?key=${encodeURIComponent(apiKey)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ idToken, ...changes, returnSecureToken: false }),
          },
          "Firebase profile update"
        ),

      // A Firestore document as a plain object, or null if there isn't one.
      async read(path) {
        try {
          const doc = await request(`${firestoreUrl}/${path}`, { headers: firestoreHeaders }, `Reading ${path}`);
          return decodeFields(doc.fields || {});
        } catch (err) {
          if (err.status === 404) return null;
          throw err;
        }
      },

      // Saves several Firestore writes together, or none of them, like the
      // app's writeBatch. Build the writes with the helpers below.
      commit: (writes) =>
        request(
          `${firestoreUrl}:commit`,
          {
            method: "POST",
            headers: { ...firestoreHeaders, "Content-Type": "application/json" },
            body: JSON.stringify({ writes }),
          },
          "Saving to Firestore"
        ),

      // Uploads a picture to Storage unless a file with this name is there
      // already, and returns its download link, as getDownloadURL() would.
      async upload(objectPath, bytes, contentType) {
        const objectUrl = `${storageUrl}/${encodeURIComponent(objectPath)}`;
        let metadata;
        let uploaded = false;
        try {
          metadata = await request(objectUrl, { headers: storageHeaders }, `Checking ${objectPath}`);
        } catch (err) {
          if (err.status !== 404) throw err;
          metadata = await request(
            `${storageUrl}?name=${encodeURIComponent(objectPath)}`,
            {
              method: "POST",
              headers: { ...storageHeaders, "Content-Type": contentType },
              body: bytes,
            },
            `Uploading ${objectPath}`
          );
          uploaded = true;
        }
        const token = metadata.downloadTokens?.split(",")[0];
        if (!token) throw new FirebaseError(`${objectPath} has no download link`);
        return { url: `${objectUrl}?alt=media&token=${token}`, uploaded };
      },
    };
  };

  return {
    // Signs in as the person, first creating their Firebase account if it
    // doesn't exist, as the register page does. An account that exists with
    // a different password is never changed.
    async signIn({ email, password, username }) {
      try {
        const signedIn = await auth("signInWithPassword", { email, password, returnSecureToken: true });
        return asPerson(signedIn, false);
      } catch (err) {
        const unknownOrWrong = ["INVALID_LOGIN_CREDENTIALS", "EMAIL_NOT_FOUND", "INVALID_PASSWORD"];
        if (!unknownOrWrong.some((code) => err.code.startsWith(code))) throw err;
      }

      let signedIn;
      try {
        signedIn = await auth("signUp", { email, password, returnSecureToken: true });
      } catch (err) {
        if (err.code.startsWith("EMAIL_EXISTS")) {
          throw new FirebaseError(
            `${email} already has a Firebase account with a different password. ` +
              "The seed doesn't change existing accounts: give it the demo password, or delete it, in the Firebase console."
          );
        }
        throw err;
      }
      const person = asPerson(signedIn, true);
      await person.updateProfile({ displayName: username });
      return person;
    },

    // Firestore writes for commit(), in the forms the app uses.
    writes: {
      // A new document; fails if it exists (like the rules expect).
      create: (path, data) => ({
        update: { name: `${documents}/${path}`, fields: encodeFields(data) },
        currentDocument: { exists: false },
      }),

      // Sets some fields of an existing document, leaving the rest. Each
      // change is [fieldNames, value]: [["abc123", "date"], when] sets
      // abc123.date. `append` adds values to an array field unless they're
      // in it already, like arrayUnion().
      update: (path, changes, append) => {
        const fields = {};
        for (const [names, value] of changes) {
          let target = fields;
          names.forEach((name, i) => {
            if (i === names.length - 1) target[name] = encode(value);
            else {
              target[name] ??= { mapValue: { fields: {} } };
              target = target[name].mapValue.fields;
            }
          });
        }
        return {
          update: { name: `${documents}/${path}`, fields },
          updateMask: { fieldPaths: changes.map(([names]) => names.map(fieldName).join(".")) },
          ...(append && {
            updateTransforms: [
              {
                fieldPath: fieldName(append.field),
                appendMissingElements: { values: append.values.map(encode) },
              },
            ],
          }),
          currentDocument: { exists: true },
        };
      },
    },
  };
};
