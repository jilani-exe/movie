const VIDEOS = Array.isArray(window.MYFLIX_VIDEOS) ? window.MYFLIX_VIDEOS : [];
let activeCategory = "All";

const heroEl = document.getElementById("hero");
const filterBarEl = document.getElementById("filter-bar");
const catalogEl = document.getElementById("catalog");
const searchEl = document.getElementById("search");
const modalEl = document.getElementById("player-modal");
const ytFrameEl = document.getElementById("yt-frame");

function getYouTubeId(input) {
  const str = String(input || "").trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(str)) return str;
  const match = str.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([a-zA-Z0-9_-]{11})/);
  return match ? match[1] : "";
}

function getThumb(video, quality = "maxresdefault") {
  if (video.poster) return video.poster;
  const id = getYouTubeId(video.youtube);
  return id ? `https://img.youtube.com/vi/${id}/${quality}.jpg` : "";
}

function renderHero() {
  const featured = VIDEOS.find(v => v.featured) || VIDEOS[0];
  if (!featured) return;

  const hiRes = getThumb(featured, "maxresdefault");
  const fallback = getThumb(featured, "hqdefault");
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
  const id = getYouTubeId(video.youtube);
  if (!id) {
    alert(`Invalid YouTube URL or Video ID for: ${video.title}`);
    return;
  }
  document.getElementById("now-playing").textContent = video.title;
  document.getElementById("now-playing-meta").textContent = `${video.category} • ${video.year} • ${video.duration}`;
  ytFrameEl.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`;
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
