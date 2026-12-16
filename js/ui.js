/* UI shared by both pages (index.html Comp Builder, ladder.html Trait Ladder): controls, pool, Collab picker,
   unlock list, results rendering, copy. Controls missing from a page are skipped. */
const setText = (id, txt)=>{ const el=document.getElementById(id); if (el) el.textContent = txt; };
/* ---------- CONTROLS ---------- */
function seg(id, options, key, onChange){
  const el = document.getElementById(id); if (!el) return; el.innerHTML="";
  for (const [val,label] of options){
    const b = document.createElement("button"); b.type="button"; b.textContent=label;
    b.setAttribute("aria-pressed", String(String(S[key])===String(val)));
    b.onclick=()=>{ S[key] = typeof DEFAULTS[key]==="number" ? +val : val; save(); seg(id,options,key,onChange); onChange&&onChange(); };
    el.appendChild(b);
  }
}
const JAZZ_HINTS = {
  off:"No Jazz units or Jazz emblem. Comps still go wide on traits.",
  any:"Picks whatever Jazz count gives the biggest bonus, or none if traits win out.",
  "2":"Exactly 2 Jazz (units + emblems). Every active non-unique trait gives +1% HP and +1% Damage Amp.",
  "3":"Exactly 3 Jazz. +1.5% HP and +1.5% Damage Amp per active non-unique trait.",
  "4":"All 4 Jazz. +2% HP and +1.75% Damage Amp per active non-unique trait, and 50% more on the Jazz champions. Smeech needs level 9."
};
const SMEECH_HINTS = {
  auto:"Smeech is used at level 9+ on boards with 9+ active non-unique traits (his unlock). No need to tick him in Unlockable units.",
  in:"Every comp includes Smeech (you already have him). Needs level 9.",
  out:"Smeech is never used."
};
const PLAY_HINTS = {
  auto:"Picks the playstyle from your level: 7 or lower is reroll, 8 is fast 8, 9+ is fast 9.",
  reroll:"Cheap carries (1–3 cost) you 3-star at level 5–7, with sturdy low-cost tanks.",
  fast8:"Roll at level 8: 4/5-cost carry and 4/5-cost tank, like the Vayne, Kayle and Jhin meta comps.",
  fast9:"Push to 9 (Smeech needs it): 4/5/7-cost carries and tanks; cheap units are only there for traits."
};
const FOCUS_HINTS = {
  traits:"Traits and Jazz bonus decide; board strength only breaks ties.",
  leantraits:"Traits first, but a weak carry or tank costs a trait or so.",
  balanced:"Traits and board strength count about the same.",
  leanplay:"Board strength first; still takes extra traits when the carry and tank stay strong.",
  play:"Strong carry and tank first; traits only break ties."
};
const LADDER_TARGET_HINTS = {
  max:"Reaches the highest step it can with your board, emblems, spares and slots.",
  "9":"Plans every comp to reach step 9 (random 5-cost, 10 gold, Lucky Item Chest), then goes as high as it can.",
  "13":"Plans every comp to reach step 13. Usually needs level 10, emblems, spares or extra slots.",
  "14":"Plans every comp to reach the top step, 14. Needs a big board plus emblems or extra slots."
};
const GOAL_HINTS = {
  wide:"Most active traits. Best when Jazz is on, since each active trait adds to the Jazz bonus.",
  balanced:"Many traits, but higher breakpoints are worth more.",
  deep:"Fewer traits at higher breakpoints."
};
function renderControls(){
  seg("level", [[6,"6"],[7,"7"],[8,"8"],[9,"9"],[10,"10"]], "level", refresh);
  seg("jazz", [["off","Exclude"],["any","Best"],["2","2"],["3","3"],["4","4"]], "jazz", refresh);
  seg("collabNeed", [[0,"Collab: any"],[3,"3"],[5,"5"]], "collabNeed", refresh);
  seg("smeech", [["auto","Auto"],["in","Include"],["out","Exclude"]], "smeech", refresh);
  seg("play", [["auto","Auto"],["reroll","Reroll"],["fast8","Fast 8"],["fast9","Fast 9"]], "play", refresh);
  seg("focus", [["traits","Traits"],["leantraits","Lean traits"],["balanced","Balanced"],["leanplay","Lean board"],["play","Strong board"]], "focus", refresh);
  seg("goal", [["wide","Wide"],["balanced","Balanced"],["deep","Deep"]], "goal", refresh);
  seg("ladderTarget", [["max","Highest"],["9","Step 9"],["13","Step 13"],["14","Step 14"]], "ladderTarget", ()=>{ refresh(); if (typeof renderTrack==="function") renderTrack(); });
  seg("maxcost", [[3,"≤3"],[4,"≤4"],[5,"≤5"],[7,"7"]], "maxcost", refresh);
  renderSlots();
  document.getElementById("odds").checked = S.odds!==false;
  seg("unlockMode", [["all","All"],["mine","Mine only"],["none","None"]], "unlockMode", refresh);
}
function refresh(){
  renderSpares(); renderReq();
  setText("jazzHint", JAZZ_HINTS[S.jazz]);
  setText("goalHint", GOAL_HINTS[S.goal]);
  setText("ladderTargetHint", LADDER_TARGET_HINTS[S.ladderTarget]);
  document.getElementById("playHint").textContent = PLAY_HINTS[S.play];
  document.getElementById("focusHint").textContent = FOCUS_HINTS[S.focus];
  document.getElementById("smeechHint").textContent = SMEECH_HINTS[S.smeech];
  document.getElementById("collabNeed").style.display = S.collab ? "" : "none";
  renderUnlocks();
  document.getElementById("slotNote").textContent = teamSize()+" units on board";
  renderEmblems(); renderPool();
}
function renderSlots(){
  const n = S.extra||0;
  document.getElementById("slotN").textContent = n;
  document.getElementById("slots").classList.toggle("on", n>0);
  document.getElementById("slotMinus").disabled = n<=0;
  document.getElementById("slotPlus").disabled = n>=3;
}
document.getElementById("slotMinus").onclick=()=>{ S.extra=Math.max(0,(S.extra||0)-1); save(); renderSlots(); refresh(); };
document.getElementById("slotPlus").onclick=()=>{ S.extra=Math.min(3,(S.extra||0)+1); save(); renderSlots(); refresh(); };
const compIcon = name => `<img class="cico" src="art/components/${COMPONENT_ICON[name]}.png" alt="${name}" title="${name}" loading="lazy">`;
let lastRes = null;
function renderSpares(){
  const el = document.getElementById("spares"); el.innerHTML = "";
  for (const [key, name] of [["spat","Spatula"],["pan","Frying Pan"]]){
    const n = S[key]||0;
    const row = document.createElement("div"); row.className = "spare"+(n?" on":"");
    row.innerHTML = `${compIcon(name)}<span class="name">${name}</span><span class="ctl"><button type="button" aria-label="Remove a ${name}" ${n?"":"disabled"}>−</button><span class="n">${n}</span><button type="button" aria-label="Add a ${name}" ${n>=4?"disabled":""}>+</button></span>`;
    const [minus,,plus] = row.querySelector(".ctl").children;
    minus.onclick = ()=>{ S[key]=Math.max(0,n-1); save(); renderSpares(); };
    plus.onclick = ()=>{ S[key]=Math.min(4,n+1); save(); renderSpares(); };
    el.appendChild(row);
  }
}
/* crafted emblems for one comp: which spare + component, which emblem, who holds it */
function craftHTML(ev, holders){
  if (!(S.spat||0) && !(S.pan||0)) return "";
  const holderOf = trait => { const u = ev.team.find(x=>(holders[x.id]||[]).includes(trait)); return u ? u.name : null; };
  const parts = ev.crafted.map(c=>{
    const who = holderOf(c.trait);
    return `<span class="craft-step up" title="${c.base} + ${c.comp}">${compIcon(c.base)}<i>+</i>${compIcon(c.comp)}<b>${c.trait} Emblem</b>${who?`<em>on ${who}</em>`:""}</span>`;
  });
  const lo = leftoverAdvice(ev);
  if (lo.slot) parts.push(`<span class="craft-step" title="${lo.slot.item}: +1 team size">${compIcon(lo.slot.pair[0])}<i>+</i>${compIcon(lo.slot.pair[1])}<b>${lo.slot.item}</b><em>+1 slot: add ${UNITS[lo.slot.add].name}</em></span>`);
  else if (lo.spat + lo.pan > 0) parts.push(`<span class="craft-none">${[lo.spat?`${lo.spat} Spatula`:"", lo.pan?`${lo.pan} Frying Pan`:""].filter(Boolean).join(" + ")} left: no craftable emblem reaches a new tier here, so hold it.</span>`);
  return `<div class="craft"><span class="craft-lbl">Craft</span>${parts.join("")}</div>`;
}
const UNLOCK_HINTS = {
  all:"All selected: every unlockable can appear (level requirements still apply). Click an icon to start your own list from here.",
  mine:"Your list: only the unlockables you tick can appear. It's remembered when you switch to All or None.",
  none:"None selected: no unlockable units. Click an icon to start your own list."
};
document.addEventListener("input", e=>{ if (e.target.id==="unlockFind") renderUnlocks(); });
document.getElementById("clearUnlock").onclick = ()=>{ S.unlocked = {}; S.unlockMode = "mine"; save(); renderControls(); refresh(); };
function renderUnlocks(){
  const list = UNITS.filter(u=>u.unlock && u.name!=="Smeech");   // Smeech has his own control
  document.getElementById("unlockHint").textContent = UNLOCK_HINTS[S.unlockMode];
  const isOn = u => S.unlockMode==="all" ? true : S.unlockMode==="none" ? false : !!S.unlocked[u.id];
  document.getElementById("unlockCount").textContent = `${list.filter(isOn).length}/${list.length} selected`;
  const el = document.getElementById("unlockList"); el.innerHTML="";
  const find = document.getElementById("unlockFind");
  const q = find.value.trim().toLowerCase();
  const shown = list.filter(u=>!q || [u.name, ...u.traits, UNLOCK_HOW[u.name]||"", u.cost+"-cost"].some(x=>x.toLowerCase().includes(q)));
  if (!shown.length) el.innerHTML = `<p class="hint" style="margin:4px 2px">No unlockable matches “${q.replace(/[<>&"]/g,"")}”.</p>`;
  for (const u of shown){
    const on = isOn(u);
    const b = document.createElement("button"); b.type="button";
    b.className = "ul"+(on?" on":"");
    b.style.setProperty("--cc", `var(--c${u.cost===7?5:u.cost})`);
    b.setAttribute("aria-pressed", String(on));
    const how = UNLOCK_HOW[u.name]||"Unlock condition unknown";
    b.setAttribute("aria-label", `${u.name}, ${u.cost}-cost: ${how}${on?" (unlocked)":""}`);
    b.dataset.tip = `${u.name} · ${u.cost}-cost${on?" · unlocked":""}
${how}`;
    b.innerHTML = iconHTML(u,"uico");
    b.onclick = ()=>{
      // clicking while on All/None turns that preset into your own list, then toggles this unit
      if (S.unlockMode!=="mine"){ S.unlocked = {}; if (S.unlockMode==="all") for (const x of list) S.unlocked[x.id]=true; S.unlockMode="mine"; }
      if (S.unlocked[u.id]) delete S.unlocked[u.id]; else S.unlocked[u.id]=true;
      save(); renderControls(); refresh();
    };
    el.appendChild(b);
  }
}

