/* Comp engine: settings state, eligibility, scoring, search, item plan. No rendering. */
/* ---------- STATE ---------- */
const DEFAULTS = {level:9, crown:false, jazz:"2", goal:"wide", maxcost:7, unlockMode:"all", unlocked:{}, smeech:"auto", play:"auto", focus:"balanced", poolOpen:false, spat:0, pan:0, collab:0, collabNeed:0, emblems:{}, pin:{}};
let stored = {};
try { stored = JSON.parse(localStorage.getItem("tft19-builder")||"{}"); } catch(e) {}
let S = Object.assign({}, DEFAULTS, stored);
S.emblems = Object.assign({}, S.emblems); S.pin = Object.assign({}, S.pin); S.unlocked = Object.assign({}, S.unlocked);
if (stored.unlockables===false && !stored.unlockMode) S.unlockMode = "none";
const save = ()=>{ try { localStorage.setItem("tft19-builder", JSON.stringify(S)); } catch(e) {} };
const teamSize = ()=> S.level + (S.crown?1:0);

/* ---------- POOL ---------- */
function eligible(u){
  if (u.name==="Smeech" && S.smeech!=="auto") return S.smeech==="in" && S.level>=9 && S.maxcost>=7 && S.jazz!=="off";
  if (u.cost > S.maxcost) return false;
  if (u.unlock){
    if (S.unlockMode==="none") return false;
    if (S.unlockMode==="mine") return !!S.unlocked[u.id] && !(S.jazz==="off" && u.traits.includes("Jazz"));
    if (u.minLevel && u.minLevel > S.level) return false;
  }
  if (S.jazz==="off" && u.traits.includes("Jazz")) return false;
  return true;
}

/* ---------- EVALUATION ---------- */
function tierOf(trait, n){ const bp=TRAITS[trait].bp; let t=0; for(const b of bp) if(n>=b) t++; return t; }
function evaluate(ids){
  const team = ids.map(i=>UNITS[i]);
  const counts = {};
  for (const u of team) for (const t of u.traits) counts[t]=(counts[t]||0)+1;
  const emb = {}, wasted = {};
  for (const [t,n] of Object.entries(S.emblems)){
    if (!n || (t==="Jazz" && S.jazz==="off")) continue;
    const holders = team.filter(u=>!u.traits.includes(t)).length;
    const eff = Math.min(n, holders);
    emb[t]=eff; if (eff<n) wasted[t]=n-eff;
    counts[t]=(counts[t]||0)+eff;
  }
  let active=0, nonUnique=0, tierSum=0, depth=0;
  for (const [t,n] of Object.entries(counts)){
    const tier = tierOf(t,n); if(!tier) continue;
    active++; if(!TRAITS[t].unique){ nonUnique++; tierSum+=tier; depth += TRAITS[t].bp[tier-1]; }
  }
  const jazzCount = counts["Jazz"]||0, jazzTier = tierOf("Jazz", jazzCount);
  return {team, counts, emb, wasted, active, nonUnique, tierSum, depth, jazzCount, jazzTier,
    cost: team.reduce((a,u)=>a+u.cost,0)};
}
function score(ev){ return scoreParts(ev.nonUnique, ev.active-ev.nonUnique, ev.tierSum, ev.depth, ev.cost, ev.jazzCount, ev.jazzTier, ev.counts["Collab"]||0); }
function scoreParts(nonUnique, uniq, tierSum, depth, cost, jazzCount, jazzTier, collabCount){
  let s;
  if (S.goal==="wide") s = nonUnique*100 + tierSum*12 + uniq*6;
  else if (S.goal==="balanced") s = nonUnique*60 + tierSum*35 + depth*4;
  else s = nonUnique*20 + tierSum*40 + depth*12;
  s += cost*1.2;                                   // prefer stronger units on ties
  const need = NEED[S.jazz]||0;
  if (need && jazzCount !== need) s -= 5000*Math.abs(need-jazzCount);
  if (jazzTier) s += nonUnique*JAZZ_VALUES[jazzTier-1][0]*40; // real Jazz payoff
  const cneed = S.collab ? S.collabNeed : 0;
  if (cneed && collabCount < cneed) s -= 5000*(cneed-collabCount);
  return s;
}
const NEED = {"2":2,"3":3,"4":4};

