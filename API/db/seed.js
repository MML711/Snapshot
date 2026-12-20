// Fills Snapshot with demo data: six made-up people who follow each other,
// post, comment, like, share stories and chat (see db/demo/content.js).
//
// Usage, from the API folder, after npm run db:setup:
//   npm run db:seed               adds the demo accounts and their content,
//                                 or resets them to it if they're there
//   npm run db:seed -- --remove   takes them out of MySQL again
//
// Like every Snapshot account, each demo person needs a MySQL row, a Firebase
// sign-in account and Firestore documents for the chat. The script signs in
// to Firebase as each person (creating the account the first time), uploads
// the pictures and writes the chats, then writes MySQL in one transaction.
//
// It never touches other accounts. It works only on the demo emails, and
// stops before changing anything if resetting would delete something another
// account wrote, such as a comment on a demo post.

import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import bcrypt from "bcryptjs";
import { db } from "../connect.js";
import { connectFirebase, FirebaseError } from "./demo/firebase.js";
import * as demo from "./demo/content.js";
import { CITY_MAX, COMMENT_MAX, NAME_MAX, POST_MAX, USERNAME, WEBSITE_MAX } from "../rules.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const IMAGES = path.join(here, "demo", "images");
// The client's Firebase settings, so the demo accounts end up in the same
// Firebase project the app uses.
const FIREBASE_CONFIG = path.join(here, "..", "..", "CLIENT", "src", "firebaseConfig.json");

// The Storage folders the app uploads to.
const FOLDERS = {
  avatar: "ProfilePicture",
  cover: "CoverPicture",
  post: "PostImages",
  story: "StoryImages",
  chat: "ChatImagePosts",
};

// The Firestore rules' limit on a chat message.
const CHAT_MESSAGE_MAX = 5000;

// A refusal with an explanation for whoever runs the script.
class Stop extends Error {}

// --------------------------------------------------------------------- time

const UNITS = { d: 24 * 60 * 60 * 1000, h: 60 * 60 * 1000, m: 60 * 1000 };
const NOW = Math.floor(Date.now() / 1000) * 1000;

// "2d 3h 30m" in milliseconds.
const duration = (text) => {
  let ms = 0;
  for (const part of String(text).trim().split(/\s+/)) {
    const match = part.match(/^(\d+)([dhm])$/);
    if (!match) throw new Stop(`db/demo/content.js: can't read the time "${text}"`);
    ms += Number(match[1]) * UNITS[match[2]];
  }
  return ms;
};
const ago = (text) => new Date(NOW - duration(text));

// ------------------------------------------------------------------- checks

const personKeys = Object.keys(demo.people);
const demoEmails = personKeys.map((key) => demo.people[key].email);