function renderReq(){
  const el = document.getElementById("reqTraits"); el.innerHTML = "";
  const groups = [["Origins", Object.keys(ORIGINS)], ["Classes", Object.keys(CLASSES)]];
  for (const [title, names] of groups){
  const row = document.createElement("div"); row.className = "rq-row";
  row.innerHTML = `<span class="rq-head">${title}</span>`;
  el.appendChild(row);
  for (const t of names){
    const on = !!S.req[t], dis = t==="Jazz" && JZ()==="off";
    const lab = document.createElement("label"); lab.className = "rq"+(on?" on":"")+(dis?" dis":"");
    lab.dataset.tip = dis ? `${t} (Jazz is excluded above)` : `${t}${on?" · required":""}
Needs at least ${TRAITS[t].bp[0]}`;
    lab.innerHTML = `<input class="sr" type="checkbox" aria-label="Require ${t}" ${on?"checked":""} ${dis?"disabled":""}><img class="tico" src="art/traits/${artSlug(t)}.svg" alt="" width="22" height="22">`;
    lab.querySelector("input").onchange = e=>{ if (e.target.checked) S.req[t]=true; else delete S.req[t]; save(); renderReq(); };
    row.appendChild(lab);
  }
  }
  const n = Object.keys(S.req).length;
  document.getElementById("reqCount").textContent = n ? `${n} required` : "";
}
document.getElementById("clearReq").onclick = ()=>{ S.req = {}; save(); renderReq(); };
/* emblems: icon tiles. Click = add one (max 3), right-click or the small minus = remove one. */
function renderEmblems(){
  const el = document.getElementById("emblems"); el.innerHTML="";
  const setN = (t, n)=>{ if (n>0) S.emblems[t]=n; else delete S.emblems[t]; save(); renderEmblems(); };
  for (const [title, names] of [["Origins", EMBLEM_TRAITS.filter(t=>ORIGINS[t])], ["Classes", EMBLEM_TRAITS.filter(t=>CLASSES[t])]]){
    const row = document.createElement("div"); row.className = "rq-row";
    row.innerHTML = `<span class="rq-head">${title}</span>`;
    for (const t of names){
      const n = S.emblems[t]||0, dis = t==="Jazz" && JZ()==="off";
      const tile = document.createElement("span");
      tile.className = "eb"+(n&&!dis?" on":"")+(dis?" dis":"");
      tile.dataset.tip = dis ? `${t} Emblem (Jazz is excluded above)` : `${t} Emblem${n?` · ${n} owned`:""}
Click to add${n?", right-click to remove":""}`;
      tile.innerHTML = `<button class="eb-add" type="button" aria-label="Add ${t} emblem, ${n} owned" ${dis||n>=3?"disabled":""}>${emblemIcon(t)}</button>`
        + (n ? `<span class="eb-n" aria-hidden="true">${n}</span><button class="eb-rem" type="button" aria-label="Remove ${t} emblem">−</button>` : "");
      const add = tile.querySelector(".eb-add");
      add.onclick = ()=> setN(t, Math.min(3, n+1));
      tile.oncontextmenu = e=>{ e.preventDefault(); if (n && !dis) setN(t, n-1); };
      const rem = tile.querySelector(".eb-rem"); if (rem) rem.onclick = ()=> setN(t, n-1);
      row.appendChild(tile);
    }
    el.appendChild(row);
  }
}
document.getElementById("clearEmb").onclick=()=>{S.emblems={};save();renderEmblems();};