/* fast numeric scorer used inside the search loop */
const TNAMES = Object.keys(TRAITS), TIDX = Object.fromEntries(TNAMES.map((t,i)=>[t,i]));
const TBP = TNAMES.map(t=>TRAITS[t].bp), TUNI = TNAMES.map(t=>TRAITS[t].unique);
const UT = UNITS.map(u=>u.traits.map(t=>TIDX[t]));
const JAZZ_I = TIDX["Jazz"];
/* give the chosen Collab group the Collab trait (Sona keeps hers from base data) */
function applyCollab(){
  const members = new Set(S.collab ? COLLAB_GROUPS[S.collab-1] : []);
  for (const u of UNITS){
    u.traits = members.has(u.name) && !u.baseTraits.includes("Collab") ? u.baseTraits.concat("Collab") : u.baseTraits.slice();
    UT[u.id] = u.traits.map(t=>TIDX[t]);
  }
}
const CNT = new Int16Array(TNAMES.length);
let EMB = new Int16Array(TNAMES.length), EMB_LIST = [];
function prepEmblems(){
  EMB = new Int16Array(TNAMES.length); EMB_LIST=[];
  for (const [t,n] of Object.entries(S.emblems)){ if(!n || (t==="Jazz"&&S.jazz==="off")) continue; EMB[TIDX[t]]=n; EMB_LIST.push(TIDX[t]); }
}
function fastScore(ids){
  CNT.fill(0); let cost=0;
  for (const i of ids){ cost+=UNITS[i].cost; for (const t of UT[i]) CNT[t]++; }
  const n = ids.length;
  for (const t of EMB_LIST){ CNT[t] += Math.min(EMB[t], n - CNT[t]); }
  let nonUnique=0, uniq=0, tierSum=0, depth=0;
  for (let t=0;t<CNT.length;t++){
    const c=CNT[t]; if(!c) continue; const bp=TBP[t]; let tier=0; while(tier<bp.length && c>=bp[tier]) tier++;
    if(!tier) continue; if(TUNI[t]) uniq++; else { nonUnique++; tierSum+=tier; depth+=bp[tier-1]; }
  }
  const jc=CNT[JAZZ_I]; let jt=0; while(jt<3 && jc>=TBP[JAZZ_I][jt]) jt++;
  return scoreParts(nonUnique, uniq, tierSum, depth, cost, jc, jt, CNT[TIDX["Collab"]]) + FOCUS_W[S.focus]*playEval(ids, CNT).score;
}

/* ---------- PLAYABILITY ----------
   Meta check (op.gg / tactics.tools, patch 19.1b): fast 8/9 comps run 4-5 cost carries with
   4-5 cost tanks and ~2 itemized frontliners; reroll comps carry with 1-3 costs at level 5-7.
   Score 0-100 for how well the board fits its playstyle. */
