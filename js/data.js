/* Set 19 game data: units, traits, unlocks, Collab groups, item builds. Pure data, no DOM. */
/* ---------- DATA (Set 19, patch 19.1 with the Dec 2 / Dec 8 updates) ----------
   Nasus, Renata Glasc, Galio and Syndra are in the shop from the start (TFT wiki, tft-boost; confirmed in game). */
const RAW = `
Elise|1|Ionic Spark,Frontman|
Gnar|1|Pentakill,Trickshot|
Katarina|1|Classical,Slayer|
Kayn|1|Heartsteel,Slayer|
Kennen|1|True Damage,Bodyguard|
Kobuko|1|Hyperpop,Frontman|U
Lillia|1|K/DA,Bodyguard|
Neeko|1|K/DA,Encore,Prodigy|
Olaf|1|Pentakill,Rock,Juggernaut|
Sett|1|Heartsteel,Frontman|
Taric|1|Beach Pop,Juggernaut|
Varus|1|Rock,Encore|
Yunara|1|Ionic Spark,Swiftstriker|
Ziggs|1|Hyperpop,Arcanist,Swiftstriker|
Zoe|1|Beach Pop,Arcanist|
Annie|2|Ionic Spark,Arcanist,Juggernaut|
Ashe|2|Beach Pop,Swiftstriker|U
Camille|2|Rock,Slayer|
Ezreal|2|Heartsteel,Encore|
Gragas|2|K/DA,Juggernaut|
Illaoi|2|Illbeats,Frontman|
Jax|2|EDM,Bodyguard,Swiftstriker|
Karthus|2|Pentakill,Arcanist|
Lucian|2|Jazz,Hitmaker,Encore|
Lulu|2|Hyperpop,Choreographer|U
Lux|2|Ionic Spark,Prodigy|
Nasus|2|Classical,Bodyguard|
Qiyana|2|True Damage,Renegade|
Renata Glasc|2|Classical,Choreographer|
Renekton|2|Beach Pop,Frontman|
Samira|2|Classical,Renegade,Trickshot|U
Seraphine|2|Indie|U
Tristana|2|Hyperpop,Hitmaker|U
Amumu|3|Emo|
Bard|3|Jazz,Swiftstriker|
Braum|3|Illbeats,Juggernaut|
Briar|3|Ionic Spark,Slayer|
Draven|3|Illbeats,Trickshot|
Ekko|3|True Damage,Juggernaut,Prodigy|
Evelynn|3|K/DA,Renegade|U
Galio|3|Jazz,Frontman|
K'Sante|3|Heartsteel,Bodyguard|
Kai'Sa|3|K/DA,Trickshot|
Malzahar|3|Composer,Prodigy|
Senna|3|True Damage,Hitmaker|
Swain|3|Rock,Arcanist,Frontman|
Syndra|3|Beach Pop,Choreographer|
Tibbers|3|Ionic Spark,Bodyguard|U
Viego|3|Pentakill,Choreographer,Slayer|
Ahri|4|K/DA,Choreographer|
Alistar|4|Country|U7
Alune|4|Heartsteel,Manager,Prodigy|U7
Aurora|4|Ionic Spark,Renegade|
Garen|4|Synthwave,Choreographer|
Graves|4|Beach Pop,Renegade|
Jhin|4|Classical,Encore|
Jinx|4|Ionic Spark,Hitmaker|U7
Kayle|4|Pentakill,Swiftstriker|U7
Leona|4|K/DA,Bodyguard,Manager|
Locke|4|Rock,Swiftstriker|
Mel|4|R&B,Arcanist|
Shyvana|4|Ionic Spark,Frontman|
Thresh|4|Classical,Frontman|U
Vayne|4|Rock,Trickshot|U7
Wukong|4|Gu Feng|U
Xayah|4|Gu Feng,Hitmaker|
Yasuo|4|True Damage,Slayer|U7
Yone|4|Heartsteel,Slayer|
Yorick|4|Pentakill,Juggernaut|
Yuumi|4|Illbeats,Encore|
Zac|4|Beach Pop,Juggernaut|U7
Akali (K/DA)|5|K/DA|U
Akali (True Damage)|5|True Damage,Freestyle|U
Aphelios|5|Heartsteel|U
Dr. Mundo|5|Record Mogul,Manager|
Gwen|5|Ionic Spark,Melodic Heart|U
Janna|5|Windblessed,Gu Feng,Prodigy|U
Lee Sin|5|Gu Feng|U
Miss Fortune|5|8-Bit,Hitmaker|
Mordekaiser|5|Pentakill|U
Nidalee|5|Mariachi,Choreographer|
Nunu & Willump|5|Disco,Frontman|
Pyke|5|Rock,Renegade|U7
Rell|5|R&B,Beat Master|
Taliyah|5|Beach Pop,Encore|U
Teemo|5|Hyperpop,Hype Man|U
Twisted Fate|5|Tango,Trickshot|
Vi|5|EDM,Juggernaut|
Vladimir|5|Classical,Arcanist|U8
Zeri|5|Goth,Swiftstriker|
Baron Nashor|7|One Monster Band|U
Rakan|7|Boy Band,Choreographer|U8
Smeech|7|Jazz,Slayer|U9
Sona|7|Producer,Collab|U10
`;

