const categories = [
  { id: "all", label: "Everything" },
  { id: "poem", label: "Poems" },
  { id: "article", label: "Articles" },
  { id: "overthinking", label: "Overthinkings" },
  { id: "vision-board", label: "Vision boards" },
  { id: "note", label: "Notes" }
];

const categoryNames = Object.fromEntries(categories.map(({ id, label }) => [id, label]));
const filters = document.querySelector("#filters");
const entries = document.querySelector("#entries");
const search = document.querySelector("#search");
const emptyState = document.querySelector("#empty-state");
const resultsCount = document.querySelector("#results-count");
let activeCategory = "all";

function makeText(tag, className, value) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.textContent = value;
  return element;
}

function formatDate(value) {
  if (!value) return "";
  const date = new Date(`${value}T12:00:00Z`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(undefined, { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" }).format(date);
}

function safeImageSource(source) {
  if (typeof source !== "string" || !source.trim()) return null;
  try {
    const url = new URL(source, window.location.href);
    return ["http:", "https:"].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

function pageId(page) {
  const title = (page.title || "untitled").toLocaleLowerCase()
    .normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return `${title}-${page.date || "undated"}`;
}

function readStoredNumber(key, fallback = 0) {
  try {
    const value = Number.parseInt(localStorage.getItem(key), 10);
    return Number.isFinite(value) && value >= 0 ? value : fallback;
  } catch {
    return fallback;
  }
}

function storeNumber(key, value) {
  try { localStorage.setItem(key, String(value)); } catch { /* Storage can be unavailable in private contexts. */ }
}

function readStoredBoolean(key) {
  try { return localStorage.getItem(key) === "true"; } catch { return false; }
}

function storeBoolean(key, value) {
  try { localStorage.setItem(key, value ? "true" : "false"); } catch { /* Storage can be unavailable in private contexts. */ }
}

function getEngagement(page) {
  const id = pageId(page);
  const viewKey = `pages-of-thought:view:${id}`;
  const likeKey = `pages-of-thought:like:${id}`;
  const views = readStoredNumber(viewKey);
  const likes = readStoredNumber(`${likeKey}:count`);
  const liked = readStoredBoolean(`${likeKey}:liked`);

  if (readStoredBoolean(`${viewKey}:seen`) === false) {
    storeBoolean(`${viewKey}:seen`, true);
    storeNumber(viewKey, views + 1);
  }

  return { id, viewKey, likeKey, views: readStoredNumber(viewKey), likes, liked };
}

function createEngagement(page) {
  const engagement = getEngagement(page);
  const controls = document.createElement("div");
  controls.className = "entry-engagement";
  controls.setAttribute("aria-label", `Engagement for ${page.title || "Untitled"}`);

  const views = document.createElement("span");
  views.className = "view-count";
  views.title = "Unique views in this browser";
  views.setAttribute("aria-label", `${engagement.views} unique views in this browser`);
  views.textContent = `◉ ${engagement.views}`;

  const heart = document.createElement("button");
  heart.type = "button";
  heart.className = "heart-button";
  heart.setAttribute("aria-pressed", String(engagement.liked));
  heart.setAttribute("aria-label", engagement.liked ? "Unlike this page" : "Like this page");
  heart.title = engagement.liked ? "Unlike" : "Like";

  const heartMark = makeText("span", "heart-mark", "♡");
  const likeCount = makeText("span", "like-count", String(engagement.likes));
  heart.append(heartMark, likeCount);

  if (engagement.liked) {
    heartMark.textContent = "♥";
  }

  heart.addEventListener("click", () => {
    const isLiked = heart.getAttribute("aria-pressed") === "true";
    const nextLiked = !isLiked;
    const currentLikes = readStoredNumber(`${engagement.likeKey}:count`);
    const nextLikes = Math.max(0, currentLikes + (nextLiked ? 1 : -1));
    storeBoolean(`${engagement.likeKey}:liked`, nextLiked);
    storeNumber(`${engagement.likeKey}:count`, nextLikes);
    heart.setAttribute("aria-pressed", String(nextLiked));
    heart.setAttribute("aria-label", nextLiked ? "Unlike this page" : "Like this page");
    heart.title = nextLiked ? "Unlike" : "Like";
    heartMark.textContent = nextLiked ? "♥" : "♡";
    likeCount.textContent = String(nextLikes);
  });

  controls.append(views, heart);
  return controls;
}

function createEntry(page) {
  const article = document.createElement("article");
  article.className = "entry";
  const meta = document.createElement("div");
  meta.className = "entry-meta";

  const leftMeta = document.createElement("div");
  leftMeta.className = "entry-meta-left";
  leftMeta.append(makeText("span", "entry-category", categoryNames[page.category] || "Note"));
  if (page.date) leftMeta.append(makeText("time", "entry-date", formatDate(page.date)));

  meta.append(leftMeta, createEngagement(page));
  article.append(meta, makeText("h3", "", page.title || "Untitled"));
  if (page.excerpt) article.append(makeText("p", "entry-excerpt", page.excerpt));

  const details = document.createElement("details");
  const summary = makeText("summary", "", "Read this page");
  const body = document.createElement("div");
  body.className = "entry-content";
  for (const paragraph of Array.isArray(page.content) ? page.content : []) {
    if (typeof paragraph === "string") body.append(makeText("p", "", paragraph));
  }

  if (Array.isArray(page.images) && page.images.length) {
    const gallery = document.createElement("div");
    gallery.className = "board-images";
    for (const image of page.images) {
      if (!image || typeof image !== "object") continue;
      const source = safeImageSource(image.src);
      if (!source) continue;
      const figure = document.createElement("figure");
      figure.className = "board-image";
      const img = document.createElement("img");
      img.src = source;
      img.alt = typeof image.alt === "string" ? image.alt : "Vision board image";
      img.loading = "lazy";
      figure.append(img);
      if (typeof image.caption === "string" && image.caption) figure.append(makeText("figcaption", "", image.caption));
      gallery.append(figure);
    }
    if (gallery.childElementCount) body.append(gallery);
  }

  details.append(summary, body);
  article.append(details);
  return article;
}

function render() {
  const query = search.value.trim().toLocaleLowerCase();
  const pages = Array.isArray(window.thoughtPages) ? window.thoughtPages : [];
  const matchingPages = pages.filter((page) => {
    const categoryMatches = activeCategory === "all" || page.category === activeCategory;
    const searchable = [page.title, page.excerpt, ...(Array.isArray(page.content) ? page.content : [])]
      .filter((value) => typeof value === "string").join(" ").toLocaleLowerCase();
    return categoryMatches && searchable.includes(query);
  });

  entries.replaceChildren(...matchingPages.map(createEntry));
  emptyState.hidden = matchingPages.length > 0;
  resultsCount.textContent = matchingPages.length ? `${matchingPages.length} ${matchingPages.length === 1 ? "page" : "pages"}` : "";
}

for (const category of categories) {
  const button = makeText("button", "filter-button", category.label);
  button.type = "button";
  button.setAttribute("aria-pressed", String(category.id === activeCategory));
  button.addEventListener("click", () => {
    activeCategory = category.id;
    for (const filter of filters.children) filter.setAttribute("aria-pressed", String(filter === button));
    render();
  });
  filters.append(button);
}

search.addEventListener("input", render);
render();
