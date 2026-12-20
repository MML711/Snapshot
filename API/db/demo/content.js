// The demo data that `npm run db:seed` writes: six made-up people, who they
// follow, their posts (with comments and likes), stories and chats.
//
// Times are written as how long ago something happened ("3d 4h" is three
// days and four hours before the seed runs), so the data always looks recent.
// A comment's `after` is how long after its post it was written. Pictures
// are files in ./images; see ./CREDITS.md for where they come from.

// Every demo account uses this password. It's public on purpose: it goes on
// the login page and in the README, so anyone can try the app.
export const DEMO_PASSWORD = "snapshot-demo";

export const people = {
  maya: {
    username: "maya.torres",
    email: "maya.torres@example.com",
    name: "Maya Torres",
    city: "Lisbon, Portugal",
    website: "https://maya.example.com",
    avatar: "maya-avatar.png",
    cover: "maya-cover.jpg",
  },
  jonah: {
    username: "jonah.kim",
    email: "jonah.kim@example.com",
    name: "Jonah Kim",
    city: "Toronto, Canada",
    website: "https://jonahkim.example.com",
    avatar: "jonah-avatar.png",
    cover: "jonah-cover.jpg",
  },
  amara: {
    username: "amara.okafor",
    email: "amara.okafor@example.com",
    name: "Amara Okafor",
    city: "London, UK",
    website: "https://amaracooks.example.com",
    avatar: "amara-avatar.png",
    cover: "amara-cover.jpg",
  },
  lukas: {
    username: "lukas.berg",
    email: "lukas.berg@example.com",
    name: "Lukas Berg",
    city: "Bergen, Norway",
    website: null,
    avatar: "lukas-avatar.png",
    cover: "lukas-cover.jpg",
  },
  priya: {
    username: "priya.nair",
    email: "priya.nair@example.com",
    name: "Priya Nair",
    city: "Bengaluru, India",
    website: "https://priyareads.example.com",
    avatar: "priya-avatar.png",
    cover: "priya-cover.jpg",
  },
  sofia: {
    username: "sofia.alvarez",
    email: "sofia.alvarez@example.com",
    name: "Sofia Alvarez",
    city: "Barcelona, Spain",
    website: "https://sofia.example.com",
    avatar: "sofia-avatar.png",
    cover: "sofia-cover.jpg",
  },
};

// Who each person follows. Maya doesn't follow Amara, so Amara shows in
// Maya's "Suggestions for you".
export const follows = {
  maya: ["jonah", "lukas", "priya", "sofia"],
  jonah: ["maya", "amara", "lukas"],
  amara: ["maya", "jonah", "priya", "sofia"],
  lukas: ["maya", "jonah", "sofia"],
  priya: ["maya", "amara", "lukas", "sofia"],
  sofia: ["maya", "amara", "priya"],
};