const ORIGINS = {"Beach Pop":[3,5],"Classical":[2,4,6],"EDM":[2],"Gu Feng":[2,3,4],"Heartsteel":[1,3,5,7],"Hyperpop":[2,3,4,5],"Illbeats":[2,3,4],"Ionic Spark":[3,5,7,10],"Jazz":[2,3,4],"K/DA":[3,5,7,10,13,15,21],"Pentakill":[3,5,7],"R&B":[1,2],"Rock":[3,4,5,7],"True Damage":[3,5]};
const CLASSES = {"Arcanist":[2,4,6],"Bodyguard":[2,4,6],"Choreographer":[2,3,4,5],"Collab":[3,5],"Encore":[2,4],"Frontman":[2,4,6],"Hitmaker":[2,4],"Juggernaut":[2,4,6],"Manager":[2,3,4],"Prodigy":[2,3,4,5],"Renegade":[2,3,4,5],"Slayer":[2,4,6],"Swiftstriker":[2,3,4,5],"Trickshot":[2,3,4]};
const UNIQUES = ["8-Bit","Beat Master","Boy Band","Composer","Country","Disco","Emo","Freestyle","Goth","Hype Man","Indie","Mariachi","Melodic Heart","One Monster Band","Producer","Record Mogul","Synthwave","Tango","Windblessed"];
const JAZZ_VALUES = [[1,1],[1.5,1.5],[2,1.75]]; // [Health %, Damage Amp %] per active non-unique trait, Jazz 2/3/4
const JAZZ_UNIT_MULT = 2.5; // Jazz champions gain 150% increased

const TRAITS = {};
for (const [k,v] of Object.entries(ORIGINS)) TRAITS[k] = {bp:v, unique:false, kind:"origin"};
for (const [k,v] of Object.entries(CLASSES)) TRAITS[k] = {bp:v, unique:false, kind:"class"};
for (const k of UNIQUES) TRAITS[k] = {bp:[1], unique:true, kind:"unique"};

const UNITS = RAW.trim().split("\n").map((line,i)=>{
  const [name,cost,traits,flag] = line.split("|");
  const lvl = flag && flag.length>1 ? +flag.slice(1) : 0;
  return {id:i, name, cost:+cost, traits:traits.split(","), baseTraits:traits.split(","), unlock:!!flag, minLevel:lvl, slots: name==="Baron Nashor"?2:1};
});
/* How each unlockable is unlocked (tft.ninja, patch 19.1) */
const UNLOCK_HOW = {
"Kobuko":"2-star Ziggs holding 1 item","Ashe":"A Beach Pop champion with 2 items","Lulu":"Hyperpop champions cast 10 times with the trait active",
"Nasus":"Items on a Classical champion","Renata Glasc":"Items on a Classical or Choreographer champion","Samira":"2 items on a Classical, Renegade or Trickshot champion",
"Seraphine":"Reroll 4 times before the Stage 2 carousel","Tristana":"5 kills with Hyperpop active","Evelynn":"3 unique K/DA or Renegade champions",
"Galio":"Bodyguard, Juggernaut or Frontman traits active · Lv7","Syndra":"Unique star levels of Beach Pop or Choreographer","Tibbers":"2-star Annie holding 1 item",
"Alistar":"Chain Vest on a caster or marksman · Lv7","Alune":"4 unique Heartsteel or Prodigy champions · Lv7","Jinx":"3 items on an Ionic Spark or Hitmaker champion · Lv7",
"Kayle":"4 unique Pentakill or Swiftstriker champions · Lv7","Thresh":"Enemies Captivated by Classical for 275s","Vayne":"5 star levels of Rock or Trickshot · Lv7",
"Wukong":"Allies deal 25,000 damage while fielding Xayah","Yasuo":"6 star levels of True Damage or Slayer · Lv7","Zac":"5 unique Beach Pop or Juggernaut champions · Lv7",
"Akali (K/DA)":"12 star levels of K/DA (not with True Damage Akali)","Akali (True Damage)":"Earn 320 True Damage Bling (not with K/DA Akali)","Aphelios":"2-star Alune or Yone",
"Gwen":"Ionic Spark fans cheer 250 times","Janna":"Earn 25 interest while fielding Xayah","Lee Sin":"Deal 40 player damage while fielding Xayah",
"Mordekaiser":"9 star levels of Pentakill","Pyke":"85+ gold at end of combat · Lv7","Taliyah":"A champion of each cost starts in a Beach Pop hex",
"Teemo":"Collect 900 Hyperpop Hype","Vladimir":"Only 1 champion in the 2 front rows · Lv8","Baron Nashor":"All 5 of Baron's ensemble + 60,000 Malzahar damage",
"Rakan":"Win or lose streak at Lv8+","Smeech":"9+ non-unique traits active · Lv9","Sona":"Collab champions inspired 20 times · Lv10"
};

