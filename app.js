const state = { items: [], view: "all", subview: "all", search: "", country: "", status: "", sort: "title" };
const $ = id => document.getElementById(id);
function isWatchlist(item) { return item.list === "watchlist" || item.status === "planned"; }
function statusLabel(item) {
  if (isWatchlist(item)) return "Quero acompanhar";
  if (item.status === "completed") return "Concluído";
  if (item.status === "watching") return item.format === "drama" ? "Assistindo" : "Lendo";
  return "Não iniciado";
}
function updateSubcategories() {
  const nav = $("subcategory-tabs");
  const drama = state.view === "drama";
  const webtoon = state.view === "webtoons";
  nav.hidden = !(drama || webtoon);
  $("sub-kdrama").hidden = !drama;
  $("sub-cdrama").hidden = !drama;
  $("sub-manhwa").hidden = !webtoon;
  $("sub-manhua").hidden = !webtoon;
  nav.querySelectorAll("[data-subview]").forEach(button => {
    button.classList.toggle("active", button.dataset.subview === state.subview);
  });
}
function render() {
  const counts = {
    all: state.items.length,
    drama: state.items.filter(x => x.format === "drama").length,
    manga: state.items.filter(x => x.format === "manga").length,
    webtoons: state.items.filter(x => ["manhwa","manhua"].includes(x.format)).length,
    watchlist: state.items.filter(isWatchlist).length
  };
  $("total-count").textContent = counts.all;
  $("completed-count").textContent = state.items.filter(item => item.status === "completed").length;
  $("watchlist-count").textContent = counts.watchlist;
  $("tab-all-count").textContent = counts.all;
  $("tab-drama-count").textContent = counts.drama;
  $("tab-manga-count").textContent = counts.manga;
  $("tab-webtoons-count").textContent = counts.webtoons;
  $("tab-watchlist-count").textContent = counts.watchlist;

  let items = state.items.filter(item => {
    if (state.view === "watchlist") return isWatchlist(item);
    if (state.view === "drama") return item.format === "drama";
    if (state.view === "manga") return item.format === "manga";
    if (state.view === "webtoons") return ["manhwa","manhua"].includes(item.format);
    return true;
  });
  if (state.subview !== "all") {
    if (state.subview === "kdrama") items = items.filter(x => x.format === "drama" && x.country === "South Korea");
    if (state.subview === "cdrama") items = items.filter(x => x.format === "drama" && x.country === "China");
    if (state.subview === "manhwa") items = items.filter(x => x.format === "manhwa");
    if (state.subview === "manhua") items = items.filter(x => x.format === "manhua");
  }
  if (state.search) {
    const q = state.search.toLocaleLowerCase("pt-BR");
    items = items.filter(item => [item.title, item.title_pt, ...(item.cast || []), item.author].join(" ").toLocaleLowerCase("pt-BR").includes(q));
  }
  if (state.country) items = items.filter(item => item.country === state.country || (state.country === "Other" && !["South Korea","China","Japan"].includes(item.country)));
  if (state.status) items = items.filter(item => item.status === state.status);
  items.sort((a,b) => state.sort === "year-desc" ? (b.year || 0) - (a.year || 0) : state.sort === "watched-desc" ? (b.watched_year || 0) - (a.watched_year || 0) : (a.title || "").localeCompare(b.title || ""));
  $("drama-grid").innerHTML = items.length ? items.map(item => `
    <article class="drama-card">
      <div class="poster">${item.cover ? `<img src="${escapeHtml(item.cover)}" alt="Capa de ${escapeHtml(item.title)}" loading="lazy">` : `<span>${escapeHtml(item.title)}</span>`}</div>
      <div class="drama-info">
        <h3>${escapeHtml(item.title)}</h3>
        <p class="drama-subtitle">${escapeHtml(item.title_pt || "")}</p>
        <div class="drama-meta">${item.year ? item.year + " · " : ""}${item.episodes ? item.episodes + " episódios" : item.chapters ? item.chapters + " capítulos" : item.volumes ? item.volumes + " volumes" : "Detalhes não informados"}<br>${escapeHtml(item.author || (item.cast || []).join(", "))}</div>
        <span class="status">${statusLabel(item)}</span>
      </div>
    </article>`).join("") : `<div class="empty-state"><span>✳</span><h3>${emptyTitle()}</h3><p>${emptyDescription()}</p></div>`;
}
function emptyTitle() {
  if (state.view === "all") return "Sua lista está vazia por aqui";
  if (state.view === "watchlist") return "Nada na sua lista de desejos ainda";
  if (state.subview === "kdrama") return "Nenhum K-drama nesta lista ainda";
  if (state.subview === "cdrama") return "Nenhum C-drama nesta lista ainda";
  if (state.subview === "manhwa") return "Nenhum manhwa nesta lista ainda";
  if (state.subview === "manhua") return "Nenhum manhua nesta lista ainda";
  if (state.view === "manga") return "Nenhum mangá nesta lista ainda";
  return "Nenhum título nesta categoria ainda";
}
function emptyDescription() {
  if (state.view === "all") return "Adicione seus títulos para organizar tudo em um só lugar.";
  return "Quando você adicionar títulos desta categoria, eles aparecerão aqui.";
}
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}
document.querySelectorAll(".format-tabs [data-view]").forEach(button => button.addEventListener("click", () => {
  document.querySelectorAll(".format-tabs [data-view]").forEach(tab => tab.classList.remove("active"));
  button.classList.add("active");
  state.view = button.dataset.view;
  state.subview = "all";
  updateSubcategories();
  render();
}));
document.querySelectorAll(".subcategory-tabs [data-subview]").forEach(button => button.addEventListener("click", () => {
  document.querySelectorAll(".subcategory-tabs [data-subview]").forEach(tab => tab.classList.remove("active"));
  button.classList.add("active");
  state.subview = button.dataset.subview;
  render();
}));
$("search-input").addEventListener("input", event => { state.search = event.target.value; render(); });
$("country-filter").addEventListener("change", event => { state.country = event.target.value; render(); });
$("status-filter").addEventListener("change", event => { state.status = event.target.value; render(); });
$("sort-filter").addEventListener("change", event => { state.sort = event.target.value; render(); });
$("current-year").textContent = new Date().getFullYear();
async function loadItems() {
  try {
    const response = await fetch("./data/dramas.json", { cache: "no-store" });
    if (!response.ok) throw new Error("Não foi possível carregar os dados.");
    const data = await response.json();
    state.items = Array.isArray(data.items) ? data.items : (data.dramas || []).map(item => ({...item, format: item.format || "drama"}));
    $("load-message").textContent = "";
    updateSubcategories();
    render();
  } catch (error) {
    $("load-message").textContent = "Não foi possível carregar sua lista. Atualize a página ou tente novamente mais tarde.";
    console.error(error);
  }
}
loadItems();