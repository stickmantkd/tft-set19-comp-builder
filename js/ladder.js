/* Trait Ladder page only (ladder.html): the reward track above the results.
   Scoring for this page lives in engine.js (LADDER_PAGE); comp rows and cards come from ui.js. */
function renderTrack(){
  const el = document.getElementById("track"); if (!el) return;
  const best = shownComps[0];                       // comps are ranked, so A climbs highest
  const n = best ? best.ev.nonUnique : -1;
  const L = best ? ladderOf(n) : null;
  const tgt = ladderTarget();
  el.innerHTML = LADDER.map(st=>{
    const reached = best && n >= st.at;
    const next = L && L.next && L.next.at === st.at;
    const cls = [reached ? "got" : "", next ? "next" : "", tgt === st.at ? "target" : ""].filter(Boolean).join(" ");
    const tag = tgt === st.at ? `<span class="st-tag">Target</span>` : next ? `<span class="st-tag">${L.short} short</span>` : "";
    return `<li class="${cls}"><b class="st-n">${st.at}</b><span class="st-r">${st.reward}</span>${tag}</li>`;
  }).join("");
  const meta = document.getElementById("trackMeta");
  if (!best) meta.textContent = "Each active non-unique trait is one step. Build comps to see how far your board climbs.";
  else meta.textContent = `Comp ${best.letter} reaches ${L.reached ? `step ${L.reached.at}` : "no step yet"}` +
    (L.next ? ` · ${L.short} trait${L.short > 1 ? "s" : ""} short of step ${L.next.at}` : " · top of the ladder");
}
renderTrack();
