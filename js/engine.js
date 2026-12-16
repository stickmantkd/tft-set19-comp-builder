/* Comp engine: settings state, eligibility, scoring, search, item plan. No rendering. */
/* ---------- PAGE ----------
   index.html is the Comp Builder; ladder.html is the Trait Ladder page. Both share the saved settings S.
   On the ladder page Jazz is ignored (no Jazz target or bonus) and the goal is always Wide. */
const PAGE = (document.body && document.body.dataset.page) || "comps";
const LADDER_PAGE = PAGE === "ladder";
const JZ = ()=> LADDER_PAGE ? "none" : S.jazz;
const GOAL = ()=> LADDER_PAGE ? "wide" : S.goal;
/* ---------- STATE ---------- */
const DEFAULTS = {level:9, extra:0, jazz:"2", goal:"wide", maxcost:7, unlockMode:"all", unlocked:{}, smeech:"auto", play:"auto", focus:"balanced", poolOpen:false, spat:0, pan:0, req:{}, ladderTarget:"max", odds:true, collab:0, collabNeed:0, emblems:{}, pin:{}};
let stored = {};
try { stored = JSON.parse(localStorage.getItem("tft19-builder")||"{}"); } catch(e) {}
let S = Object.assign({}, DEFAULTS, stored);
S.req = Object.assign({}, S.req); S.emblems = Object.fromEntries(Object.entries(S.emblems||{}).filter(([t])=>EMBLEM_TRAITS.includes(t))); S.pin = Object.assign({}, S.pin); S.unlocked = Object.assign({}, S.unlocked);
if (stored.unlockables===false && !stored.unlockMode) S.unlockMode = "none";
const save = ()=>{ try { localStorage.setItem("tft19-builder", JSON.stringify(S)); } catch(e) {} };
if (stored.crown && stored.extra===undefined) S.extra = 1;   // old +1 checkbox
delete S.ladder;                                              // old ladder checkbox: ladder mode is its own page now
const teamSize = ()=> S.level + (S.extra||0);

/* ---------- POOL ---------- */
function eligible(u){
  // Smeech has his own Auto/Include/Exclude control: his unlock (9+ non-unique traits at level 9) is checked on the board itself
  if (u.name==="Smeech") return S.smeech!=="out" && S.level>=9 && S.maxcost>=7 && JZ()!=="off";
  if (u.cost > S.maxcost) return false;
  if (u.unlock){
    if (S.unlockMode==="none") return false;
    if (S.unlockMode==="mine") return !!S.unlocked[u.id] && !(JZ()==="off" && u.traits.includes("Jazz"));
    if (u.minLevel && u.minLevel > S.level) return false;
  }
  if (JZ()==="off" && u.traits.includes("Jazz")) return false;
  return true;
}

/* why eligible(u) says no, in the same order: [short label, full sentence] */
function whyNot(u){
  if (eligible(u)) return null;
  const jazzOff = ["Jazz off", "Jazz is set to Exclude"];
  const cost = ["Over cost limit", `Highest unit cost is set to ${S.maxcost}`];
  if (u.name==="Smeech") return S.smeech==="out" ? ["Excluded", "Smeech is set to Exclude"]
    : S.level<9 ? ["Needs Lv 9", "Unlocks at level 9"] : S.maxcost<7 ? cost : jazzOff;
  if (u.cost > S.maxcost) return cost;
  if (u.unlock && S.unlockMode==="none") return ["Unlockables off", "Unlockable units are set to None"];
  if (u.unlock && S.unlockMode==="mine" && !S.unlocked[u.id]) return ["Not in your list", "Not picked in your unlockable units"];
  if (u.unlock && S.unlockMode==="all" && u.minLevel > S.level) return [`Needs Lv ${u.minLevel}`, `Unlocks at level ${u.minLevel}`];
  return jazzOff;
}

