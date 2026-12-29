const VIDEOS = Array.isArray(window.MYFLIX_VIDEOS) ? window.MYFLIX_VIDEOS : [];
const SLIDE_INTERVAL_MS = 6000; // Auto-slide every 6 seconds

let activeCategory = "All";
let slides = [];
let currentSlide = 0;
let slideTimer = null;
let isHeroHovered = false;

const heroEl = document.getElementById("hero");
const heroBgEl = document.getElementById("hero-bg");
const heroContentEl = document.getElementById("hero-content");
const heroThumbsEl = document.getElementById("hero-thumbs");
const heroPrevEl = document.getElementById("hero-prev");
const heroNextEl = document.getElementById("hero-next");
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

function applyHeroBackground(video) {
  const hiRes = getThumb(video, "maxresdefault");
  const fallback = video.youtube ? getThumb(video, "hqdefault") : FALLBACK_POSTER;

  const img = new Image();
  img.onload = () => {
    const url = img.naturalWidth > 120 ? hiRes : fallback;
    heroBgEl.style.backgroundImage = `url('${url}')`;
  };
  img.onerror = () => {
    heroBgEl.style.backgroundImage = `url('${fallback}')`;
  };
  img.src = hiRes;
}

function showSlide(index, animate = true) {
  if (!slides.length) return;
  currentSlide = (index + slides.length) % slides.length;
  const video = slides[currentSlide];

  const updateContent = () => {
    applyHeroBackground(video);
    document.getElementById("hero-meta").textContent = `${video.category} • ${video.year} • ${video.duration}`;
    document.getElementById("hero-title").textContent = video.title;
    document.getElementById("hero-desc").textContent = video.desc;
    document.getElementById("hero-play").onclick = () => openPlayer(video);

    Array.from(heroThumbsEl.children).forEach((btn, i) => {
      const isActive = i === currentSlide;
      btn.classList.toggle("active", isActive);
      if (isActive) {
        btn.scrollIntoView({ behavior: "smooth", inline: "nearest", block: "nearest" });
      }
    });
  };

  if (animate) {
    heroBgEl.classList.add("fading");
    heroContentEl.classList.add("fading");
    setTimeout(() => {
      updateContent();
      heroBgEl.classList.remove("fading");
      heroContentEl.classList.remove("fading");
    }, 180);
  } else {
    updateContent();
  }
}

function renderHeroThumbs() {
  heroThumbsEl.innerHTML = "";
  slides.forEach((video, index) => {
    const btn = document.createElement("button");
    btn.className = `hero-thumb${index === currentSlide ? " active" : ""}`;
    btn.title = video.title;
    btn.setAttribute("aria-label", `Show slide: ${video.title}`);

    const img = document.createElement("img");
    img.src = getThumb(video, "hqdefault");
    img.alt = video.title;
    img.onerror = () => {
      img.src = FALLBACK_POSTER;
    };

    btn.appendChild(img);
    btn.onclick = () => {
      showSlide(index, true);
      restartAutoSlide();
    };
    heroThumbsEl.appendChild(btn);
  });
}

function stopAutoSlide() {
  if (slideTimer) {
    clearInterval(slideTimer);
    slideTimer = null;
  }
}

function restartAutoSlide() {
  stopAutoSlide();
  if (slides.length <= 1) return;
  slideTimer = setInterval(() => {
    if (!isHeroHovered && !modalEl.classList.contains("open")) {
      showSlide(currentSlide + 1, true);
    }
  }, SLIDE_INTERVAL_MS);
}

function initHeroSlider() {
  const featuredList = VIDEOS.filter(v => v.featured);
  slides = featuredList.length ? featuredList : VIDEOS;

  if (!slides.length) return;

  renderHeroThumbs();
  showSlide(0, false);

  const showArrows = slides.length > 1;
  heroPrevEl.style.display = showArrows ? "flex" : "none";
  heroNextEl.style.display = showArrows ? "flex" : "none";

  heroPrevEl.onclick = () => {
    showSlide(currentSlide - 1, true);
    restartAutoSlide();
  };
  heroNextEl.onclick = () => {
    showSlide(currentSlide + 1, true);
    restartAutoSlide();
  };

  heroEl.addEventListener("mouseenter", () => { isHeroHovered = true; });
  heroEl.addEventListener("mouseleave", () => { isHeroHovered = false; });

  restartAutoSlide();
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

initHeroSlider();
renderFilters();
renderCatalog();