export const posts = [
  {
    by: "maya",
    ago: "20d 6h",
    photo: "maya-hike.jpg",
    text: "Up before sunrise for this one. The clouds sat in the valley for about ten minutes, then they were gone.",
    likes: ["jonah", "amara", "lukas", "priya", "sofia"],
    comments: [
      { by: "lukas", after: "40m", text: "Worth every minute of lost sleep. Where is this?" },
      { by: "maya", after: "1h 10m", text: "Serra da Estrela! Three hours from Lisbon, and a very cold start at 5 am." },
      { by: "priya", after: "3h", text: "This should be a postcard." },
    ],
  },
  {
    by: "lukas",
    ago: "19d 2h",
    photo: "lukas-fjord.jpg",
    text: "Took the first ferry out and had the whole viewpoint to myself for an hour.",
    likes: ["maya", "jonah", "priya", "sofia"],
    comments: [
      { by: "maya", after: "30m", text: "Okay, Norway is officially on my list." },
      { by: "lukas", after: "1h", text: "Come in June. The days never end." },
    ],
  },
  {
    by: "jonah",
    ago: "18d 4h",
    photo: "jonah-ride.jpg",
    text: "Back from a week of cycling in the mountains. 420 km, two flat tyres, and one very good bakery stop every single day.",
    likes: ["maya", "amara", "lukas"],
    comments: [
      { by: "lukas", after: "2h", text: "Respect. Which bike did you take?" },
      { by: "jonah", after: "3h", text: "My old steel touring bike. Heavy, but it never complains." },
    ],
  },
  {
    by: "priya",
    ago: "16d 3h",
    photo: "priya-terrarium.jpg",
    text: "Made my first terrarium this weekend. Three succulents, one fern and a lot of patience.",
    likes: ["maya", "amara", "lukas", "sofia"],
    comments: [
      { by: "sofia", after: "30m", text: "So cute! Is it hard to keep alive?" },
      { by: "priya", after: "1h", text: "Ask me again in a month 😅" },
    ],
  },
  {
    by: "amara",
    ago: "15d 5h",
    photo: "amara-cooking.jpg",
    text: "Sunday prep: red onions, peppercorns and far too much parsley. Jollof for eight tonight.",
    likes: ["maya", "jonah", "priya", "sofia"],
    comments: [
      { by: "sofia", after: "1h", text: "Save me a plate!" },
      { by: "priya", after: "2h", text: "Recipe please?" },
      { by: "amara", after: "2h 30m", text: "It's going on the blog this week, promise." },
    ],
  },
  {
    by: "sofia",
    ago: "14d 2h",
    photo: "sofia-desk.jpg",
    text: "Studio clean-up day. Found three sketchbooks I'd completely forgotten about.",
    likes: ["maya", "amara", "priya"],
    comments: [{ by: "priya", after: "2h", text: "Show us what's in them!" }],
  },
  {
    by: "lukas",
    ago: "10d 7h",
    photo: "lukas-camping.jpg",
    text: "First winter camping trip of the season. Minus twelve at night, and still warmer than my flat.",
    likes: ["maya", "jonah", "priya"],
    comments: [
      { by: "jonah", after: "1h", text: "Minus twelve?! I'll stick to the café." },
      { by: "priya", after: "4h", text: "You're braver than me." },
    ],
  },
  {
    by: "maya",
    ago: "9d 3h",
    text: "Thinking about trying film photography. Any recommendations for a first 35mm camera that won't break the bank?",
    likes: ["jonah", "sofia"],
    comments: [
      { by: "jonah", after: "20m", text: "My uncle swears by the Olympus OM-1. Indestructible, apparently." },
      { by: "sofia", after: "1h", text: "Pentax K1000! Simple, and every repair shop knows it." },
      { by: "maya", after: "2h", text: "Adding both to the list. Thank you!" },
    ],
  },
  {
    by: "priya",
    ago: "8d 1h",
    photo: "priya-book.jpg",
    text: "Book 31 of the year. I've stopped pretending I'll read less.",
    likes: ["maya", "amara", "sofia"],
    comments: [
      { by: "amara", after: "1h", text: "What's it about?" },
      { by: "priya", after: "2h", text: "Three generations of one family in Kerala. I couldn't put it down." },
    ],
  },
  {
    by: "amara",
    ago: "7d 4h",
    photo: "amara-market.jpg",
    text: "Saturday market haul. Went in for bread, came out with three boxes of raspberries.",
    likes: ["maya", "priya", "sofia"],
    comments: [{ by: "maya", after: "3h", text: "Classic. The same thing happens to me with tomatoes." }],
  },
  {
    by: "jonah",
    ago: "6d 3h",
    text: "Shipped the feature we've been working on since spring. Taking the rest of the day off to do absolutely nothing.",
    likes: ["maya", "amara", "lukas", "priya"],
    comments: [
      { by: "maya", after: "30m", text: "Congrats! Celebrate properly." },
      { by: "amara", after: "1h", text: "Doing nothing is the best reward." },
    ],
  },
  {
    by: "sofia",
    ago: "5d 2h",
    photo: "sofia-pug.jpg",
    text: "Monday mood, modelled by Churro.",
    likes: ["maya", "jonah", "amara", "lukas", "priya"],
    comments: [
      { by: "amara", after: "10m", text: "CHURRO 😍" },
      { by: "maya", after: "40m", text: "He has the right idea." },
      { by: "lukas", after: "3h", text: "Best post of the week." },
    ],
  },
  {
    by: "lukas",
    ago: "4d 6h",
    text: "Ski season officially starts on Saturday. Who's in?",
    likes: ["maya", "jonah"],
    comments: [{ by: "maya", after: "2h", text: "Only if there's a beginners' slope." }],
  },
  {
    by: "jonah",
    ago: "2d 2h",
    photo: "jonah-coffee.jpg",
    text: "New café two blocks from the office. The flat white alone is worth the detour.",
    likes: ["maya", "amara", "priya"],
    comments: [
      { by: "priya", after: "45m", text: "Saving this for when I visit!" },
      { by: "jonah", after: "1h", text: "You have to. First round's on me." },
    ],
  },
  {
    by: "maya",
    ago: "1d 5h",
    photo: "maya-alley.jpg",
    text: "Got lost on purpose this afternoon. Every alley in this part of town ends at the water.",
    likes: ["jonah", "amara", "lukas", "priya", "sofia"],
    comments: [
      { by: "amara", after: "15m", text: "The light! I miss it already." },
      { by: "sofia", after: "50m", text: "Ending up at the sea is the best way to be lost." },
    ],
  },
  {
    by: "priya",
    ago: "1d 1h",
    photo: "priya-tea.jpg",
    text: "Rainy afternoon, a pot of jasmine tea and nowhere to be.",
    likes: ["maya", "jonah", "amara", "lukas", "sofia"],
    comments: [{ by: "maya", after: "1h", text: "This is the dream." }],
  },
  {
    by: "sofia",
    ago: "12h",
    photo: "sofia-trip.jpg",
    text: "Three days by the sea, then back to the studio with a head full of new colours.",
    likes: ["maya", "amara", "priya"],
    comments: [{ by: "priya", after: "1h", text: "I love that orange pot." }],
  },
  {
    by: "amara",
    ago: "3h",
    photo: "amara-bowl.jpg",
    text: "Lunch at my desk, but make it colourful.",
    likes: ["jonah", "priya", "sofia"],
    comments: [{ by: "jonah", after: "20m", text: "This beats my sad sandwich by a mile." }],
  },
];