/* Collab: each game one of 40 preset groups gains the Collab trait (tftflow, patch 19.1b). Sona always has it. */
const COLLAB_GROUPS = `
Taric,Camille,Ezreal,Senna,Tibbers,Dr. Mundo
Gnar,Camille,Nasus,Yuumi,Shyvana
Kennen,Sett,Karthus,Bard,Evelynn,Twisted Fate
Lillia,Karthus,Camille,Braum,Aurora
Taric,Kayn,Renata Glasc,Bard,Shyvana
Gnar,Kennen,Gragas,Amumu,Aurora
Kayn,Varus,Karthus,Illaoi,Tibbers,Graves
Elise,Kayn,Karthus,Malzahar,Jhin
Sett,Yunara,Qiyana,Braum,Xayah
Kennen,Gnar,Ezreal,Renata Glasc,Evelynn,Locke
Kayn,Yunara,Nasus,Senna,Evelynn,Nunu & Willump
Gnar,Yunara,Gragas,Qiyana,Syndra,Vladimir
Varus,Zoe,Nasus,Bard,Draven
Elise,Gnar,Gragas,Qiyana,Ezreal,Jinx
Katarina,Lux,Renekton,K'Sante,Evelynn,Rell
Lillia,Illaoi,Renata Glasc,Briar,Mel
Katarina,Zoe,Gragas,Malzahar,Garen
Lillia,Sett,Renata Glasc,Draven,Jinx,Vi
Lillia,Ezreal,Renekton,Malzahar,Jinx,Zeri
Katarina,Yunara,Renekton,Draven,Ahri
Katarina,Taric,Karthus,Galio,Xayah
Sett,Zoe,Renata Glasc,Senna,Tibbers,Rell
Yunara,Zoe,Illaoi,K'Sante,Jhin
Varus,Lux,Renekton,Braum,Garen
Sett,Gragas,Karthus,Briar,Yuumi
Lillia,Lux,Qiyana,Bard,Yorick
Elise,Gragas,Renata Glasc,Draven,Graves
Gnar,Taric,Illaoi,Malzahar,Ahri
Katarina,Varus,Illaoi,Senna,Tibbers,Twisted Fate
Elise,Zoe,Nasus,Braum,Yone
Taric,Varus,Qiyana,Briar,Vayne,Miss Fortune
Lillia,Yunara,Ezreal,Galio,Garen
Gnar,Gragas,Renekton,K'Sante,Mel
Kennen,Karthus,Renekton,Draven,Yone
Sett,Varus,Nasus,Malzahar,Aurora
Kennen,Zoe,Lux,Galio,Evelynn,Dr. Mundo
Katarina,Lillia,Karthus,Syndra,Jinx,Nunu & Willump
Kayn,Renata Glasc,Renekton,Braum,Evelynn,Dr. Mundo
Zoe,Camille,Illaoi,Bard,Xayah
Elise,Karthus,Qiyana,K'Sante,Ahri
`.trim().split("\n").map(l=>l.split(","));