/* ---------- EVALUATION ---------- */
function tierOf(trait, n){ const bp=TRAITS[trait].bp; let t=0; for(const b of bp) if(n>=b) t++; return t; }
function evaluate(ids){
  const team = ids.map(i=>UNITS[i]);
  const counts = {};
  for (const u of team) for (const t of u.traits) counts[t]=(counts[t]||0)+1;
  const emb = {}, wasted = {};
  for (const [t,n] of Object.entries(S.emblems)){
    if (!n || (t==="Jazz" && JZ()==="off")) continue;
    const holders = team.filter(u=>!u.traits.includes(t)).length;
    const eff = Math.min(n, holders);
    emb[t]=eff; if (eff<n) wasted[t]=n-eff;
    counts[t]=(counts[t]||0)+eff;
  }
  fastScore(ids);                                   // works out which spares get crafted on this board
  const crafted = CRAFTED.map(([base, ti])=>{
    const trait = TNAMES[ti];
    counts[trait] = (counts[trait]||0)+1; emb[trait] = (emb[trait]||0)+1;
    return {base, trait, comp: Object.keys(EMBLEM_RECIPES[base]).find(c=>EMBLEM_RECIPES[base][c]===trait)};
  });
  let active=0, nonUnique=0, tierSum=0, depth=0;
  for (const [t,n] of Object.entries(counts)){
    const tier = tierOf(t,n); if(!tier) continue;
    active++; if(!TRAITS[t].unique){ nonUnique++; tierSum+=tier; depth += TRAITS[t].bp[tier-1]; }
  }
  const jazzCount = counts["Jazz"]||0, jazzTier = tierOf("Jazz", jazzCount);
  return {team, counts, emb, crafted, wasted, active, nonUnique, tierSum, depth, jazzCount, jazzTier,
    cost: team.reduce((a,u)=>a+u.cost,0)};
}
function score(ev){ return scoreParts(ev.nonUnique, ev.active-ev.nonUnique, ev.tierSum, ev.depth, ev.cost, ev.jazzCount, ev.jazzTier, ev.counts["Collab"]||0); }
function scoreParts(nonUnique, uniq, tierSum, depth, cost, jazzCount, jazzTier, collabCount){
  let s;
  if (GOAL()==="wide") s = nonUnique*100 + tierSum*12 + uniq*6;
  else if (GOAL()==="balanced") s = nonUnique*60 + tierSum*35 + depth*4;
  else s = nonUnique*20 + tierSum*40 + depth*12;
  s += cost*1.2;                                   // prefer stronger units on ties
  const need = NEED[JZ()]||0;
  if (need && jazzCount !== need) s -= 5000*Math.abs(need-jazzCount);
  if (jazzTier && JZ()!=="none") { // real Jazz payoff: team average, with the extra that Jazz champions get at 4
    const extra = (JAZZ_UNIT_MULT[jazzTier-1]-1) * Math.min(1, jazzCount/teamSize());
    s += nonUnique*JAZZ_VALUES[jazzTier-1][0]*40*(1+extra);
  }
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
/* required traits: each one short of its first breakpoint costs a big penalty, like the Jazz/Collab targets */
let REQ_LIST = [];
function prepEmblems(){
  REQ_LIST = Object.keys(S.req).filter(t=>S.req[t] && TIDX[t]!==undefined && !(t==="Jazz" && JZ()==="off")).map(t=>TIDX[t]);
  EMB = new Int16Array(TNAMES.length); EMB_LIST=[];
  for (const [t,n] of Object.entries(S.emblems)){ if(!n || (t==="Jazz"&&JZ()==="off")) continue; EMB[TIDX[t]]=n; EMB_LIST.push(TIDX[t]); }
}
/* Spare Spatulas/Pans are crafted inside the search: each one becomes the craftable emblem that
   reaches the best new breakpoint on this board (activating a trait beats raising one).
   Result for the last scored board is left in CRAFTED as [baseName, traitIndex] pairs. */
const EUSED = new Int16Array(TNAMES.length);
const CRAFT_T = {Spatula:Object.values(EMBLEM_RECIPES["Spatula"]).map(t=>TIDX[t]), "Frying Pan":Object.values(EMBLEM_RECIPES["Frying Pan"]).map(t=>TIDX[t])};
let CRAFTED = [];
function craftSpares(n){
  CRAFTED = [];
  let left = {Spatula:S.spat||0, "Frying Pan":S.pan||0};
  while (left.Spatula + left["Frying Pan"] > 0){
    let best = 0, bt = -1, bb = null;
    for (const base of ["Spatula","Frying Pan"]){
      if (!left[base]) continue;
      for (const t of CRAFT_T[base]){
        const c = CNT[t], unitsWith = c - EUSED[t];
        if (unitsWith + EUSED[t] >= n) continue;                     // no unit left to hold it
        const bp = TBP[t]; let o=0; while(o<bp.length && c>=bp[o]) o++;
        if (o>=bp.length || c+1 < bp[o]) continue;                   // +1 does not reach the next tier
        const g = (o===0 ? 1000 : 300) + bp[o];
        if (g > best){ best=g; bt=t; bb=base; }
      }
    }
    if (bt<0) break;
    CNT[bt]++; EUSED[bt]++; left[bb]--; CRAFTED.push([bb, bt]);
  }
}
const SMEECH_ID = UNITS.find(u=>u.name==="Smeech").id;
function fastScore(ids){
  CNT.fill(0); let cost=0;
  for (const i of ids){ cost+=UNITS[i].cost; for (const t of UT[i]) CNT[t]++; }
  const n = ids.length;
  EUSED.fill(0);
  for (const t of EMB_LIST){ const e = Math.min(EMB[t], n - CNT[t]); CNT[t] += e; EUSED[t] = e; }
  craftSpares(n);
  let nonUnique=0, uniq=0, tierSum=0, depth=0;
  for (let t=0;t<CNT.length;t++){
    const c=CNT[t]; if(!c) continue; const bp=TBP[t]; let tier=0; while(tier<bp.length && c>=bp[tier]) tier++;
    if(!tier) continue; if(TUNI[t]) uniq++; else { nonUnique++; tierSum+=tier; depth+=bp[tier-1]; }
  }
  const jc=CNT[JAZZ_I]; let jt=0; while(jt<3 && jc>=TBP[JAZZ_I][jt]) jt++;
  let miss = 0; for (const t of REQ_LIST){ const short = TBP[t][0] - CNT[t]; if (short > 0) miss += short; }
  if (S.smeech==="auto" && nonUnique < 9 && ids.includes(SMEECH_ID)) miss += 9 - nonUnique;   // board can't unlock him
  if (LADDER_PAGE){ const tgt = ladderTarget(); if (tgt && nonUnique < tgt) miss += tgt - nonUnique; }
  const play = playEval(ids, CNT);
  return scoreParts(nonUnique, uniq, tierSum, depth, cost, jc, jt, CNT[TIDX["Collab"]]) + FOCUS_W[S.focus]*play.score - 5000*miss
    + (LADDER_PAGE ? ladderScore(nonUnique) : 0) - (S.odds ? oddsPenalty(ids, play) : 0);
}

/* ---------- SHOP ODDS ----------
   shops(u) = expected number of shops (5 slots) to see one copy of this exact champion, at the easiest level
   from 3 up to your level (cheap units are usually bought earlier). 7-costs come from unlocks: no penalty.
   The main carry and main tank need 3 copies for 2-star, everyone else 1. */
let SHOPS = null, SHOPS_LEVEL = -1;
function shopsFor(cost, level){
  if (cost>5) return 1;
  let best = Infinity;
  for (let L=3; L<=Math.min(level,11); L++){
    const pSlot = (SHOP_ODDS[L][cost-1]/100) / UNIQUE_BY_COST[cost];
    if (pSlot>0) best = Math.min(best, 1 / (1 - Math.pow(1-pSlot, 5)));
  }
  return best;
}
function shopsTable(){
  if (SHOPS_LEVEL !== S.level){ SHOPS = UNITS.map(u=>shopsFor(u.cost, S.level)); SHOPS_LEVEL = S.level; }
  return SHOPS;
}
function oddsPenalty(ids, play){
  const sh = shopsTable(); let pen = 0;
  for (const i of ids){
    const key = i===play.carry || i===play.tank;
    pen += key ? 40*Math.max(0, Math.log2(3*sh[i]/30)) : 15*Math.max(0, Math.log2(sh[i]/10));
  }
  return pen;
}
/* readout for one board: hardest unit to hit and an easier level if there is one */
function hitInfo(ids, play){
  const need = i => (i===play.carry || i===play.tank) ? 3 : 1;
  const cost = (L)=> Math.max(...ids.map(i=>need(i)*shopsFor(UNITS[i].cost, L)));
  let worst = ids[0], ws = 0;
  for (const i of ids){ const v = need(i)*shopsFor(UNITS[i].cost, S.level); if (v>ws){ ws=v; worst=i; } }
  const grade = ws<=20 ? "Easy" : ws<=60 ? "OK" : "Hard";
  let better = null;
  if (grade!=="Easy") for (let L=S.level+1; L<=10; L++){ if (cost(L) <= Math.min(ws*0.6, 60)){ better = L; break; } }
  return {grade, worst, shops:ws, copies:need(worst), better};
}

/* ---------- TRAIT LADDER ---------- */
const ladderTarget = ()=> S.ladderTarget==="max" ? 0 : +S.ladderTarget;   // 0 = highest step possible
function ladderOf(n){
  let reached = null, next = null;
  for (const st of LADDER){ if (n>=st.at) reached = st; else { next = st; break; } }
  return {reached, next, short: next ? next.at - n : 0, steps: LADDER.filter(st=>n>=st.at).length};
}
function ladderScore(n){
  const L = ladderOf(n); let b = L.steps*15;
  if (n>=9) b += 150; if (n>=13) b += 400; if (n>=14) b += 250;
  if (L.next && L.short===1 && L.next.at>=9) b += 60;          // one trait away from a big step: keep it
  return b;
}
/* ---------- LADDER CLIMB ----------
   Level-by-level boards that lead to a finished comp: what to add and sell at each level.
   Works backward from the final board. No fixed limits per cost except CLIMB_MAX5 (the rest were removed at the user's request): shop odds
   decide, like oddsPenalty but stronger before level 8 (CLIMB_ODDS_W), when you see few shops. At the normal
   15, about 1 plan in 7 still had two 3-costs at level 4, which the user called almost impossible.
   A cost the shop can't show yet at that level is never used. No 7-costs before the final board.
   Prefers keeping units the next board still uses. */
const CLIMB_FROM = 4;
const CLIMB_ODDS_W = {4:50, 5:40, 6:35, 7:30, 8:8};   // level 9+: 15, same as oddsPenalty. 8 is low so 5-costs the next board keeps are worth it
const CLIMB_MAX5 = {8:2};                              // user's number: at most two 5-costs at level 8
const climbOdds = L => [1,2,3,4,5].map(c=> S.odds ? (CLIMB_ODDS_W[L]||15)*Math.max(0, Math.log2(shopsFor(c, L)/10)) : 0);
function climbTraits(ids){
  CNT.fill(0);
  for (const i of ids) for (const t of UT[i]) CNT[t]++;
  const n = ids.length;
  EUSED.fill(0);
  for (const t of EMB_LIST){ const e = Math.min(EMB[t], n - CNT[t]); CNT[t] += e; EUSED[t] = e; }
  craftSpares(n);
  let nonUnique=0, tierSum=0;
  for (let t=0;t<CNT.length;t++){
    const c=CNT[t]; if(!c || TUNI[t]) continue; const bp=TBP[t]; let tier=0; while(tier<bp.length && c>=bp[tier]) tier++;
    if (tier){ nonUnique++; tierSum+=tier; }
  }
  return {nonUnique, tierSum};
}
function climbPool(L){
  return UNITS.filter(u=>u.slots===1 && u.cost<=5 && shopsFor(u.cost, L)<Infinity && S.pin[u.id]!=="ban"
    && u.name!=="Smeech" && eligible(u) && !(u.minLevel && u.minLevel > L)).map(u=>u.id);
}
function climbBoard(size, pool, next, final, odds, max5){
  const nextSet = new Set(next), finalSet = new Set(final);
  const per = [0,0,0,0,0];
  const sc = (ids)=>{ const r = climbTraits(ids); let s = r.nonUnique*100 + r.tierSum*4;
    per.fill(0);
    for (const i of ids){ if (nextSet.has(i)) s += 30; if (finalSet.has(i)) s += 8; per[UNITS[i].cost-1]++; }
    for (let c=0;c<5;c++) if (per[c]) s -= per[c]*odds[c];
    if (per[4] > max5) s -= 2000*(per[4]-max5);
    return s; };
  const ok = (set, c)=> CONFLICT[c]===undefined || !set.has(CONFLICT[c]);
  const fill = (cur)=>{                                   // add the best unit until the board is full
    while (cur.length < size){
      const set = new Set(cur); let bc=-1, bs=-Infinity;
      for (const c of pool){ if (set.has(c) || !ok(set,c)) continue; const s = sc(cur.concat(c)); if (s>bs){ bs=s; bc=c; } }
      if (bc<0) break; cur.push(bc);
    }
    return cur;
  };
  const polish = (cur)=>{                                 // best single swaps until nothing improves
    let curS = sc(cur), improved = true;
    while (improved){ improved = false;
      for (let i=0;i<cur.length;i++){ const set = new Set(cur);
        for (const c of pool){ if (set.has(c)) continue; const old = cur[i]; set.delete(old);
          if (!ok(set,c)){ set.add(old); continue; }
          cur[i]=c; const s = sc(cur);
          if (s > curS+1e-9){ curS = s; set.add(c); improved = true; } else { cur[i]=old; set.add(old); }
        }
      }
    }
    return {ids:cur, s:curS};
  };
  // seed: next board's units that are in reach here, trimmed by dropping whichever hurts least
  let seed = next.filter(i=>pool.includes(i));
  while (seed.length > size){
    let bi=0, bs=-Infinity;
    for (let i=0;i<seed.length;i++){ const s = sc(seed.filter((_,j)=>j!==i)); if (s>bs){ bs=s; bi=i; } }
    seed.splice(bi,1);
  }
  let best = polish(fill(seed));
  for (let r=0;r<6;r++){                                  // a few random starts in case the seed is a dead end
    const shuffled = pool.slice().sort(()=>Math.random()-.5), cur = [], set = new Set();
    for (const c of shuffled){ if (cur.length>=size) break; if (ok(set,c)){ cur.push(c); set.add(c); } }
    const t = polish(cur); if (t.s > best.s) best = t;
  }
  return best.ids;
}
function climbPath(finalIds){
  prepEmblems();
  const Lf = S.level, extra = S.extra||0, N = finalIds.length;
  const boards = {[Lf]: finalIds.slice()};
  for (let L = Lf-1; L >= CLIMB_FROM; L--){
    const size = Math.min(L + extra, N - (Lf - L));        // one more unit per level up
    boards[L] = climbBoard(size, climbPool(L), boards[L+1], finalIds, climbOdds(L), CLIMB_MAX5[L] ?? 99);
  }
  const out = []; let prev = [], prevN = 0;
  for (let L = Math.min(CLIMB_FROM, Lf); L <= Lf; L++){
    const ids = boards[L], set = new Set(ids), pset = new Set(prev);
    const n = climbTraits(ids).nonUnique;
    const newSteps = LADDER.filter(st=>st.at>prevN && st.at<=n);
    out.push({level:L, ids, add: ids.filter(i=>!pset.has(i)), sell: prev.filter(i=>!set.has(i)), traits:n, newSteps, first: L===Math.min(CLIMB_FROM, Lf)});
    prev = ids; prevN = Math.max(prevN, n);
  }
  return out;
}

/* traits one unit/emblem short of turning on, for "how to reach the next step" */
function nearTraits(ids){
  fastScore(ids);
  const out = [];
  for (let t=0;t<CNT.length;t++){ if (TUNI[t]) continue; const c=CNT[t], first=TBP[t][0]; if (c>0 && c===first-1) out.push({trait:TNAMES[t], have:c, need:first}); }
  return out;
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
    if (JZ()==="off") return {error:"Smeech is a Jazz unit, so he can't be included while Jazz is excluded. Change one of the two settings."};
    if (S.maxcost < 7) return {error:"Smeech is a 7-cost. Set the highest unit cost to 7 to include him."};
  }
  const locked = UNITS.filter(u=>S.pin[u.id]==="lock" || (S.smeech==="in" && u.id===SMEECH)).map(u=>u.id);
  const lockSlots = locked.reduce((a,i)=>a+UNITS[i].slots,0);
  const free = N - lockSlots;
  if (free < 0) return {error:`You locked ${lockSlots} slots but the board only has ${N}. Unlock some champions.`};
  const pool = UNITS.filter(u=>eligible(u) && !(u.id===SMEECH && S.smeech!=="auto") && u.slots===1 && S.pin[u.id]!=="ban" && S.pin[u.id]!=="lock" && !(CONFLICT[u.id]!==undefined && locked.includes(CONFLICT[u.id]))).map(u=>u.id);
  if (pool.length < free) return {error:"Not enough eligible champions. Loosen the cost limit or remove some bans."};
  const need = {"2":2,"3":3,"4":4}[JZ()]||0;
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

/* ---------- LEFTOVER SPARES ----------
   Spares the search could not use as an emblem: two of them can still become a +1 team slot item. */
function leftoverAdvice(ev){
  const used = {Spatula:0, "Frying Pan":0}; for (const c of ev.crafted) used[c.base]++;
  const spat = (S.spat||0) - used.Spatula, pan = (S.pan||0) - used["Frying Pan"];
  if (spat + pan < 2) return {spat, pan, slot:null};
  const pair = spat>=2 ? ["Spatula","Spatula"] : (pan>=2 && !spat) ? ["Frying Pan","Frying Pan"] : ["Frying Pan","Spatula"];
  const ids = ev.team.map(u=>u.id);
  prepEmblems();
  const keep = {spat:S.spat, pan:S.pan};
  S.spat = used.Spatula; S.pan = used["Frying Pan"];        // crafted emblems stay, the pair becomes the slot item
  const base = fastScore(ids); let best = null;
  for (const u of UNITS){
    if (!eligible(u) || u.slots!==1 || S.pin[u.id]==="ban" || ids.includes(u.id) || (CONFLICT[u.id]!==undefined && ids.includes(CONFLICT[u.id]))) continue;
    const sc = fastScore(ids.concat(u.id));
    if (sc > base && (!best || sc > best.sc)) best = {sc, add:u.id};
  }
  S.spat = keep.spat; S.pan = keep.pan;
  return {spat, pan, slot: best ? {pair, item:SLOT_ITEM[pair.join("+")], add:best.add} : null};
}