export const stories = [
  { by: "lukas", ago: "14h", photo: "lukas-story.jpg" },
  { by: "jonah", ago: "9h", photo: "jonah-story.jpg" },
  { by: "priya", ago: "7h", photo: "priya-story.jpg" },
  { by: "amara", ago: "5h", photo: "amara-story.jpg" },
  { by: "maya", ago: "3h", photo: "maya-story.jpg" },
  { by: "sofia", ago: "2h", photo: "sofia-story.jpg" },
];

// Conversations in the chat. Messages can't be deleted (the Firestore rules
// forbid it), so each chat is written once and never repeated: a re-run only
// adds messages that aren't there yet, and leaves alone any chat that has
// messages of its own.
export const chats = [
  {
    between: ["amara", "maya"],
    messages: [
      { from: "amara", ago: "4d 6h", text: "Guess who's in Lisbon next weekend?" },
      { from: "maya", ago: "4d 5h 52m", text: "No way! For how long?" },
      { from: "amara", ago: "4d 5h 48m", text: "Four days. I need your list of places to eat. The real one, not the tourist one." },
      { from: "maya", ago: "4d 5h 40m", text: "Deal. And you're coming to the market with me on Saturday morning." },
      { from: "amara", ago: "1d 3h", text: "Warming up for the breakfast tour", photo: "chat-breakfast.jpg" },
      { from: "maya", ago: "1d 2h 45m", text: "Ha! Bring that energy on Saturday." },
    ],
  },
  {
    between: ["priya", "maya"],
    messages: [
      { from: "priya", ago: "3d 2h", text: "I finished the book you recommended." },
      { from: "maya", ago: "3d 1h 55m", text: "And??" },
      { from: "priya", ago: "3d 1h 50m", text: "I cried on the bus. Thanks a lot." },
      { from: "maya", ago: "3d 1h 45m", text: "That's how you know it's good. The next one's on me." },
      { from: "priya", ago: "2d 20h", text: "Send it over. My reading list is only forty books long." },
    ],
  },
  {
    between: ["lukas", "maya"],
    messages: [
      { from: "lukas", ago: "6d 2h", text: "If you're serious about Norway, the second week of June is perfect." },
      { from: "maya", ago: "6d 1h 50m", text: "I'm serious! Is the fjord hike hard?" },
      { from: "lukas", ago: "6d 1h 40m", text: "About four hours there and back. Bring a good jacket, the weather changes fast." },
      { from: "maya", ago: "6d 1h 30m", text: "Noted. Looking at flights now." },
      { from: "lukas", ago: "5d 23h", text: "Send me the dates and I'll show you around." },
    ],
  },
  {
    between: ["jonah", "lukas"],
    messages: [
      { from: "jonah", ago: "17d 3h", text: "Your fjord photo convinced me. Can you cycle around there?" },
      { from: "lukas", ago: "17d 2h", text: "Some of the roads, yes. Lots of tunnels, though." },
      { from: "jonah", ago: "17d 1h 50m", text: "Tunnels on a bike sound terrifying." },
      { from: "lukas", ago: "17d 1h 30m", text: "Most have a bike path. The hills are the real problem." },
      { from: "jonah", ago: "16d 22h", text: "Okay, adding it to the someday list." },
    ],
  },
];
