/* UI: controls, pool, Collab picker, unlock list, results rendering, copy. */
/* ---------- CONTROLS ---------- */
function seg(id, options, key, onChange){
  const el = document.getElementById(id); el.innerHTML="";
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
  "4":"All 4 Jazz. +2% HP and +1.75% Damage Amp per active non-unique trait. Smeech needs level 9."
};
const SMEECH_HINTS = {
  auto:"Smeech is used when he fits (needs level 9 and unlockables allowed).",
  in:"Every comp includes Smeech. He unlocks at level 9 once you have 9+ non-unique traits active.",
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
  seg("maxcost", [[3,"≤3"],[4,"≤4"],[5,"≤5"],[7,"7"]], "maxcost", refresh);
  document.getElementById("crown").checked = S.crown;
  seg("unlockMode", [["all","Assume all"],["mine","Mine only"],["none","None"]], "unlockMode", refresh);
}
function refresh(){
  renderSpares();
  document.getElementById("jazzHint").textContent = JAZZ_HINTS[S.jazz];
  document.getElementById("goalHint").textContent = GOAL_HINTS[S.goal];
  document.getElementById("playHint").textContent = PLAY_HINTS[S.play];
  document.getElementById("focusHint").textContent = FOCUS_HINTS[S.focus];
  document.getElementById("smeechHint").textContent = SMEECH_HINTS[S.smeech];
  document.getElementById("collabNeed").style.display = S.collab ? "" : "none";
  renderUnlocks();
  document.getElementById("slotNote").textContent = teamSize()+" units on board";
  renderEmblems(); renderPool();
}
document.getElementById("crown").onchange=e=>{S.crown=e.target.checked;save();refresh();};
const compIcon = name => `<img class="cico" src="art/components/${COMPONENT_ICON[name]}.png" alt="${name}" title="${name}" loading="lazy">`;
let lastRes = null;
function renderSpares(){
  const el = document.getElementById("spares"); el.innerHTML = "";
  for (const [key, name] of [["spat","Spatula"],["pan","Frying Pan"]]){
    const n = S[key]||0;
    const row = document.createElement("div"); row.className = "spare"+(n?" on":"");
    row.innerHTML = `${compIcon(name)}<span class="name">${name}</span><span class="ctl"><button type="button" aria-label="Remove a ${name}" ${n?"":"disabled"}>−</button><span class="n">${n}</span><button type="button" aria-label="Add a ${name}" ${n>=4?"disabled":""}>+</button></span>`;
    const [minus,,plus] = row.querySelector(".ctl").children;
    minus.onclick = ()=>{ S[key]=Math.max(0,n-1); save(); renderSpares(); if (lastRes && !lastRes.error) renderResults(lastRes); };
    plus.onclick = ()=>{ S[key]=Math.min(4,n+1); save(); renderSpares(); if (lastRes && !lastRes.error) renderResults(lastRes); };
    el.appendChild(row);
  }
}
/* craft advice line for one comp */
function craftHTML(ids){
  const adv = craftAdvice(ids); if (!adv) return "";
  if (!adv.steps.length){
    const c = adv.closest;
    const near = c ? ` Closest: ${compIcon(c.base)}<i>+</i>${compIcon(c.comp)} ${c.trait} Emblem puts ${c.trait} at ${c.after}, ${c.short} short of ${c.next}.` : "";
    return `<div class="craft"><span class="craft-lbl">Craft</span><span class="craft-none">No craftable emblem reaches a new tier on this board, so hold it.${near}</span></div>`;
  }
  const parts = adv.steps.map(st=>{
    if (st.kind==="slot") return `<span class="craft-step" title="${st.item}: +1 team size">${compIcon(st.pair[0])}<i>+</i>${compIcon(st.pair[1])}<b>${st.item}</b><em>+1 slot: add ${UNITS[st.add].name}</em></span>`;
    const gain = st.tierUp ? `${st.trait} ${st.before} to ${st.after}, new tier` : `${st.trait} ${st.before} to ${st.after}`;
    return `<span class="craft-step${st.tierUp?" up":""}" title="${st.base} + ${st.comp}">${compIcon(st.base)}<i>+</i>${compIcon(st.comp)}<b>${st.trait} Emblem</b><em>${gain}</em></span>`;
  }).join("");
  const left = adv.left.spat + adv.left.pan;
  return `<div class="craft"><span class="craft-lbl">Craft</span>${parts}${left?`<span class="craft-none">${left} left over: nothing else helps this board.</span>`:""}</div>`;
}
const UNLOCK_HINTS = {
  all:"Every unlockable can appear, as long as you meet its level requirement.",
  mine:"Only the unlockables you tick below can appear. Tick a unit once you've unlocked it this game.",
  none:"No unlockable units."
};
document.addEventListener("input", e=>{ if (e.target.id==="unlockFind") renderUnlocks(); });
function renderUnlocks(){
  const list = UNITS.filter(u=>u.unlock);
  document.getElementById("unlockHint").textContent = UNLOCK_HINTS[S.unlockMode];
  document.getElementById("unlockCount").textContent = `${list.filter(u=>S.unlocked[u.id]).length}/${list.length} unlocked`;
  const el = document.getElementById("unlockList"); el.innerHTML="";
  const find = document.getElementById("unlockFind");
  el.style.display = find.style.display = S.unlockMode==="none" ? "none" : "";
  const q = find.value.trim().toLowerCase();
  const shown = list.filter(u=>!q || [u.name, ...u.traits, UNLOCK_HOW[u.name]||"", u.cost+"-cost"].some(x=>x.toLowerCase().includes(q)));
  if (!shown.length) el.innerHTML = `<p class="hint" style="margin:4px 2px">No unlockable matches “${q.replace(/[<>&"]/g,"")}”.</p>`;
  for (const u of shown){
    const on = !!S.unlocked[u.id];
    const b = document.createElement("button"); b.type="button";
    b.className = "ul"+(on?" on":"");
    b.style.setProperty("--cc", `var(--c${u.cost===7?5:u.cost})`);
    b.setAttribute("aria-pressed", String(on));
    b.title = `${u.name} (${u.cost}-cost): ${UNLOCK_HOW[u.name]||"unlock condition unknown"}`;
    b.innerHTML = `${iconHTML(u,"pico")}<span>${u.name}</span><small>${UNLOCK_HOW[u.name]||""}</small>`;
    b.onclick = ()=>{ if(on) delete S.unlocked[u.id]; else S.unlocked[u.id]=true; if(S.unlockMode==="all") S.unlockMode="mine"; save(); renderControls(); refresh(); };
    el.appendChild(b);
  }
}