function setPoolOpen(open){
  S.poolOpen = open; save();
  document.getElementById("poolToggle").setAttribute("aria-expanded", String(open));
  document.getElementById("poolBody").hidden = !open;
  document.getElementById("poolTools").hidden = !open;
}
document.getElementById("poolToggle").onclick = ()=> setPoolOpen(!S.poolOpen);
function renderPool(){
  const pins = Object.values(S.pin);
  const nl = pins.filter(v=>v==="lock").length, nb = pins.filter(v=>v==="ban").length;
  document.getElementById("poolSummary").textContent = nl||nb ? [nl?`${nl} locked`:"", nb?`${nb} banned`:""].filter(Boolean).join(" · ") : "lock or ban champions";
  const q = document.getElementById("search").value.trim().toLowerCase();
  const el = document.getElementById("pool"); el.innerHTML="";
  for (const c of [1,2,3,4,5,7]){
    const list = UNITS.filter(u=>u.cost===c && (!q || u.name.toLowerCase().includes(q) || u.traits.some(t=>t.toLowerCase().includes(q))));
    if (!list.length) continue;
    const row=document.createElement("div"); row.className="costrow"; row.style.setProperty("--cc", c===7?"#d8a6ff":`var(--c${c})`);
    row.innerHTML=`<span>${c}-cost</span><div class="chips"></div>`;
    const chips=row.querySelector(".chips");
    for (const u of list){
      const st=S.pin[u.id], why = st ? null : whyNot(u);
      const b=document.createElement("button"); b.type="button";
      b.className="pc"+(c===7?" c7":"")+(st==="lock"?" locked":"")+(st==="ban"?" banned":"")+(u.traits.includes("Collab")?" collab":"")+(why?" na":"");
      b.style.setProperty("--cc", `var(--c${c===7?5:c})`);
      const gate = u.minLevel?` · Lv${u.minLevel}`:"";
      b.title = u.traits.join(", ")+(u.unlock?" · unlockable"+gate:"")+(why?` · ${why[1]}`:"");
      b.innerHTML=`${iconHTML(u,"pico")}${u.name}<small>${u.traits.filter(t=>!TRAITS[t].unique).join(" · ")||u.traits[0]}</small>${why?`<em class="why">${why[0]}</em>`:""}`;
      b.setAttribute("aria-pressed", st==="lock"?"true":"false");
      b.onclick=()=>{ const cur=S.pin[u.id]; if(!cur) S.pin[u.id]="lock"; else if(cur==="lock") S.pin[u.id]="ban"; else delete S.pin[u.id];
        if (S.pin[u.id]==="lock" && CONFLICT[u.id]!==undefined && S.pin[CONFLICT[u.id]]==="lock") delete S.pin[CONFLICT[u.id]];
        save(); renderPool(); };
      chips.appendChild(b);
    }
    el.appendChild(row);
  }
}
document.getElementById("search").oninput=renderPool;
document.getElementById("clearPool").onclick=()=>{S.pin={};save();renderPool();};

