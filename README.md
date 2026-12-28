# MyFlix (Unlisted YouTube + GitHub Pages)

## Setup on GitHub Pages
1. Upload all files in this folder to a **public** GitHub repository.
2. Go to **Settings -> Pages -> Build and deployment**.
3. Choose **Deploy from a branch** -> `main` / `(root)` -> **Save**.
4. Open your live link: `https://<username>.github.io/<repo-name>/`

## How to Add Videos
1. Upload your video to **YouTube Studio** as **Unlisted** (phone-verify your account if it is longer than 15 minutes).
2. Keep **Allow embedding** enabled.
3. Open `videos.js` on GitHub, click the pencil icon (**Edit**), and add a new entry inside `window.MYFLIX_VIDEOS`:
```js
  {
    title: "My New Video",
    category: "Movies",
    year: "2026",
    duration: "1h 45m",
    featured: false,
    desc: "Short description shown on the banner.",
    youtube: "https://youtu.be/YOUR_VIDEO_ID",
    poster: ""
  },
```
4. Commit the changes. Your site updates automatically in ~1 minute.
