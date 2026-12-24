'use strict';
// Independently summarized strategy advice and factual room relationships.
// Dates and source links kept with the data. Recommendations are not game rules.
const TempleGuide = {
  version: '1.0.1', reviewed: '2026-12-23',
  sources: [
    {name:'GGG / PoE2DB — 1.0.1 patch notes',url:'https://poe2db.tw/Version_1.0.1',date:'Dec 2026',kind:'Patch',note:'Restricted placement allowance from Secrets of the Ancients.'},
    {name:'PoE2DB — Atziri’s Temple',url:'https://poe2db.tw/us/Atziris_Temple',date:'Current game tables',kind:'Game data',note:'Room effects, upgrades, biome research and volatile devices.'},
    {name:'Exiles Base — Atziri or snake farm',url:'https://exilesbase.com/blog/poe2-atziri-temple-farm-1-0',date:'Dec 22, 2026',kind:'Strategy',note:'Compare the early boss loop with a permanent farming layout.'},
    {name:'9SKY — Permanent temple farm',url:'https://ninthskygames.com/en/poe2/guides/poe2-temple-of-atzoatl-guide',date:'Dec 19, 2026',kind:'Strategy',note:'Corner anchor, chain building, medallion planning and community loss measurements.'},
    {name:'9SKY — Temple basics',url:'https://ninthskygames.com/en/poe2/guides/poe2-temple-for-beginners',date:'Dec 19, 2026',kind:'Strategy',note:'Entry, medallions and early progression.'},
    {name:'Mobalytics — Vaal Temple overview',url:'https://mobalytics.gg/poe-2/guides/vaal-temple',date:'Dec 11, 2026',kind:'Mechanics',note:'Temple console, room types, Royal Access and Atlas unlocks.'}
  ],
  strategy: {
    boss: {
      title:'Atziri / unlock Atlas', subtitle:'Recommended now if you have only defeated the Architect once. Low setup investment; collect medallions and Atlas points before committing to the snake.',
      milestones:[
        ['arch','First Architect kill','Opens the reward console and medallion drops.'],
        ['royal','Royal Access Chamber','When offered, place it where it can be reached; clear its encounter to unlock Atziri.'],
        ['atziri','First Atziri kill','Repair your entrance-to-boss corridor and finish the fight for progression.'],
        ['atlas','Temple Atlas progression','Complete available Vaal city maps and invest in reduced destabilisation.']
      ],
      flow:['Charge 6 crystals','Architect + Royal Access','Charge 6 more','Repair corridor + Atziri'],
      priorities:['Royal Access when needed','Forest research if relevant to Atlas investment','Currency and Lineage Gem vaults','Other accessible vaults','Spare adjacent rooms to buffer losses'],
      advice:'Favor a short continuous route to the boss, plus an Architect branch. Do not commit your saved placement medallions to a long chain until you can reliably clear and sustain the temple. A two-entry boss loop is a community method, not guaranteed every time.'
    },
    snake: {
      title:'Permanent snake / gold & loot',subtitle:'For a character that can reliably clear high-tier maps. Large initial time investment; build gradually and keep profitable rooms reusable.',
      milestones:[
        ['arch','First Architect kill','Unlock reward rooms and placement medallions.'],
        ['omn','Omnitect encounter','Community guides suggest T10+ charging for key-related progression.'],
        ['atziri','First Atziri kill','Unlock remaining temple progression before scaling.'],
        ['atlas','Atlas reduction','Build out the temple Atlas; delay extra Waystone-modifier medallions until the chain is stable.'],
        ['arm','Armoury anchor','Use an upper-left anchor in this particular orientation; expand two directions.'],
        ['chain','Two branches','Military side: Garrison / Commander. Technical side: Smithy / Golem Works with corridors where the game requires them.'],
        ['medset','Medallion reserve','Collect 2 Alchemy Labs, 2 Thaumaturges, 1 Corruption and 1 Armoury before the difficult joining section.'],
        ['bridge','Finish the link','Use the room-removal capability of a Sacrificial Chamber carefully; keep the route to the Architect open.'],
        ['buffer','Sustain the farm','Mark expendable rooms, stay below the next loss threshold, and avoid activating unstable devices in core rooms.']
      ],
      flow:['Armoury anchor','Military + tech branches','Lab bridge','Architect link','Buffer & sustain'],
      priorities:['Armoury and Smithy rewards','Garrison and Commander neighbours','Golem Works + Generator power','Lab and Thaumaturge bridge','Sacrificial Chamber for deliberate edits'],
      advice:'Preserve a continuous chain; use loose rooms as expendable buffer. Do not mirror a published plan blindly. For the cited layout, the selected Architect destination is row 4, column 6 in its orientation, not a universal target. Track your actual losses.'
    }
  },
  rooms:[
    ['armoury','Smithy / Alchemy Lab','Equipment racks','Keep'],
    ['garrison','Commander / Armoury','Monster packs','Keep'],
    ['commander','Garrison / Transcendent Barracks','Rare monster effectiveness','Keep'],
    ['smithy','Golem Works; higher tiers require power','Equipment quality / socket workbench','Keep'],
    ['golem','Generator power; exact tier in game','Room modifier amplification','Keep'],
    ['dynamo','Thaumaturge / Sacrificial Chamber','Power and construct effectiveness','Support'],
    ['alchemy','Thaumaturge neighbours','Rarity, gold, Soul Cores','Volatile'],
    ['thaum','Sacrificial Chamber','Gem device / modifier amplification','Volatile'],
    ['corruption','Thaumaturge / Sacrificial Chamber','Corruption devices','Volatile'],
    ['sacrifice','Room sacrifices','Rare chests; controlled room removal','Volatile'],
    ['synth','Flesh Surgeon and power','XP and biological upgrades','Support'],
    ['surgeon','Synthflesh Lab','Unique monster effectiveness','Support'],
    ['spymaster','Assassination / Spymaster mechanics','Military modifier synergy','Support'],
    ['reverence','Restricted','Lineage Support Gem','Temporary'],
    ['kishara','Restricted','Currency chests','Temporary'],
    ['royal','Restricted','Atziri access','Temporary'],
    ['terraform_forest','Restricted / Secrets of the Ancients','Forest biome classification','Temporary']
  ],
  medallions:[
    ['Uromoti','Adds its specified room. Save for difficult joins.'],
    ['Quipolatl','One tier increase; does not stack. Avoid upgrading a core lab into a blocked tier.'],
    ['Juatalotli','Protects a room from next destabilisation, within game restrictions.'],
    ['Puhuarte','Changes regular offers.'],
    ['Hayoxi','Changes a restricted offer.'],
    ['Estazunti','Extra restricted offer. Record the actual allowed placements shown in game.'],
    ['Zantipi','Random Waystone modifier. Consider after construction.']
  ],
  lossBands:[{rooms:57,loss:7},{rooms:63,loss:8},{rooms:64,loss:9}],
  bridge:['alchemy','thaum','corruption','sacrifice','thaum','alchemy','armoury'],
  reserve:{alchemy:2,thaum:2,corruption:1,armoury:1},
  biome:['water','mountain','grass','forest','swamp','desert']
};
