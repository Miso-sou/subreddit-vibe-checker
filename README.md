# Subreddit Vibe Check

A modern, polished Reddit Devvit Web application that analyzes the sentiment and overall vibe of any subreddit based on its **50 Hot posts**.

---

## 🌟 Features

- **Subreddit Search & Input Validation:** Enter any subreddit name (with or without `r/`) to check its vibe, with friendly error handling for private, non-existent, or empty subreddits.
- **Official Devvit Reddit API Integration:** Server-side retrieval of the latest 50 Hot posts via `reddit.getHotPosts(...)` returning a lightweight, focused JSON payload.
- **In-Browser Sentiment Analysis:** Client-side AFINN lexicon sentiment classification without bulky AI models or external API calls.
- **Analytics Dashboard UI:**
  - **Hero Donut Chart & Overall Vibe:** An animated, hand-crafted SVG donut chart serving as the visual focal point alongside computed vibes (e.g., 😊 *Mostly Positive*, 😐 *Mostly Neutral*, 😞 *Mostly Negative*).
  - **Sentiment Breakdown:** Clean counters displaying exact Positive, Neutral, and Negative post counts.
  - **Analyzed Post List:** Scrollable list with clickable titles linking directly to Reddit, accompanied by upvote scores, comment counts, and sentiment badges.
- **Minimal Inline Launch Screen:** Lightweight inline splash screen that smoothly transitions into the expanded analytics view on Reddit.

---

## 🏗 Architecture & Data Flow

```
┌──────────────────────────────────────────────────────────┐
│                      Client (React)                      │
│                                                          │
│  [ Subreddit Input ] ──( Click "Check Vibe" )            │
│          │                                               │
│          ▼                                               │
│  fetch("/api/vibe?subreddit=...")                        │
└──────────┬───────────────────────────────────────────────┘
           │
           ▼
┌──────────────────────────────────────────────────────────┐
│                 Devvit Server (Hono)                     │
│                                                          │
│  1. Validates subreddit name                             │
│  2. Calls Devvit Reddit API:                             │
│     reddit.getHotPosts({ subredditName, limit: 50, ... })│
│  3. Formats & returns slim post metadata                 │
└──────────┬───────────────────────────────────────────────┘
           │ JSON Response ({ subredditName, posts })
           ▼
┌──────────────────────────────────────────────────────────┐
│                      Client (React)                      │
│                                                          │
│  1. Analyzes post titles via sentiment lexicon           │
│  2. Computes summary statistics & overall community vibe │
│  3. Renders Hero Donut Chart, Breakdown, and Post List   │
└──────────────────────────────────────────────────────────┘
```

---

## 🛠 Tech Stack

- **Platform:** [Reddit Developer Platform (Devvit Web)](https://developers.reddit.com/)
- **Frontend:** React 19, Tailwind CSS 4, Vite
- **Backend:** Node.js v22 serverless environment, Hono
- **Sentiment Analysis:** [`sentiment`](https://www.npmjs.com/package/sentiment) (AFINN-165 based)
- **Visualization:** Custom SVG Donut Chart (Zero heavy chart library overhead)
- **Type Safety:** TypeScript

---

## 📁 Project Structure

```
├── devvit.json             # Devvit configuration & permissions
├── package.json            # Dependencies and npm scripts
├── src/
│   ├── client/             # Frontend application (iFrame)
│   │   ├── game.html       # Expanded mode entry HTML
│   │   ├── game.tsx        # Main Vibe Check dashboard component
│   │   ├── splash.html     # Inline mode entry HTML
│   │   ├── splash.tsx      # Minimal inline launch screen
│   │   ├── sentiment.ts    # Client-side sentiment analyzer & config
│   │   └── index.css       # Tailwind CSS & custom design tokens
│   ├── server/             # Serverless backend
│   │   ├── index.ts        # Main Hono app router
│   │   ├── routes/
│   │   │   └── vibe.ts     # /api/vibe endpoint fetching Hot posts
│   │   └── core/
│   └── shared/
│       └── types.ts        # Shared TypeScript interfaces & types
```

---

## ⚙️ Configuration & Heuristics

The sentiment classification uses a normalized comparative score per word. The threshold is configurable in a single location:

**[`src/client/sentiment.ts`](file:///d:/Coding/MERN/sub-vibe-check/src/client/sentiment.ts)**
```ts
// Configurable threshold for sentiment classification
const SENTIMENT_THRESHOLD = 0.05;

// > 0.05  => Positive
// < -0.05 => Negative
// Between => Neutral
```

---

## 🚀 Getting Started & Development

### Prerequisites

- [Node.js](https://nodejs.org/) (v22+)
- Reddit account authenticated with Devvit CLI:
  ```bash
  npx devvit login
  ```

### Running Locally (Playtest on Reddit)

Devvit Web apps run inside Reddit's iframe environment:

```bash
npm run dev
```

1. Select your private test subreddit when prompted.
2. Visit your test subreddit on Reddit to see the post and interact with the live application.
3. Any changes made to the codebase will automatically rebuild and hot-reload.

### Available Scripts

- **`npm run dev`**: Starts `devvit playtest` with hot-reloading.
- **`npm run build`**: Builds the Vite client bundle and server bundle.
- **`npm run test:types`**: Runs TypeScript type checking across all workspaces.
- **`npm run lint`**: Lints the codebase with ESLint.
- **`npm run deploy`**: Type-checks, lints, and uploads the app to Devvit.