const FOCUS_W = {traits:4, leantraits:8, balanced:12, leanplay:18, play:24};
const ROLE = UNITS.map(u=>BUILDS[u.name].role);
const PLAY_PTS = {
  fast:   {carry:{1:0,2:4,3:14,4:30,5:32,7:34}, carry2:{1:0,2:3,3:8,4:14,5:15,7:15}, tank:{1:4,2:6,3:12,4:22,5:24,7:24}, tank2:{1:3,2:4,3:7,4:10,5:10,7:10}},
  reroll: {carry:{1:26,2:30,3:30,4:12,5:8,7:0},  carry2:{1:10,2:12,3:12,4:8,5:6,7:4},  tank:{1:16,2:20,3:22,4:18,5:16,7:12}, tank2:{1:6,2:8,3:8,4:8,5:8,7:6}}
};
const PLAY_LABEL = {reroll:"Reroll", fast8:"Fast 8", fast9:"Fast 9"};
const playStyle = ()=> S.play!=="auto" ? S.play : (S.level<=7 ? "reroll" : S.level===8 ? "fast8" : "fast9");
function activeTraitsOf(id, cnt){
  let n=0; for (const t of UT[id]){ if (TUNI[t]) continue; const bp=TBP[t]; if (cnt[t]>=bp[0]) n++; } return n;
}
/* cnt = trait counts for this board (CNT filled by fastScore) */
function playEval(ids, cnt){
  const style = playStyle(), P = PLAY_PTS[style==="reroll"?"reroll":"fast"];
  const pick = (role, table)=> ids.filter(i=>role.includes(ROLE[i])).sort((a,b)=>table[UNITS[b].cost]-table[UNITS[a].cost] || UNITS[b].cost-UNITS[a].cost);
  const carries = pick(["AD","AP"], P.carry), tanks = pick(["tank"], P.tank);
  const carry = carries[0], carry2 = carries[1] ?? ids.find(i=>ROLE[i]==="util"), tank = tanks[0], tank2 = tanks[1];
  const notes = [];
  let sc = 0;
  if (carry===undefined) notes.push("No real carry");
  else {
    sc += P.carry[UNITS[carry].cost];
    const syn = activeTraitsOf(carry, cnt);
    sc += syn>=2 ? 10 : syn===1 ? 6 : 0;
    if (!syn) notes.push(`${UNITS[carry].name} has no active trait`);
    if (style!=="reroll" && UNITS[carry].cost<=3) notes.push(`Main carry is only ${UNITS[carry].cost}-cost`);
    if (style==="reroll" && UNITS[carry].cost>=4) notes.push("Carry is too expensive to reroll");
  }
  if (carry2!==undefined) sc += P.carry2[UNITS[carry2].cost];
  if (tank===undefined) notes.push("No tank");
  else { sc += P.tank[UNITS[tank].cost]; if (style!=="reroll" && UNITS[tank].cost<=3) notes.push(`Main tank is only ${UNITS[tank].cost}-cost`); }
  if (tank2!==undefined) sc += P.tank2[UNITS[tank2].cost];
  if (tanks.length<2){ sc -= 10; notes.push("Thin frontline"); }
  if (tanks.length>4) sc -= 4*(tanks.length-4);
  if (carries.length>4) sc -= 3*(carries.length-4);
  if (style!=="reroll"){
    const big = ids.filter(i=>UNITS[i].cost>=4).length;
    sc += Math.min(style==="fast9"?12:9, big*(style==="fast9"?2:1.5));
  }
  sc = Math.max(0, Math.min(100, sc));
  const grade = sc>=85?"S":sc>=72?"A":sc>=58?"B":sc>=45?"C":"D";
  return {score:sc, grade, style, carry, carry2, tank, tank2, notes};
}

