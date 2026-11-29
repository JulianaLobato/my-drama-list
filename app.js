const state = { items: [], view: "all", search: "", country: "", status: "", sort: "title" };
const $ = id => document.getElementById(id);
const formatNames = { drama: "drama", manga: "mangá", manhwa: "manhwa", manhua: "manhua" };
function isWatchlist(item) { return item.list === "watchlist" || item.status === "planned"; }
function statusLabel(item) {
  if (isWatchlist(item)) return "Quero acompanhar";
  if (item.status === "completed") return "Concluído";
  if (item.status === "watching") return item.format === "drama" ? "Assistindo" : "Lendo";
  return "Não iniciado";
}
function render() {
  const active = state.items.filter(item => !isWatchlist(item));
  const wishlist = state.items.filter(isWatchlist);
  $("total-count").textContent = state.items.length;
  $("completed-count").textContent = state.items.filter(item => item.status === "completed").length;
  $("watchlist-count").textContent = wishlist.length;
  $("tab-all-count").textContent = state.items.length;
  $("tab-watchlist-count").textContent = wishlist.length;

  let items = state.items.filter(item => {
    if (state.view === "watchlist") return isWatchlist(item);
    if (state.view !== "all" && item.format !== state.view) return false;
    return true;
  });
  if (state.search) {
    const q = state.search.toLocaleLowerCase("pt-BR");
    items = items.filter(item => [item.title, item.title_pt, ...(item.cast || [])].join(" ").toLocaleLowerCase("pt-BR").includes(q));
  }
  if (state.country) items = items.filter(item => item.country === state.country || (state.country === "Other" && !["South Korea","China","Japan"].includes(item.country)));
  if (state.status) items = items.filter(item => item.status === state.status);
  items.sort((a,b) => state.sort === "year-desc" ? (b.year || 0) - (a.year || 0) : state.sort === "watched-desc" ? (b.watched_year || 0) - (a.watched_year || 0) : (a.title || "").localeCompare(b.title || ""));
  const format = state.view === "all" || state.view === "watchlist" ? "item" : formatNames[state.view];
  $("drama-grid").innerHTML = items.length ? items.map(item => `
    <article class="drama-card">
      <div class="poster">${item.cover ? `<img src="${escapeHtml(item.cover)}" alt="Capa de ${escapeHtml(item.title)}" loading="lazy">` : `<span>${escapeHtml(item.title)}</span>`}</div>
      <div class="drama-info">
        <h3>${escapeHtml(item.title)}</h3>
        <p class="drama-subtitle">${escapeHtml(item.title_pt || "")}</p>
        <div class="drama-meta">${item.year ? item.year + " · " : ""}${item.episodes ? item.episodes + " episódios" : item.chapters ? item.chapters + " capítulos" : item.volumes ? item.volumes + " volumes" : "Detalhes não informados"}<br>${escapeHtml((item.cast || []).join(", "))}</div>
        <span class="status">${statusLabel(item)}</span>
      </div>
    </article>`).join("") : `<div class="empty-state"><span>✳</span><h3>${state.view === "all" ? "Sua lista está vazia por aqui" : state.view === "watchlist" ? "Nada na sua lista de desejos ainda" : "Nenhum título nesta categoria ainda"}</h3><p>${state.view === "all" ? "Adicione seus dramas, mangás, manhwas e manhuas para organizar tudo em um só lugar." : "Quando você adicionar títulos deste formato, eles aparecerão aqui."}</p></div>`;
}
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}
document.querySelectorAll(".tab").forEach(button => button.addEventListener("click", () => {
  document.querySelectorAll(".tab").forEach(tab => tab.classList.remove("active"));
  button.classList.add("active");
  state.view = button.dataset.view;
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
    render();
  } catch (error) {
    $("load-message").textContent = "Não foi possível carregar sua lista. Atualize a página ou tente novamente mais tarde.";
    console.error(error);
  }
}
loadItems();