/* ---------- COLLAB PICKER ---------- */
/* search: commas or spaces between names; case, spaces and punctuation ignored ("ksante" finds K'Sante) */
const normName = x => x.toLowerCase().replace(/[^a-z0-9]/g,"");
function collabMatches(){
  const words = document.getElementById("collabFind").value.split(/[,\s]+/).map(normName).filter(Boolean);
  const groups = COLLAB_GROUPS.map((g,i)=>({g,n:i+1})).filter(({g})=>words.every(w=>g.some(c=>normName(c).includes(w))));
  return {words, groups};
}
function renderCollab(){
  const sel = document.getElementById("collab");
  const {words, groups} = collabMatches();
  const head = !words.length ? "No Collab group (only Sona)"
    : groups.length ? `${groups.length} matching group${groups.length===1?"":"s"}${groups.length>1?", pick one":""}`
    : "No group has all of those champions";
  sel.innerHTML = `<option value="0">${head}</option>` +
    groups.map(({g,n})=>`<option value="${n}" ${S.collab===n?"selected":""}>#${n} · ${g.join(", ")}</option>`).join("");
  if (S.collab && !groups.some(m=>m.n===S.collab)) sel.insertAdjacentHTML("beforeend", `<option value="${S.collab}" selected>#${S.collab} · ${COLLAB_GROUPS[S.collab-1].join(", ")}</option>`);
  const hint = document.getElementById("collabHint");
  if (S.collab){
    const g = COLLAB_GROUPS[S.collab-1];
    hint.innerHTML = `Collab 3: +12% AD/AP · 5: +22%. Inspired after 8 hits; every 7 inspirations gives an orb.
      <span class="collab-members">${g.map(n=>{const u=UNITS.find(x=>x.name===n);return `<span style="--cc:var(--c${u.cost})">${iconHTML(u,"pico")}${n}</span>`;}).join("")}</span>`;
  } else hint.textContent = "Each game, 5–6 champions get the Collab trait. Type the ones you see in the shop to find your group.";
}
function setCollab(n){ if (S.collab===n) return; S.collab=n; save(); applyCollab(); refresh(); }
document.getElementById("collab").onchange=e=>{ setCollab(+e.target.value); renderCollab(); };
document.getElementById("collabFind").oninput=()=>{
  const {words, groups} = collabMatches();
  if (!words.length) {}                                         // cleared box: keep the chosen group
  else if (groups.length===1) setCollab(groups[0].n);           // one match: pick it
  else if (S.collab && !groups.some(m=>m.n===S.collab)) setCollab(0); // typed champs rule out the old group
  renderCollab();
};
document.getElementById("clearCollab").onclick=()=>{ S.collab=0; document.getElementById("collabFind").value=""; save(); applyCollab(); renderCollab(); refresh(); };

