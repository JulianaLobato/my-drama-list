const state = { dramas: [], view: "all", search: "", country: "", status: "", sort: "title" };
const $ = (id) => document.getElementById(id);

function countryGroup(country) {
  if (country === "South Korea") return "kdrama";
  if (country === "China") return "cdrama";
  return "other";
}
function render() {
  const all = state.dramas.filter(item => item.list !== "watchlist");
  const wishlist = state.dramas.filter(item => item.list === "watchlist" || item.status === "planned");
  $("total-count").textContent = all.length;
  $("completed-count").textContent = all.filter(item => item.status === "completed").length;
  $("watchlist-count").textContent = wishlist.length;
  $("tab-all-count").textContent = all.length;
  $("tab-watchlist-count").textContent = wishlist.length;

  let items = state.dramas.filter(item => {
    if (state.view === "watchlist") return item.list === "watchlist" || item.status === "planned";
    if (item.list === "watchlist" || item.status === "planned") return false;
    if (state.view !== "all" && countryGroup(item.country) !== state.view) return false;
    return true;
  });
  if (state.search) {
    const q = state.search.toLocaleLowerCase("pt-BR");
    items = items.filter(item => [item.title, item.title_pt, ...(item.cast || [])].join(" ").toLocaleLowerCase("pt-BR").includes(q));
  }
  if (state.country) items = items.filter(item => item.country === state.country || (state.country === "Other" && countryGroup(item.country) === "other"));
  if (state.status) items = items.filter(item => item.status === state.status);
  items.sort((a, b) => state.sort === "year-desc" ? (b.year || 0) - (a.year || 0) : state.sort === "watched-desc" ? (b.watched_year || 0) - (a.watched_year || 0) : a.title.localeCompare(b.title));

  $("drama-grid").innerHTML = items.length ? items.map(item => `
    <article class="drama-card">
      <div class="poster">${item.cover ? `<img src="${escapeHtml(item.cover)}" alt="Capa de ${escapeHtml(item.title)}" loading="lazy">` : `<span>${escapeHtml(item.title)}</span>`}</div>
      <div class="drama-info">
        <h3>${escapeHtml(item.title)}</h3>
        <p class="drama-subtitle">${escapeHtml(item.title_pt || "")}</p>
        <div class="drama-meta">${item.year ? item.year + " · " : ""}${item.episodes ? item.episodes + " episódios" : "Episódios não informados"}<br>${escapeHtml((item.cast || []).join(", "))}</div>
        <span class="status">${item.status === "completed" ? "Concluído" : item.status === "watching" ? "Assistindo" : "Quero assistir"}</span>
      </div>
    </article>`).join("") : `<div class="empty-state"><span>✿</span><h3>Nenhum drama por aqui ainda</h3><p>Quando adicionarmos seus títulos, eles aparecerão nesta seção.</p></div>`;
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

async function loadDramas() {
  try {
    const response = await fetch("./data/dramas.json", { cache: "no-store" });
    if (!response.ok) throw new Error("Não foi possível carregar os dados.");
    const data = await response.json();
    state.dramas = Array.isArray(data.dramas) ? data.dramas : [];
    $("load-message").textContent = "";
    render();
  } catch (error) {
    $("load-message").textContent = "Não foi possível carregar a biblioteca. Atualize a página ou tente novamente mais tarde.";
    console.error(error);
  }
}
loadDramas();