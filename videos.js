// Add new videos by copying one { ... } block inside window.MYFLIX_VIDEOS.
// Use either a YouTube link (youtube: "...") OR a Google Drive share link (drive: "...").
// Leave poster: "" to auto-load a thumbnail, or paste your own image URL.

window.MYFLIX_VIDEOS = [
  {
    title: "Sample Original Video (YouTube)",
    category: "Featured",
    year: "2026",
    duration: "10m",
    featured: true,
    desc: "Replace with your own original or licensed video link.",
    youtube: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
    poster: ""
  },
  {
    title: "Sample Original Video (Google Drive)",
    category: "From Drive",
    year: "2026",
    duration: "HD",
    featured: false,
    desc: "Paste your Google Drive share link (/file/d/FILE_ID/view) in the drive field.",
    drive: "https://drive.google.com/file/d/YOUR_DRIVE_FILE_ID/view?usp=sharing",
    poster: ""
  }
];