/* ---------- RENDER RESULTS ---------- */
/* plain-text version of a comp for pasting into chat/notes */
/* in-game Team Planner code: "02" + 10 slots of 3-hex IDs + set tag. Highest cost first, so carries survive the 10-slot cap. */
function teamCode(team){
  const ids = team.slice().sort((a,b)=>b.cost-a.cost || a.name.localeCompare(b.name)).map(u=>PLANNER_ID[u.name]).filter(Boolean);
  const slots = ids.slice(0,10).map(n=>n.toString(16).padStart(3,"0"));
  while (slots.length<10) slots.push("000");
  return {code:"02"+slots.join("")+"TFTSet19", dropped: Math.max(0, ids.length-10)};
}
document.getElementById("odds").onchange = e=>{ S.odds = e.target.checked; save(); refresh(); };
/* Trait Ladder line for one comp: step reached, next reward, and the cheapest way to close a small gap */
function ladderHTML(ev){
  if (!LADDER_PAGE) return "";
  const L = ladderOf(ev.nonUnique);
  const now = L.reached ? `<b>Step ${L.reached.at}</b> reached (${L.reached.reward})` : "No step yet";
  let next = "";
  if (L.next){
    next = ` · next at <b>${L.next.at}</b>, ${L.short} short: ${L.next.reward}`;
    if (L.short<=2){
      const near = nearTraits(ev.team.map(u=>u.id)).slice(0,3);
      const ways = [];
      const withEmb = near.filter(x=>EMBLEM_TRAITS.includes(x.trait)), unitOnly = near.filter(x=>!EMBLEM_TRAITS.includes(x.trait));
      if (withEmb.length) ways.push(`one more unit or emblem for ${withEmb.map(x=>`${x.trait} ${x.have}/${x.need}`).join(", ")}`);
      if (unitOnly.length) ways.push(`one more unit for ${unitOnly.map(x=>`${x.trait} ${x.have}/${x.need}`).join(", ")}`);
      const lo = leftoverAdvice(ev);
      if (lo.spat + lo.pan > 0) ways.push("a crafted emblem from your unused spares");
      ways.push("an extra team slot");
      next += `<span class="ladder-how">To get there: ${ways.join("; or ")}.</span>`;
    }
  } else next = " · top of the ladder";
  return `<div class="ladder"><span class="craft-lbl">Ladder</span><span>${now}${next}</span></div>`;
}
/* ladder page: the boards to play on the way up, with what to add and sell at each level */
function climbHTML(climb){
  if (!climb || climb.length < 2) return "";
  const tile = (i, cls)=>{ const u = UNITS[i]; return `<span class="cu${cls?" "+cls:""}" style="--cc:var(--c${Math.min(u.cost,5)})" title="${u.name} (${u.cost})">${iconHTML(u,"ico")}</span>`; };
  const nm = ids => ids.map(i=>`<b>${UNITS[i].name}</b>`).join(", ");
  const rows = climb.map(st=>{
    const addSet = new Set(st.add);
    const units = st.ids.slice().sort((a,b)=>UNITS[a].cost-UNITS[b].cost || UNITS[a].name.localeCompare(UNITS[b].name))
      .map(i=>tile(i, !st.first && addSet.has(i) ? "new" : "")).join("");
    const moves = st.first ? `<span class="cl-mv">Start with these ${st.ids.length}</span>`
      : `${st.add.length?`<span class="cl-mv add">Add ${nm(st.add)}</span>`:""}${st.sell.length?`<span class="cl-mv sell">Sell ${nm(st.sell)}</span>`:""}${!st.add.length&&!st.sell.length?`<span class="cl-mv">No change</span>`:""}`;
    const steps = st.newSteps.length ? `<span class="cl-step">Step ${st.newSteps.map(x=>x.at).join(", ")}: ${st.newSteps[st.newSteps.length-1].reward}</span>` : "";
    return `<li class="${st.newSteps.length?"up":""}"><span class="cl-lv">Lv ${st.level}</span>
      <div class="cl-body"><div class="cl-moves">${moves}</div><div class="cl-units">${units}</div></div>
      <div class="cl-tr"><b>${st.traits}</b><span>traits</span>${steps}</div></li>`;
  }).join("");
  return `<section class="climb"><h3 class="climb-h"><span class="craft-lbl">Level by level</span><span class="muted">Boards to play on the way up, using only what the shop realistically gives you at each level: one 3-cost at level 4, two at 5–6, no 4-costs before 8.</span></h3><ol class="climb-list">${rows}</ol></section>`;
}
/* ladder page: step reached and distance to the next reward, as a row stat */
function ladderStat(ev){
  const L = ladderOf(ev.nonUnique);
  return `<span class="stat lstat" title="${L.reached?`Step ${L.reached.at}: ${L.reached.reward}`:"No step yet"}${L.next?` · next at ${L.next.at}: ${L.next.reward}`:""}"><b>${L.reached?`Step ${L.reached.at}`:"—"}</b><span>${L.next?`${L.short} short of ${L.next.at}`:"top step"}</span></span>`;
}
function hitHTML(ids, play){
  if (S.odds===false) return "";
  const h = hitInfo(ids, play), u = UNITS[h.worst];
  const tip = `Hardest to find: ${u.name} (${u.cost}-cost), about 1 in ${Math.round(h.shops/h.copies)} shops per copy at level ${S.level}${h.copies>1?`, needs ${h.copies} copies for 2-star`:""}.${h.better?` Easier at level ${h.better}.`:""}`;
  return `<div class="hitread h${h.grade}" title="${tip}"><b>${h.grade}</b><div class="stat"><b>to hit</b><span>${h.grade==="Easy"?"units are easy to find":`${u.name}${h.better?` · easier at Lv${h.better}`:""}`}</span></div></div>`;
}
function compText(letter, ev, sorted, holders, traitList, plan, climb){
  const L = [];
  let head = `TFT Set 19 comp ${letter} · Level ${S.level}${S.extra?` (+${S.extra} slot${S.extra>1?"s":""})`:""} · ${ev.nonUnique} active traits · ${ev.cost} total cost`;
  if (ev.jazzTier && !LADDER_PAGE){ const [hp,da]=JAZZ_VALUES[ev.jazzTier-1]; head += ` · Jazz ${[2,3,4][ev.jazzTier-1]}: +${fmt(ev.nonUnique*hp)}% HP, +${fmt(ev.nonUnique*da)}% Dmg Amp`; }
  if (LADDER_PAGE){ const Ld = ladderOf(ev.nonUnique); head += ` · Trait Ladder step ${Ld.reached?Ld.reached.at:0}${Ld.next?`, next at ${Ld.next.at}`:""}`; }
  L.push(head, "");
  L.push("Units: " + sorted.map(u=>`${u.name} (${u.cost})`).join(", "));
  const emb = sorted.filter(u=>holders[u.id]).map(u=>`${holders[u.id].join(" + ")} emblem on ${u.name}`);
  if (emb.length) L.push("Emblems: " + emb.join("; "));
  const on = traitList.filter(x=>x.tier);
  L.push("Traits: " + on.filter(x=>!TRAITS[x.t].unique).map(x=>`${x.n} ${x.t}`).join(", "));
  const uniq = on.filter(x=>TRAITS[x.t].unique);
  if (uniq.length) L.push("Unique: " + uniq.map(x=>x.t).join(", "));
  if (climb && climb.length > 1){
    L.push("", "Level by level:");
    const names = ids => ids.map(i=>UNITS[i].name).join(", ");
    for (const st of climb){
      const what = st.first ? `play ${names(st.ids)}` : [st.add.length?`add ${names(st.add)}`:"", st.sell.length?`sell ${names(st.sell)}`:""].filter(Boolean).join("; ") || "no change";
      L.push(`- Lv${st.level}: ${what} (${st.traits} traits${st.newSteps.length?`, reaches step ${st.newSteps.map(x=>x.at).join(", ")}`:""})`);
    }
  }
  if (plan.length){
    L.push("", "Items:");
    for (const p of plan) L.push(`- ${p.u.name} (${p.label.replace(" · ",", ").toLowerCase().replace(/\bad\b/,"AD").replace(/\bap\b/,"AP")}): ${p.items.map(i=>i.name+(i.gen?"*":"")).join(", ")}`);
    if (plan.some(p=>p.items.some(i=>i.gen))) L.push("* general pick for the role, no match data yet");
  }
  return L.join("\n");
}
function copyText(txt, btn, label){
  label = label || btn.textContent;
  const done = ok=>{
    btn.textContent = ok ? "Copied" : "Press Ctrl+C"; setTimeout(()=>btn.textContent=label, 2200);
    if (ok) return;
    // clipboard blocked: show the text selected so it can be copied by hand
    const comp = btn.closest(".comp, .crow"); let box = comp.querySelector(".copybox");
    if (!box){ box = document.createElement("textarea"); box.className="copybox"; box.readOnly=true; box.setAttribute("aria-label","Comp text to copy");
      const top = comp.querySelector(".comp-top"); top ? top.after(box) : comp.append(box); }
    box.value = txt; box.rows = txt.split(String.fromCharCode(10)).length; box.focus(); box.select();
  };
  const legacy = ()=>{
    const ta = document.createElement("textarea"); ta.value = txt; ta.setAttribute("readonly","");
    ta.style.cssText = "position:fixed;left:-9999px;top:0"; document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand("copy"); } catch(e) {}
    ta.remove(); done(ok);
  };
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(()=>done(true), legacy);
  else legacy();
}
/* everything one comp needs, computed once and shared by its row and its detail card */
function compData(c, idx){
  const ev=c.ev, play=playOf(c.ids), plan=itemPlan(ev.team, play);
  const holders=assignEmblems(ev, new Set(plan.map(p=>p.u.id)));
  const sorted = ev.team.slice().sort((a,b)=>a.cost-b.cost||a.name.localeCompare(b.name));
  const traitList = Object.entries(ev.counts).map(([t,n])=>({t,n,tier:tierOf(t,n)}))
    .sort((a,b)=>(b.tier>0)-(a.tier>0) || TRAITS[a.t].unique-TRAITS[b.t].unique || b.tier-a.tier || b.n-a.n || a.t.localeCompare(b.t));
  return {c, idx, letter:String.fromCharCode(65+idx), ev, play, plan, holders, sorted, traitList,
    climb: LADDER_PAGE ? climbPath(c.ids) : null};
}
function bindCopy(root, d){
  root.querySelector('[data-a="code"]').onclick=(e)=>{
    e.stopPropagation();
    const tc = teamCode(d.ev.team);
    copyText(tc.code, e.currentTarget, "Copy team code");
    if (tc.dropped) e.currentTarget.title = `Team Planner holds 10 champions; ${tc.dropped} lowest-cost left out.`;
  };
  root.querySelector('[data-a="copy"]').onclick=(e)=>{
    e.stopPropagation();
    copyText(compText(d.letter, d.ev, d.sorted, d.holders, d.traitList, d.plan, d.climb) + String.fromCharCode(10) + "Team code: " + teamCode(d.ev.team).code, e.currentTarget, "Copy text");
  };
}
/* compact row for the results list: units, active traits, cost, playstyle, copy buttons */
function compRow(d){
  const {ev, play, sorted, traitList, letter} = d;
  const row=document.createElement("article"); row.className="crow"; row.style.animationDelay=(d.idx*40)+"ms";
  const unitsHTML = sorted.map(u=>`<span class="cu${u.cost===7?" c7":""}" style="--cc:var(--c${u.cost===7?5:u.cost})" title="${u.name} (${u.cost})${d.holders[u.id]?` + ${d.holders[u.id].join(", ")} emblem`:""}">${iconHTML(u,"ico")}${d.holders[u.id]?`<i class="cu-emb" aria-hidden="true"></i>`:""}</span>`).join("");
  const on = traitList.filter(x=>x.tier && !TRAITS[x.t].unique).sort((a,b)=>LADDER_PAGE ? 0 : (b.t==="Jazz")-(a.t==="Jazz")); // Jazz first on the Comp Builder
  const uniq = traitList.filter(x=>x.tier && TRAITS[x.t].unique).length;
  const traitsHTML = on.map(({t,n,tier})=>`<span class="ct ${tierClass(t,tier)}${t==="Jazz"&&!LADDER_PAGE?" jazz":""}${S.req[t]?" req":""}" title="${t} ${n} (${TRAITS[t].bp.join("/")})"><img src="art/traits/${artSlug(t)}.svg" alt="" width="16" height="16"><b>${n}</b><span class="sr">${t}</span></span>`).join("")
    + (uniq?`<span class="ct-more" title="Unique traits (one champion each)">+${uniq} unique</span>`:"");
  row.innerHTML = `<button class="crow-open" type="button" aria-haspopup="dialog" aria-label="Comp ${letter}: open details">
      <span class="rank">${letter}</span>
      <span class="crow-body"><span class="cunits">${unitsHTML}</span><span class="ctraits">${traitsHTML}</span></span>
      <span class="crow-stats">
        <span class="stat"><b>${ev.nonUnique}</b><span>traits</span></span>
        <span class="stat"><b>${ev.cost}</b><span>cost</span></span>
        ${LADDER_PAGE ? ladderStat(ev) : ""}
        <span class="crow-play" title="Board strength ${Math.round(play.score)}/100${play.notes.length?` · ${play.notes.join(" · ")}`:""}"><b class="tier g${play.grade}"><span class="sr">Board tier </span>${play.grade}</b><span class="stat"><b>${PLAY_LABEL[play.style]}</b><span>type</span></span></span>
      </span>
    </button>
    <div class="comp-actions"><button class="btn primary" data-a="code" type="button" title="Paste into the in-game Team Planner">Copy team code</button><button class="btn" data-a="copy" type="button" title="Units, traits and items as text">Copy text</button></div>`;
  bindCopy(row, d);
  row.querySelector(".crow-open").onclick = ()=> openComp(d.idx);
  return row;
}
/* full detail card, shown in the comp popup */
function compCard(d){
  const {ev, play, plan, holders, sorted, traitList, c} = d;
  const itemsHTML = plan.length ? `<div class="items">${plan.map(p=>`
    <div class="ih" style="--cc:var(--c${p.u.cost===7?5:p.u.cost})">
      ${iconHTML(p.u,"ico sm")}
      <div class="who"><b>${p.u.name}</b><span>${p.label}</span></div>
      <div class="its">${p.items.map(it=>`<span class="it${it.gen?" gen":""}" role="img" tabindex="0" aria-label="${it.name}" data-tip="${it.name}${it.gen?" (general pick, no match data)":""}">${itemIcon(it.name)}</span>`).join("")}</div>
    </div>`).join("")}</div>` : "";
  const div=document.createElement("article"); div.className="comp";
  let jazzHTML="";
  if (ev.jazzTier && !LADDER_PAGE){
    const [hp,da]=JAZZ_VALUES[ev.jazzTier-1], jm=JAZZ_UNIT_MULT[ev.jazzTier-1];
    jazzHTML=`<div class="jazzread" title="Jazz ${[2,3,4][ev.jazzTier-1]}: ${hp}% HP and ${da}% Damage Amp per active non-unique trait">
      <div class="stat"><b>+${fmt(ev.nonUnique*hp)}%</b><span>team Health</span></div>
      <div class="stat"><b>+${fmt(ev.nonUnique*da)}%</b><span>team Dmg Amp</span></div>
      ${jm>1?`<div class="stat"><b>+${fmt(ev.nonUnique*hp*jm)}% / ${fmt(ev.nonUnique*da*jm)}%</b><span>on Jazz units</span></div>`:""}</div>`;
  }
  const unitsHTML = sorted.map(u=>`<div class="unit${u.cost===7?" c7":""}${S.pin[u.id]==="lock"?" locked":""}" style="--cc:var(--c${u.cost===7?5:u.cost})">
    ${iconHTML(u,"ico")}<div class="txt">
    <div class="nm">${u.name}<i>${u.cost}</i></div><div class="tr">${u.traits.join(" · ")}</div>
    ${holders[u.id]?`<span class="emblem-on">+ ${holders[u.id].join(", ")} emblem</span>`:""}</div></div>`).join("");
  const traitsHTML = traitList.map(({t,n,tier})=>{
    const bp=TRAITS[t].bp;
    const bpStr = TRAITS[t].unique ? "unique" : bp.map(b=>n>=b?`<b>${b}</b>`:b).join("/");
    const cls = (tier ? "on "+tierClass(t,tier) : "off") + (S.req[t] ? " req" : "");
    return `<span class="tc ${cls}${t==="Jazz"&&!LADDER_PAGE?" jazz":""}"><span class="cnt">${n}</span>${t} <span class="bp">${bpStr}</span></span>`;
  }).join("");
  const wastedTxt = Object.entries(ev.wasted).map(([t,n])=>`${n} ${t}`).join(", ");
  const missed = Object.keys(S.req).filter(t=>!tierOf(t, ev.counts[t]||0));
  div.innerHTML=`<div class="comp-top">
      <div class="stat"><b>${ev.nonUnique}</b><span>active traits${ev.active>ev.nonUnique?` (+${ev.active-ev.nonUnique} unique)`:""}</span></div>
      <div class="stat"><b>${ev.cost}</b><span>total cost</span></div>
      ${hitHTML(c.ids, play)}
      <div class="playread g${play.grade}" title="${play.notes.length?play.notes.join(' · '):'Carry and tank fit this playstyle'}"><b>${play.grade}</b><div class="stat"><b>${PLAY_LABEL[play.style]}</b><span>board strength ${Math.round(play.score)}/100</span></div></div>
      ${jazzHTML}
      <div class="comp-actions"><button class="btn" data-a="lock" type="button">Lock these units</button><button class="btn primary" data-a="code" type="button" title="Paste into the in-game Team Planner">Copy team code</button><button class="btn" data-a="copy" type="button" title="Units, traits and items as text">Copy text</button></div>
    </div>
    <div class="units">${unitsHTML}</div>
    ${itemsHTML}
    ${craftHTML(ev, holders)}
    ${ladderHTML(ev)}
    ${climbHTML(d.climb)}
    <div class="traits">${traitsHTML}</div>
    ${missed.length?`<p class="note warn">Could not activate: ${missed.join(", ")}</p>`:""}
    ${LADDER_PAGE && ladderTarget() && ev.nonUnique < ladderTarget()?`<p class="note warn">Could not reach step ${ladderTarget()}: ${ladderTarget()-ev.nonUnique} trait${ladderTarget()-ev.nonUnique>1?"s":""} short. Add emblems, spares or an extra slot, or raise the level.</p>`:""}
    ${play.notes.length?`<p class="note warn">${play.notes.join(" · ")}</p>`:""}
    ${wastedTxt?`<p class="note">No unit can hold: ${wastedTxt} emblem. Swap in a unit without that trait.</p>`:""}
    ${ev.jazzTier&&!LADDER_PAGE?`<p class="note"><b>Jazz ${[2,3,4][ev.jazzTier-1]}</b> counts ${ev.nonUnique} active non-unique traits, Jazz included.</p>`:""}`;
  div.querySelector('[data-a="lock"]').onclick=()=>{ for(const u of ev.team) S.pin[u.id]="lock"; save(); document.getElementById("compDlg").close(); setPoolOpen(true); renderPool(); document.getElementById("poolTitle").scrollIntoView({behavior:"smooth"}); };
  bindCopy(div, d);
  return div;
}
let shownComps = [];
function openComp(idx){
  const dlg = document.getElementById("compDlg"), d = shownComps[idx];
  if (!d) return;
  dlg.dataset.idx = idx;
  document.getElementById("compDlgTitle").textContent = `Comp ${d.letter}`;
  document.getElementById("compDlgPrev").disabled = idx===0;
  document.getElementById("compDlgNext").disabled = idx===shownComps.length-1;
  const body = document.getElementById("compDlgBody"); body.innerHTML=""; body.appendChild(compCard(d)); body.scrollTop = 0;
  if (!dlg.open) dlg.showModal();
}
{
  const dlg = document.getElementById("compDlg");
  document.getElementById("compDlgClose").onclick = ()=> dlg.close();
  document.getElementById("compDlgPrev").onclick = ()=> openComp(+dlg.dataset.idx-1);
  document.getElementById("compDlgNext").onclick = ()=> openComp(+dlg.dataset.idx+1);
  dlg.addEventListener("click", e=>{ if (e.target===dlg) dlg.close(); });
  dlg.addEventListener("keydown", e=>{
    if (e.target.closest("input,textarea")) return;
    if (e.key==="ArrowLeft" && +dlg.dataset.idx>0) openComp(+dlg.dataset.idx-1);
    if (e.key==="ArrowRight" && +dlg.dataset.idx<shownComps.length-1) openComp(+dlg.dataset.idx+1);
  });
}
function renderResults(res){
  const el=document.getElementById("results");
  document.getElementById("resMeta").textContent="";
  shownComps = [];
  if (res.error){ el.innerHTML=`<div class="err">${res.error}</div>`; return; }
  if (!res.picked.length){ el.innerHTML=`<div class="empty">No comps found. Try loosening the settings.</div>`; return; }
  const jazzLabel = LADDER_PAGE ? (ladderTarget() ? `target step ${ladderTarget()}` : "highest ladder step") : {off:"no Jazz",any:"best Jazz","2":"Jazz 2","3":"Jazz 3","4":"Jazz 4"}[S.jazz];
  document.getElementById("resMeta").textContent=`Level ${S.level}${S.extra?` +${S.extra}`:""} · ${res.N} units · ${PLAY_LABEL[playStyle()]} · ${jazzLabel} · ${res.explored} distinct boards explored · click a comp for details`;
  const wrap=document.createElement("div"); wrap.className="comps";
  shownComps = res.picked.map((c,idx)=>compData(c, idx));
  for (const d of shownComps) wrap.appendChild(compRow(d));
  el.innerHTML=""; el.appendChild(wrap);
  if (typeof renderTrack==="function") renderTrack();
}

