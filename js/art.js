/* Champion portraits and item icons, saved locally in art/.
   Champions: Set 19 portraits (tft.ninja). Items: Riot Data Dragon. A missing file falls back to initials. */
const ART_DIR = "art/champions/", ITEM_DIR = "art/items/";
const artSlug = name => name.toLowerCase().replace(/&/g,"-and-").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const itemId = name => name.replace(/'/g,"").split(/\s+/).map(w=>w[0].toUpperCase()+w.slice(1)).join("");
const monogram = (text, cls) => `<span class="${cls} mono" aria-hidden="true">${text}</span>`;
function iconHTML(u, cls){
  const fb = monogram(u.name.replace(/[^A-Za-z]/g,"").slice(0,2), cls);
  return `<img class="${cls}" src="${ART_DIR}${artSlug(u.name)}.webp" alt="" loading="lazy" decoding="async" onerror="this.outerHTML=this.dataset.fb" data-fb='${fb}'>`;
}
function itemIcon(name){
  const fb = monogram(name.replace(/[^A-Z]/g,"").slice(0,2), "iico");
  return `<img class="iico" src="${ITEM_DIR}${itemId(name)}.png" alt="" loading="lazy" decoding="async" onerror="this.outerHTML=this.dataset.fb" data-fb='${fb}'>`;
}
function emblemIcon(trait){
  const ext = trait in EMBLEM_ICON_EXT ? EMBLEM_ICON_EXT[trait] : "png";
  return ext ? `<img class="eico" src="art/emblems/${artSlug(trait)}.${ext}" alt="" width="30" height="30">`
             : `<img class="tico" src="art/traits/${artSlug(trait)}.svg" alt="" width="22" height="22">`;
}