// Mistakes in content.js are caught here, before anything is written.
function checkContent() {
  const problems = [];
  const isPerson = (key) => personKeys.includes(key);
  const hasImage = (file) => fs.existsSync(path.join(IMAGES, file));
  const where = (what, value) => (value ? `${what}: ${value}` : what);

  for (const [key, p] of Object.entries(demo.people)) {
    // Made-up people only: example.com is reserved for examples, so these
    // can never be someone's real address.
    if (!/^[^\s@]+@example\.com$/.test(p.email)) problems.push(`${key}: the email must be at example.com`);
    if (!USERNAME.pattern.test(p.username) || p.username.length < USERNAME.min || p.username.length > USERNAME.max) {
      problems.push(`${key}: the username breaks the username rules`);
    }
    if (!p.name || p.name.length > NAME_MAX) problems.push(`${key}: the name is missing or too long`);
    if (p.city && p.city.length > CITY_MAX) problems.push(`${key}: the city is too long`);
    if (p.website && (!p.website.startsWith("https://") || p.website.length > WEBSITE_MAX)) {
      problems.push(`${key}: the website must be an https:// link`);
    }
    for (const file of [p.avatar, p.cover]) if (!hasImage(file)) problems.push(where(`${key}: missing picture`, file));
  }

  for (const [who, list] of Object.entries(demo.follows)) {
    if (!isPerson(who)) problems.push(where("follows: unknown person", who));
    for (const other of list) {
      if (!isPerson(other) || other === who) problems.push(`follows: ${who} can't follow ${other}`);
    }
  }

  demo.posts.forEach((post, i) => {
    const label = `post ${i + 1} (${post.by})`;
    if (!isPerson(post.by)) problems.push(`${label}: unknown person`);
    if (!post.text && !post.photo) problems.push(`${label}: needs text or a photo`);
    if (post.text && post.text.length > POST_MAX) problems.push(`${label}: the text is too long`);
    if (post.photo && !hasImage(post.photo)) problems.push(where(`${label}: missing photo`, post.photo));
    duration(post.ago);
    for (const liker of post.likes || []) {
      if (!isPerson(liker) || liker === post.by) problems.push(`${label}: ${liker} can't like it`);
    }
    if (new Set(post.likes).size !== (post.likes || []).length) problems.push(`${label}: someone likes it twice`);
    for (const comment of post.comments || []) {
      if (!isPerson(comment.by)) problems.push(`${label}: comment by unknown person ${comment.by}`);
      if (!comment.text || comment.text.length > COMMENT_MAX) problems.push(`${label}: a comment is empty or too long`);
      if (duration(comment.after) >= duration(post.ago)) problems.push(`${label}: a comment would be in the future`);
    }
  });

  demo.stories.forEach((story, i) => {
    if (!isPerson(story.by)) problems.push(`story ${i + 1}: unknown person`);
    if (!hasImage(story.photo)) problems.push(where(`story ${i + 1}: missing photo`, story.photo));
    duration(story.ago);
  });

  const pairs = new Set();
  demo.chats.forEach((chat, i) => {
    const label = `chat ${i + 1}`;
    const [a, b] = chat.between;
    if (!isPerson(a) || !isPerson(b) || a === b) problems.push(`${label}: needs two different people`);
    const pair = [a, b].sort().join("+");
    if (pairs.has(pair)) problems.push(`${label}: ${a} and ${b} already have a chat`);
    pairs.add(pair);
    let previous = Infinity;
    chat.messages.forEach((m, j) => {
      if (!chat.between.includes(m.from)) problems.push(`${label}, message ${j + 1}: ${m.from} isn't in this chat`);
      if (!m.text && !m.photo) problems.push(`${label}, message ${j + 1}: needs text or a photo`);
      if (m.text && m.text.length > CHAT_MESSAGE_MAX) problems.push(`${label}, message ${j + 1}: too long`);
      if (m.photo && !hasImage(m.photo)) problems.push(where(`${label}, message ${j + 1}: missing photo`, m.photo));
      const when = duration(m.ago);
      if (when >= previous) problems.push(`${label}, message ${j + 1}: must be later than the one before`);
      previous = when;
    });
  });

  if (problems.length) {
    throw new Stop(`db/demo/content.js has problems:\n  ${problems.join("\n  ")}`);
  }
}

function checkEnv() {
  const production = process.env.NODE_ENV === "production";
  const missing = production
    ? ["MYSQL_DATABASE_URL"].filter((name) => !process.env[name])
    : ["MYSQL_HOST", "MYSQL_USER", "MYSQL_DATABASE"]
        .filter((name) => !process.env[name])
        .concat(process.env.MYSQL_PASSWORD === undefined ? ["MYSQL_PASSWORD"] : []);
  if (missing.length) {
    throw new Stop(`Missing ${missing.join(", ")} in API/.env. Copy .env.example to .env and fill it in.`);
  }
  return production
    ? "the production database (MYSQL_DATABASE_URL)"
    : `database "${process.env.MYSQL_DATABASE}" on ${process.env.MYSQL_HOST}`;
}

function readFirebaseConfig() {
  let config;
  try {
    config = JSON.parse(fs.readFileSync(FIREBASE_CONFIG, "utf8"));
  } catch (err) {
    throw new Stop(`Couldn't read CLIENT/src/firebaseConfig.json: ${err.message}`);
  }
  const missing = ["apiKey", "projectId", "storageBucket"].filter((key) => !config[key]);
  if (missing.length) throw new Stop(`CLIENT/src/firebaseConfig.json has no ${missing.join(", ")}.`);
  return config;
}