/* ---------- ITEMS ----------
   Builds: tactics.tools top items, patch 19.1 Plat+ (Smeech: tft.ninja). Empty/short builds are
   topped up with general picks for the role and shown as such. Roles are our own read of each kit. */
const BUILDS_RAW = `
Elise|tank|
Gnar|AD|Guinsoo's Rageblade
Katarina|AD|
Kayn|AD|Infinity Edge,Sterak's Gage
Kennen|tank|
Kobuko|tank|Warmog's Armor,Sterak's Gage
Lillia|tank|Bloodthirster,Warmog's Armor,Titan's Resolve
Neeko|AP|Giant Slayer,Striker's Flail,Hextech Gunblade
Olaf|AD|Kraken's Fury,Infinity Edge,Guinsoo's Rageblade
Sett|tank|Infinity Edge,Sterak's Gage
Taric|tank|
Varus|AD|
Yunara|AD|
Ziggs|AP|Rabadon's Deathcap,Striker's Flail,Red Buff
Zoe|AP|
Annie|AP|Spear of Shojin,Warmog's Armor,Thief's Gloves
Ashe|AD|Red Buff,Infinity Edge,Kraken's Fury
Camille|AD|
Ezreal|AD|Striker's Flail,Infinity Edge,Spear of Shojin
Gragas|tank|Titan's Resolve,Warmog's Armor
Illaoi|tank|Warmog's Armor
Jax|AD|Spear of Shojin,Bloodthirster,Titan's Resolve
Karthus|AP|Giant Slayer,Striker's Flail,Rabadon's Deathcap
Lucian|AD|Spear of Shojin,Last Whisper,Red Buff
Lulu|util|Spear of Shojin
Lux|AP|Spear of Shojin
Nasus|tank|Warmog's Armor,Thief's Gloves
Qiyana|AD|Edge of Night
Renata Glasc|util|Hextech Gunblade,Spear of Shojin,Red Buff
Renekton|tank|Infinity Edge,Sterak's Gage,Bloodthirster
Samira|AD|Spear of Shojin,Infinity Edge,Last Whisper
Seraphine|AP|Red Buff,Rabadon's Deathcap,Striker's Flail
Tristana|AD|Infinity Edge,Guinsoo's Rageblade
Amumu|tank|Titan's Resolve,Warmog's Armor
Bard|util|Striker's Flail,Last Whisper,Red Buff
Braum|tank|Warmog's Armor,Thief's Gloves
Briar|AD|Titan's Resolve,Kraken's Fury,Sterak's Gage
Draven|AD|Giant Slayer,Infinity Edge,Spear of Shojin
Ekko|tank|Warmog's Armor,Thief's Gloves
Evelynn|AP|Striker's Flail,Spear of Shojin,Hextech Gunblade
Galio|tank|Warmog's Armor,Thief's Gloves
K'Sante|tank|Warmog's Armor,Thief's Gloves
Kai'Sa|AD|Hextech Gunblade,Red Buff,Kraken's Fury
Malzahar|AP|Striker's Flail,Giant Slayer,Hextech Gunblade
Senna|AD|Infinity Edge,Last Whisper,Striker's Flail
Swain|tank|Warmog's Armor,Thief's Gloves
Syndra|AP|Spear of Shojin,Red Buff
Tibbers|tank|Warmog's Armor
Viego|AD|Infinity Edge,Striker's Flail,Edge of Night
Ahri|AP|Spear of Shojin,Striker's Flail,Rabadon's Deathcap
Alistar|tank|Warmog's Armor
Alune|AP|Giant Slayer,Red Buff,Hextech Gunblade
Aurora|AP|Red Buff,Spear of Shojin,Striker's Flail
Garen|tank|Sterak's Gage,Warmog's Armor,Thief's Gloves
Graves|AD|Giant Slayer,Infinity Edge,Last Whisper
Jhin|AD|Hextech Gunblade,Infinity Edge,Striker's Flail
Jinx|AD|Guinsoo's Rageblade,Last Whisper,Infinity Edge
Kayle|AP|Rabadon's Deathcap,Red Buff,Guinsoo's Rageblade
Leona|tank|Warmog's Armor,Thief's Gloves
Locke|AD|Hextech Gunblade,Edge of Night,Rabadon's Deathcap
Mel|AP|Red Buff,Spear of Shojin,Hextech Gunblade
Shyvana|tank|Warmog's Armor,Titan's Resolve
Thresh|tank|Warmog's Armor,Titan's Resolve
Vayne|AD|Kraken's Fury,Guinsoo's Rageblade,Red Buff
Wukong|tank|Warmog's Armor
Xayah|AD|Infinity Edge,Giant Slayer,Spear of Shojin
Yasuo|AD|Giant Slayer,Striker's Flail,Red Buff
Yone|AD|Sterak's Gage,Titan's Resolve,Last Whisper
Yorick|tank|Warmog's Armor,Thief's Gloves
Yuumi|util|Red Buff,Hextech Gunblade,Rabadon's Deathcap
Zac|tank|Warmog's Armor
Akali (K/DA)|AD|Sterak's Gage,Infinity Edge,Bloodthirster
Akali (True Damage)|AD|Edge of Night
Aphelios|AD|Red Buff,Kraken's Fury,Hextech Gunblade
Dr. Mundo|tank|Warmog's Armor,Thief's Gloves
Gwen|AP|Edge of Night,Red Buff,Giant Slayer
Janna|util|Rabadon's Deathcap,Spear of Shojin,Red Buff
Lee Sin|AD|Infinity Edge,Bloodthirster,Sterak's Gage
Miss Fortune|AD|Red Buff,Kraken's Fury,Last Whisper
Mordekaiser|AD|Guinsoo's Rageblade,Giant Slayer,Titan's Resolve
Nidalee|AP|Spear of Shojin,Rabadon's Deathcap,Red Buff
Nunu & Willump|tank|Rabadon's Deathcap,Bloodthirster,Thief's Gloves
Pyke|AD|Striker's Flail,Giant Slayer,Sterak's Gage
Rell|tank|Warmog's Armor,Thief's Gloves
Taliyah|AP|Giant Slayer,Hextech Gunblade,Rabadon's Deathcap
Teemo|AP|Red Buff,Rabadon's Deathcap,Striker's Flail
Twisted Fate|AP|Hextech Gunblade,Giant Slayer,Last Whisper
Vi|AD|Infinity Edge,Titan's Resolve,Guinsoo's Rageblade
Vladimir|AP|Red Buff,Spear of Shojin,Rabadon's Deathcap
Zeri|AD|Hextech Gunblade,Spear of Shojin,Striker's Flail
Baron Nashor|tank|
Rakan|util|Bloodthirster,Red Buff,Edge of Night
Smeech|AD|Bloodthirster,Sterak's Gage,Titan's Resolve
Sona|util|
`;
const ROLE_DEFAULTS = {
  AD:["Infinity Edge","Last Whisper","Giant Slayer"],
  AP:["Jeweled Gauntlet","Rabadon's Deathcap","Spear of Shojin"],
  tank:["Warmog's Armor","Bramble Vest","Dragon's Claw"],
  util:["Spear of Shojin","Protector's Vow","Warmog's Armor"]
};
const ROLE_LABEL = {AD:"AD carry", AP:"AP carry", tank:"Tank", util:"Support"};
const BUILDS = {};
for (const line of BUILDS_RAW.trim().split("\n")){
  const [name, role, items] = line.split("|");
  const real = items ? items.split(",") : [];
  const list = real.map(n=>({name:n, gen:false}));
  for (const d of ROLE_DEFAULTS[role]) if (list.length<3 && !real.includes(d)) list.push({name:d, gen:true});
  BUILDS[name] = {role, items:list};
}

