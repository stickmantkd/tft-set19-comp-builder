/* Set 19 game data: units, traits, unlocks, Collab groups, item builds. Pure data, no DOM. */
/* ---------- DATA (Set 19, patch 19.2) ----------
   19.2 (Dec 16) changed no costs, traits, breakpoints, unlocks or shop odds; only Jazz 4 matters here.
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
const JAZZ_UNIT_MULT = [1,1,1.5]; // extra on Jazz champions themselves: patch 19.2 gives them 50% more at Jazz 4 (2/3: same as the team)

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
   Builds: most-played completed-item trio per unit on tactics.tools (ranked, patch 19.2, games Dec 15-17 2026).
   Units with under 30 full-build games use their top single 19.2 items from tactics.tools stats.
   Ahri and Seraphine have no tactics.tools data: they keep their 19.1 builds.
   Hero augment units (Elise, Kennen, Lillia, Olaf, Sett, Renekton) get their most-played tank trio: their top trios are
   the hero augment's carry builds, which most games don't have. Annie's hero augment builds are tanky already.
   When the top trio contradicts the unit's role, the most-played trio that fits the role is used (Nunu, Rakan);
   True Damage Akali became AP because all her top trios are AP.
   Empty/short builds are topped up with general picks for the role and shown as such. Roles are our own read of each kit and its items. */