// Rows other accounts wrote that would go if the given demo accounts' posts
// (or, with `accounts`, the accounts themselves) were deleted: comments and
// likes on demo posts, and follows of demo accounts.
async function othersData(conn, ids, { accounts = false } = {}) {
  if (!ids.length) return [];
  const [[counts]] = await conn.query(
    `SELECT
       (SELECT COUNT(*) FROM comments c JOIN posts p ON p.id = c.postId
         WHERE p.userId IN (?) AND c.userId NOT IN (?)) AS comments,
       (SELECT COUNT(*) FROM likes l JOIN posts p ON p.id = l.postId
         WHERE p.userId IN (?) AND l.userId NOT IN (?)) AS likes,
       (SELECT COUNT(*) FROM relationships
         WHERE followedUserId IN (?) AND followerUserId NOT IN (?)) AS follows`,
    [ids, ids, ids, ids, ids, ids]
  );
  const count = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
  const found = [];
  if (counts.comments) found.push(`${count(counts.comments, "comment")} on demo posts`);
  if (counts.likes) found.push(`${count(counts.likes, "like")} of demo posts`);
  if (accounts && counts.follows) found.push(`${count(counts.follows, "follow")} of demo accounts`);
  return found;
}

// Everything that can be checked in MySQL alone, before Firebase is touched.
async function checkMySql() {
  const [rows] = await db.query("SELECT id, username, email FROM users WHERE email IN (?) OR username IN (?)", [
    demoEmails,
    personKeys.map((key) => demo.people[key].username),
  ]);
  for (const key of personKeys) {
    const p = demo.people[key];
    const clash = rows.find(
      (row) => row.username.toLowerCase() === p.username.toLowerCase() && row.email.toLowerCase() !== p.email.toLowerCase()
    );
    if (clash) {
      throw new Stop(`Another account already has the username ${p.username}. Nothing was changed.`);
    }
  }
  const ids = rows.filter((row) => demoEmails.some((e) => e.toLowerCase() === row.email.toLowerCase())).map((row) => row.id);
  const others = await othersData(db, ids);
  if (others.length) {
    throw new Stop(
      `Other accounts have ${others.join(" and ")}, and resetting the demo posts would delete them. ` +
        "Nothing was changed."
    );
  }
}

// ----------------------------------------------------------------- Firebase

// Uploads a picture as `person`. Its name in Storage includes a hash of the
// file, so a re-run finds it instead of uploading it again (nothing in
// Storage can be deleted), and a changed picture gets a new name.
async function upload(person, kind, file, stats) {
  const bytes = fs.readFileSync(path.join(IMAGES, file));
  const hash = createHash("sha256").update(bytes).digest("hex").slice(0, 10);
  const { name, ext } = path.parse(file);
  const type = ext === ".png" ? "image/png" : "image/jpeg";
  const { url, uploaded } = await person.upload(`${FOLDERS[kind]}/demo-${name}-${hash}${ext}`, bytes, type);
  stats.pictures++;
  if (uploaded) stats.uploaded++;
  return url;
}

