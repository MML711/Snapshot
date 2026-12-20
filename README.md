<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/logo-dark.png">
    <img src="docs/logo-light.png" alt="Snapshot logo: a white camera shutter on a blue-to-violet square, and the word Snapshot" width="260">
  </picture>
</p>

# Snapshot

A full-stack social media app: share posts and stories, like and comment, follow people, and chat in real time.

Snapshot is built with a **React** front end, a **Node.js/Express** REST API backed by **MySQL**, and **Firebase** for image storage and real-time messaging.

<!-- Live demo: add the deployed URL here once it is online. -->
![Snapshot's home feed: stories along the top, the box for a new post, and a post with a photo, with suggestions and recent chats in the right column](docs/screenshots/home-light.png)

## Features

- **Accounts**: register and log in. Passwords are hashed with bcrypt, and the API is protected by JSON Web Tokens that expire after 15 hours.
- **Feed**: everyone's posts, newest first. Post text, a picture or both, and delete your own posts.
- **Likes and comments** on every post, with counts; delete your own comments.
- **Stories**: upload image stories, view them full size, and delete your own.
- **Profiles**: cover photo, profile picture, city and website, all editable by the owner.
- **Follow system**: follow and unfollow people, get "Suggestions for you" (saying who you know follows them), and see everyone you follow on the Friends page.
- **Gallery**: every image a user has shared in posts and stories, in one grid.
- **Real-time chat**: one-to-one conversations with text and image messages that update live. Messages are grouped by sender, with the day and time at the start of each conversation, and a panel shows who you're talking to and the photos you've shared. Your latest chats also show beside the feed.
- **Light and dark themes**: System follows the device's setting, or choose Light or Dark; remembered between visits. The login and register pages follow it too.
- **Works on any screen**: a sidebar on computers that folds to icons on tablets, and a tab bar on phones.

## Screenshots

Everyone in them is one of the made-up [demo people](#6-add-demo-data-optional).

**Posting a photo, then liking a friend's post and commenting on it**

![Maya types a post, adds a photo of a coastline and posts it; it appears at the top of her feed. She scrolls down, likes Amara's post and leaves a comment, which appears straight away](docs/screenshots/create-post.gif)

**Real-time chat: each message appears on the other phone as it's sent**

<p align="center">
  <img src="docs/screenshots/chat.gif" width="600" alt="Two phones side by side, Maya's and Jonah's. Maya sends a message and it appears on Jonah's phone a moment later; Jonah replies and his message appears on Maya's">
</p>

**Chat on a computer, with the panel about the other person open**

![The chat page: the list of conversations, the conversation with Amara grouped by day, and a panel with her profile and the photos shared in the chat](docs/screenshots/chat.png)

| A profile | Dark mode |
| --- | --- |
| ![Amara's profile: cover photo, profile picture, city, website and a Follow button, above her posts](docs/screenshots/profile.png) | ![The home feed in dark mode](docs/screenshots/home-dark.png) |

**On phones**

![Three phone screens: the home feed, a profile and a conversation, each with the app's phone layout](docs/screenshots/phones.png)

## Tech stack

| Layer    | Technologies |
| -------- | ------------ |
| Frontend | React 18 (Create React App), React Router 7, TanStack Query 4, Axios, Sass, Material UI icons, Moment.js |
| Backend  | Node.js 22, Express 4, mysql2, JSON Web Tokens, bcryptjs, express-rate-limit |
| Database | MySQL 8 |
| Cloud    | Firebase Authentication, Cloud Firestore, Cloud Storage |

## Architecture

```mermaid
flowchart LR
    Client["React client<br/>localhost:3000"]
    API["Express API<br/>localhost:7000"]
    DB[("MySQL")]

    subgraph Firebase
        Auth["Authentication"]
        Firestore["Firestore<br/>chat messages"]
        Storage["Storage<br/>images"]
    end

    Client -- "REST + JWT" --> API
    API --> DB
    Client --> Auth
    Client <-- "live updates" --> Firestore
    Client -- "uploads" --> Storage
```

Each part of the system does the job it is best at:

- **Express API + MySQL** hold the relational data: users, posts, comments, likes, follows and stories.
- **Firebase Storage** holds image files. The client uploads an image directly to Storage, then sends the resulting download URL to the API, which saves it with the post, story or profile.
- **Firebase Authentication + Firestore** power the chat. Registering creates a Firebase account alongside the MySQL account, and conversations live in Firestore so new messages appear instantly through real-time listeners.

### How authentication works

1. The user logs in with email and password; the API checks the password against the bcrypt hash in MySQL. Failed logins are limited ([API/middleware/rateLimits.js](API/middleware/rateLimits.js)): after 10 for one account, or 50 from one address, within 15 minutes, the API answers 429 until the time is up. Successful logins don't count.
2. The API returns a JWT signed with `JWT_SECRET_KEY`, valid for 15 hours.
3. The client stores the token, and an Axios interceptor ([CLIENT/src/axios.js](CLIENT/src/axios.js)) attaches it to every request in an `accessToken` header. When the token expires (at the time written in the token), or the API stops accepting it, the client signs out of both the API and Firebase, and the login page says whether the session expired or ended.
4. One middleware ([API/middleware/auth.js](API/middleware/auth.js)) verifies the token on every route except register and login, and checks that its account still exists, so a deleted account's token stops working at once. Handlers take the user's ID from the token, never from the request, so users can only edit or delete their own content.
5. Firebase Security Rules ([firebase/](firebase/)) protect the chat and the pictures: only the two people in a conversation can read it, each message is sent as yourself and can't be changed or deleted afterwards, and uploads must be images under 10 MB from someone signed in.

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) 22 or newer, with npm (18 and 20 are no longer supported by Node.js)
- [MySQL](https://dev.mysql.com/downloads/mysql/) 8
- Git

### 1. Clone the repository

```bash
git clone https://github.com/MML711/Snapshot.git
cd Snapshot
```

### 2. Configure the API

```bash
cp API/.env.example API/.env
```

Then open `API/.env` and fill it in:

| Variable             | Description | Example |
| -------------------- | ----------- | ------- |
| `PORT`               | Port the API listens on | `7000` |
| `CLIENT_URL`         | Origin of the React client, the only site allowed to call the API from a browser (CORS). No trailing slash. If it's missing, no site is allowed. | `http://localhost:3000` |
| `JWT_SECRET_KEY`     | Secret used to sign tokens. Any long random string. | see below |
| `MYSQL_HOST`         | MySQL host | `localhost` |
| `MYSQL_USER`         | MySQL user | `root` |
| `MYSQL_PASSWORD`     | That user's password | |
| `MYSQL_DATABASE`     | Database name | `snapshot` |
| `TRUST_PROXY`        | Hosting only: the number of proxies in front of the API (usually `1`), so login limits count each visitor's own address. Leave it unset locally. | `1` |
| `NODE_ENV`           | Set to `production` to connect with `MYSQL_DATABASE_URL` instead | |
| `MYSQL_DATABASE_URL` | Production only: full connection URL | `mysql://user:pass@host:3306/snapshot` |

To generate a JWT secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 3. Create the database

Make sure your MySQL server is running, then install the API's packages and create the database:

```bash
cd API
npm install
npm run db:setup
cd ..
```

This creates the database named in `MYSQL_DATABASE` if it doesn't exist yet, and its tables from [API/db/schema.sql](API/db/schema.sql). It's safe to run again: it never drops existing tables or data.

### 4. Configure the client

```bash
cp CLIENT/.env.example CLIENT/.env
```

| Variable               | Description | Example |
| ---------------------- | ----------- | ------- |
| `REACT_APP_SERVER_URL` | Base URL of the API, without `/api` | `http://localhost:7000` |

### 5. Install and run

Run the API and the client in two separate terminals.

**Terminal 1: API** (its packages were installed in step 3)

```bash
cd API
npm run dev
```

You should see `API Server now listening on port 7000`. The server restarts automatically when you edit a file.

**Terminal 2: client**

```bash
cd CLIENT
npm install
npm start
```

The app opens at [http://localhost:3000](http://localhost:3000).

### 6. Add demo data (optional)

To try Snapshot with people and posts already in it, fill it with demo data:

```bash
cd API
npm run db:seed
```

This creates six made-up people who follow each other, post, comment, like, share stories and chat. Log in as any of them with the password `snapshot-demo`:

| Name | Email |
| ---- | ----- |
| Maya Torres | `maya.torres@example.com` |
| Jonah Kim | `jonah.kim@example.com` |
| Amara Okafor | `amara.okafor@example.com` |
| Lukas Berg | `lukas.berg@example.com` |
| Priya Nair | `priya.nair@example.com` |
| Sofia Alvarez | `sofia.alvarez@example.com` |

Running it again resets their profiles, posts, comments, likes, follows and stories. `npm run db:seed -- --remove` takes the demo accounts out of MySQL.

How it works ([API/db/seed.js](API/db/seed.js)):

- Each account needs a MySQL row, a Firebase account and Firestore documents for the chat, like one made on the sign-up page. The script signs in to Firebase as each person, with the settings in `CLIENT/src/firebaseConfig.json`, and creates their Firebase account the first time. The security rules apply to it exactly as to the app, so it needs no admin key.
- It uploads the pictures once, writes the chats, then writes MySQL in one transaction.
- It never changes other accounts. If resetting would delete another account's comment or like on a demo post, it stops without changing anything.
- Chat messages can't be deleted under the rules, so each demo conversation is added only once, and a chat with other messages in it is left alone.

The pictures are free Unsplash photos and public-domain illustrations; see [API/db/demo/CREDITS.md](API/db/demo/CREDITS.md).

### 7. Create an account

Sign up on the **Create an account** page (`/register`) rather than inserting users into MySQL by hand: signing up also creates the Firebase account that chat relies on. Create a second account in another browser (or a private window) to try following, comments and chat between two users.

### Using your own Firebase project

The client and `npm run db:seed` both use the Firebase project set in [CLIENT/src/firebaseConfig.json](CLIENT/src/firebaseConfig.json). These settings aren't secret: every visitor's browser receives them, and Firebase's security rules decide what each signed-in person may do. To use your own project instead:

1. Create a project in the [Firebase console](https://console.firebase.google.com/) and add a web app.
2. Enable **Authentication** with the Email/Password provider, **Cloud Firestore** and **Cloud Storage**.
3. Replace the values in `CLIENT/src/firebaseConfig.json` with your web app's configuration.
4. Publish the security rules: paste [firebase/firestore.rules](firebase/firestore.rules) into **Firestore Database → Rules** and [firebase/storage.rules](firebase/storage.rules) into **Storage → Rules**. Publishing replaces a project's rules, so if the project is shared with another app, add that app's rules to these first.

## Available scripts

| Location | Command         | What it does |
| -------- | --------------- | ------------ |
| `API`    | `npm run dev`   | Starts the API and restarts it when a file changes (Node's `--watch`) |
| `API`    | `npm start`     | Starts the API without watching, as on a server |
| `API`    | `npm run db:setup` | Creates the database and its tables; safe to run again |
| `API`    | `npm run db:seed` | Adds the demo accounts and their content, or resets them to it |
| `API`    | `npm run db:seed -- --remove` | Takes the demo accounts and their content out of MySQL |
| `CLIENT` | `npm start`     | Starts the React development server on port 3000 |
| `CLIENT` | `npm run build` | Builds an optimized production bundle into `CLIENT/build` |

## API reference

All endpoints are prefixed with `/api`. Everything except `/auth/*` requires a valid JWT in the `accessToken` request header.

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| `POST` | `/auth/register` | Create an account |
| `POST` | `/auth/login` | Log in; returns `{ accessToken, info }` |
| `POST` | `/auth/logout` | Log out |
| `GET` | `/users/find/:userId` | Get a user's profile (the email only for your own) |
| `GET` | `/users/by-username/:username` | The same, found by username (the chat stores only usernames) |
| `PUT` | `/users` | Update your own profile; only the fields sent change |
| `GET` | `/posts?userId=` | The home feed: everyone's posts, newest first, each with its author's name, username and picture and its `commentCount`; pass `userId` for one user's posts |
| `POST` | `/posts` | Create a post (text, an image, or both) |
| `DELETE` | `/posts/:id` | Delete your own post |
| `GET` | `/comments?postId=` | List a post's comments |
| `POST` | `/comments` | Comment on a post |
| `DELETE` | `/comments/:id` | Delete your own comment |
| `GET` | `/likes?postId=` | List the IDs of users who liked a post |
| `POST` | `/likes` | Like a post |
| `DELETE` | `/likes?postId=` | Unlike a post |
| `GET` | `/relationships?followedUserId=` | List the IDs of a user's followers |
| `POST` | `/relationships` | Follow a user |
| `DELETE` | `/relationships?userId=` | Unfollow a user |
| `GET` | `/stories` | Your stories and those of people you follow, newest first, each with its author's name, username and picture |
| `POST` | `/stories` | Add a story |
| `DELETE` | `/stories/:id` | Delete your own story |
| `GET` | `/items/pictures/:userId` | All images a user has shared |
| `GET` | `/items/friends/:userId` | Users that a user follows |
| `GET` | `/items/suggestions/:userId` | Users that a user does not follow yet, with how many of the people they follow follow each one, and one of their names; those first |

Errors come back as a JSON string with a status code the client can act on:

| Status | When |
| ------ | ---- |
| `400` | Invalid input, such as a missing field, a password under 8 characters, or following yourself |
| `401` | Not logged in, an expired token, a deleted account, or a wrong email or password (the same message for both) |
| `403` | Deleting someone else's post, comment or story |
| `404` | The user, post, comment or story doesn't exist |
| `409` | A taken username or email, or liking or following twice |
| `429` | Too many failed logins: 10 for one account, or 50 from one address, within 15 minutes |
| `500` | Anything unexpected. Details are logged on the server, never sent to the browser |

## Database

```mermaid
erDiagram
    users ||--o{ posts : writes
    users ||--o{ comments : writes
    users ||--o{ likes : gives
    users ||--o{ stories : shares
    users ||--o{ relationships : "follows (followerUserId)"
    users ||--o{ relationships : "is followed (followedUserId)"
    posts ||--o{ comments : has
    posts ||--o{ likes : receives
```

The full definition, with constraints and indexes, is in [API/db/schema.sql](API/db/schema.sql). Deleting a user or a post cascades to the rows that depend on it, and a user can like a post or follow another user only once.

## Project structure

```
Snapshot/
├── API/                    Express REST API
│   ├── controllers/        Request handlers and SQL queries
│   ├── db/                 Schema, `npm run db:setup`, `npm run db:seed` and local MySQL options
│   │   └── demo/           The demo people, posts and chats, their pictures and credits
│   ├── middleware/         JWT check, login limits and central error handling
│   ├── routes/             One router per resource
│   ├── connect.js          MySQL connection pool
│   ├── rules.js            Length limits and formats, the same as CLIENT/src/utils/rules.js
│   ├── validate.js         Input checks shared by the controllers
│   ├── index.js            Entry point: middleware, CORS and routes
│   └── .env.example        API configuration template
├── docs/                   The logo, screenshots and GIFs in this README
├── firebase/               Firestore and Storage security rules
└── CLIENT/                 React single-page app
    ├── public/             The page and its tab icons
    ├── src/
    │   ├── components/     Posts, comments, stories, chat, sidebars, ...
    │   ├── context/        Auth, Firebase auth, chat and theme state
    │   ├── pages/          Home, profile, friends, gallery, chat, login, register
    │   ├── utils/          Uploads, times, chat helpers, error messages and form limits
    │   ├── axios.js        API client that attaches the JWT to each request
    │   ├── firebase.js     Firebase app, Auth, Firestore and Storage
    │   ├── firebaseConfig.json  The Firebase project's web settings
    │   └── App.js          Routes and the protected layout
    └── .env.example        Client configuration template
```

## Deployment

The database, the API and the client are deployed separately:

- **Database:** create a hosted MySQL 8 database and apply [API/db/schema.sql](API/db/schema.sql) to it, for example with `mysql -h <host> -u <user> -p <database> < API/db/schema.sql`. It only creates tables that are missing, so it's safe to apply again after an update. For the demo people, run `npm run db:seed` in `API` with `NODE_ENV=production` and `MYSQL_DATABASE_URL` set.
- **API:** set `NODE_ENV=production`, `MYSQL_DATABASE_URL`, `JWT_SECRET_KEY`, `CLIENT_URL` (the deployed client's address) and, behind the host's proxy, `TRUST_PROXY=1`. Most hosts set `PORT` themselves. Start it with `npm start`.
- **Client:** set `REACT_APP_SERVER_URL` to the deployed API's address *before* running `npm run build`, because Create React App writes it into the bundle. Serve `CLIENT/build/` from any static host, answering unknown paths with `index.html`, so that links such as `/profile/3` work when opened directly.
- **Firebase:** nothing to deploy. The client uses the project in `CLIENT/src/firebaseConfig.json`, protected by the rules in [firebase/](firebase/).

## Troubleshooting

| Problem | Fix |
| ------- | --- |
| Browser console shows a CORS error | `CLIENT_URL` in `API/.env` must match the client's address exactly, with no trailing slash. Restart the API after changing it. |
| Requests go to `undefined/api/...` | `CLIENT/.env` is missing, or the client was started before it was created. Stop the client and run `npm start` again. |
| `ER_ACCESS_DENIED_ERROR` | Check `MYSQL_USER` and `MYSQL_PASSWORD` in `API/.env`. |
| `ER_BAD_DB_ERROR` | The database does not exist yet: run `npm run db:setup` in `API` (step 3). |
| `ECONNREFUSED` on port 3306 | The MySQL server is not running. |

## Credits

Snapshot began as two YouTube tutorials by [Lama Dev](https://www.youtube.com/@LamaDev) ([GitHub](https://github.com/safak)), built by following along:

- [React Node.js MySQL Social Media App Tutorial | Full Stack Social Network App](https://www.youtube.com/watch?v=1EuNnZEp2sQ): the social media app, with React, Express and MySQL
- [Chat App using React and Firebase | Realtime Private Chat Application](https://www.youtube.com/watch?v=k4mjF4sPITE): the real-time chat, with React and Firebase

They were combined into one app, where one sign-up creates both the MySQL account and the Firebase account the chat uses, and later reworked with security and bug fixes, a simpler setup, demo data and a new design.

The demo data's photos are free photos from [Unsplash](https://unsplash.com), and its profile pictures are public-domain (CC0) illustrations from Lisa Wischofsky's Lorelei style; [API/db/demo/CREDITS.md](API/db/demo/CREDITS.md) credits each one.

## License

Released under the [MIT License](LICENSE). Lama Dev publishes the tutorial code without a license, so the MIT License covers the changes and additions made in this repository, not the parts that come from the tutorials.

## Author

[@MML711](https://github.com/MML711)

Built in 2023 and 2024; in 2026 I reworked its security, reliability, design and documentation with the help of Claude Code.