const BUILDS_RAW = `
Elise|tank|Crownguard,Spirit Visage,Gargoyle Stoneplate
Gnar|AD|Red Buff,Last Whisper,Kraken's Fury
Katarina|AP|Edge of Night,Striker's Flail,Rabadon's Deathcap
Kayn|AD|Sterak's Gage,Infinity Edge,Hand of Justice
Kennen|tank|Gargoyle Stoneplate,Sunfire Cape,Thief's Gloves
Kobuko|tank|Spirit Visage,Gargoyle Stoneplate,Gargoyle Stoneplate
Lillia|tank|Gargoyle Stoneplate,Sunfire Cape,Thief's Gloves
Neeko|AP|Spear of Shojin,Jeweled Gauntlet,Striker's Flail
Olaf|tank|Gargoyle Stoneplate,Sunfire Cape,Thief's Gloves
Sett|tank|Crownguard,Spirit Visage,Gargoyle Stoneplate
Taric|tank|Crownguard,Spirit Visage,Gargoyle Stoneplate
Varus|AD|Red Buff,Infinity Edge,Spear of Shojin
Yunara|AD|Striker's Flail,Hextech Gunblade,Kraken's Fury
Ziggs|AP|Guinsoo's Rageblade,Jeweled Gauntlet,Striker's Flail
Zoe|AP|Spear of Shojin,Rabadon's Deathcap,Striker's Flail
Annie|tank|Crownguard,Gargoyle Stoneplate,Gargoyle Stoneplate
Ashe|AD|Deathblade,Infinity Edge,Last Whisper
Camille|AD|Infinity Edge,Giant Slayer,Titan's Resolve
Ezreal|AD|Infinity Edge,Blue Buff,Striker's Flail
Gragas|tank|Crownguard,Spirit Visage,Gargoyle Stoneplate
Illaoi|tank|Protector's Vow,Protector's Vow,Protector's Vow
Jax|AD|Spear of Shojin,Bloodthirster,Titan's Resolve
Karthus|AP|Spear of Shojin,Jeweled Gauntlet,Striker's Flail
Lucian|AD|Spear of Shojin,Infinity Edge,Last Whisper
Lulu|util|Spear of Shojin,Archangel's Staff,Blue Buff
Lux|AP|Striker's Flail,Hextech Gunblade,Rabadon's Deathcap
Nasus|tank|Crownguard,Spirit Visage,Warmog's Armor
Qiyana|AD|Edge of Night,Hand of Justice,Hand of Justice
Renata Glasc|util|Hextech Gunblade,Archangel's Staff,Blue Buff
Renekton|tank|Spirit Visage,Gargoyle Stoneplate,Warmog's Armor
Samira|AD|Spear of Shojin,Red Buff,Last Whisper
Seraphine|AP|Void Staff,Spear of Shojin,Rabadon's Deathcap
Tristana|AD|Kraken's Fury,Hextech Gunblade,Giant Slayer
Amumu|tank|Crownguard,Spirit Visage,Gargoyle Stoneplate
Bard|util|Spear of Shojin,Void Staff,Morellonomicon
Braum|tank|Crownguard,Spirit Visage,Gargoyle Stoneplate
Briar|AD|Bloodthirster,Sterak's Gage,Titan's Resolve
Draven|AD|Spear of Shojin,Infinity Edge,Last Whisper
Ekko|tank|Crownguard,Spirit Visage,Gargoyle Stoneplate
Evelynn|AP|Nashor's Tooth,Rabadon's Deathcap,Striker's Flail
Galio|tank|Crownguard,Spirit Visage,Gargoyle Stoneplate
K'Sante|tank|Crownguard,Spirit Visage,Gargoyle Stoneplate
Kai'Sa|AD|Guinsoo's Rageblade,Kraken's Fury,Last Whisper
Malzahar|AP|Rabadon's Deathcap,Jeweled Gauntlet,Striker's Flail
Senna|AD|Spear of Shojin,Spear of Shojin,Infinity Edge
Swain|tank|Crownguard,Spirit Visage,Gargoyle Stoneplate
Syndra|AP|Nashor's Tooth,Jeweled Gauntlet,Striker's Flail
Tibbers|tank|Crownguard,Spirit Visage,Gargoyle Stoneplate
Viego|AD|Edge of Night,Infinity Edge,Hand of Justice
Ahri|AP|Striker's Flail,Spear of Shojin,Rabadon's Deathcap
Alistar|tank|Protector's Vow,Protector's Vow,Protector's Vow
Alune|AP|Spear of Shojin,Void Staff,Morellonomicon
Aurora|AP|Spear of Shojin,Jeweled Gauntlet,Striker's Flail
Garen|tank|Sterak's Gage,Sterak's Gage,Gargoyle Stoneplate
Graves|AD|Sterak's Gage,Hand of Justice,Striker's Flail
Jhin|AD|Deathblade,Infinity Edge,Last Whisper
Jinx|AD|Infinity Edge,Guinsoo's Rageblade,Last Whisper
Kayle|AP|Guinsoo's Rageblade,Jeweled Gauntlet,Striker's Flail
Leona|tank|Crownguard,Spirit Visage,Gargoyle Stoneplate
Locke|AP|Edge of Night,Jeweled Gauntlet,Hand of Justice
Mel|AP|Spear of Shojin,Void Staff,Morellonomicon
Shyvana|tank|Crownguard,Spirit Visage,Gargoyle Stoneplate
Thresh|tank|Crownguard,Spirit Visage,Gargoyle Stoneplate
Vayne|AD|Guinsoo's Rageblade,Kraken's Fury,Last Whisper
Wukong|tank|Crownguard,Spirit Visage,Gargoyle Stoneplate
Xayah|AD|Spear of Shojin,Infinity Edge,Last Whisper
Yasuo|AD|Edge of Night,Infinity Edge,Hand of Justice
Yone|AD|Edge of Night,Infinity Edge,Hand of Justice
Yorick|tank|Spirit Visage,Gargoyle Stoneplate,Warmog's Armor
Yuumi|util|Spear of Shojin,Void Staff,Morellonomicon
Zac|tank|Crownguard,Spirit Visage,Gargoyle Stoneplate
Akali (K/DA)|AD|Bloodthirster,Spear of Shojin,Sterak's Gage
Akali (True Damage)|AP|Edge of Night,Jeweled Gauntlet,Hand of Justice
Aphelios|AD|Infinity Edge,Guinsoo's Rageblade,Last Whisper
Dr. Mundo|tank|Spirit Visage,Gargoyle Stoneplate,Warmog's Armor
Gwen|AP|Morellonomicon,Jeweled Gauntlet,Hand of Justice
Janna|util|Spear of Shojin,Void Staff,Morellonomicon
Lee Sin|AD|Bloodthirster,Sterak's Gage,Titan's Resolve
Miss Fortune|AD|Spear of Shojin,Infinity Edge,Last Whisper
Mordekaiser|AD|Edge of Night,Bloodthirster,Guinsoo's Rageblade
Nidalee|AP|Spear of Shojin,Jeweled Gauntlet,Striker's Flail
Nunu & Willump|tank|Gargoyle Stoneplate,Sunfire Cape,Thief's Gloves
Pyke|AD|Edge of Night,Sterak's Gage,Hand of Justice
Rell|tank|Crownguard,Spirit Visage,Gargoyle Stoneplate
Taliyah|AP|Spear of Shojin,Rabadon's Deathcap,Jeweled Gauntlet
Teemo|AP|Spear of Shojin,Jeweled Gauntlet,Striker's Flail
Twisted Fate|AP|Guinsoo's Rageblade,Void Staff,Jeweled Gauntlet
Vi|AD|Bloodthirster,Sterak's Gage,Titan's Resolve
Vladimir|AP|Morellonomicon,Blue Buff,Adaptive Helm
Zeri|AD|Spear of Shojin,Infinity Edge,Last Whisper
Baron Nashor|tank|
Rakan|tank|Gargoyle Stoneplate,Sunfire Cape,Thief's Gloves
Smeech|AD|Bloodthirster,Sterak's Gage,Titan's Resolve
Sona|util|Jeweled Gauntlet,Blue Buff,Adaptive Helm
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

/* Shop odds per level, % per shop slot for costs 1-5 (tftflow / TFT Academy / MetaTFT, patch 19.1).
   7-costs come from unlocks, not shop odds. UNIQUE_BY_COST = different champions at each cost in the pool. */
const SHOP_ODDS = {1:[100,0,0,0,0],2:[100,0,0,0,0],3:[75,25,0,0,0],4:[55,30,15,0,0],5:[45,33,20,2,0],6:[30,40,25,5,0],
  7:[16,30,43,10,1],8:[15,20,32,30,3],9:[10,17,25,33,15],10:[5,10,20,40,25],11:[1,2,12,50,35]};
const UNIQUE_BY_COST = {1:15,2:18,3:16,4:22,5:19};

/* Trait Ladder (Prismatic augment): a reward each time active non-unique traits reach a step.
   Rewards from tftraits; sites differ on exact bundles, so treat them as approximate. */
const LADDER = [
  {at:2, reward:"Gold Reforger"}, {at:3, reward:"3 gold"}, {at:4, reward:"5 gold"}, {at:5, reward:"a component"},
  {at:6, reward:"7 gold or two 3-costs (50/50)"}, {at:7, reward:"Component Anvil + 2 gold"},
  {at:8, reward:"Completed Item Anvil or 2 components"}, {at:9, reward:"random 5-cost, 10 gold, Lucky Item Chest"},
  {at:13, reward:"15 gold, Item Remover, Radiant Thief's Gloves or Champion Duplicator"}, {at:14, reward:"Masterwork Upgrade + 10 gold"}];