/* ---------- SEARCH (simulated annealing, many restarts) ---------- */
function search(){
  const N = teamSize();
  const SMEECH = UNITS.find(u=>u.name==="Smeech").id;
  if (S.smeech==="in"){
    if (S.level < 9) return {error:"Smeech can only be unlocked at level 9. Set the level to 9 or 10, or set Smeech to Auto."};
    if (S.jazz==="off") return {error:"Smeech is a Jazz unit, so he can't be included while Jazz is excluded. Change one of the two settings."};
    if (S.maxcost < 7) return {error:"Smeech is a 7-cost. Set the highest unit cost to 7 to include him."};
  }
  const locked = UNITS.filter(u=>S.pin[u.id]==="lock" || (S.smeech==="in" && u.id===SMEECH)).map(u=>u.id);
  const lockSlots = locked.reduce((a,i)=>a+UNITS[i].slots,0);
  const free = N - lockSlots;
  if (free < 0) return {error:`You locked ${lockSlots} slots but the board only has ${N}. Unlock some champions.`};
  const pool = UNITS.filter(u=>eligible(u) && !(u.id===SMEECH && S.smeech!=="auto") && u.slots===1 && S.pin[u.id]!=="ban" && S.pin[u.id]!=="lock" && !(CONFLICT[u.id]!==undefined && locked.includes(CONFLICT[u.id]))).map(u=>u.id);
  if (pool.length < free) return {error:"Not enough eligible champions. Loosen the cost limit or remove some bans."};
  const need = {"2":2,"3":3,"4":4}[S.jazz]||0;
  const jazzAvail = pool.filter(i=>UNITS[i].traits.includes("Jazz")).length + locked.filter(i=>UNITS[i].traits.includes("Jazz")).length + (S.emblems.Jazz||0);
  if (need && jazzAvail < need){
    const missing = UNITS.filter(u=>u.traits.includes("Jazz") && !eligible(u)).map(u=>u.name+(u.minLevel?` (Lv${u.minLevel})`:"")).join(", ");
    return {error:`Jazz ${need} needs ${need} Jazz sources but only ${jazzAvail} are available. ${missing?"Not available right now: "+missing+". ":""}Add a Jazz emblem, raise the level or cost limit, or pick a lower Jazz goal.`};
  }
  const cneed = S.collab ? S.collabNeed : 0;
  const collabAvail = pool.concat(locked).filter(i=>UNITS[i].traits.includes("Collab")).length + (S.emblems.Collab||0);
  if (cneed && collabAvail < cneed) return {error:`Collab ${cneed} needs ${cneed} Collab champions but only ${collabAvail} can be fielded with these settings. Raise the level or cost limit, remove bans, or add a Collab emblem.`};
  const conflictOK = (set, c)=> CONFLICT[c]===undefined || !set.has(CONFLICT[c]);
  prepEmblems();
  const found = new Map();
  const RESTARTS = 70, ITERS = 2600;
  for (let r=0;r<RESTARTS;r++){
    // random start
    const shuffled = pool.slice().sort(()=>Math.random()-.5);
    const cur = []; const inSet = new Set(locked);
    for (const c of shuffled){ if(cur.length>=free) break; if(conflictOK(inSet,c)){cur.push(c); inSet.add(c);} }
    if (free===0){ const ev=evaluate(locked); found.set("L",{ids:locked.slice(),ev,s:fastScore(locked)}); break; }
    let curS = fastScore(locked.concat(cur));
    let best = cur.slice(), bestS = curS;
    let T = 90;
    for (let it=0; it<ITERS; it++){
      const i = Math.floor(Math.random()*free);
      const c = pool[Math.floor(Math.random()*pool.length)];
      if (inSet.has(c)) continue;
      const old = cur[i]; inSet.delete(old);
      if (!conflictOK(inSet,c)){ inSet.add(old); continue; }
      cur[i]=c; inSet.add(c);
      const s = fastScore(locked.concat(cur));
      if (s>=curS || Math.random() < Math.exp((s-curS)/T)){ curS=s; if(s>bestS){bestS=s;best=cur.slice();} }
      else { inSet.delete(c); cur[i]=old; inSet.add(old); }
      T = Math.max(1.5, T*0.9985);
    }
    // hill-climb polish: try every single swap until no improvement
    let improved=true; const bset=new Set(locked.concat(best));
    while(improved){ improved=false;
      for (let i=0;i<free;i++) for (const c of pool){
        if (bset.has(c)) continue; const old=best[i]; bset.delete(old);
        if (!conflictOK(bset,c)){ bset.add(old); continue; }
        best[i]=c; const s=fastScore(locked.concat(best));
        if (s>bestS+1e-9){ bestS=s; bset.add(c); improved=true; } else { best[i]=old; bset.add(old); }
      }
    }
    const ids = locked.concat(best);
    const key = ids.slice().sort((a,b)=>a-b).join(",");
    if (!found.has(key)) found.set(key,{ids, ev:evaluate(ids), s:bestS});
  }
  // pick diverse top results (differ by at least 2 units)
  const all = [...found.values()].sort((a,b)=>b.s-a.s);
  const picked = [];
  for (const c of all){
    const set = new Set(c.ids);
    if (picked.every(p=>p.ids.filter(x=>!set.has(x)).length>=2)) picked.push(c);
    if (picked.length>=6) break;
  }
  return {picked, N, explored: found.size};
}

/* 2 carries (highest cost, carry role) + 1 tank get items */
function itemPlan(team, play){
  const picks = [];
  const add = (id, label)=>{ if (id!==undefined) picks.push({u:UNITS[id], label}); };
  add(play.carry, "Main carry · "+(play.carry!==undefined?ROLE_LABEL[ROLE[play.carry]]:""));
  if (play.carry2!==undefined) add(play.carry2, ROLE[play.carry2]==="util" ? "Support" : "Second carry · "+ROLE_LABEL[ROLE[play.carry2]]);
  add(play.tank, "Main tank");
  return picks.map(p=>({...p, items:BUILDS[p.u.name].items}));
}
/* full playability readout for a finished board */
function playOf(ids){ fastScore(ids); return playEval(ids, CNT); }

/* ---------- RESULT HELPERS ---------- */
function tierClass(trait, tier){
  const info=TRAITS[trait]; if(info.unique) return "uniq";
  const k=info.bp.length;
  if (k===1) return "gold";
  if (k===2) return tier===1?"bronze":"gold";
  if (tier===k && k>=4) return "prism";
  const denom = k>=4 ? k-1 : k;
  return ["bronze","silver","gold"][Math.min(2,Math.floor((tier-1)/denom*3))];
}
function assignEmblems(ev, avoid){
  const holders = {}; const load = {};
  const busy = u => avoid && avoid.has(u.id) ? 1 : 0;   // keep emblems off item holders when possible
  for (const [t,n] of Object.entries(ev.emb)){
    const cands = ev.team.filter(u=>!u.traits.includes(t)).sort((a,b)=>busy(a)-busy(b) || (load[a.id]||0)-(load[b.id]||0) || b.cost-a.cost);
    for (let k=0;k<n;k++){ const u=cands[k]; (holders[u.id]=holders[u.id]||[]).push(t); load[u.id]=(load[u.id]||0)+1; }
  }
  return holders;
}
function fmt(x){ return (Math.round(x*100)/100).toString(); }