document.getElementById("go").onclick=()=>{
  const b=document.getElementById("go"); b.disabled=true; b.textContent="Building…";
  setTimeout(()=>{ const t=performance.now(); const res=search(); lastRes=res; renderResults(res); b.disabled=false; b.textContent="Build comps";
    document.getElementById("resTitle").scrollIntoView({behavior:"smooth"}); console.log("search ms", Math.round(performance.now()-t)); }, 20);
};

/* Reset filters: every setting back to its default. Champion pool locks/bans and the pool's open state are kept.
   The button offers Undo for a few seconds. */
let resetBackup = null, resetTimer = 0;
function applyState(next){
  S = next; save();
  document.getElementById("collabFind").value = ""; document.getElementById("unlockFind").value = "";
  applyCollab(); renderCollab(); renderControls(); refresh(); setPoolOpen(S.poolOpen);
}
document.getElementById("resetAll").onclick = e=>{
  const btn = e.currentTarget;
  if (resetBackup){                         // second click within the window = Undo
    applyState(resetBackup); resetBackup = null; clearTimeout(resetTimer);
    btn.textContent = "Reset filters"; btn.classList.remove("undo"); return;
  }
  resetBackup = JSON.parse(JSON.stringify(S));
  applyState({...JSON.parse(JSON.stringify(DEFAULTS)), pin:S.pin, poolOpen:S.poolOpen});
  btn.textContent = "Undo reset"; btn.classList.add("undo");
  clearTimeout(resetTimer);
  resetTimer = setTimeout(()=>{ resetBackup = null; btn.textContent = "Reset filters"; btn.classList.remove("undo"); }, 6000);
};

applyCollab(); renderCollab(); renderControls(); refresh(); setPoolOpen(S.poolOpen);

/* ---------- HOW TO USE ---------- */
{
  const dlg = document.getElementById("help");
  document.getElementById("helpOpen").onclick = ()=> dlg.showModal();
  document.getElementById("helpClose").onclick = ()=> dlg.close();
  dlg.addEventListener("click", e=>{ if (e.target===dlg) dlg.close(); }); // click on the backdrop
}

/* ---------- EDGE-AWARE TOOLTIPS ---------- */
/* Icon tooltips are centred above their tile; near the window edge they open inward instead. */
function placeTip(e){
  const t = e.target.closest && e.target.closest(".ul,.rq,.eb");
  if (!t) return;
  const r = t.getBoundingClientRect(), W = document.documentElement.clientWidth, half = 130;
  t.classList.toggle("tip-l", r.left + r.width/2 + half > W);
  t.classList.toggle("tip-r", r.left + r.width/2 - half < 0);
}
document.addEventListener("pointerover", placeTip);
document.addEventListener("focusin", placeTip);