const CONFLICT = {}; // Akali forms are mutually exclusive
const ak1 = UNITS.find(u=>u.name==="Akali (K/DA)").id, ak2 = UNITS.find(u=>u.name==="Akali (True Damage)").id;
CONFLICT[ak1]=ak2; CONFLICT[ak2]=ak1;

/* In-game Team Planner IDs (Blitz unit data, utils.iesdev.com tftTest/set19, Dec 2026).
   Team code = "02" + ten 3-digit hex IDs ("000" = empty) + "TFTSet19". */
const PLANNER_ID = {"Elise":1021,"Gnar":1026,"Katarina":1036,"Kayn":1038,"Kennen":1039,"Kobuko":1040,"Lillia":1043,"Neeko":1052,"Olaf":1095,"Sett":1064,"Taric":1072,"Varus":1078,"Yunara":1088,"Ziggs":1092,"Zoe":1093,"Annie":1008,"Ashe":1010,"Camille":1016,"Ezreal":1023,"Gragas":1027,"Illaoi":1029,"Jax":1031,"Karthus":1035,"Lucian":1045,"Lulu":1046,"Lux":1047,"Nasus":1098,"Qiyana":1057,"Renata Glasc":1059,"Renekton":1060,"Samira":1061,"Seraphine":1063,"Tristana":1076,"Amumu":1007,"Bard":1012,"Braum":1014,"Briar":1015,"Draven":1018,"Ekko":1020,"Evelynn":1022,"Galio":1024,"K'Sante":1041,"Kai'Sa":1034,"Malzahar":1048,"Senna":1062,"Swain":1069,"Syndra":1070,"Tibbers":1075,"Viego":1081,"Ahri":1001,"Alistar":1005,"Alune":1006,"Aurora":1011,"Garen":1025,"Graves":1097,"Jhin":1032,"Jinx":1033,"Kayle":1037,"Leona":1042,"Locke":1044,"Mel":1049,"Shyvana":1065,"Thresh":1074,"Vayne":1079,"Wukong":1083,"Xayah":1084,"Yasuo":1085,"Yone":1086,"Yorick":1087,"Yuumi":1089,"Zac":1090,"Akali (K/DA)":1004,"Akali (True Damage)":1002,"Aphelios":1009,"Dr. Mundo":1019,"Gwen":1028,"Janna":1030,"Lee Sin":1103,"Miss Fortune":1050,"Mordekaiser":1099,"Nidalee":1053,"Nunu & Willump":1054,"Pyke":1056,"Rell":1058,"Taliyah":1071,"Teemo":1073,"Twisted Fate":1077,"Vi":1080,"Vladimir":1082,"Zeri":1091,"Baron Nashor":1013,"Rakan":1096,"Smeech":1066,"Sona":1068};