// A fixed ID for each demo message, shaped like the app's uuid() IDs, so a
// re-run can tell which messages are already in a chat.
const messageId = (chat, index) => {
  const h = createHash("sha256").update(`snapshot-demo:${chat.between.join("+")}:${index}`).digest("hex");
  const variant = ((parseInt(h[16], 16) & 3) | 8).toString(16);
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-${variant}${h.slice(17, 20)}-${h.slice(20, 32)}`;
};

// The same chat ID the app builds: the two uids, the larger one first.
const chatIdOf = (a, b) => (a > b ? a + b : b + a);

async function seedFirebase(firebase, stats) {
  const { writes } = firebase;

  // 1. Each person's Firebase account.
  const as = {};
  for (const key of personKeys) {
    const p = demo.people[key];
    as[key] = await firebase.signIn({ email: p.email, password: demo.DEMO_PASSWORD, username: p.username });
    if (as[key].created) stats.accountsCreated++;
  }

  // 2. Pictures, each uploaded by the person it belongs to.
  const urls = { avatar: {}, cover: {}, post: {}, story: {}, chat: {} };
  const jobs = [];
  const add = (kind, key, file, by) =>
    jobs.push(upload(as[by], kind, file, stats).then((url) => (urls[kind][key] = url)));
  for (const key of personKeys) {
    add("avatar", key, demo.people[key].avatar, key);
    add("cover", key, demo.people[key].cover, key);
  }
  for (const post of demo.posts) if (post.photo) add("post", post.photo, post.photo, post.by);
  for (const story of demo.stories) add("story", story.photo, story.photo, story.by);
  for (const chat of demo.chats) {
    for (const m of chat.messages) if (m.photo) add("chat", m.photo, m.photo, m.from);
  }
  await Promise.all(jobs);

  // 3. Chat profiles, as registering and logging in make them: the Firebase
  //    name and picture, users/{uid} for the chat search, and userChats/{uid}
  //    for the chat list.
  for (const key of personKeys) {
    const person = as[key];
    const photoURL = urls.avatar[key];

    const profile = await person.profile();
    const changes = {
      ...(!profile.displayName && { displayName: demo.people[key].username }),
      ...(profile.photoUrl !== photoURL && { photoUrl: photoURL }),
    };
    if (Object.keys(changes).length) await person.updateProfile(changes);

    const toSave = [];
    const userDoc = await person.read(`users/${person.uid}`);
    if (!userDoc) {
      toSave.push(writes.create(`users/${person.uid}`, { uid: person.uid, displayName: demo.people[key].username, photoURL }));
    } else if (userDoc.photoURL !== photoURL) {
      toSave.push(writes.update(`users/${person.uid}`, [[["photoURL"], photoURL]]));
    }
    if (!(await person.read(`userChats/${person.uid}`))) toSave.push(writes.create(`userChats/${person.uid}`, {}));
    if (toSave.length) await person.commit(toSave);
    if (changes.photoUrl || toSave.length) stats.profilesUpdated++;
  }

  // 4. The chats. Messages can't be deleted, so a chat is only ever added
  //    to: a re-run sends the demo messages that are missing, and leaves
  //    alone a chat that has messages of its own.
  for (const chat of demo.chats) {
    const [aKey, bKey] = chat.between;
    const a = as[aKey];
    const chatId = chatIdOf(a.uid, as[bKey].uid);
    const ids = chat.messages.map((_, i) => messageId(chat, i));

    let start = 0;
    const existing = await a.read(`chats/${chatId}`);
    if (existing) {
      const have = (existing.messages || []).map((m) => m.id);
      if (!have.every((id, i) => id === ids[i])) {
        stats.chatsLeftAlone++;
        continue;
      }
      if (have.length === ids.length) {
        // Chat lists written before the last message said who sent it
        // (for "You: ..."): add the sender.
        const last = chat.messages[chat.messages.length - 1];
        const sender = as[last.from];
        const receiver = as[last.from === aKey ? bKey : aKey];
        const lists = await Promise.all([sender, receiver].map((p) => p.read(`userChats/${p.uid}`)));
        if (lists.some((list) => list?.[chatId] && !list[chatId].lastMessage?.senderId)) {
          const fix = [[[chatId, "lastMessage"], { text: last.text || "Photo", senderId: sender.uid }]];
          await sender.commit([
            writes.update(`userChats/${sender.uid}`, fix),
            writes.update(`userChats/${receiver.uid}`, fix),
          ]);
          stats.chatsGivenSender++;
        }
        stats.chatsComplete++;
        continue;
      }
      start = have.length;
    } else {
      // Like the chat search: the chat, and an entry in both people's lists.
      const entry = (other) => ({
        userInfo: { uid: as[other].uid, displayName: demo.people[other].username, photoURL: urls.avatar[other] },
        date: ago(chat.messages[0].ago),
        lastMessage: { text: "" },
      });
      await a.commit([
        writes.create(`chats/${chatId}`, { messages: [] }),
        writes.update(`userChats/${a.uid}`, [[[chatId], entry(bKey)]]),
        writes.update(`userChats/${as[bKey].uid}`, [[[chatId], entry(aKey)]]),
      ]);
    }

    // Like sending a message: the message, and the last message in both lists.
    for (let i = start; i < chat.messages.length; i++) {
      const m = chat.messages[i];
      const sender = as[m.from];
      const receiver = as[m.from === aKey ? bKey : aKey];
      const date = ago(m.ago);
      const message = {
        id: ids[i],
        text: m.text || "",
        senderId: sender.uid,
        date,
        ...(m.photo && { img: urls.chat[m.photo] }),
      };
      const last = [
        [[chatId, "lastMessage"], { text: m.text || "Photo", senderId: sender.uid }],
        [[chatId, "date"], date],
      ];
      await sender.commit([
        writes.update(`chats/${chatId}`, [], { field: "messages", values: [message] }),
        writes.update(`userChats/${sender.uid}`, last),
        writes.update(`userChats/${receiver.uid}`, last),
      ]);
    }
    stats.chatsAdded++;
  }

  // 5. A chat list keeps a copy of the other person's picture. Bring the
  //    copies of demo people's pictures up to date in demo people's lists.
  const keyOf = Object.fromEntries(personKeys.map((key) => [as[key].uid, key]));
  for (const key of personKeys) {
    const person = as[key];
    const list = (await person.read(`userChats/${person.uid}`)) || {};
    const changes = Object.entries(list)
      .filter(([, entry]) => keyOf[entry?.userInfo?.uid])
      .filter(([, entry]) => entry.userInfo.photoURL !== urls.avatar[keyOf[entry.userInfo.uid]])
      .map(([chatId, entry]) => [[chatId, "userInfo", "photoURL"], urls.avatar[keyOf[entry.userInfo.uid]]]);
    if (changes.length) await person.commit([writes.update(`userChats/${person.uid}`, changes)]);
  }

  return urls;
}

// -------------------------------------------------------------------- MySQL

async function seedMySql(urls, stats) {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    // The accounts: created if missing, otherwise brought back to the demo
    // profile and password.
    const hash = await bcrypt.hash(demo.DEMO_PASSWORD, 10);
    const ids = {};
    for (const key of personKeys) {
      const p = demo.people[key];
      const profile = {
        username: p.username,
        name: p.name,
        city: p.city,
        website: p.website,
        profilePic: urls.avatar[key],
        coverPic: urls.cover[key],
      };
      const [rows] = await conn.query("SELECT id, password FROM users WHERE email = ? FOR UPDATE", [p.email]);
      if (rows.length) {
        const samePassword = await bcrypt.compare(demo.DEMO_PASSWORD, rows[0].password);
        await conn.query("UPDATE users SET ? WHERE id = ?", [
          { ...profile, ...(!samePassword && { password: hash }) },
          rows[0].id,
        ]);
        ids[key] = rows[0].id;
      } else {
        const [result] = await conn.query("INSERT INTO users SET ?", [{ ...profile, email: p.email, password: hash }]);
        ids[key] = result.insertId;
        stats.mysqlCreated++;
      }
    }
    const demoIds = Object.values(ids);

    // Checked again inside the transaction, in case something changed.
    const others = await othersData(conn, demoIds);
    if (others.length) {
      throw new Stop(`Other accounts have ${others.join(" and ")}, and resetting would delete them. Nothing was changed.`);
    }

    // Out with the demo accounts' old content. Deleting a post also deletes
    // its comments and likes (ON DELETE CASCADE).
    await conn.query("DELETE FROM posts WHERE userId IN (?)", [demoIds]);
    await conn.query("DELETE FROM stories WHERE userId IN (?)", [demoIds]);
    await conn.query("DELETE FROM comments WHERE userId IN (?)", [demoIds]);
    await conn.query("DELETE FROM likes WHERE userId IN (?)", [demoIds]);
    await conn.query("DELETE FROM relationships WHERE followerUserId IN (?)", [demoIds]);

    // In with the demo content.
    const follows = Object.entries(demo.follows).flatMap(([who, list]) => list.map((other) => [ids[who], ids[other]]));
    await conn.query("INSERT INTO relationships (followerUserId, followedUserId) VALUES ?", [follows]);
    stats.follows = follows.length;

    for (const post of demo.posts) {
      const createdAt = ago(post.ago);
      const [result] = await conn.query("INSERT INTO posts (`desc`, img, userId, createdAt) VALUES (?, ?, ?, ?)", [
        post.text || null,
        post.photo ? urls.post[post.photo] : null,
        ids[post.by],
        createdAt,
      ]);
      const comments = (post.comments || []).map((c) => [
        c.text,
        ids[c.by],
        result.insertId,
        new Date(createdAt.getTime() + duration(c.after)),
      ]);
      if (comments.length) {
        await conn.query("INSERT INTO comments (`desc`, userId, postId, createdAt) VALUES ?", [comments]);
      }
      const likes = (post.likes || []).map((key) => [ids[key], result.insertId]);
      if (likes.length) await conn.query("INSERT INTO likes (userId, postId) VALUES ?", [likes]);
      stats.posts++;
      stats.comments += comments.length;
      stats.likes += likes.length;
    }

    const stories = demo.stories.map((s) => [urls.story[s.photo], ids[s.by], ago(s.ago)]);
    await conn.query("INSERT INTO stories (img, userId, createdAt) VALUES ?", [stories]);
    stats.stories = stories.length;

    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

// ------------------------------------------------------------------ actions

async function seed(target) {
  const config = readFirebaseConfig();
  console.log(`Seeding ${target}, with Firebase project ${config.projectId}.`);
  await checkMySql();

  const stats = {
    accountsCreated: 0,
    pictures: 0,
    uploaded: 0,
    profilesUpdated: 0,
    chatsAdded: 0,
    chatsComplete: 0,
    chatsLeftAlone: 0,
    chatsGivenSender: 0,
    mysqlCreated: 0,
    posts: 0,
    comments: 0,
    likes: 0,
    follows: 0,
    stories: 0,
  };
  const urls = await seedFirebase(connectFirebase(config), stats);
  console.log("Firebase");
  console.log(`  accounts       ${personKeys.length} signed in (${stats.accountsCreated} created)`);
  console.log(`  pictures       ${stats.pictures} ready (${stats.uploaded} uploaded)`);
  console.log(`  chat profiles  ${personKeys.length} ready (${stats.profilesUpdated} updated)`);
  console.log(
    `  chats          ${stats.chatsAdded} added or completed, ${stats.chatsComplete} already complete` +
      (stats.chatsGivenSender ? `, ${stats.chatsGivenSender} given who sent the last message` : "") +
      (stats.chatsLeftAlone ? `, ${stats.chatsLeftAlone} left alone (they have other messages)` : "")
  );

  await seedMySql(urls, stats);
  console.log("MySQL");
  console.log(`  accounts       ${personKeys.length} (${stats.mysqlCreated} created)`);
  console.log(
    `  content        ${stats.posts} posts, ${stats.comments} comments, ${stats.likes} likes, ` +
      `${stats.follows} follows, ${stats.stories} stories`
  );
  console.log(
    `\nDone. Log in as any demo account, for example ${demo.people.maya.email}, ` +
      `with the password "${demo.DEMO_PASSWORD}".`
  );
}

async function remove(target) {
  console.log(`Removing the demo accounts from ${target}.`);
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const [rows] = await conn.query("SELECT id FROM users WHERE email IN (?) FOR UPDATE", [demoEmails]);
    const ids = rows.map((row) => row.id);
    if (!ids.length) {
      await conn.rollback();
      console.log("There are no demo accounts in MySQL. Nothing to remove.");
      return;
    }
    const others = await othersData(conn, ids, { accounts: true });
    if (others.length) {
      throw new Stop(`Other accounts have ${others.join(" and ")}, and removing would delete them. Nothing was changed.`);
    }
    const [[counts]] = await conn.query(
      `SELECT (SELECT COUNT(*) FROM posts WHERE userId IN (?)) AS posts,
              (SELECT COUNT(*) FROM stories WHERE userId IN (?)) AS stories`,
      [ids, ids]
    );
    // Their posts, comments, likes, follows and stories go with them
    // (ON DELETE CASCADE).
    await conn.query("DELETE FROM users WHERE id IN (?)", [ids]);
    await conn.commit();
    console.log(`Removed ${ids.length} demo accounts, with their ${counts.posts} posts, ${counts.stories} stories, comments, likes and follows.`);
    console.log(
      "Their Firebase accounts, pictures and chats stay, because the security rules don't allow deleting them. " +
        "The next npm run db:seed uses them again."
    );
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

async function main() {
  try {
    const target = checkEnv();
    checkContent();
    if (process.argv.includes("--remove")) await remove(target);
    else await seed(target);
  } catch (err) {
    if (err instanceof Stop || err instanceof FirebaseError) {
      console.error(`Stopped: ${err.message}`);
    } else {
      console.error(`Seeding failed: ${err.message}`);
      if (err.code === "ER_ACCESS_DENIED_ERROR") console.error("Check MYSQL_USER and MYSQL_PASSWORD in API/.env.");
      if (err.code === "ECONNREFUSED") console.error("Nothing is listening on MYSQL_HOST. Is MySQL running?");
      if (err.code === "ER_BAD_DB_ERROR" || err.code === "ER_NO_SUCH_TABLE") {
        console.error("Create the database first: npm run db:setup");
      }
    }
    process.exitCode = 1;
  } finally {
    await db.end();
  }
}

main();
