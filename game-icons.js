'use strict';
// Visual references are externally hosted; labels remain usable if CDN is unavailable.
// Room icon source: https://poe2db.tw/us/Atziris_Temple
const GameIcons={
 roomBase:'https://cdn.poe2db.tw/image/Art/2DArt/UIImages/InGame/Incursion2/RoomIcons/',
 rooms:{garrison:'IconGarrison',commander:'IconCommander',armoury:'IconArmoury',synth:'IconSynthflesh',transcendent:'IconTranscendentBarracks',spymaster:'IconViperSpymaster',legion:'IconViperLegionBarracks',smithy:'IconSmithy',alchemy:'IconAlchemyLab',dynamo:'IconGenerator',golem:'IconGolemWorks',thaum:'IconThaumaturge',sacrifice:'IconSacrificialChamber',surgeon:'IconFleshSurgeon',corruption:'IconCorruption',treasure:'IconVault',architect:'IconArchitect',kishara:'IconRewardCurrency',reverence:'IconRewardGem',jiquani:'IconRewardSocketable',tablet:'IconRewardTablet',reliquary:'IconRewardUnique',royal:'IconAccessChamber',extraction:'IconRewardExtract',atziri:'IconAtziri',terraform_water:'IconBiomeWater',terraform_mountain:'IconBiomeMountain',terraform_grass:'IconBiomeGrass',terraform_forest:'IconBiomeForest',terraform_swamp:'IconBiomeSwamp',terraform_desert:'IconBiomeDesert'},
 // New essence icon paths are from their 1.0.1 PoE2DB item records.
 extra:{'patch101-sanguar':'https://cdn.poe2db.tw/image/Art/2DItems/Currency/Essence/SanguarEssence.webp','patch101-bloodbound':'https://cdn.poe2db.tw/image/Art/2DItems/Currency/Essence/BloodboundEssence.webp'}
};
