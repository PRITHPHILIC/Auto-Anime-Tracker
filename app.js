const KEY="anitrack.v1";
let db=load(),filter="all",activeId=null;
const $=id=>document.getElementById(id);
function load(){try{return JSON.parse(localStorage.getItem(KEY))||{anime:[],episodes:[]}}catch{return{anime:[],episodes:[]}}}
function save(){localStorage.setItem(KEY,JSON.stringify(db));render()}
function uid(){return crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2)}
function episodesFor(id){return db.episodes.filter(e=>e.animeId===id)}
function seasonTotal(a){return a.seasons.reduce((n,s)=>n+(s.released||0),0)}
function seasonWatched(a){return episodesFor(a.id).length}
function statusLabel(s){return ({watching:"Watching",planning:"Planning",completed:"Completed",paused:"Paused",dropped:"Dropped"})[s]||s}
function render(){
 const q=$("search").value.toLowerCase(),items=db.anime.filter(a=>(filter==="all"||a.status===filter)&&(a.title+" "+(a.aliases||[]).join(" ")).toLowerCase().includes(q));
 $("animeCount").textContent=db.anime.length;$("episodeCount").textContent=db.episodes.length;$("completedCount").textContent=db.anime.filter(a=>a.status==="completed").length;
 $("library").innerHTML=items.map(a=>{let total=seasonTotal(a),watched=seasonWatched(a),pct=total?Math.min(100,watched/total*100):0;return `<article class="animecard"><div class="poster">${esc(a.title.slice(0,1).toUpperCase())}</div><div class="cardinfo"><h3>${esc(a.title)}</h3><div class="meta">${statusLabel(a.status)} · ${a.seasons.length} season(s)</div><div class="progressline"><span style="width:${pct}%"></span></div><div class="cardfoot"><span>${watched}/${total||"?"} episodes</span><span>${Math.round(pct)}%</span></div></div><button class="openbtn" data-open="${a.id}">›</button></article>`}).join("");
 $("empty").style.display=items.length?"none":"block";$("library").style.display=items.length?"grid":"none";
 document.querySelectorAll("[data-open]").forEach(b=>b.onclick=()=>showDetail(b.dataset.open));
}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function openForm(a=null){
 $("animeForm").reset();$("animeId").value=a?.id||"";$("formTitle").textContent=a?"Edit anime":"Add anime";$("title").value=a?.title||"";$("aliases").value=(a?.aliases||[]).join(", ");$("status").value=a?.status||"watching";$("seasonCount").value=a?.seasons.length||1;buildSeasonInputs(a?.seasons||[{number:1,watched:0,released:12}]);$("animeDialog").showModal();
}
function buildSeasonInputs(seasons){let n=Math.max(1,Math.min(30,Number($("seasonCount").value)||1));$("seasonInputs").innerHTML=Array.from({length:n},(_,i)=>{let s=seasons[i]||{number:i+1,watched:0,released:12};return `<div class="seasonedit"><b>Season ${i+1}</b><div class="twocol"><label>Released episodes<input type="number" min="0" max="999" data-rel="${i}" value="${s.released??""}" placeholder="Unknown"></label><label>Initially watched<input type="number" min="0" max="999" data-wat="${i}" value="${s.watched||0}"></label></div></div>`}).join("")}
$("seasonCount").oninput=()=>buildSeasonInputs([]);
$("addBtn").onclick=$("emptyAdd").onclick=()=>openForm();
$("animeForm").onsubmit=e=>{e.preventDefault();let id=$("animeId").value||uid(),old=db.anime.find(a=>a.id===id),n=Number($("seasonCount").value),seasons=[];for(let i=0;i<n;i++){let released=document.querySelector(`[data-rel="${i}"]`).value,watched=Number(document.querySelector(`[data-wat="${i}"]`).value)||0;seasons.push({number:i+1,released:released===""?null:Number(released)});for(let ep=1;ep<=watched;ep++)if(!db.episodes.some(x=>x.animeId===id&&x.season===i+1&&x.episode===ep))db.episodes.push({animeId:id,season:i+1,episode:ep,watchedAt:Date.now(),source:"manual"});}
let a={id,title:$("title").value.trim(),aliases:$("aliases").value.split(",").map(x=>x.trim()).filter(Boolean),status:$("status").value,seasons};if(old)db.anime=db.anime.map(x=>x.id===id?a:x);else db.anime.unshift(a);$("animeDialog").close();save()};
function showDetail(id){activeId=id;let a=db.anime.find(x=>x.id===id);if(!a)return;$("detailTitle").textContent=a.title;let total=seasonTotal(a),watched=seasonWatched(a);$("detailBody").innerHTML=`<p class="muted">${statusLabel(a.status)} · ${watched}/${total||"?"} episodes watched</p>`+a.seasons.map(s=>{let done=episodesFor(a.id).filter(e=>e.season===s.number).map(e=>e.episode);let count=s.released??Math.max(12,...done);return `<div class="episodegroup"><h3>Season ${s.number} <span class="muted">${done.length}/${s.released??"?"}</span></h3><div class="epgrid">${Array.from({length:Math.min(count,100)},(_,i)=>`<button class="ep ${done.includes(i+1)?"watched":""}" data-ep="${s.number}:${i+1}">${i+1}</button>`).join("")}</div><p class="tiny muted">Tap an episode to toggle watched status. For unknown episode counts, edit the season's released total.</p></div>`}).join("");$("detailBody").querySelectorAll("[data-ep]").forEach(b=>b.onclick=()=>toggleEpisode(id,...b.dataset.ep.split(":").map(Number)));$("detailDialog").showModal()}
function toggleEpisode(id,season,episode){let i=db.episodes.findIndex(e=>e.animeId===id&&e.season===season&&e.episode===episode);if(i>=0)db.episodes.splice(i,1);else db.episodes.push({animeId:id,season,episode,watchedAt:Date.now(),source:"manual"});save();showDetail(id)}
$("editAnime").onclick=()=>{let a=db.anime.find(x=>x.id===activeId);$("detailDialog").close();openForm(a)};
$("deleteAnime").onclick=()=>{if(confirm("Delete this anime and its episode history?")){db.anime=db.anime.filter(a=>a.id!==activeId);db.episodes=db.episodes.filter(e=>e.animeId!==activeId);$("detailDialog").close();save()}};
document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>b.closest("dialog").close());
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{filter=b.dataset.filter;document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x===b));render()});
$("search").oninput=render;
function exportBackup(){let blob=new Blob([JSON.stringify({...db,exportedAt:new Date().toISOString(),app:"AniTrack"},null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="anitrack-backup.json";a.click();URL.revokeObjectURL(url)}
$("backupBtn").onclick=$("exportSettings").onclick=exportBackup;
$("importBtn").onclick=()=> $("importDialog").showModal();
$("fileInput").onchange=async e=>{let f=e.target.files[0];if(!f)return;try{let x=JSON.parse(await f.text());if(!Array.isArray(x.anime)||!Array.isArray(x.episodes))throw Error("Invalid AniTrack backup");for(let a of x.anime){let i=db.anime.findIndex(y=>y.id===a.id);if(i<0)db.anime.push(a);else db.anime[i]=a}for(let ep of x.episodes)if(!db.episodes.some(y=>y.animeId===ep.animeId&&y.season===ep.season&&y.episode===ep.episode))db.episodes.push(ep);$("importDialog").close();save();alert("Backup imported.")}catch(err){alert("Could not import: "+err.message)}e.target.value=""};
$("historyNav").onclick=()=>{let recent=[...db.episodes].sort((a,b)=>b.watchedAt-a.watchedAt).slice(0,50);$("historyBody").innerHTML=recent.length?recent.map(e=>{let a=db.anime.find(x=>x.id===e.animeId);return `<div class="activity"><b>${esc(a?.title||"Unknown anime")}</b><small>Season ${e.season}, Episode ${e.episode} · ${new Date(e.watchedAt).toLocaleString()}</small></div>`}).join(""):"<p class='muted'>No watched episodes yet.</p>";$("historyDialog").showModal()};
$("settingsNav").onclick=()=>$("settingsDialog").showModal();
$("clearData").onclick=()=>{if(confirm("Permanently delete all AniTrack data stored on this device?")){db={anime:[],episodes:[]};save();$("settingsDialog").close()}};
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
render();