/* Emblem crafting (Blitz Set 19 item data). Spatula + component = origin emblem, Frying Pan + component = class emblem.
   Any two of Spatula/Pan = +1 team size (Spatula+Spatula Crown, Spatula+Pan Cape, Pan+Pan Shield).
   Jazz, Hyperpop, Choreographer, Juggernaut, Manager and True Damage emblems cannot be crafted. */
const COMPONENT_ICON = {"B.F. Sword":"BFSword","Chain Vest":"ChainVest","Giant's Belt":"GiantsBelt","Needlessly Large Rod":"NeedlesslyLargeRod",
  "Negatron Cloak":"NegatronCloak","Recurve Bow":"RecurveBow","Sparring Gloves":"SparringGloves","Tear of the Goddess":"TearOfTheGoddess",
  "Spatula":"Spatula","Frying Pan":"FryingPan"};
const EMBLEM_RECIPES = {
  "Spatula":    {"Sparring Gloves":"Rock","Chain Vest":"Heartsteel","Giant's Belt":"Illbeats","Negatron Cloak":"Ionic Spark",
                 "Needlessly Large Rod":"K/DA","Tear of the Goddess":"Beach Pop","B.F. Sword":"Pentakill","Recurve Bow":"Classical"},
  "Frying Pan": {"Needlessly Large Rod":"Arcanist","Chain Vest":"Bodyguard","Giant's Belt":"Frontman","B.F. Sword":"Hitmaker",
                 "Negatron Cloak":"Slayer","Tear of the Goddess":"Prodigy","Sparring Gloves":"Renegade","Recurve Bow":"Swiftstriker"}
};
const SLOT_ITEM = {"Spatula+Spatula":"Tactician's Crown","Frying Pan+Spatula":"Tactician's Cape","Frying Pan+Frying Pan":"Tactician's Shield"};

/* Traits that have an emblem in Set 19 (22). Collab, EDM, Encore, Gu Feng, R&B and Trickshot have none.
   Icons in art/emblems (Riot Data Dragon; Hyperpop from tft.ninja). Prodigy has no public icon yet: trait icon is used. */
const EMBLEM_TRAITS = ["Beach Pop","Classical","Heartsteel","Hyperpop","Illbeats","Ionic Spark","Jazz","K/DA","Pentakill","Rock","True Damage",
  "Arcanist","Bodyguard","Choreographer","Frontman","Hitmaker","Juggernaut","Manager","Prodigy","Renegade","Slayer","Swiftstriker"];
const EMBLEM_ICON_EXT = {"Hyperpop":"webp","Prodigy":null};