function renderEmblems(){
  const el = document.getElementById("emblems"); el.innerHTML="";
  const block = (title, names)=>{
    const h=document.createElement("div"); h.className="emb-head"; h.textContent=title; el.appendChild(h);
    for (const t of names){
      const n = S.emblems[t]||0;
      const dis = t==="Jazz" && S.jazz==="off";
      const row=document.createElement("div"); row.className="emb"+(n&&!dis?" on":"")+(dis?" dis":"");
      row.innerHTML=`<span class="name" title="${t}">${t}</span><span class="ctl"><button type="button" aria-label="Remove ${t} emblem" ${!n||dis?"disabled":""}>−</button><span class="n">${n||""}</span><button type="button" aria-label="Add ${t} emblem" ${n>=3||dis?"disabled":""}>+</button></span>`;
      const [minus,,plus] = row.querySelector(".ctl").children;
      minus.onclick=()=>{S.emblems[t]=Math.max(0,n-1); if(!S.emblems[t]) delete S.emblems[t]; save(); renderEmblems();};
      plus.onclick=()=>{S.emblems[t]=Math.min(3,n+1); save(); renderEmblems();};
      el.appendChild(row);
    }
  };
  block("Origins", Object.keys(ORIGINS));
  block("Classes", Object.keys(CLASSES));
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
      const st=S.pin[u.id];
      const b=document.createElement("button"); b.type="button";
      b.className="pc"+(c===7?" c7":"")+(st==="lock"?" locked":"")+(st==="ban"?" banned":"")+(u.traits.includes("Collab")?" collab":"")+(!eligible(u)&&st!=="lock"?" na":"");
      b.style.setProperty("--cc", `var(--c${c===7?5:c})`);
      const gate = u.minLevel?` · Lv${u.minLevel}`:"";
      b.title = u.traits.join(", ")+(u.unlock?" · unlockable"+gate:"");
      b.innerHTML=`${iconHTML(u,"pico")}${u.name}<small>${u.traits.filter(t=>!TRAITS[t].unique).join(" · ")||u.traits[0]}</small>`;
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
function compText(letter, ev, sorted, holders, traitList, plan){
  const L = [];
  let head = `TFT Set 19 comp ${letter} · Level ${S.level}${S.crown?" (+1 slot)":""} · ${ev.nonUnique} active traits · ${ev.cost} total cost`;
  if (ev.jazzTier){ const [hp,da]=JAZZ_VALUES[ev.jazzTier-1]; head += ` · Jazz ${[2,3,4][ev.jazzTier-1]}: +${fmt(ev.nonUnique*hp)}% HP, +${fmt(ev.nonUnique*da)}% Dmg Amp`; }
  L.push(head, "");
  L.push("Units: " + sorted.map(u=>`${u.name} (${u.cost})`).join(", "));
  const emb = sorted.filter(u=>holders[u.id]).map(u=>`${holders[u.id].join(" + ")} emblem on ${u.name}`);
  if (emb.length) L.push("Emblems: " + emb.join("; "));
  const on = traitList.filter(x=>x.tier);
  L.push("Traits: " + on.filter(x=>!TRAITS[x.t].unique).map(x=>`${x.n} ${x.t}`).join(", "));
  const uniq = on.filter(x=>TRAITS[x.t].unique);
  if (uniq.length) L.push("Unique: " + uniq.map(x=>x.t).join(", "));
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
    const comp = btn.closest(".comp"); let box = comp.querySelector(".copybox");
    if (!box){ box = document.createElement("textarea"); box.className="copybox"; box.readOnly=true; box.setAttribute("aria-label","Comp text to copy"); comp.querySelector(".comp-top").after(box); }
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
function renderResults(res){
  const el=document.getElementById("results");
  document.getElementById("resMeta").textContent="";
  if (res.error){ el.innerHTML=`<div class="err">${res.error}</div>`; return; }
  if (!res.picked.length){ el.innerHTML=`<div class="empty">No comps found. Try loosening the settings.</div>`; return; }
  const jazzLabel = {off:"no Jazz",any:"best Jazz","2":"Jazz 2","3":"Jazz 3","4":"Jazz 4"}[S.jazz];
  document.getElementById("resMeta").textContent=`Level ${S.level}${S.crown?" +1":""} · ${res.N} units · ${PLAY_LABEL[playStyle()]} · ${jazzLabel} · ${res.explored} distinct boards explored`;
  const wrap=document.createElement("div"); wrap.className="comps";
  res.picked.forEach((c,idx)=>{
    const ev=c.ev; const play=playOf(c.ids); const plan=itemPlan(ev.team, play);
    const holders=assignEmblems(ev, new Set(plan.map(p=>p.u.id)));
    const itemsHTML = plan.length ? `<div class="items">${plan.map(p=>`
      <div class="ih" style="--cc:var(--c${p.u.cost===7?5:p.u.cost})">
        ${iconHTML(p.u,"ico sm")}
        <div class="who"><b>${p.u.name}</b><span>${p.label}</span></div>
        <div class="its">${p.items.map(it=>`<span class="it${it.gen?" gen":""}" role="img" aria-label="${it.name}" title="${it.name}${it.gen?" (general pick for this role, no match data yet)":""}">${itemIcon(it.name)}</span>`).join("")}</div>
      </div>`).join("")}</div>` : "";
    const div=document.createElement("article"); div.className="comp"; div.style.animationDelay=(idx*50)+"ms";
    let jazzHTML="";
    if (ev.jazzTier){
      const [hp,da]=JAZZ_VALUES[ev.jazzTier-1];
      jazzHTML=`<div class="jazzread" title="Jazz ${[2,3,4][ev.jazzTier-1]}: ${hp}% HP and ${da}% Damage Amp per active non-unique trait">
        <div class="stat"><b>+${fmt(ev.nonUnique*hp)}%</b><span>team Health</span></div>
        <div class="stat"><b>+${fmt(ev.nonUnique*da)}%</b><span>team Dmg Amp</span></div>
        <div class="stat"><b>+${fmt(ev.nonUnique*hp*JAZZ_UNIT_MULT)}% / ${fmt(ev.nonUnique*da*JAZZ_UNIT_MULT)}%</b><span>on Jazz units</span></div></div>`;
    }
    const sorted = ev.team.slice().sort((a,b)=>a.cost-b.cost||a.name.localeCompare(b.name));
    const unitsHTML = sorted.map(u=>`<div class="unit${u.cost===7?" c7":""}${S.pin[u.id]==="lock"?" locked":""}" style="--cc:var(--c${u.cost===7?5:u.cost})">
      ${iconHTML(u,"ico")}<div class="txt">
      <div class="nm">${u.name}<i>${u.cost}</i></div><div class="tr">${u.traits.join(" · ")}</div>
      ${holders[u.id]?`<span class="emblem-on">+ ${holders[u.id].join(", ")} emblem</span>`:""}</div></div>`).join("");
    const traitList = Object.entries(ev.counts).map(([t,n])=>({t,n,tier:tierOf(t,n)}))
      .sort((a,b)=>(b.tier>0)-(a.tier>0) || TRAITS[a.t].unique-TRAITS[b.t].unique || b.tier-a.tier || b.n-a.n || a.t.localeCompare(b.t));
    const traitsHTML = traitList.map(({t,n,tier})=>{
      const bp=TRAITS[t].bp;
      const bpStr = TRAITS[t].unique ? "unique" : bp.map(b=>n>=b?`<b>${b}</b>`:b).join("/");
      const cls = tier ? "on "+tierClass(t,tier) : "off";
      return `<span class="tc ${cls}${t==="Jazz"?" jazz":""}"><span class="cnt">${n}</span>${t} <span class="bp">${bpStr}</span></span>`;
    }).join("");
    const wastedTxt = Object.entries(ev.wasted).map(([t,n])=>`${n} ${t}`).join(", ");
    div.innerHTML=`<div class="comp-top">
        <span class="rank">${String.fromCharCode(65+idx)}</span>
        <div class="stat"><b>${ev.nonUnique}</b><span>active traits${ev.active>ev.nonUnique?` (+${ev.active-ev.nonUnique} unique)`:""}</span></div>
        <div class="stat"><b>${ev.cost}</b><span>total cost</span></div>
        <div class="playread g${play.grade}" title="${play.notes.length?play.notes.join(' · '):'Carry and tank fit this playstyle'}"><b>${play.grade}</b><div class="stat"><b>${PLAY_LABEL[play.style]}</b><span>board strength ${Math.round(play.score)}/100</span></div></div>
        ${jazzHTML}
        <div class="comp-actions"><button class="btn" data-a="lock" type="button">Lock these units</button><button class="btn primary" data-a="code" type="button" title="Paste into the in-game Team Planner">Copy team code</button><button class="btn" data-a="copy" type="button" title="Units, traits and items as text">Copy text</button></div>
      </div>
      <div class="units">${unitsHTML}</div>
      ${itemsHTML}
      ${craftHTML(c.ids)}
      <div class="traits">${traitsHTML}</div>
      ${play.notes.length?`<p class="note warn">${play.notes.join(" · ")}</p>`:""}
      ${wastedTxt?`<p class="note">No unit can hold: ${wastedTxt} emblem. Swap in a unit without that trait.</p>`:""}
      ${ev.jazzTier?`<p class="note"><b>Jazz ${[2,3,4][ev.jazzTier-1]}</b> counts ${ev.nonUnique} active non-unique traits, Jazz included.</p>`:""}`;
    div.querySelector('[data-a="lock"]').onclick=()=>{ for(const u of ev.team) S.pin[u.id]="lock"; save(); setPoolOpen(true); renderPool(); document.getElementById("poolTitle").scrollIntoView({behavior:"smooth"}); };
    div.querySelector('[data-a="code"]').onclick=(e)=>{
      const tc = teamCode(ev.team);
      copyText(tc.code, e.target, "Copy team code");
      if (tc.dropped) e.target.title = `Team Planner holds 10 champions; ${tc.dropped} lowest-cost left out.`;
    };
    div.querySelector('[data-a="copy"]').onclick=(e)=>{
      copyText(compText(String.fromCharCode(65+idx), ev, sorted, holders, traitList, plan) + String.fromCharCode(10) + "Team code: " + teamCode(ev.team).code, e.target, "Copy text");
    };
    wrap.appendChild(div);
  });
  el.innerHTML=""; el.appendChild(wrap);
}

document.getElementById("go").onclick=()=>{
  const b=document.getElementById("go"); b.disabled=true; b.textContent="Building…";
  setTimeout(()=>{ const t=performance.now(); const res=search(); lastRes=res; renderResults(res); b.disabled=false; b.textContent="Build comps";
    document.getElementById("resTitle").scrollIntoView({behavior:"smooth"}); console.log("search ms", Math.round(performance.now()-t)); }, 20);
};

applyCollab(); renderCollab(); renderControls(); refresh(); setPoolOpen(S.poolOpen);
