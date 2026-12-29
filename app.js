const VIDEOS = Array.isArray(window.MYFLIX_VIDEOS) ? window.MYFLIX_VIDEOS : [];
const SLIDE_INTERVAL_MS = 6000; // Auto-slide every 6 seconds

let activeCategory = "All";
let slides = [];
let currentSlide = 0;
let slideTimer = null;
let isHeroHovered = false;
let touchStartX = 0;
let touchEndX = 0;

const heroEl = document.getElementById("hero");
const heroBgEl = document.getElementById("hero-bg");
const heroContentEl = document.getElementById("hero-content");
const heroDotsEl = document.getElementById("hero-dots");
const heroThumbsEl = document.getElementById("hero-thumbs");
const heroPrevEl = document.getElementById("hero-prev");
const heroNextEl = document.getElementById("hero-next");
const filterBarEl = document.getElementById("filter-bar");
const catalogEl = document.getElementById("catalog");
const searchEl = document.getElementById("search");
const modalEl = document.getElementById("player-modal");
const ytFrameEl = document.getElementById("yt-frame");
const openExternalEl = document.getElementById("open-external");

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

function getDirectUrl(video) {
  if (video.drive) {
    const driveId = getDriveId(video.drive);
    return driveId ? `https://drive.google.com/file/d/${driveId}/view` : "";
  }
  if (video.youtube) {
    const ytId = getYouTubeId(video.youtube);
    return ytId ? `https://www.youtube.com/watch?v=${ytId}` : "";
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

    Array.from(heroDotsEl.children).forEach((dot, i) => {
      dot.classList.toggle("active", i === currentSlide);
    });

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

function renderHeroControls() {
  heroDotsEl.innerHTML = "";
  heroThumbsEl.innerHTML = "";

  slides.forEach((video, index) => {
    // Dot indicator for mobile
    const dot = document.createElement("button");
    dot.className = `hero-dot${index === currentSlide ? " active" : ""}`;
    dot.type = "button";
    dot.setAttribute("aria-label", `Go to slide ${index + 1}`);
    dot.onclick = () => {
      showSlide(index, true);
      restartAutoSlide();
    };
    heroDotsEl.appendChild(dot);

    // Thumbnail preview
    const btn = document.createElement("button");
    btn.className = `hero-thumb${index === currentSlide ? " active" : ""}`;
    btn.type = "button";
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

  renderHeroControls();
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

  // Touch swipe support on mobile
  heroEl.addEventListener("touchstart", (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  heroEl.addEventListener("touchend", (e) => {
    touchEndX = e.changedTouches[0].screenX;
    const diff = touchStartX - touchEndX;
    if (Math.abs(diff) > 45) {
      showSlide(diff > 0 ? currentSlide + 1 : currentSlide - 1, true);
      restartAutoSlide();
    }
  }, { passive: true });

  restartAutoSlide();
}

function renderFilters() {
  const categories = ["All", ...new Set(VIDEOS.map(v => v.category))];
  filterBarEl.innerHTML = "";

  categories.forEach(cat => {
    const btn = document.createElement("button");
    btn.type = "button";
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
  const directUrl = getDirectUrl(video);
  if (!embedUrl) {
    alert(`Invalid video URL for: ${video.title}`);
    return;
  }

  document.getElementById("now-playing").textContent = video.title;
  document.getElementById("now-playing-meta").textContent = `${video.category} • ${video.year} • ${video.duration}`;
  openExternalEl.href = directUrl || embedUrl;
  ytFrameEl.src = embedUrl;

  modalEl.classList.add("open");
  document.body.classList.add("modal-open");
}

function closePlayer() {
  ytFrameEl.src = "";
  modalEl.classList.remove("open");
  document.body.classList.remove("modal-open");
}

// Mobile bottom nav actions
function setActiveMobileTab(activeBtn) {
  document.querySelectorAll(".mobile-nav-btn").forEach(b => b.classList.remove("active"));
  activeBtn.classList.add("active");
}

const navHomeEl = document.getElementById("nav-home");
const navSearchEl = document.getElementById("nav-search");
const navCategoriesEl = document.getElementById("nav-categories");

if (navHomeEl) {
  navHomeEl.onclick = () => {
    setActiveMobileTab(navHomeEl);
    activeCategory = "All";
    searchEl.value = "";
    renderFilters();
    renderCatalog();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
}
if (navSearchEl) {
  navSearchEl.onclick = () => {
    setActiveMobileTab(navSearchEl);
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => searchEl.focus(), 200);
  };
}
if (navCategoriesEl) {
  navCategoriesEl.onclick = () => {
    setActiveMobileTab(navCategoriesEl);
    filterBarEl.scrollIntoView({ behavior: "smooth", block: "center" });
  };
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
