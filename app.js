const state={items:[],view:"drama",subview:"all",search:"",country:"",status:"",sort:"ongoing-title",format:""};const $=id=>document.getElementById(id);
const ITEM_EDITS_KEY="miorune-item-edits-v1";const ADDED_ITEMS_KEY="miorune-added-items-v1";const PROGRESS_KEY="miorune-drama-progress-v1";const CHAPTER_PROGRESS_KEY="miorune-webtoon-chapter-progress-v1";const STATUS_KEY="miorune-status-overrides-v1";const FAVORITE_KEY="miorune-favorite-levels-v1";
function readAddedItems(){try{return JSON.parse(localStorage.getItem(ADDED_ITEMS_KEY)||"[]")}catch{return []}}
function readItemEdits(){try{return JSON.parse(localStorage.getItem(ITEM_EDITS_KEY)||"{}")}catch{return {}}}
function readStatuses(){try{return JSON.parse(localStorage.getItem(STATUS_KEY)||"{}")}catch{return {}}}
function effectiveStatus(x){return readStatuses()[progressId(x)]??x.status??"planned"}
function readFavorites(){try{return JSON.parse(localStorage.getItem(FAVORITE_KEY)||"{}")}catch{return {}}}
const MIORUNE_REPO="JulianaLobato/my-drama-list";
const MIORUNE_DATA_PATHS=["data/dramas.json","data/quadrinhos.json","data/animacoes.json"];
const isAnimation=x=>["anime","donghua","animation"].includes(x.format);
const isEpisodeBased=x=>x.format==="drama"||isAnimation(x);
let githubSaveQueue=Promise.resolve();
function getGitHubToken(){
 let token=sessionStorage.getItem("miorune-github-token");
 if(!token){token=window.prompt("Para sincronizar suas alterações com o GitHub, cole um token Fine-grained com acesso somente a este repositório e permissão Contents: Read and write. O token ficará apenas nesta sessão do navegador.");if(token&&token.trim()){token=token.trim();sessionStorage.setItem("miorune-github-token",token)}else return null}
 return token;
}
function encodeBase64Utf8(value){return btoa(unescape(encodeURIComponent(value)))}
function decodeBase64Utf8(value){return decodeURIComponent(escape(atob(value.replace(/\n/g,""))))}
function syncToGitHub(){
 githubSaveQueue=githubSaveQueue.then(async()=>{
  const token=getGitHubToken();
  if(!token){$("load-message").textContent="Alteração salva apenas neste navegador. Conecte o GitHub para sincronizar o JSON.";return}
  $("load-message").textContent="Sincronizando alterações com o GitHub…";
  try{
   const headers={Authorization:"Bearer "+token,Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28"};
   const progress=readProgress(),chapters=readChapterProgress(),statuses=readStatuses(),favorites=readFavorites();
   for(const path of MIORUNE_DATA_PATHS){
    const endpoint="https://api.github.com/repos/"+MIORUNE_REPO+"/contents/"+path;
    const current=await fetch(endpoint+"?ref=main",{headers,cache:"no-store"});
    if(!current.ok)throw new Error("Não foi possível ler "+path+" (HTTP "+current.status+").");
    const file=await current.json(),data=JSON.parse(decodeBase64Utf8(file.content));
    const matches=state.items.filter(item=>path==="data/dramas.json"?item.format==="drama":path==="data/quadrinhos.json"?isWebtoon(item):isAnimation(item));
    const byId=new Map((data.items||[]).map(item=>[item.id,item]));
    for(const item of matches){
     const saved={...(byId.get(item.id)||{}),...item},key=progressId(item);
     if(isEpisodeBased(item)){
      const p=progress[key]!==undefined?progress[key]:(item.current_episode!==undefined?item.current_episode:(effectiveStatus(item)==="completed"?(item.episodes??""):(item.current_episode??"")));
      if(p!==""&&p!==null&&p!==undefined)saved.current_episode=Number(p);else delete saved.current_episode;
     }else if(isWebtoon(item)){
      const p=chapters[key]!==undefined?chapters[key]:(item.current_chapter??"");
      if(p!==""&&p!==null&&p!==undefined)saved.current_chapter=Number(p);else delete saved.current_chapter;
     }
     saved.status=statuses[key]??item.status??"planned";
     const fav=favorites[key]??item.favorite??"";
     if(fav)saved.favorite=fav;else delete saved.favorite;
     byId.set(item.id,saved);
    }
    data.items=Array.from(byId.values());data.version=data.version||2;data.last_updated=new Date().toISOString().slice(0,10);
    const body={message:"Atualiza coleção pessoal do Miorune",content:encodeBase64Utf8(JSON.stringify(data,null,2)),sha:file.sha,branch:"main"};
    const update=await fetch(endpoint,{method:"PUT",headers:{...headers,"Content-Type":"application/json"},body:JSON.stringify(body)});
    if(!update.ok){const error=await update.json().catch(()=>({}));throw new Error(error.message||"Falha ao atualizar "+path+".");}
   }
   $("load-message").textContent="Coleções sincronizadas com sucesso no GitHub.";
  }catch(error){console.error("Miorune GitHub sync:",error);$("load-message").textContent="Não foi possível sincronizar: "+error.message+" Suas alterações continuam salvas neste navegador.";}
 });
 return githubSaveQueue;
}

function effectiveFavorite(x){return readFavorites()[progressId(x)]||(effectiveStatus(x)==="dropped"?"dropped":"")}
function favoriteIcon(x){const icons={favorite:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78Z"/></svg>',loved:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z"/><path d="m19 14 .9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9L19 14Z"/></svg>',liked:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z"/></svg>',dropped:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.5h12a1 1 0 0 1 1 1V21l-7-4.5L5 21V4.5a1 1 0 0 1 1-1Z"/><path d="m9 9 6 6m0-6-6 6"/></svg>'};return icons[effectiveFavorite(x)]||""}
function favoriteClass(x){return effectiveFavorite(x)||"none"}
function favoriteName(x){return ({favorite:"Amei",loved:"Adorei",liked:"Gostei",dropped:"Dropados","":"Sem favoritos"})[effectiveFavorite(x)]||"Sem favoritos"}
function readProgress(){try{return JSON.parse(localStorage.getItem(PROGRESS_KEY)||"{}")}catch{return {}}}
function progressValue(x){const saved=readProgress()[progressId(x)];if(saved!==undefined)return saved;return effectiveStatus(x)==="completed"?(x.episodes??""):(x.current_episode??"")}
function isWebtoon(x){return ["manga","manhwa","manhua"].includes(x.format)}
function readChapterProgress(){try{return JSON.parse(localStorage.getItem(CHAPTER_PROGRESS_KEY)||"{}")}catch{return {}}}
function chapterProgressValue(x){const saved=readChapterProgress()[progressId(x)];return saved!==undefined?saved:(x.current_chapter??"")}
function chapterEditorMarkup(item){return '<label class="detail-field detail-chapter-field"><span>Capítulo atual</span><input class="detail-chapter-input" type="number" min="0" '+(item.chapters?'max="'+Number(item.chapters)+'"':"")+' step="1" inputmode="numeric" data-progress-id="'+escapeHtml(progressId(item))+'" value="'+escapeHtml(chapterProgressValue(item))+'" placeholder="—" aria-label="Capítulo atual de '+escapeHtml(item.title)+'"></label>'}
function syncDetailProgressField(){const field=document.querySelector(".detail-episode-field");if(field){const input=field.querySelector("input");const item=state.items.find(x=>progressId(x)===input.dataset.progressId);if(item){field.querySelector("span").textContent=effectiveStatus(item)==="completed"?"Episódios concluídos":"Episódio atual";input.value=progressValue(item)}}const chapterField=document.querySelector(".detail-chapter-field");if(chapterField){const input=chapterField.querySelector("input");const item=state.items.find(x=>progressId(x)===input.dataset.progressId);if(item)input.value=chapterProgressValue(item)}}
function progressId(x){return `${x.country||"unknown"}::${x.title||""}`}
function isWatchlist(x){return effectiveStatus(x)==="planned"}
function statusLabel(x){const status=effectiveStatus(x);if(status==="planned")return isWebtoon(x)?"Não iniciado":"Quero acompanhar";if(status==="completed")return"Concluído";if(status==="watching")return isWebtoon(x)?"Lendo":"Assistindo";return"Não iniciado"}
function updateSubcategories(){
 const drama=state.view==="drama",web=state.view==="webtoons",anim=state.view==="animations",nav=$("subcategory-tabs");
 $("format-filter-wrap").hidden=true;nav.hidden=!(drama||web||anim);
 $("sub-kdrama").hidden=!drama;$("sub-cdrama").hidden=!drama;
 $("sub-manga").hidden=!web;$("sub-manhwa").hidden=!web;$("sub-manhua").hidden=!web;
 $("sub-anime").hidden=!anim;$("sub-donghua").hidden=!anim;$("sub-other-animation").hidden=!anim;
 nav.querySelectorAll("[data-subview]").forEach(b=>b.classList.toggle("active",b.dataset.subview===state.subview));
}
function escapeHtml(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function render(){
 const count={drama:state.items.filter(x=>x.format==="drama").length,web:state.items.filter(isWebtoon).length,anim:state.items.filter(isAnimation).length,
 watchingDrama:state.items.filter(x=>x.format==="drama"&&effectiveStatus(x)==="watching").length,watchingWeb:state.items.filter(isWebtoon).filter(x=>effectiveStatus(x)==="watching").length,watchingAnim:state.items.filter(isAnimation).filter(x=>effectiveStatus(x)==="watching").length,
 completedDrama:state.items.filter(x=>x.format==="drama"&&effectiveStatus(x)==="completed").length,completedWeb:state.items.filter(isWebtoon).filter(x=>effectiveStatus(x)==="completed").length,completedAnim:state.items.filter(isAnimation).filter(x=>effectiveStatus(x)==="completed").length,
 wishDrama:state.items.filter(x=>x.format==="drama"&&isWatchlist(x)).length,wishWeb:state.items.filter(isWebtoon).filter(isWatchlist).length,wishAnim:state.items.filter(isAnimation).filter(isWatchlist).length,wish:state.items.filter(isWatchlist).length};
 $("total-count").textContent=state.items.length;$("total-drama-count").textContent=count.drama;$("total-web-count").textContent=count.web;$("total-animation-count").textContent=count.anim;
 $("watching-count").textContent=count.watchingDrama+count.watchingWeb+count.watchingAnim;$("watching-drama-count").textContent=count.watchingDrama;$("watching-web-count").textContent=count.watchingWeb;$("watching-animation-count").textContent=count.watchingAnim;
 $("completed-count").textContent=count.completedDrama+count.completedWeb+count.completedAnim;$("completed-drama-count").textContent=count.completedDrama;$("completed-web-count").textContent=count.completedWeb;$("completed-animation-count").textContent=count.completedAnim;
 $("watchlist-count").textContent=count.wish;$("watchlist-drama-count").textContent=count.wishDrama;$("watchlist-web-count").textContent=count.wishWeb;$("watchlist-animation-count").textContent=count.wishAnim;
 $("tab-drama-count").textContent=count.drama;$("tab-webtoons-count").textContent=count.web;$("tab-animations-count").textContent=count.anim;
 $("tab-watching-count").textContent=count.watchingDrama+count.watchingWeb+count.watchingAnim;$("tab-completed-count").textContent=count.completedDrama+count.completedWeb+count.completedAnim;$("tab-watchlist-count").textContent=count.wish;
 let items=state.items.filter(x=>state.view==="watchlist"?isWatchlist(x):state.view==="watching"?effectiveStatus(x)==="watching":state.view==="completed"?effectiveStatus(x)==="completed":state.view==="drama"?x.format==="drama":state.view==="webtoons"?isWebtoon(x):isAnimation(x));
 if(state.subview!=="all"){
  if(state.subview==="kdrama")items=items.filter(x=>x.format==="drama"&&x.country==="South Korea");
  else if(state.subview==="cdrama")items=items.filter(x=>x.format==="drama"&&x.country==="China");
  else if(["manga","manhwa","manhua"].includes(state.subview))items=items.filter(x=>x.format===state.subview);
  else if(state.subview==="anime")items=items.filter(x=>x.format==="anime");
  else if(state.subview==="donghua")items=items.filter(x=>x.format==="donghua");
  else if(state.subview==="other-animation")items=items.filter(x=>x.format==="animation");
 }
 if(state.search){const q=state.search.toLocaleLowerCase("pt-BR");items=items.filter(x=>[x.title,x.title_pt,x.title_pt2,x.original_title_native,x.original_title_romanized,...(x.cast||[]),x.author].join(" ").toLocaleLowerCase("pt-BR").includes(q))}
 if(state.country)items=items.filter(x=>x.country===state.country||(state.country==="Other"&&!["South Korea","China","Japan"].includes(x.country)));
 if(state.status)items=items.filter(x=>effectiveStatus(x)===state.status);
 const favoriteFilter=$("favorite-filter").value;if(favoriteFilter==="none")items=items.filter(x=>!effectiveFavorite(x));else if(favoriteFilter)items=items.filter(x=>effectiveFavorite(x)===favoriteFilter);
 items.sort((a,b)=>{if(state.sort==="year-desc")return (b.year||0)-(a.year||0);if(state.sort==="watched-desc")return (b.watched_year||0)-(a.watched_year||0);const titleA=(a.title||a.title_pt||"").trim(),titleB=(b.title||b.title_pt||"").trim();if(state.sort==="ongoing-title"){const aOngoing=effectiveStatus(a)==="watching",bOngoing=effectiveStatus(b)==="watching";if(aOngoing!==bOngoing)return aOngoing?-1:1;}return titleA.localeCompare(titleB,"pt-BR",{sensitivity:"base"});});
 $("drama-grid").innerHTML=items.length?items.map(x=>`<article class="drama-card" data-detail-id="${escapeHtml(x.id)}">${effectiveFavorite(x)?`<span class="favorite-badge favorite-badge--${favoriteClass(x)}" title="${favoriteName(x)}" aria-label="${favoriteName(x)}">${favoriteIcon(x)}</span>`:""}<div class="drama-info"><span class="status-indicator status-indicator--${effectiveStatus(x)}">${escapeHtml(statusLabel(x))}</span><div class="drama-title-row"><h3>${escapeHtml(x.title)}</h3></div><p class="drama-subtitle">${[x.title_pt,x.title_pt2].filter(Boolean).map(escapeHtml).join(" · ")}</p><div class="drama-meta">${x.year?x.year+" · ":""}${x.episodes?x.episodes+" episódios":x.chapters?x.chapters+" capítulos":x.volumes?x.volumes+" volumes":"Detalhes não informados"}<br>${escapeHtml(x.author||(x.cast||[]).join(", "))}</div>${isEpisodeBased(x)?`<p class="progress-text">${effectiveStatus(x)==="completed"?"Episódios":"Episódio"}: ${escapeHtml(progressValue(x)===""?"—":progressValue(x))}${x.episodes?` de ${escapeHtml(x.episodes)}`:""}</p>`:isWebtoon(x)?(chapterProgressValue(x)===""?(x.chapters?`<p class="progress-text">Capítulos: ${escapeHtml(x.chapters)}</p>`:`<p class="progress-text">Capítulo: —</p>`):`<p class="progress-text">Capítulo: ${escapeHtml(chapterProgressValue(x))}${x.chapters?` de ${escapeHtml(x.chapters)}`:""}</p>`):""}</div></article>`).join(""):`<div class="empty-state"><span>✳</span><h3>${emptyTitle()}</h3><p>Quando você adicionar títulos desta categoria, eles aparecerão aqui.</p></div>`;
}
function emptyTitle(){if(state.view==="watchlist")return"Nada na sua lista de desejos ainda";if(state.view==="watching")return"Nenhuma obra em andamento";if(state.view==="completed")return"Nenhuma obra concluída";if(state.subview==="kdrama")return"Nenhum K-drama nesta lista ainda";if(state.subview==="cdrama")return"Nenhum C-drama nesta lista ainda";if(state.subview==="manga")return"Nenhum mangá nesta lista ainda";if(state.subview==="manhwa")return"Nenhum manhwa nesta lista ainda";if(state.subview==="manhua")return"Nenhum manhua nesta lista ainda";if(state.subview==="anime")return"Nenhum anime japonês nesta lista ainda";if(state.subview==="donghua")return"Nenhum donghua chinês nesta lista ainda";if(state.subview==="other-animation")return"Nenhuma animação de outros países nesta lista ainda";return state.view==="all"?"Sua lista está vazia por aqui":"Nenhum título nesta categoria ainda"}
document.addEventListener("change",event=>{if(event.target.matches(".status-select")){const select=event.target;const statuses=readStatuses();statuses[select.dataset.statusId]=select.value;const favorites=readFavorites();if(favorites[select.dataset.statusId]==="dropped")delete favorites[select.dataset.statusId];try{localStorage.setItem(STATUS_KEY,JSON.stringify(statuses));localStorage.setItem(FAVORITE_KEY,JSON.stringify(favorites));render();syncDetailProgressField();syncToGitHub()}catch(error){$("load-message").textContent="Não foi possível salvar o status neste navegador."}return}if(event.target.matches(".favorite-select")){const select=event.target;const favorites=readFavorites();const statuses=readStatuses();if(select.value)favorites[select.dataset.favoriteId]=select.value;else delete favorites[select.dataset.favoriteId];if(select.value==="dropped")statuses[select.dataset.favoriteId]="dropped";else if(statuses[select.dataset.favoriteId]==="dropped")delete statuses[select.dataset.favoriteId];try{localStorage.setItem(FAVORITE_KEY,JSON.stringify(favorites));localStorage.setItem(STATUS_KEY,JSON.stringify(statuses));render();syncToGitHub()}catch(error){$("load-message").textContent="Não foi possível salvar o favorito neste navegador."}return}if(event.target.matches(".detail-episode-input")){const input=event.target;const value=input.value.trim();const progress=readProgress();if(value===""){delete progress[input.dataset.progressId]}else{const number=Number(value);if(!Number.isInteger(number)||number<0||(input.max&&number>Number(input.max))){input.value=progressValue(state.items.find(x=>progressId(x)===input.dataset.progressId)||{});return}progress[input.dataset.progressId]=number}try{localStorage.setItem(PROGRESS_KEY,JSON.stringify(progress));render();syncToGitHub()}catch(error){$("load-message").textContent="Não foi possível salvar o progresso neste navegador."}return}if(event.target.matches(".detail-chapter-input")){const input=event.target;const value=input.value.trim();const progress=readChapterProgress();if(value===""){delete progress[input.dataset.progressId]}else{const number=Number(value);if(!Number.isInteger(number)||number<0||(input.max&&number>Number(input.max))){input.value=chapterProgressValue(state.items.find(x=>progressId(x)===input.dataset.progressId)||{});return}progress[input.dataset.progressId]=number}try{localStorage.setItem(CHAPTER_PROGRESS_KEY,JSON.stringify(progress));render();syncToGitHub()}catch(error){$("load-message").textContent="Não foi possível salvar o capítulo neste navegador."}}});



function addItemMarkup(){return '<div class="detail-layout add-item-layout"><div class="add-item-art"><div class="add-item-art-frame"><span class="add-art-mark">m.</span><span class="add-art-kicker">A NEW STORY<br>BEGINS HERE</span><span class="add-art-symbol">✳</span></div><p>MIORUNE · NEW ENTRY</p></div><div class="detail-copy add-item-copy"><p class="eyebrow">SUA COLEÇÃO, EM EXPANSÃO</p><h2>Adicionar obra</h2><p class="detail-subtitle">Cadastre uma nova história na sua biblioteca.</p><form id="add-item-form"><div class="add-item-grid"><label class="detail-field"><span>Formato</span><select name="kind" id="new-item-kind"><option value="drama">Drama</option><option value="webtoon">Quadrinho (mangá / manhwa / manhua)</option><option value="animation">Animação</option></select></label><label class="detail-field" id="new-item-subtype-wrap" hidden><span>Tipo</span><select name="subtype"><option value="manhwa">Manhwa</option><option value="manhua">Manhua</option><option value="manga">Mangá</option></select></label><label class="detail-field" id="new-item-animation-wrap" hidden><span>Categoria</span><select name="animationType"><option value="anime">Anime japonês</option><option value="donghua">Donghua chinês</option><option value="animation">Outros países</option></select></label><label class="detail-field"><span>Título principal (inglês)</span><input name="title" required placeholder="Título internacional"></label><label class="detail-field"><span>Título em português</span><input name="title_pt" placeholder="Título em português"></label><label class="detail-field"><span>Título original (idioma nativo)</span><input name="original_title_native" placeholder="Ex.: 爱情有烟火"></label><label class="detail-field"><span>Título original romanizado (Pinyin / Rōmaji / RR)</span><input name="original_title_romanized" placeholder="Ex.: Ai Qing You Yan Huo"></label><label class="detail-field"><span>Título alternativo em português</span><input name="title_pt2"></label><label class="detail-field"><span>Ano</span><input name="year" type="number" min="1900" max="2100" placeholder="Ano de lançamento"></label><label class="detail-field"><span>País / origem</span><input name="country" placeholder="Ex.: China"></label><label class="detail-field" id="new-item-episodes-wrap"><span>Total de episódios</span><input name="episodes" type="number" min="1"></label><label class="detail-field" id="new-item-chapters-wrap" hidden><span>Total de capítulos</span><input name="chapters" type="number" min="1"></label><label class="detail-field"><span>Elenco / autor</span><input name="cast" placeholder="Separe os nomes por vírgula"></label><label class="detail-field"><span>URL do cartaz / capa</span><input name="cover" type="url" placeholder="https://..."></label><label class="detail-field"><span>Status inicial</span><select name="status"><option value="planned">Quero acompanhar</option><option value="watching">Em andamento</option><option value="completed">Concluído</option></select></label><label class="detail-field"><span>Favorito</span><select name="favorite"><option value="">Sem favoritos</option><option value="favorite">Amei</option><option value="loved">Adorei</option><option value="liked">Gostei</option><option value="dropped">Dropados</option></select></label></div><label class="detail-field add-item-summary"><span>Resumo</span><textarea name="summary" rows="3" placeholder="Uma breve sinopse (opcional)"></textarea></label><div class="add-item-actions"><button type="button" class="add-item-cancel">Cancelar</button><button type="submit" class="add-item-save">Salvar obra</button></div></form></div></div>'}
function closeAddItem(){document.body.classList.remove("adding-item");$("detail-modal").hidden=true;document.body.classList.remove("detail-open");$("detail-content").innerHTML="";$("detail-edit-toggle").classList.remove("active");window.__mioruneCurrentItem=null}
$("add-item-toggle").addEventListener("click",()=>{closeAddItem();$("detail-content").innerHTML=addItemMarkup();document.body.classList.add("adding-item","detail-open");$("detail-modal").hidden=false;$("detail-edit-toggle").hidden=true;$("detail-content").querySelector('[name="title"]').focus()});
$("detail-content").addEventListener("change",event=>{if(event.target.id!=="new-item-kind")return;const web=event.target.value==="webtoon",anim=event.target.value==="animation";$("new-item-subtype-wrap").hidden=!web;$("new-item-animation-wrap").hidden=!anim;$("new-item-episodes-wrap").hidden=web;$("new-item-chapters-wrap").hidden=!web});
$("detail-content").addEventListener("click",event=>{if(event.target.closest(".add-item-cancel"))closeAddItem()});
$("detail-content").addEventListener("submit",event=>{if(event.target.id!=="add-item-form")return;event.preventDefault();const form=event.target,data=new FormData(form),kind=data.get("kind"),title=String(data.get("title")||"").trim();if(!title){form.querySelector('[name="title"]').focus();return}if(state.items.some(x=>x.title.toLocaleLowerCase("pt-BR")===title.toLocaleLowerCase("pt-BR"))){$("load-message").textContent="Essa obra já parece estar cadastrada na sua lista.";return}const web=kind==="webtoon",anim=kind==="animation",country=String(data.get("country")||"").trim(),id="manual-"+Date.now().toString(36);const item={id,title,title_pt:String(data.get("title_pt")||"").trim(),title_pt2:String(data.get("title_pt2")||"").trim(),original_title_native:String(data.get("original_title_native")||"").trim(),original_title_romanized:String(data.get("original_title_romanized")||"").trim(),country:country||null,year:data.get("year")?Number(data.get("year")):null,episodes:web?null:(data.get("episodes")?Number(data.get("episodes")):null),chapters:web?(data.get("chapters")?Number(data.get("chapters")):null):null,cast:web?[]:String(data.get("cast")||"").split(",").map(v=>v.trim()).filter(Boolean),author:web?String(data.get("cast")||"").trim():"",watched_year:null,status:String(data.get("status")||"planned"),list:"library",cover:String(data.get("cover")||"").trim(),rating:null,format:web?String(data.get("subtype")||"manhwa"):anim?String(data.get("animationType")||"anime"):"drama",summary:String(data.get("summary")||"").trim()};if(!web&&!anim&&country==="South Korea")item.category="kdrama";else if(!web&&!anim&&country==="China")item.category="cdrama";const added=readAddedItems();added.push(item);try{localStorage.setItem(ADDED_ITEMS_KEY,JSON.stringify(added));if(data.get("favorite")){const favorites=readFavorites();favorites[progressId(item)]=String(data.get("favorite"));localStorage.setItem(FAVORITE_KEY,JSON.stringify(favorites));if(data.get("favorite")==="dropped"){const statuses=readStatuses();statuses[progressId(item)]="dropped";localStorage.setItem(STATUS_KEY,JSON.stringify(statuses))}}state.items.push(item);closeAddItem();render();$("load-message").textContent="Obra adicionada. Preparando sincronização…";syncToGitHub()}catch(error){$("load-message").textContent="Não foi possível salvar a nova obra neste navegador."}});

$("drama-grid").addEventListener("click",event=>{
 if(event.target.closest("select,input,textarea,label,a"))return;
 const card=event.target.closest(".drama-card[data-detail-id]");if(!card)return;
 const item=state.items.find(x=>x.id===card.dataset.detailId);if(!item)return;
 window.__mioruneCurrentItem=item;const cast=(item.cast||[]).join(", ");
 const poster=item.cover?'<div class="detail-poster"><img src="'+escapeHtml(item.cover)+'" alt="Cartaz de '+escapeHtml(item.title)+'" loading="eager" decoding="async"></div>':'<div class="detail-poster detail-poster-empty"><span>'+escapeHtml(item.title)+'</span></div>';
 const facts=[item.year,item.country,item.episodes?item.episodes+" episódios":null].filter(Boolean).map(escapeHtml).join(" · ");
 $("detail-content").innerHTML='<div class="detail-layout">'+poster+'<div class="detail-copy"><p class="eyebrow">DETALHES DA OBRA</p><h2>'+escapeHtml(item.title)+'</h2>'+([item.title_pt,item.title_pt2].filter(Boolean).length?'<p class="detail-subtitle">'+[item.title_pt,item.title_pt2].filter(Boolean).map(escapeHtml).join(" · ")+"</p>":"")+(item.original_title_native||item.original_title_romanized?'<p class="detail-original-title"><strong>Título original</strong><br>'+escapeHtml(item.original_title_native||"Não informado")+(item.original_title_romanized?'<br><span>'+escapeHtml(item.original_title_romanized)+"</span>":"")+"</p>":"")+'<p class="detail-facts">'+facts+'</p><p class="detail-cast"><strong>Elenco principal</strong><br>'+escapeHtml(cast||"Não informado")+'</p><div class="detail-summary"><h3>Resumo</h3><p>'+escapeHtml(item.summary||"Resumo ainda não cadastrado para esta obra.")+'</p></div><section class="detail-editors" aria-label="Editar obra"><h3>Minha organização</h3>'+(isEpisodeBased(item)?'<label class="detail-field detail-episode-field"><span>'+(effectiveStatus(item)==="completed"?"Episódios concluídos":"Episódio atual")+'</span><input class="detail-episode-input" type="number" min="0" '+(item.episodes?'max="'+Number(item.episodes)+'"':"")+' step="1" inputmode="numeric" data-progress-id="'+escapeHtml(progressId(item))+'" value="'+escapeHtml(progressValue(item))+'" placeholder="—" aria-label="Progresso de '+escapeHtml(item.title)+'"></label>':"")+(isWebtoon(item)?chapterEditorMarkup(item):"")+'<label class="detail-field"><span>Status</span><select class="status-select" data-status-id="'+escapeHtml(progressId(item))+'" aria-label="Status de '+escapeHtml(item.title)+'"><option value="planned" '+(effectiveStatus(item)==="planned"?"selected":"")+' >Quero acompanhar</option><option value="watching" '+(effectiveStatus(item)==="watching"?"selected":"")+' >'+(isWebtoon(item)?"Lendo":"Assistindo")+'</option><option value="completed" '+(effectiveStatus(item)==="completed"?"selected":"")+' >Concluído</option></select></label><label class="detail-field"><span>Favorito</span><select class="favorite-select" data-favorite-id="'+escapeHtml(progressId(item))+'" aria-label="Favorito de '+escapeHtml(item.title)+'"><option value="favorite" '+(effectiveFavorite(item)==="favorite"?"selected":"")+' >Amei</option><option value="loved" '+(effectiveFavorite(item)==="loved"?"selected":"")+' >Adorei</option><option value="liked" '+(effectiveFavorite(item)==="liked"?"selected":"")+' >Gostei</option><option value="dropped" '+(effectiveFavorite(item)==="dropped"?"selected":"")+' >Dropados</option><option value="" '+(!effectiveFavorite(item)?"selected":"")+' >Sem favoritos</option></select></label></section></div></div>';
 $("detail-modal").hidden=false;document.body.classList.add("detail-open");$("detail-close").focus();
});

function detailEditMarkup(item){
 const castValue=Array.isArray(item.cast)?item.cast.join(", "):(item.author||"");
 const fields=[["title","Título principal",item.title,"text"],["title_pt","Título em português",item.title_pt||"","text"],["title_pt2","Título alternativo em português",item.title_pt2||"","text"],["original_title_native","Título original (idioma nativo)",item.original_title_native||"","text"],["original_title_romanized","Título original romanizado (Pinyin / Rōmaji / RR)",item.original_title_romanized||"","text"],["year","Ano",item.year??"","number"],["country","País / origem",item.country||"","text"],["episodes","Total de episódios",item.episodes??"","number"],["chapters","Total de capítulos",item.chapters??"","number"],["cast","Elenco / autor",castValue,"text"],["cover","URL da capa",item.cover||"","url"]];
 return '<form class="detail-manual-editor" id="detail-manual-editor"><h3>Editar informações da obra</h3><div class="detail-manual-grid">'+fields.map(([name,label,value,type])=>'<label class="detail-field"><span>'+label+'</span><input type="'+type+'" name="'+name+'" value="'+escapeHtml(value)+'" '+(type==="number"?'min="0" step="1"':'')+'></label>').join("")+'</div><label class="detail-field detail-summary-editor"><span>Resumo</span><textarea name="summary" rows="4">'+escapeHtml(item.summary||"")+'</textarea></label><div class="detail-manual-actions"><button type="button" class="detail-cancel-edit">Cancelar</button><button type="submit" class="detail-save-edit">Salvar alterações</button></div></form>';
}
$("detail-edit-toggle").onclick=()=>{
 const button=$("detail-edit-toggle");
 const content=$("detail-content");
 const copy=content&&content.querySelector(".detail-copy");
 const item=window.__mioruneCurrentItem;
 if(!copy||!item){console.warn("Miorune: obra ou painel de edição não encontrado.");return;}
 const existing=copy.querySelector(".detail-manual-editor");
 if(existing){existing.remove();button.classList.remove("active");button.setAttribute("aria-expanded","false");return;}
 copy.insertAdjacentHTML("beforeend",detailEditMarkup(item));
 button.classList.add("active");
 button.setAttribute("aria-expanded","true");
 const editor=copy.querySelector(".detail-manual-editor");
 if(editor){editor.scrollIntoView({behavior:"smooth",block:"nearest"});editor.querySelector("input")?.focus();}
};
$("detail-content").addEventListener("click",event=>{
 if(event.target.closest(".detail-cancel-edit")){document.querySelector(".detail-manual-editor")?.remove();$("detail-edit-toggle").classList.remove("active");}
});
$("detail-content").addEventListener("submit",event=>{
 if(event.target.id!=="detail-manual-editor")return;
 event.preventDefault();
 const form=event.target,item=window.__mioruneCurrentItem;if(!item)return;
 const data=new FormData(form),edits=readItemEdits(),updated={...item};
 for(const key of ["title","title_pt","title_pt2","original_title_native","original_title_romanized","country","cover","summary"])updated[key]=String(data.get(key)||"").trim();
 for(const key of ["year","episodes","chapters"]){const value=String(data.get(key)||"").trim();updated[key]=value===""?"":Number(value);}
 const cast=String(data.get("cast")||"").split(",").map(v=>v.trim()).filter(Boolean);
 if(["manga","manhwa","manhua"].includes(updated.format))updated.author=cast.join(", ");else updated.cast=cast;
 edits[item.id]={...edits[item.id],...updated};
 try{localStorage.setItem(ITEM_EDITS_KEY,JSON.stringify(edits));const index=state.items.findIndex(x=>x.id===item.id);if(index>=0)state.items[index]=updated;render();closeDetail();$("load-message").textContent="Informações atualizadas. Preparando sincronização…";syncToGitHub();}
 catch(error){$("load-message").textContent="Não foi possível salvar as alterações neste navegador.";}
});

function closeDetail(){if(document.body.classList.contains("adding-item")){closeAddItem();return}$("detail-modal").hidden=true;document.body.classList.remove("detail-open");$("detail-content").innerHTML="";$("detail-edit-toggle").classList.remove("active");window.__mioruneCurrentItem=null;}
$("detail-close").addEventListener("click",closeDetail);
$("detail-modal").addEventListener("click",event=>{if(event.target===$("detail-modal"))closeDetail();});
document.addEventListener("keydown",event=>{if(event.key==="Escape"&&!$("detail-modal").hidden)closeDetail();});
document.querySelectorAll(".format-tabs [data-view]").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".format-tabs [data-view]").forEach(t=>t.classList.remove("active"));b.classList.add("active");state.view=b.dataset.view;state.subview="all";updateSubcategories();render()}));
document.querySelectorAll(".subcategory-tabs [data-subview]").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".subcategory-tabs [data-subview]").forEach(t=>t.classList.remove("active"));b.classList.add("active");state.subview=b.dataset.subview;render()}));
$("format-filter").addEventListener("change",e=>{state.format=e.target.value;render()});$("search-input").addEventListener("input",e=>{state.search=e.target.value;render()});$("country-filter").addEventListener("change",e=>{state.country=e.target.value;render()});$("status-filter").addEventListener("change",e=>{state.status=e.target.value;render()});$("favorite-filter").addEventListener("change",()=>render());$("sort-filter").addEventListener("change",e=>{state.sort=e.target.value;render()});$("current-year").textContent=new Date().getFullYear();
async function loadItems(){try{const paths=["dramas","quadrinhos","animacoes"];const datasets=await Promise.all(paths.map(async name=>{const r=await fetch("./data/"+name+".json",{cache:"no-store"});if(!r.ok)throw Error("Falha ao carregar "+name+".json");const d=await r.json();return Array.isArray(d.items)?d.items:[]}));const rawItems=datasets.flat();const edits=readItemEdits(),added=readAddedItems();state.items=[...rawItems,...added.filter(a=>!rawItems.some(x=>x.id===a.id))].map(x=>({...x,...(edits[x.id]||{})}));$("load-message").textContent="";updateSubcategories();render()}catch(e){$("load-message").textContent="Não foi possível carregar suas coleções. Atualize a página ou tente novamente mais tarde.";console.error(e)}}loadItems();