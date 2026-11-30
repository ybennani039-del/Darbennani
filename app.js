(() => {
"use strict";
const CFG = window.DB_CONFIG || {};
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* ---------------- DATA ---------------- */
const OPTIONS = {
  event:   ["Mariage","Fiançailles","Henné","Réception privée","Entreprise","Ftour Ramadan"],
  service: ["Service à l'assiette","Buffet","Cocktail dînatoire"],
  table:   [{id:"ronde",label:"Ronde (8–10)"},{id:"imperiale",label:"Impériale"}],
  linen: [
    {id:"bordeaux",label:"Bordeaux",c:"#5a1e2b",d:"#3a0f18"},
    {id:"blush",label:"Rose poudré",c:"#f4c9c6",d:"#e2a9a7"},
    {id:"ivoire",label:"Ivoire",c:"#f6efe4",d:"#e5d9c6"},
    {id:"blanc",label:"Blanc",c:"#ffffff",d:"#e8e8e8"},
    {id:"lin",label:"Lin naturel",c:"#d9c8ad",d:"#bfa984"},
    {id:"emeraude",label:"Émeraude",c:"#1f4d3f",d:"#123328"}
  ],
  plate: [
    {id:"or",label:"Or",c:"#c9a36b",in:"#fffaf0"},
    {id:"blanc",label:"Blanc liseré or",c:"#f5e6c8",in:"#ffffff"},
    {id:"argent",label:"Argent",c:"#bfc3c7",in:"#ffffff"},
    {id:"ambre",label:"Verre ambré",c:"#c98a3b",in:"#fff6ea"},
    {id:"poterie",label:"Poterie",c:"#a8643f",in:"#efe0cc"}
  ],
  center: [
    {id:"fleurs",label:"Fleurs & pivoines"},{id:"chandeliers",label:"Chandeliers"},
    {id:"lanternes",label:"Lanternes ciselées"},{id:"bougies",label:"Bougies"},{id:"verdure",label:"Verdure & olivier"}
  ],
  chair: [
    {id:"napoleon",label:"Napoléon dorée",c:"#c9a36b"},{id:"chiavari",label:"Transparente",c:"rgba(255,255,255,.55)"},
    {id:"velours",label:"Velours bordeaux",c:"#6b2433"},{id:"bois",label:"Bois beldi",c:"#8a5a3b"}
  ]
};
const THEMES = [
  {id:"royal",name:"Royal Bordeaux",sub:"Or, velours, chandeliers",set:{linen:"bordeaux",plate:"or",center:"chandeliers",chair:"napoleon"}},
  {id:"blush",name:"Blush Romance",sub:"Rose, pivoines, blanc",set:{linen:"blush",plate:"blanc",center:"fleurs",chair:"chiavari"}},
  {id:"andalou",name:"Andalou",sub:"Ivoire, lanternes, ambre",set:{linen:"ivoire",plate:"ambre",center:"lanternes",chair:"napoleon"}},
  {id:"epure",name:"Moderne épuré",sub:"Blanc, verdure, argent",set:{linen:"blanc",plate:"argent",center:"verdure",chair:"chiavari"}},
  {id:"beldi",name:"Beldi chic",sub:"Lin, poterie, bougies",set:{linen:"lin",plate:"poterie",center:"bougies",chair:"bois"}},
  {id:"jardin",name:"Jardin émeraude",sub:"Vert profond, or, fleurs",set:{linen:"emeraude",plate:"or",center:"fleurs",chair:"velours"}}
];
// Example menu shown on every card template (the real menu is built with the client).
const EXAMPLE_MENU = [
  ["Entrée", [["Salades Variées","Assortiment gourmand : foie, potiron, poivrons grillés, sélection de fromages & charcuteries fines et salade vietnamienne."]]],
  ["Plats", [["Pastilla aux Fruits de Mer","Délicate pastilla croustillante au poisson finement assaisonné."],["Poulet aux Olives","Poulet tendre mijoté dans une sauce onctueuse aux olives et aux épices traditionnelles."]]],
  ["Desserts", [["Fruits de Saison Sélectionnés",""],["Tarte Glacée Pralinée","Alliance gourmande de douceur pralinée, de fraîcheur et de finesse."]]]
];
// g: catégorie ; img + mode (dark = texte clair, light = texte foncé) pour les tableaux peints
const CARD_STYLES = [
  {id:"cygnes",label:"Lac des cygnes",g:"Tableaux"},
  {id:"riad",label:"Riad au crépuscule",g:"Maroc",img:"riad",mode:"dark"},
  {id:"andalou",label:"Jardin andalou",g:"Maroc",img:"andalou",mode:"light"},
  {id:"fes",label:"Fès au couchant",g:"Maroc",img:"fes",mode:"light"},
  {id:"desert",label:"Désert sous la lune",g:"Maroc",img:"desert",mode:"dark"},
  {id:"pivoines",label:"Pivoines",g:"Fleurs",img:"pivoines",mode:"dark"},
  {id:"roses",label:"Roses anciennes",g:"Fleurs",img:"roses",mode:"light"},
  {id:"oranger",label:"Fleur d'oranger",g:"Fleurs",img:"oranger",mode:"light"},
  {id:"jardins",label:"Jardins à la française",g:"Tableaux",img:"jardins",mode:"light"},
  {id:"chateau",label:"Lac et château",g:"Tableaux",img:"chateau",mode:"light"},
  {id:"mer",label:"Mer au clair de lune",g:"Tableaux",img:"mer",mode:"dark"},
  {id:"foret",label:"Forêt dorée",g:"Tableaux",img:"foret",mode:"light"},
  {id:"aquarelle-fleurs",label:"Aquarelle fleurie",g:"Aquarelle",img:"aquarelle",mode:"light"},
  {id:"aquarelle",label:"Aquarelle rose",g:"Aquarelle"},
  {id:"romance",label:"Romance",g:"Classiques"},{id:"royal",label:"Royal or",g:"Classiques"},{id:"arche",label:"Arche",g:"Classiques"},
  {id:"zellige",label:"Zellige",g:"Classiques"},{id:"botanique",label:"Botanique",g:"Classiques"},{id:"nuit",label:"Nuit étoilée",g:"Classiques"},{id:"epure",label:"Épuré",g:"Classiques"}
];
const CARD_GROUPS = ["Tous","Tableaux","Maroc","Fleurs","Aquarelle","Classiques"];
let cardGroup = "Tous";

const PHOTOS = [
  ["jardin","Mariage en plein air"],["service","Service en tenue"],["table-roses","Table royale"],["pastilla","Pastilla aux fruits de mer"],
  ["salle-table","Réception en salle"],["assiette-menu","Menu personnalisé"],["verres-ambre","Mise en place ambrée"],
  ["pastilla-assiette","Service à l'assiette"],["table-bougies","Table aux bougies"],["buffet","Buffet chaud"]
];

/* ---------------- STATE ---------------- */
const DEFAULT = {
  step:0, event:"Mariage", service:"Service à l'assiette", table:"ronde", theme:"royal",
  linen:"bordeaux", plate:"or", center:"chandeliers", chair:"napoleon",
  card:"cygnes", names:"", sub:"", date:"", guests:"", city:""
};
const KEY = "db-atelier-v3";
let S;
try { S = Object.assign(structuredClone(DEFAULT), JSON.parse(localStorage.getItem(KEY) || "{}")); } catch { S = structuredClone(DEFAULT); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const find = (list, id) => list.find(o => o.id === id) || list[0];

/* ---------------- CONTROLS ---------------- */
function chips(group, items) {
  const box = $(`.chips[data-group="${group}"]`);
  box.innerHTML = items.map(o => { const id = o.id ?? o, label = o.label ?? o;
    return `<button type="button" class="chip" data-v="${esc(id)}" aria-pressed="${S[group]===id}">${esc(label)}</button>`; }).join("");
  box.addEventListener("click", e => { const b = e.target.closest(".chip"); if (!b) return;
    S[group] = b.dataset.v; if (["center","chair"].includes(group)) S.theme = ""; syncPressed(); update(); });
}
function swatches(group, items) {
  const box = $(`.swatches[data-group="${group}"]`);
  box.innerHTML = items.map(o => `<button type="button" class="swatch" data-v="${o.id}" aria-pressed="${S[group]===o.id}"><i style="background:${o.c}${o.in?`;box-shadow:inset 0 0 0 7px ${o.c},inset 0 0 0 30px ${o.in}`:""}"></i>${esc(o.label)}</button>`).join("");
  box.addEventListener("click", e => { const b = e.target.closest(".swatch"); if (!b) return; S[group] = b.dataset.v; S.theme = ""; syncPressed(); update(); });
}
function syncPressed() {
  $$("[data-group]").forEach(box => { const g = box.dataset.group; $$("[data-v]", box).forEach(b => b.setAttribute("aria-pressed", String(S[g] === b.dataset.v))); });
  $$(".theme").forEach(b => b.setAttribute("aria-pressed", String(S.theme === b.dataset.t)));
  $$(".cs").forEach(b => b.setAttribute("aria-pressed", String(S.card === b.dataset.c)));
}
function buildThemes() {
  $("#themes").innerHTML = THEMES.map(t => {
    const l = find(OPTIONS.linen,t.set.linen), p = find(OPTIONS.plate,t.set.plate), c = find(OPTIONS.chair,t.set.chair);
    return `<button type="button" class="theme" data-t="${t.id}" aria-pressed="${S.theme===t.id}">
      <span class="theme__sw"><i style="background:${l.c}"></i><i style="background:${p.c}"></i><i style="background:${c.id==="chiavari"?"#e9eef2":c.c}"></i></span>
      <b>${t.name}</b><small>${t.sub}</small></button>`; }).join("");
  $("#themes").addEventListener("click", e => { const b = e.target.closest(".theme"); if (!b) return;
    const t = find(THEMES, b.dataset.t); Object.assign(S, t.set, {theme:t.id}); syncPressed(); update(); setView("table"); });
}

function buildCardStyles() {
  const box = $("#cardStyles");
  box.insertAdjacentHTML("beforebegin", `<div class="chips cs-filter" role="group" aria-label="Catégories">${CARD_GROUPS.map(g=>`<button type="button" class="chip" data-g="${g}" aria-pressed="${g===cardGroup}">${g}</button>`).join("")}</div>`);
  box.innerHTML = CARD_STYLES.map(c => `<button type="button" class="cs" data-c="${c.id}" data-g="${c.g}" aria-pressed="${S.card===c.id}"><span class="cs__mini"></span>${c.label}</button>`).join("");
  box.addEventListener("click", e => { const b = e.target.closest(".cs"); if (!b) return; S.card = b.dataset.c; syncPressed(); update(); setView("card"); });
  $(".cs-filter").addEventListener("click", e => { const b = e.target.closest("[data-g]"); if (!b) return; cardGroup = b.dataset.g;
    $$(".cs-filter .chip").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    $$(".cs", box).forEach(c => c.hidden = cardGroup !== "Tous" && c.dataset.g !== cardGroup); markThumbs(); drawCard(); });
}

/* ---------------- TABLE SVG ---------------- */
const NS = "http://www.w3.org/2000/svg";
function centerpiece(kind, x, y, s = 1) {
  const g = [];
  if (kind === "fleurs") {
    const pinks = ["#f7b6bb","#f39aa5","#fbd3d3","#e98494","#fff1ef"];
    for (let i = 0; i < 6; i++) { const a = i*60*Math.PI/180; g.push(`<ellipse cx="${x+Math.cos(a)*34*s}" cy="${y+Math.sin(a)*34*s}" rx="${14*s}" ry="${7*s}" fill="#5f7d55" transform="rotate(${i*60} ${x+Math.cos(a)*34*s} ${y+Math.sin(a)*34*s})"/>`); }
    [[0,0,20],[-22,-12,14],[22,-10,15],[-14,20,13],[18,18,14],[0,-26,11],[-28,8,10],[28,6,10]].forEach(([dx,dy,r],i) => {
      const cx=x+dx*s, cy=y+dy*s, c=pinks[i%5];
      g.push(`<circle cx="${cx}" cy="${cy}" r="${r*s}" fill="${c}"/><circle cx="${cx}" cy="${cy}" r="${r*s*.62}" fill="none" stroke="rgba(150,40,60,.25)" stroke-width="1.2"/><circle cx="${cx}" cy="${cy}" r="${r*s*.28}" fill="rgba(150,40,60,.3)"/>`);
    });
  } else if (kind === "chandeliers") {
    g.push(`<circle cx="${x}" cy="${y}" r="${46*s}" fill="none" stroke="#d8b77c" stroke-width="2"/>`);
    for (let i = 0; i < 6; i++) { const a = i*Math.PI/3, ex=x+Math.cos(a)*46*s, ey=y+Math.sin(a)*46*s;
      g.push(`<line x1="${x}" y1="${y}" x2="${ex}" y2="${ey}" stroke="#d8b77c" stroke-width="2.5"/><circle cx="${ex}" cy="${ey}" r="${9*s}" fill="url(#glow)"/><circle cx="${ex}" cy="${ey}" r="${4.5*s}" fill="#fff8e6" stroke="#c9a36b"/>`); }
    g.push(`<circle cx="${x}" cy="${y}" r="${14*s}" fill="#c9a36b"/><circle cx="${x}" cy="${y}" r="${6*s}" fill="#fff8e6"/>`);
  } else if (kind === "lanternes") {
    [[0,0,26],[-38,22,16],[38,-20,16],[30,30,12],[-30,-28,12]].forEach(([dx,dy,r]) => {
      const cx=x+dx*s, cy=y+dy*s, R=r*s, pts=[...Array(8)].map((_,i)=>{const a=(i*45+22.5)*Math.PI/180;return `${cx+Math.cos(a)*R},${cy+Math.sin(a)*R}`}).join(" ");
      g.push(`<circle cx="${cx}" cy="${cy}" r="${R*1.6}" fill="url(#glow)"/><polygon points="${pts}" fill="#b8874a" stroke="#f0d49c" stroke-width="1.5"/><circle cx="${cx}" cy="${cy}" r="${R*.45}" fill="#fff3d6"/>`);
      for (let i=0;i<8;i++){const a=i*Math.PI/4;g.push(`<circle cx="${cx+Math.cos(a)*R*.72}" cy="${cy+Math.sin(a)*R*.72}" r="${1.8*s}" fill="#ffe8b8"/>`);}
    });
  } else if (kind === "bougies") {
    [[0,0,12],[-30,-14,9],[28,-18,10],[-22,22,8],[26,20,9],[0,-34,7],[2,32,7]].forEach(([dx,dy,r]) => {
      const cx=x+dx*s, cy=y+dy*s;
      g.push(`<circle cx="${cx}" cy="${cy}" r="${r*2.4*s}" fill="url(#glow)"/><circle cx="${cx}" cy="${cy}" r="${r*s}" fill="#fbf3e6" stroke="#d9c7a8"/><circle cx="${cx}" cy="${cy}" r="${2.4*s}" fill="#ffb54d"/>`);
    });
    for (let i=0;i<10;i++){const a=i*36*Math.PI/180;g.push(`<ellipse cx="${x+Math.cos(a)*52*s}" cy="${y+Math.sin(a)*52*s}" rx="${9*s}" ry="${3.5*s}" fill="#7c8a5c" transform="rotate(${i*36+90} ${x+Math.cos(a)*52*s} ${y+Math.sin(a)*52*s})"/>`);}
  } else { // verdure
    for (let i=-4;i<=4;i++){ const cx=x+i*13*s;
      g.push(`<ellipse cx="${cx}" cy="${y-9*s}" rx="${11*s}" ry="${4.5*s}" fill="#6f8a5e" transform="rotate(-35 ${cx} ${y-9*s})"/><ellipse cx="${cx+6*s}" cy="${y+9*s}" rx="${11*s}" ry="${4.5*s}" fill="#8aa37a" transform="rotate(35 ${cx+6*s} ${y+9*s})"/>`); }
    g.push(`<path d="M${x-62*s} ${y} Q ${x} ${y-6*s} ${x+62*s} ${y}" stroke="#4d6340" stroke-width="2" fill="none"/>`);
    [-44,0,44].forEach(dx=>g.push(`<circle cx="${x+dx*s}" cy="${y}" r="${5*s}" fill="#fbf3e6" stroke="#d9c7a8"/>`));
  }
  return g.join("");
}
function setting(x, y, rot, plate, linenDark) {
  return `<g transform="translate(${x} ${y}) rotate(${rot})">
    <rect x="-22" y="-8" width="10" height="34" rx="3" fill="${linenDark}" opacity=".55"/>
    <circle r="31" fill="${plate.c}"/><circle r="25" fill="${plate.in}"/><circle r="17" fill="none" stroke="${plate.c}" stroke-width="1" opacity=".7"/>
    <path d="M-12 -3 l10 -8 l10 8 z" fill="${linenDark}" opacity=".35"/>
    <rect x="35" y="-20" width="2.6" height="40" rx="1.3" fill="#d7d2c8"/><rect x="41" y="-20" width="2.6" height="40" rx="1.3" fill="#d7d2c8"/>
    <rect x="-38" y="-20" width="2.6" height="40" rx="1.3" fill="#d7d2c8"/>
    <circle cx="26" cy="-34" r="8" fill="rgba(255,255,255,.45)" stroke="rgba(255,255,255,.8)"/><circle cx="40" cy="-28" r="6" fill="rgba(255,255,255,.35)" stroke="rgba(255,255,255,.75)"/>
  </g>`;
}
function chairSvg(x, y, rot, ch) {
  const stroke = ch.id === "chiavari" ? "rgba(255,255,255,.8)" : "rgba(0,0,0,.25)";
  const back = ch.id === "napoleon" ? `<path d="M-26 -22 Q 0 -34 26 -22" stroke="${ch.c}" stroke-width="6" fill="none" stroke-linecap="round"/>`
    : ch.id === "bois" ? `<rect x="-24" y="-28" width="48" height="7" rx="2" fill="#6d4329"/>`
    : `<rect x="-24" y="-28" width="48" height="8" rx="4" fill="${ch.c}" stroke="${stroke}"/>`;
  return `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="-22" y="-20" width="44" height="40" rx="9" fill="${ch.c}" stroke="${stroke}"/>${back}</g>`;
}
function drawTable() {
  const L = find(OPTIONS.linen,S.linen), P = find(OPTIONS.plate,S.plate), C = find(OPTIONS.chair,S.chair);
  let body = "";
  if (S.table === "ronde") {
    const n = 8;
    for (let i=0;i<n;i++){const a=i*2*Math.PI/n-Math.PI/2;body+=chairSvg(300+Math.cos(a)*238,300+Math.sin(a)*238,i*360/n+90,C);}
    body += `<circle cx="300" cy="300" r="212" fill="${L.d}"/><circle cx="300" cy="300" r="200" fill="url(#cloth)"/>`;
    for (let i=0;i<n;i++){const a=i*2*Math.PI/n-Math.PI/2;body+=setting(300+Math.cos(a)*152,300+Math.sin(a)*152,i*360/n+180,P,L.d);}
    body += centerpiece(S.center,300,300,1.05);
  } else {
    const xs=[140,246,354,460];
    xs.forEach(x=>{body+=chairSvg(x,150,0,C)+chairSvg(x,450,180,C);});
    body += chairSvg(36,300,-90,C)+chairSvg(564,300,90,C);
    body += `<rect x="58" y="172" width="484" height="256" rx="14" fill="${L.d}"/><rect x="66" y="180" width="468" height="240" rx="10" fill="url(#cloth)"/>`;
    xs.forEach(x=>{body+=setting(x,226,180,P,L.d)+setting(x,374,0,P,L.d);});
    body += setting(110,300,90,P,L.d)+setting(490,300,-90,P,L.d);
    [195,300,405].forEach(x=>body+=centerpiece(S.center,x,300,.62));
  }
  $("#tableSvg").innerHTML = `<defs>
    <radialGradient id="cloth" cx="50%" cy="45%" r="65%"><stop offset="0" stop-color="${L.c}"/><stop offset="1" stop-color="${L.d}"/></radialGradient>
    <radialGradient id="glow"><stop offset="0" stop-color="#ffd58a" stop-opacity=".75"/><stop offset="1" stop-color="#ffd58a" stop-opacity="0"/></radialGradient>
  </defs>${body}`;
  const th = S.theme ? find(THEMES,S.theme).name + " · " : "";
  $("#tableCaption").textContent = `${th}Nappe ${L.label.toLowerCase()}, vaisselle ${P.label.toLowerCase()}, ${find(OPTIONS.center,S.center).label.toLowerCase()}`;
  window.__dbTable = {table:S.table, linen:L, plate:P, center:S.center, chair:C};
  document.dispatchEvent(new CustomEvent("db:table", {detail: window.__dbTable}));
}

/* ---------------- MENU CARD ---------------- */
function cardHTML(tpl) {
  const body = EXAMPLE_MENU.map(([t,items]) => `<section><h4>${t}</h4>${items.map(([n,d]) => `<p>${esc(n)}${d ? `<small>${esc(d)}</small>` : ""}</p>`).join("")}</section>`).join("");
  const st = find(CARD_STYLES, tpl);
  const cls = st.img ? `menu-card mc-tab mc-tab--${st.mode}` : `menu-card mc-${tpl}`;
  return {cls, style: st.img ? `--img:url(assets/tableaux/${st.img}.webp)` : "", html:`<div class="mc-names">${esc(S.names || "Vos prénoms")}</div>
    ${S.sub ? `<div class="mc-sub">${esc(S.sub)}</div>` : ""}
    <div class="mc-body">${body}</div><div class="mc-foot">DAR BENNANI</div><div class="mc-wm" aria-hidden="true">${("<span>" + "APERÇU · DAR BENNANI      ".repeat(4) + "</span>").repeat(12)}</div>`};
}
let thumbsDirty = true;
const markThumbs = () => { thumbsDirty = true; };
function drawCard() {
  const main = cardHTML(S.card), el = $("#menuCard"); el.className = main.cls; el.setAttribute("style", main.style); el.innerHTML = main.html;
  if (!thumbsDirty || S.step !== 2) return;
  thumbsDirty = false;
  $$(".cs").forEach(b => { if (b.hidden) return; const box = $(".cs__mini", b), r = cardHTML(b.dataset.c);
    box.innerHTML = `<div class="${r.cls}" style="${r.style}">${r.html}</div>`; const w = box.clientWidth || 80; box.firstChild.style.transform = `scale(${w/360})`; });
}

/* ---------------- RECAP / SEND ---------------- */
function fmtDate(d){ if(!d) return "À définir"; try{ return new Date(d+"T12:00").toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long",year:"numeric"}); }catch{ return d; } }
function summary() {
  const L=find(OPTIONS.linen,S.linen),P=find(OPTIONS.plate,S.plate),C=find(OPTIONS.center,S.center),Ch=find(OPTIONS.chair,S.chair);
  return [
    ["Événement", `${S.event} · ${S.service}`],
    ["Date", fmtDate(S.date)],
    ["Invités", `${S.guests || "À définir"}${S.city ? " · " + S.city : ""}`],
    ["Mise en place", `${S.theme ? find(THEMES,S.theme).name + " — " : ""}table ${S.table}, nappe ${L.label}, vaisselle ${P.label}, ${C.label}, chaises ${Ch.label}`],
    ["Menu", "À composer ensemble lors du rendez-vous"],
    ["Carte de menu", `${find(CARD_STYLES,S.card).label}${S.names ? " · « " + S.names + " »" : ""}`]
  ];
}
function drawRecap(){ $("#recap").innerHTML = summary().map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join(""); }

$("#sendWa").addEventListener("click", () => {
  const name = $("#cName").value.trim(), phone = $("#cPhone").value.trim(), err = $("#formError");
  if (!name || !phone) { err.hidden = false; (!name ? $("#cName") : $("#cPhone")).focus(); return; }
  err.hidden = true;
  const msg = `Bonjour Dar Bennani,\nJe souhaite un devis :\n\n${summary().map(([k,v])=>`• ${k} : ${v}`).join("\n")}\n\nNom : ${name}\nTél : ${phone}${$("#cMsg").value.trim() ? "\nMessage : " + $("#cMsg").value.trim() : ""}`;
  window.open(`https://wa.me/${(CFG.whatsapp || "").replace(/\D/g, "")}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
});
/* preview only: no saving, dragging or copying of the card designs */
const stage = $(".preview-stage"), styles = $("#cardStyles");
[stage, styles].forEach(el => ["contextmenu","dragstart","copy","selectstart"].forEach(ev => el.addEventListener(ev, e => e.preventDefault())));
addEventListener("keydown", e => { if ((e.ctrlKey || e.metaKey) && ["p","s"].includes(e.key.toLowerCase())) e.preventDefault(); });

/* ---------------- STEPS / VIEWS ---------------- */
function setStep(n, scroll) {
  S.step = Math.max(0, Math.min(3, n));
  $(".studio").dataset.step = S.step;
  $$(".pane").forEach(p => p.hidden = +p.dataset.pane !== S.step);
  $$(".steps button").forEach(b => { const i=+b.dataset.step; b.setAttribute("aria-selected", String(i===S.step)); b.classList.toggle("done", i<S.step); });
  $("#progressBar").style.width = `${(S.step+1)*25}%`;
  $("#prev").style.visibility = S.step ? "visible" : "hidden";
  $("#next").hidden = S.step === 3;
  if (S.step === 3) drawRecap();
  if (S.step === 2) markThumbs();
  if (S.step <= 1) setView("table"); else setView("card");
  if (scroll) $(".steps").scrollIntoView({behavior:"smooth",block:"start"});
  save();
}
function setView(v) {
  $$(".preview-tabs button").forEach(b => b.setAttribute("aria-selected", String(b.dataset.view===v)));
  $$("[data-view-pane]").forEach(p => p.hidden = p.dataset.viewPane !== v);
  if (v === "card") requestAnimationFrame(drawCard);
}
$$(".steps button").forEach(b => b.addEventListener("click", () => setStep(+b.dataset.step)));
$("#prev").addEventListener("click", () => setStep(S.step-1, true));
$("#next").addEventListener("click", () => setStep(S.step+1, true));
$$(".preview-tabs button").forEach(b => b.addEventListener("click", () => setView(b.dataset.view)));

const bind = (sel, key, ev="input", fn=v=>v) => { const el=$(sel); if(el.type==="checkbox") el.checked=S[key]; else el.value=S[key]??""; el.addEventListener(ev, () => { S[key] = el.type==="checkbox" ? el.checked : fn(el.value); update(); if(["names","sub"].includes(key)) setView("card"); }); };
bind("#evDate","date"); bind("#evGuests","guests","input",v=>+v||""); bind("#evCity","city");
bind("#cardNames","names"); bind("#cardSub","sub");
["#cardNames","#cardSub"].forEach(s => $(s).addEventListener("input", () => { markThumbs(); clearTimeout(markThumbs.t); markThumbs.t = setTimeout(drawCard, 180); }));
$("#evDate").min = new Date().toISOString().slice(0,10);

function update(){ drawTable(); drawCard(); if(S.step===3) drawRecap(); save(); }

chips("event", OPTIONS.event); chips("service", OPTIONS.service); chips("table", OPTIONS.table);
chips("center", OPTIONS.center); chips("chair", OPTIONS.chair);
swatches("linen", OPTIONS.linen); swatches("plate", OPTIONS.plate);
buildThemes(); buildCardStyles();
update(); setStep(S.step || 0);
addEventListener("resize", () => { markThumbs(); drawCard(); });

/* ---------------- GALLERY ---------------- */
const extra = [...Array(CFG.galleryCount || 0)].map((_,i)=>[`../instagram/${String(i+1).padStart(2,"0")}`,(CFG.galleryLabels||[])[i]||"Réalisation"]);
$("#gallery").innerHTML = [...PHOTOS, ...extra].map(([f,l]) => `<figure class="reveal"><img src="assets/photos/${f}.webp" alt="${esc(l)}" loading="lazy" onerror="this.parentNode.remove()"><figcaption>${esc(l)}</figcaption></figure>`).join("");
if (CFG.instagram) $$('a[href*="instagram.com"]').forEach(a => a.href = CFG.instagram);

/* ---------------- CONTACT ---------------- */
const links = $("#contactLinks");
if (CFG.phone) links.insertAdjacentHTML("beforeend", `<a class="btn btn--glass" href="tel:${CFG.phone.replace(/\s/g,"")}">${esc(CFG.phone)}</a>`);
if (CFG.email) links.insertAdjacentHTML("beforeend", `<a class="btn btn--glass" href="mailto:${esc(CFG.email)}">${esc(CFG.email)}</a>`);
links.insertAdjacentHTML("beforeend", `<a class="btn btn--glass" href="${CFG.instagram}" target="_blank" rel="noopener">Instagram</a>`);

/* ---------------- 3D (chargée à la demande) ---------------- */
const load3d = new IntersectionObserver(([e]) => {
  if (!e.isIntersecting) return;
  load3d.disconnect();
  const v = (document.querySelector('script[src^="app.js"]')?.src.split("?v=")[1]) || "";
  import("./table3d.js" + (v ? "?v=" + v : "")).catch(() => {});
}, {rootMargin: "600px 0px"});
load3d.observe($(".studio"));

/* ---------------- CHROME ---------------- */
// mobile: floating "Voir l'aperçu" button opens the preview full screen
const fab = $(".preview-fab"), preview = $(".studio__preview"), small = matchMedia("(max-width:1020px)");
let previewSeen = true, atelierOn = false;
const syncFab = () => { fab.hidden = !small.matches || previewSeen || !atelierOn || preview.classList.contains("is-full"); };
new IntersectionObserver(([e]) => { previewSeen = e.intersectionRatio > 0.35; syncFab(); }, {threshold:[0, .35, 1]}).observe(preview);
new IntersectionObserver(([e]) => { atelierOn = e.isIntersecting; syncFab(); }).observe($(".studio"));
small.addEventListener("change", syncFab);
const openPreview = () => { preview.classList.add("is-full"); document.body.classList.add("preview-open"); syncFab(); dispatchEvent(new Event("resize")); $(".preview-close").focus(); };
const closePreview = () => { preview.classList.remove("is-full"); document.body.classList.remove("preview-open"); syncFab(); dispatchEvent(new Event("resize")); fab.focus({preventScroll:true}); };
fab.addEventListener("click", openPreview);
$(".preview-close").addEventListener("click", closePreview);
addEventListener("keydown", e => { if (e.key === "Escape" && preview.classList.contains("is-full")) closePreview(); });

// on mobile/tablet, hide the floating nav while the atelier is on screen so the sticky preview stays visible
new IntersectionObserver(([e]) => document.body.classList.toggle("in-atelier", e.isIntersecting), {rootMargin:"-80px 0px -40% 0px"}).observe($(".studio"));

$("#year").textContent = new Date().getFullYear();
const nav = $("#nav"), burger = $(".nav__burger"), mnav = $("#mobileNav");
let lastY = 0;
addEventListener("scroll", () => { const y = scrollY;
  nav.classList.toggle("is-solid", y > 60);
  nav.classList.toggle("is-hidden", y > 400 && y > lastY && mnav.hidden);
  lastY = y; }, {passive:true});
burger.addEventListener("click", () => { const o = burger.getAttribute("aria-expanded")!=="true"; burger.setAttribute("aria-expanded", String(o)); mnav.hidden = !o; });
mnav.addEventListener("click", e => { if (e.target.tagName==="A") { burger.setAttribute("aria-expanded","false"); mnav.hidden = true; } });
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), {threshold:.1});
$$(".reveal").forEach((el,i) => { el.style.transitionDelay = `${(i%3)*90}ms`; io.observe(el); });
})();
