const VIDEOS = Array.isArray(window.MYFLIX_VIDEOS) ? window.MYFLIX_VIDEOS : [];
let activeCategory = "All";

const heroEl = document.getElementById("hero");
const filterBarEl = document.getElementById("filter-bar");
const catalogEl = document.getElementById("catalog");
const searchEl = document.getElementById("search");
const modalEl = document.getElementById("player-modal");
const ytFrameEl = document.getElementById("yt-frame");

const FALLBACK_POSTER =
  "data:image/svg+xml;charset=UTF-8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
      <rect width="640" height="360" fill="#181818"/>
      <polygon points="290,140 370,180 290,220" fill="#e50914"/>
    </svg>`
  );

function getYouTubeId(input) {
  const str = String(input || "").trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(str)) return str;
  const match = str.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([a-zA-Z0-9_-]{11})/);
  return match ? match[1] : "";
}

function getDriveId(input) {
  const str = String(input || "").trim();
  if (!str) return "";
  const fileMatch = str.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (fileMatch) return fileMatch[1];
  const idMatch = str.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (idMatch) return idMatch[1];
  if (/^[a-zA-Z0-9_-]{20,}$/.test(str)) return str;
  return "";
}

function getEmbedUrl(video) {
  if (video.drive) {
    const driveId = getDriveId(video.drive);
    return driveId ? `https://drive.google.com/file/d/${driveId}/preview` : "";
  }
  if (video.youtube) {
    const ytId = getYouTubeId(video.youtube);
    return ytId ? `https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1&rel=0&modestbranding=1` : "";
  }
  return "";
}

function getThumb(video, quality = "maxresdefault") {
  if (video.poster) return video.poster;
  if (video.drive) {
    const driveId = getDriveId(video.drive);
    return driveId ? `https://drive.google.com/thumbnail?id=${driveId}&sz=w800` : FALLBACK_POSTER;
  }
  if (video.youtube) {
    const ytId = getYouTubeId(video.youtube);
    return ytId ? `https://img.youtube.com/vi/${ytId}/${quality}.jpg` : FALLBACK_POSTER;
  }
  return FALLBACK_POSTER;
}

function renderHero() {
  const featured = VIDEOS.find(v => v.featured) || VIDEOS[0];
  if (!featured) return;

  const hiRes = getThumb(featured, "maxresdefault");
  const fallback = featured.youtube ? getThumb(featured, "hqdefault") : FALLBACK_POSTER;

  const img = new Image();
  img.onload = () => {
    heroEl.style.backgroundImage = `url('${img.naturalWidth > 120 ? hiRes : fallback}')`;
  };
  img.onerror = () => {
    heroEl.style.backgroundImage = `url('${fallback}')`;
  };
  img.src = hiRes;

  document.getElementById("hero-meta").textContent = `${featured.year} • ${featured.duration}`;
  document.getElementById("hero-title").textContent = featured.title;
  document.getElementById("hero-desc").textContent = featured.desc;
  document.getElementById("hero-play").onclick = () => openPlayer(featured);
}

function renderFilters() {
  const categories = ["All", ...new Set(VIDEOS.map(v => v.category))];
  filterBarEl.innerHTML = "";

  categories.forEach(cat => {
    const btn = document.createElement("button");
    btn.className = `filter-pill${cat === activeCategory ? " active" : ""}`;
    btn.textContent = cat;
    btn.onclick = () => {
      activeCategory = cat;
      renderFilters();
      renderCatalog();
    };
    filterBarEl.appendChild(btn);
  });
}

function renderCatalog() {
  const q = searchEl.value.trim().toLowerCase();
  const filtered = VIDEOS.filter(v => {
    const matchesCat = activeCategory === "All" || v.category === activeCategory;
    const matchesQuery =
      !q ||
      v.title.toLowerCase().includes(q) ||
      v.category.toLowerCase().includes(q) ||
      v.desc.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  catalogEl.innerHTML = "";

  if (!filtered.length) {
    catalogEl.innerHTML = `<div class="empty">No matching videos found.</div>`;
    return;
  }

  const groups = [...new Set(filtered.map(v => v.category))];
  groups.forEach(cat => {
    const section = document.createElement("section");
    section.className = "section";

    const heading = document.createElement("h2");
    heading.textContent = cat;

    const row = document.createElement("div");
    row.className = "row";

    filtered.filter(v => v.category === cat).forEach(video => {
      const card = document.createElement("div");
      card.className = "card";

      const img = document.createElement("img");
      img.alt = video.title;
      img.loading = "lazy";
      img.src = getThumb(video, "hqdefault");
      img.onerror = () => {
        img.src = FALLBACK_POSTER;
      };

      const info = document.createElement("div");
      info.className = "card-info";

      const title = document.createElement("h3");
      title.textContent = video.title;

      const meta = document.createElement("span");
      meta.textContent = `${video.year} • ${video.duration}`;

      info.append(title, meta);
      card.append(img, info);
      card.onclick = () => openPlayer(video);
      row.appendChild(card);
    });

    section.append(heading, row);
    catalogEl.appendChild(section);
  });
}

function openPlayer(video) {
  const embedUrl = getEmbedUrl(video);
  if (!embedUrl) {
    alert(`Invalid video URL for: ${video.title}`);
    return;
  }
  document.getElementById("now-playing").textContent = video.title;
  document.getElementById("now-playing-meta").textContent = `${video.category} • ${video.year} • ${video.duration}`;
  ytFrameEl.src = embedUrl;
  modalEl.classList.add("open");
}

function closePlayer() {
  ytFrameEl.src = "";
  modalEl.classList.remove("open");
}

document.getElementById("close-modal").onclick = closePlayer;
modalEl.addEventListener("click", (e) => {
  if (e.target === modalEl) closePlayer();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && modalEl.classList.contains("open")) closePlayer();
});
searchEl.addEventListener("input", renderCatalog);

renderHero();
renderFilters();
renderCatalog();
