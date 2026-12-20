-- Snapshot database schema (MySQL 8+)
--
-- Applied by `npm run db:setup` (db/setup.js), which first creates the
-- database named in API/.env. To apply it by hand instead, create the
-- database, then run:
--   mysql -u root -p snapshot < API/db/schema.sql
--
-- Safe to re-run: existing tables and data are left untouched.

-- Registered users. Passwords are stored as bcrypt hashes.
CREATE TABLE IF NOT EXISTS users (
  id          INT          NOT NULL AUTO_INCREMENT,
  username    VARCHAR(45)  NOT NULL,
  email       VARCHAR(255) NOT NULL,
  password    VARCHAR(255) NOT NULL,
  name        VARCHAR(100) NOT NULL,
  profilePic  TEXT,
  coverPic    TEXT,
  city        VARCHAR(255),
  website     VARCHAR(255),
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_username (username),
  UNIQUE KEY uq_users_email (email)
) ENGINE = InnoDB;

-- Posts on the feed. `img` holds a Firebase Storage download URL.
CREATE TABLE IF NOT EXISTS posts (
  id         INT      NOT NULL AUTO_INCREMENT,
  `desc`     TEXT,
  img        TEXT,
  userId     INT      NOT NULL,
  createdAt  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_posts_user FOREIGN KEY (userId)
    REFERENCES users (id) ON DELETE CASCADE
) ENGINE = InnoDB;

CREATE TABLE IF NOT EXISTS comments (
  id         INT      NOT NULL AUTO_INCREMENT,
  `desc`     TEXT     NOT NULL,
  userId     INT      NOT NULL,
  postId     INT      NOT NULL,
  createdAt  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_comments_user FOREIGN KEY (userId)
    REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_comments_post FOREIGN KEY (postId)
    REFERENCES posts (id) ON DELETE CASCADE
) ENGINE = InnoDB;

-- A user can like a given post at most once.
CREATE TABLE IF NOT EXISTS likes (
  id      INT NOT NULL AUTO_INCREMENT,
  userId  INT NOT NULL,
  postId  INT NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_likes_user_post (userId, postId),
  CONSTRAINT fk_likes_user FOREIGN KEY (userId)
    REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_likes_post FOREIGN KEY (postId)
    REFERENCES posts (id) ON DELETE CASCADE
) ENGINE = InnoDB;

-- Follow graph: followerUserId follows followedUserId.
CREATE TABLE IF NOT EXISTS relationships (
  id              INT NOT NULL AUTO_INCREMENT,
  followerUserId  INT NOT NULL,
  followedUserId  INT NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_relationships_pair (followerUserId, followedUserId),
  CONSTRAINT fk_relationships_follower FOREIGN KEY (followerUserId)
    REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_relationships_followed FOREIGN KEY (followedUserId)
    REFERENCES users (id) ON DELETE CASCADE
) ENGINE = InnoDB;

-- Stories. `img` holds a Firebase Storage download URL.
CREATE TABLE IF NOT EXISTS stories (
  id         INT      NOT NULL AUTO_INCREMENT,
  img        TEXT     NOT NULL,
  userId     INT      NOT NULL,
  createdAt  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_stories_user FOREIGN KEY (userId)
    REFERENCES users (id) ON DELETE CASCADE
) ENGINE = InnoDB;