/* ---------- EMBLEM CRAFTING ADVICE ----------
   Greedy: with the spare Spatulas/Pans, pick the craft that raises this board's score most, then the next.
   A pair of Spatula/Pan can instead become a +1 team slot item (best extra unit is added). */
function scoreWithEmblems(ids, extra){
  const keepE = EMB, keepL = EMB_LIST;
  EMB = Int16Array.from(keepE); EMB_LIST = keepL.slice();
  for (const [ti,n] of Object.entries(extra)){ if (!EMB[ti]) EMB_LIST.push(+ti); EMB[ti] += n; }
  const sc = fastScore(ids);
  EMB = keepE; EMB_LIST = keepL;
  return sc;
}
function traitCount(ids, trait, extra){
  const ti = TIDX[trait]; let base = ids.filter(i=>UT[i].includes(ti)).length;
  const emb = (EMB[ti]||0) + (extra[ti]||0);
  return base + Math.min(emb, ids.length - base);
}
function craftAdvice(ids){
  let spat = S.spat, pan = S.pan; if (!spat && !pan) return null;
  prepEmblems();
  const extra = {}; let team = ids.slice(); const steps = [];
  let cur = scoreWithEmblems(team, extra);
  const pool = UNITS.filter(u=>eligible(u) && u.slots===1 && S.pin[u.id]!=="ban").map(u=>u.id);
  while (spat + pan > 0){
    let best = null;
    for (const base of ["Spatula","Frying Pan"]){
      if ((base==="Spatula" ? spat : pan) < 1) continue;
      for (const [comp, trait] of Object.entries(EMBLEM_RECIPES[base])){
        const ti = TIDX[trait]; const ex = {...extra, [ti]:(extra[ti]||0)+1};
        const sc = scoreWithEmblems(team, ex);
        if (!best || sc > best.sc) best = {kind:"emblem", base, comp, trait, ti, sc, ex};
      }
    }
    if (spat + pan >= 2){
      const pair = spat>=2 ? ["Spatula","Spatula"] : pan>=2 && !spat ? ["Frying Pan","Frying Pan"] : ["Frying Pan","Spatula"];
      for (const u of pool){
        if (team.includes(u) || (CONFLICT[u]!==undefined && team.includes(CONFLICT[u]))) continue;
        const sc = scoreWithEmblems(team.concat(u), extra);
        if (!best || sc > best.sc) best = {kind:"slot", pair, item:SLOT_ITEM[pair.join("+")], add:u, sc};
      }
    }
    if (!best || best.sc <= cur + 1e-9) break;
    if (best.kind==="emblem"){
      const before = traitCount(team, best.trait, extra), after = traitCount(team, best.trait, best.ex);
      steps.push({...best, before, after, bp:TRAITS[best.trait].bp,
        tierUp: tierOf(best.trait, after) > tierOf(best.trait, before)});
      Object.assign(extra, best.ex);
      if (best.base==="Spatula") spat--; else pan--;
    } else {
      steps.push(best); team = team.concat(best.add);
      for (const b of best.pair){ if (b==="Spatula") spat--; else pan--; }
    }
    cur = best.sc;
  }
  // nothing reached a breakpoint: name the craft that gets closest (fewest units short of its next tier)
  let closest = null;
  if (!steps.length){
    for (const base of ["Spatula","Frying Pan"]){
      if ((base==="Spatula" ? S.spat : S.pan) < 1) continue;
      for (const [comp, trait] of Object.entries(EMBLEM_RECIPES[base])){
        const ti = TIDX[trait], after = traitCount(team, trait, {[ti]:1});
        const next = TRAITS[trait].bp.find(b=>b>after); if (next===undefined) continue;
        const short = next - after;
        if (!closest || short < closest.short) closest = {base, comp, trait, after, next, short};
      }
    }
  }
  return {steps, left:{spat, pan}, closest};
}
