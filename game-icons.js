'use strict';
// Visual references are externally hosted; labels remain usable if CDN is unavailable.
// Room icon source: https://poe2db.tw/us/Atziris_Temple
const GameIcons={
 roomBase:'https://cdn.poe2db.tw/image/Art/2DArt/UIImages/InGame/Incursion2/RoomIcons/',
 rooms:{garrison:'IconGarrison',commander:'IconCommander',armoury:'IconArmoury',synth:'IconSynthflesh',transcendent:'IconTranscendentBarracks',spymaster:'IconViperSpymaster',legion:'IconViperLegionBarracks',smithy:'IconSmithy',alchemy:'IconAlchemyLab',dynamo:'IconGenerator',golem:'IconGolemWorks',thaum:'IconThaumaturge',sacrifice:'IconSacrificialChamber',surgeon:'IconFleshSurgeon',corruption:'IconCorruption',treasure:'IconVault',architect:'IconArchitect',kishara:'IconRewardCurrency',reverence:'IconRewardGem',jiquani:'IconRewardSocketable',tablet:'IconRewardTablet',reliquary:'IconRewardUnique',royal:'IconAccessChamber',extraction:'IconRewardExtract',atziri:'IconAtziri',terraform_water:'IconBiomeWater',terraform_mountain:'IconBiomeMountain',terraform_grass:'IconBiomeGrass',terraform_forest:'IconBiomeForest',terraform_swamp:'IconBiomeSwamp',terraform_desert:'IconBiomeDesert'},
 // New essence icon paths are from their 1.0.1 PoE2DB item records.
 extra:{'patch101-sanguar':'https://cdn.poe2db.tw/image/Art/2DItems/Currency/Essence/SanguarEssence.webp','patch101-bloodbound':'https://cdn.poe2db.tw/image/Art/2DItems/Currency/Essence/BloodboundEssence.webp'}
};

// Currency atlas: game icon artwork already used by the user's Exile Exchange.
const LocalCurrencyAtlas={cols:10,rows:9,ids:["8","9","10","11","13","14","15","19","20","23","24","25","26","28","29","30","31","32","104","106","108","110","112","116","118","123","127","128","129","130","131","132","134","142","151","152","153","207","221","262","264","265","266","268","269","270","277","278","279","286","288","294","295","296","297","302","304","305","316","317","319","321","362","375","387","423","465","466","467","469","471","487","488","1931","1934","1943","1951","1970","1995","2103","2107","2141","2142","2144","2146","2179","2220","2221","2224","2235"]};
