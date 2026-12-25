'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=(x,d=2)=>Number.isFinite(+x)?Number(x).toLocaleString('en-US',{maximumFractionDigits:d}):'—';
const clone=x=>JSON.parse(JSON.stringify(x)), num=(x,min=0,max=1e9)=>Math.max(min,Math.min(max,Number(x)||0));
// New 1.0.1 exchange-listed currencies (PoE2DB metadata IDs / fee table).
const MARKET_CATALOG_VERSION='1.0.1';
for(const [suffix,id,name] of [['CurrencyConquerorsSanguarEssence','patch101-sanguar','Essence of the Sanguar'],['CurrencyConquerorsBloodboundEssence','patch101-bloodbound','Bloodbound Essence']]){
 const key='Metadata/Items/Currency/'+suffix;
 if(!exchangeKeys[key]){exchangeKeys[key]=id;Exchange.items[id]={name,gold:1000,category:'Essences'}}
}
const title={temple:'Temple Planner',craft:'Crafting Lab',recipes:'Craft Recipe Library',exchange:'Currency Arbitrage',profit:'Profit Ledger',guide:'Temple Guide',settings:'Settings & Data'};
const R={
 path:{n:'Path',g:'╋',c:'path',desc:'Corridor. Connects rooms; may remain when a room is removed.'},
 armoury:{n:'Armoury',g:'⬡',c:'military',up:['smithy','alchemy'],desc:'Farmable equipment rewards; upgrades near Smithy or Alchemy Lab.'},
 garrison:{n:'Garrison',g:'⚑',c:'military',up:['commander','armoury'],desc:'More packs. Commander and Armoury raise tier; Synthflesh or Spymaster can transform it.'},
 commander:{n:'Commander',g:'♜',c:'military',up:['garrison','transcendent'],desc:'Two qualifying neighbours suggest tier II, three suggest tier III; verify in-game.'},
 spymaster:{n:'Spymaster',g:'◉',c:'military',desc:'Military room modifier synergy; use the relevant room relationships and verify the game tooltip.'},
 legion:{n:'Legion Barracks',g:'♜',c:'military',desc:'Garrison conversion when adjacent to Spymaster.'},
 transcendent:{n:'Transcendent Barracks',g:'♜',c:'military',power:true,desc:'Garrison conversion near Synthflesh; benefits from powered paths.'},
 smithy:{n:'Smithy',g:'⚒',c:'tech',up:['golem'],power:true,desc:'Equipment quality reward; Golem Works and power upgrade it.'},
 golem:{n:'Golem Works',g:'▥',c:'tech',power:true,desc:'Buffs military and Smithy modifiers. Benefits from Dynamo power.'},
 dynamo:{n:'Dynamo',g:'ϟ',c:'tech',up:['thaum','sacrifice'],desc:'Generator provides power through connected paths; exact range is estimated.'},
 synth:{n:'Synthflesh Lab',g:'◈',c:'tech',up:['surgeon'],power:true,desc:'Power can raise tier; supports Flesh Surgeon.'},
 surgeon:{n:'Flesh Surgeon',g:'✚',c:'tech',match:'synth',desc:'Tier mirrors highest adjacent Synthflesh Lab.'},
 alchemy:{n:'Alchemy Lab',g:'⚗',c:'magic',up:['thaum'],volatile:true,desc:'Rarity and gold; keep chain labs below Tier III if doors block passage. Using device can destroy room.'},
 thaum:{n:'Thaumaturge',g:'✧',c:'magic',volatile:true,match:'sacrifice',desc:'Tier follows strongest adjacent Sacrificial Chamber.'},
 corruption:{n:'Corruption Chamber',g:'✹',c:'magic',up:['thaum','sacrifice'],volatile:true,desc:'Using its reward device destabilises the room; avoid using devices on essential chains.'},
 sacrifice:{n:'Sacrificial Chamber',g:'△',c:'magic',volatile:true,desc:'Can remove unwanted rooms; each use increases tier and may destabilise it.'},
 treasure:{n:'Treasure Vault',g:'◆',c:'magic',volatile:true,desc:'Reward vault; opening the central vault destabilises it.'},
 jiquani:{n:"Jiquani’s Vault",g:'◎',c:'restricted',restricted:true,desc:'Rune rewards. Accessible restricted rooms normally destabilise on exit.'},
 tablet:{n:'Tablet Research Vault',g:'▤',c:'restricted',restricted:true,desc:'Contains a device for corrupting a Tablet. Normally removed once accessible.'},
 reverence:{n:'Vault of Reverence',g:'✦',c:'restricted',restricted:true,desc:'Lineage Support Gem reward. Normally removed once accessible.'},
 reliquary:{n:'Ancient Reliquary Vault',g:'❖',c:'restricted',restricted:true,desc:'Unique item reward. Normally removed once accessible.'},
 kishara:{n:"Kishara’s Vault",g:'●',c:'restricted',restricted:true,desc:'Currency treasure chests. Normally removed once accessible.'},
 royal:{n:'Royal Access Chamber',g:'♛',c:'restricted',restricted:true,desc:'Unlocks access to Atziri; normally destabilises once accessible.'},
 extraction:{n:'Extraction Chamber',g:'◇',c:'restricted',restricted:true,desc:'Destroys equipment to recover its socketed augments.'},
 atziri:{n:'Atziri',g:'♛',c:'special',desc:'Boss chamber. Complete Royal Access first.'},
 architect:{n:'Architect',g:'♜',c:'special',desc:'Architect chamber; mark its current position from the game.'},
 unknown:{n:'Unidentified',g:'?',c:'unverified',desc:'Icon or exact type is unclear in the supplied screenshot. Click to replace with the correct room.'}
};
for(const biome of TempleGuide.biome)R['terraform_'+biome]={n:'Terraforming Research: '+biome[0].toUpperCase()+biome.slice(1),g:'✿',c:'restricted',restricted:true,desc:'Adds the '+biome+' biome classification. Destabilises when accessible; with Secrets of the Ancients, each offered research room increases the restricted placement allowance (1.0.1).'};
function imgIcon(url,fallback='◇',cls='game-icon'){return '<span class="icon-wrap '+cls+'"><span class="icon-fallback">'+esc(fallback)+'</span>'+(url?'<img alt="" src="'+esc(url)+'" loading="lazy" decoding="async" referrerpolicy="no-referrer" onload="this.previousElementSibling.style.visibility=&quot;hidden&quot;" onerror="this.remove()"/>':'')+'</span>'}
function roomIcon(k,cls='room-icon'){return imgIcon(GameIcons.rooms[k]?GameIcons.roomBase+GameIcons.rooms[k]+'.webp':null,R[k]?.g||'?',cls)}
function currencyIcon(k,cls='currency-icon'){const i=LocalCurrencyAtlas.ids.indexOf(String(k));if(i>=0){const x=i%LocalCurrencyAtlas.cols,y=Math.floor(i/LocalCurrencyAtlas.cols);return '<span aria-hidden="true" class="icon-wrap '+cls+'"><span class="currency-sprite" style="background-position:'+(x/(LocalCurrencyAtlas.cols-1)*100)+'% '+(y/(LocalCurrencyAtlas.rows-1)*100)+'%"></span></span>'}return imgIcon(Exchange.items[k]?.icon||GameIcons.extra[k],Exchange.short(k)||'◇',cls)}
function currencyLabel(k){return '<span class="asset-label">'+currencyIcon(k)+'<span>'+esc(Exchange.items[k]?.name||k)+'</span></span>'}
function ingredientIcon(part){return part.key&&exchangeKeys[part.key]?currencyIcon(exchangeKeys[part.key]):''}
function mergePremium(save){if(save.premiumCatalogVersion!==PremiumCrafts.version){const ids=new Set(save.recipes.map(r=>r.id));save.recipes=[...save.recipes,...clone(PremiumCrafts.list.filter(r=>!ids.has(r.id)))];save.premiumCatalogVersion=PremiumCrafts.version;}return save}
const palettes=['path','armoury','garrison','commander','spymaster','legion','transcendent','smithy','golem','dynamo','synth','surgeon','alchemy','thaum','corruption','sacrifice','treasure','architect','atziri','unknown',...Object.keys(R).filter(k=>R[k].restricted)];
const coord=i=>String.fromCharCode(65+Math.floor(i/9))+(i%9+1);
const idx=(r,c)=>r*9+c;
function screenshotMap(){
 const board={};const add=(r,c,type,tier=1)=>board[idx(r,c)]={type,tier,lock:false,junk:false};
 // The photograph is a rotated diamond, not a digital export. Unclear icons are deliberately left unclassified.
 [[8,4],[8,3],[8,5],[7,5],[6,5],[6,4],[5,4],[5,3],[5,2]].forEach(([r,c])=>add(r,c,'path'));
 add(7,3,'golem');add(3,2,'golem');[[1,2,2],[2,2,2],[4,2,2],[4,3,1],[1,3,1],[8,6,1],[7,6,2],[7,7,2],[7,8,1]].forEach(([r,c,t])=>add(r,c,'unknown',t));
 return board;
}
const initial=()=>({version:1,conversionAmount:1,conversionUnit:"Div",marketCheckAt:0,marketCheckState:"not checked",board:screenshotMap(),entrance:76,targetPlan:'boss',targetOverlay:true,offerSlots:[],placementHistory:[],craftTier:'All',premiumCatalogVersion:PremiumCrafts.version,offers:['jiquani','tablet','tablet','reverence','jiquani','reliquary'],hints:[idx(1,5),idx(0,8)],med:{golem:1},arch:true,omn:false,atz:false,tier4:false,atlas:0,strategy:'boss',secrets:false,researchOffered:0,restrictedBase:3,restrictedPlaced:0,restrictedBonus:0,view:'square',layout:'Screenshot reconstruction',budget:3,unit:'Div',roi:20,recipes:clone([...Recipes.starters,...PremiumCrafts.list]),checked:{},category:'All',recipeId:'flex',market:seed,snapshot:sample,exchange:{capital:1,buffer:2,depth:250,depthVersion:2,gold:0,steps:0,roi:0,wallet:0,reserve:20000,perMap:0,rate:0,quotes:{},liveLots:{},search:"",sort:"profit",category:"All"},ledger:[],guide:{arch:true,omn:false,atlas:false,arm:false,chain:false,buffer:false,royal:false,atziri:false,medset:false,bridge:false},userRates:{},notes:''});
let state=initial(), page=location.hash.slice(1), tool='inspect', selected=76, undo=[], offerIndex=null, medType=null, simulation=null, filter='', exResults=null, exDetail=null, selectedRoute=null, toastTimer;
try{const raw=JSON.parse(localStorage.getItem('wraeclast-os-save-v1')||'null');if(raw?.version===1)state=mergePremium({...state,...raw,targetPlan:raw.targetPlan??(raw.strategy==='snake'?'snake':'boss'),premiumCatalogVersion:raw.premiumCatalogVersion||0,exchange:{...state.exchange,...raw.exchange,depthVersion:raw.exchange?.depthVersion||0},guide:{...state.guide,...raw.guide}})}catch{}
if(state.exchange.depthVersion!==2){state.exchange.depth=250;state.exchange.depthVersion=2;}
if(!title[page])page='temple';
function save(){try{localStorage.setItem('wraeclast-os-save-v1',JSON.stringify(state))}catch{message('Local storage unavailable; use Export save to keep progress.')}}
function message(s){const t=$('#toast');if(!t)return;t.textContent=s;t.style.display='block';clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.style.display='none',4500)}
function go(p){if(!title[p])return;page=p;location.hash=p;$('.sidebar').classList.remove('open');render()}
addEventListener('hashchange',()=>{const p=location.hash.slice(1);if(title[p]&&p!==page){page=p;render()}});
const header=(name,sub,buttons='')=>'<div class="pagehead"><div><div class="eyebrow">Conquerors of Wraeclast</div><h1>'+name+'</h1><p class="sub">'+sub+'</p></div><div class="actions">'+buttons+'</div></div>';
const kpi=(label,value,sub='')=>'<div class="kpi"><label>'+label+'</label><strong>'+value+'</strong><small>'+sub+'</small></div>';
const btn=(name,action,cl='')=>'<button class="btn '+cl+'" data-action="'+action+'">'+name+'</button>';
const check=(label,key,checked,scope='temple')=>'<label class="check"><input type="checkbox" data-'+scope+'="'+key+'" '+(checked?'checked':'')+'>'+label+'</label>';
const field=(label,value,key,scope='field',opts='')=>'<div class="field"><label>'+label+'</label><input type="number" data-'+scope+'="'+key+'" value="'+esc(value)+'" '+opts+'></div>';
function render(){document.title=title[page]+' · Wraeclast OS';$('#crumb').textContent=title[page];$$('nav button[data-page]').forEach(x=>x.classList.toggle('active',x.dataset.page===(page==='recipes'?'craft':page)));$('#app').innerHTML=({temple,craft:weaponLab,recipes:craft,exchange,profit,guide,settings}[page])();save()}
function neighbors(i){let r=Math.floor(i/9),c=i%9;return [[r-1,c],[r+1,c],[r,c-1],[r,c+1]].filter(([a,b])=>a>=0&&a<9&&b>=0&&b<9).map(([a,b])=>idx(a,b))}
function graph(board=state.board){let seen=new Set(),todo=[state.entrance];if(board[state.entrance])seen.add(state.entrance);else todo=[];while(todo.length){const i=todo.shift();for(const n of neighbors(i))if(board[n]&&!seen.has(n)){seen.add(n);todo.push(n)}}return seen}
function powered(board=state.board){const p=new Set();for(const [k,v] of Object.entries(board))if(v.type==='dynamo'){const max=[3,4,5,5][(v.tier||1)-1],todo=[[+k,0]],seen=new Set([+k]);while(todo.length){const [i,d]=todo.shift();for(const n of neighbors(i)){if(!board[n])continue;if(R[board[n].type]?.power)p.add(n);if(board[n].type==='path'&&d<max&&!seen.has(n)){seen.add(n);todo.push([n,d+1])}}}}return p}
function tierSuggestions(board=state.board){const power=powered(board), out={};for(const [i,v] of Object.entries(board)){const r=R[v.type],adj=neighbors(+i).map(n=>board[n]).filter(Boolean);let n=1+(r.up?Math.floor(adj.filter(x=>r.up.includes(x.type)).length/(r.threshold||1)):0)+(r.power&&power.has(+i)?1:0);if(v.type==='commander'){const c=adj.filter(x=>['garrison','transcendent'].includes(x.type)).length;n=c>=3?3:c>=2?2:1}if(r.match)n=Math.max(1,...adj.filter(x=>x.type===r.match).map(x=>x.tier||1));if(v.type==='garrison'&&adj.some(x=>x.type==='synth'||x.type==='spymaster'))out[i]={tier:Math.min(state.tier4?4:3,n),convert:adj.some(x=>x.type==='synth')?'transcendent':'legion'};else out[i]={tier:Math.min(state.tier4?4:3,n)};}return out}
function getStats(board=state.board){const all=Object.entries(board),reach=graph(board),rooms=all.filter(([i,v])=>!['path','architect','atziri'].includes(v.type)),restricted=rooms.filter(([i,v])=>R[v.type]?.restricted&&reach.has(+i)),junk=rooms.filter(([i,v])=>v.junk&&!v.lock&&!R[v.type].restricted&&reach.has(+i)), count=rooms.length, estimate=Math.max(count?1:0,Math.floor(count*.1*(1-state.atlas/100))+(state.arch?1:0)+(state.atz?1:0));return {count,paths:all.filter(([i,v])=>v.type==='path').length,reach:reach.size,restricted:restricted.length,junk:junk.length,estimate,unknown:rooms.filter(([i,v])=>v.type==='unknown').length,powered:powered(board).size,unreachable:all.length-reach.size}}
function checkpoint(){undo.push(clone({board:state.board,offers:state.offers,med:state.med,hints:state.hints,entrance:state.entrance,layout:state.layout,restrictedPlaced:state.restrictedPlaced,offerSlots:state.offerSlots,placementHistory:state.placementHistory}));if(undo.length>40)undo.shift();simulation=null}
function selectTool(t){tool=t;offerIndex=null;medType=null;simulation=null;render()}
function selectOffer(k){if(!R[state.offers[k]])return;offerIndex=k;medType=null;tool=state.offers[k];render()}
function selectMed(k){medType=k;offerIndex=null;tool=k;render()}
function placementCandidates(t,cardIndex=offerIndex){if(!R[t])return[];const reach=graph(),exact=cardIndex!==null&&Array.isArray(state.offerSlots?.[cardIndex])?state.offerSlots[cardIndex]:null;return Array.from({length:81},(_,i)=>i).filter(i=>!state.board[i]&&(exact?exact.includes(i):R[t].restricted?state.hints.includes(i):neighbors(i).some(x=>reach.has(x))))}
function cardConfirmed(i){return Array.isArray(state.offerSlots?.[i])}
function parseCoords(raw){const parts=raw.toUpperCase().split(/[,\s]+/).filter(Boolean);if(parts.some(t=>!/^([A-I])([1-9])$/.test(t)))throw Error('Use coordinates A1–I9, separated by commas.');return [...new Set(parts.map(t=>idx(t.charCodeAt(0)-65,Number(t[1])-1)))];}

function setTile(i){selected=i;if(tool==='inspect'){render();return}if(tool==='entrance'){checkpoint();state.entrance=i;if(!state.board[i])state.board[i]={type:'path',tier:1};render();return}
 const old=state.board[i];if(tool==='erase'){if(i===state.entrance){message('Move the entrance before erasing its tile.');return}if(old){checkpoint();delete state.board[i]}render();return}
 if(tool==='lock'||tool==='junk'||tool==='upgrade'){if(!old||['path','architect','atziri'].includes(old.type)){message('Select an existing room.');return}checkpoint();if(tool==='lock')old.lock=!old.lock;if(tool==='junk')old.junk=!old.junk;if(tool==='upgrade')old.tier=Math.min(state.tier4?4:3,(old.tier||1)+1);render();return}
 if(!R[tool])return;
 if((offerIndex!==null||medType)&&old){message('Card placement requires an empty tile. Use the room palette for correcting existing cells.');return}
 if((offerIndex!==null||medType)&&!placementCandidates(tool).includes(i)){message('Not a suggested slot. Verify placement in-game; update highlighted slots in Settings if necessary.');return}
 checkpoint();const usedOffer=offerIndex!==null,usedMed=medType!==null,target=targetGoals()[i];state.board[i]={type:tool,tier:1,lock:false,junk:!!R[tool].restricted||!!(target?.type===tool&&target.junk)};
 if(usedOffer||usedMed){state.placementHistory=[{type:tool,tile:i,source:usedOffer?'Card':'Medallion',at:Date.now()},...(state.placementHistory||[])].slice(0,25)}
 if(offerIndex!==null){if(R[tool].restricted)state.restrictedPlaced++;state.offers.splice(offerIndex,1);state.offerSlots.splice(offerIndex,1);offerIndex=null}if(medType){state.med[medType]=Math.max(0,(state.med[medType]||0)-1);medType=null}if(R[tool].restricted)state.hints=state.hints.filter(x=>x!==i);tool='inspect';render()
}
function simulate(){const board=clone(state.board),st=getStats(board),reach=graph(board),removed=[],converted=[];const restricted=Object.keys(board).map(Number).filter(i=>reach.has(i)&&R[board[i].type].restricted&&!board[i].lock);for(const i of restricted){delete board[i];removed.push(i)}
 const pool=Object.keys(board).map(Number).filter(i=>i!==state.entrance&&!['path','architect','atziri'].includes(board[i].type)&&!board[i].lock&&!R[board[i].type].restricted);
 const random=arr=>arr.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
 const order=[...random(pool.filter(i=>board[i].junk)),...random(pool.filter(i=>!board[i].junk))];for(const i of order.slice(0,st.estimate)){if(neighbors(i).filter(n=>board[n]).length>=2){board[i]={type:'path',tier:1};converted.push(i)}else{delete board[i];removed.push(i)}}simulation={board,removed,converted};render()}

const RAW_BONUS={garrison:{'Monster packs':[8,12,16,20],'Normal monster effectiveness':[0,10,15,18]},commander:{'Rare monster effectiveness':[10,25,35,40]},armoury:{'Humanoid effectiveness':[10,25,35,40]},alchemy:{'Monster item rarity':[10,25,35,40],'Gold found':[0,0,50,60]},smithy:{'Chest rarity':[15,30,45,50]},dynamo:{'Construct effectiveness':[10,25,35,40]}};
function bonusPanel(){const sum={};for(const [i,c] of Object.entries(state.board)){if(!graph().has(+i))continue;for(const [k,v] of Object.entries(RAW_BONUS[c.type]||{})){const val=v[c.tier-1]||0;sum[k]=(sum[k]||0)+val;}}return '<section class="panel"><h2>Known base modifiers</h2><p class="help">Partial unscaled sum of confirmed rooms, before Golem/Spymaster amplification, stacking, Atlas and unknown types. Does not represent the in-game total.</p>'+(Object.entries(sum).filter(([k,v])=>v>0).map(([k,v])=>'<div class="statrow"><span>'+esc(k)+'</span><b>+'+v+'%</b></div>').join('')||'<p class="help">Identify rooms or add known room types to calculate base effects.</p>')+'</section>'}

function temple(){const st=getStats(),reach=graph(),power=powered(),tiers=tierSuggestions(),board=simulation?.board||state.board,shownReach=simulation?graph(board):reach,cell=state.board[selected],r=cell?R[cell.type]:null,candidate=placementCandidates(tool),goals=state.targetOverlay?targetGoals():{},recommend=guidedMoves().find(v=>offerIndex!==null&&v.source==='card'&&v.index===offerIndex||medType&&v.source==='med'&&v.k===medType)||guidedMoves()[0],pot=state.hints.map(coord).join(', '),avail=state.offers.length;const count=(arg)=>state.offers.filter(x=>x===arg).length;
 return header('Temple Planner','Plan your next cycle, track reward cards, and protect your long-term farming chain.',btn('Undo','undo','compact')+btn('Run loss preview','simulate','primary'))+
 '<div class="kpis">'+kpi('Rooms',st.count,'Permanent + restricted; paths separate')+kpi('Paths',st.paths,st.reach+' reachable tiles')+kpi('Loss estimate','~'+st.estimate,'Plus '+st.restricted+' accessible reward rooms')+kpi('Disposable buffer',st.junk,st.junk>=st.estimate?'Meets estimated losses':'Add spare rooms')+'</div>'+
 layoutPanel()+'<div class="columns"><div><section class="panel"><div class="paneltitle"><div><h2>Temple of Atzoatl</h2><p class="small muted">'+esc(state.layout)+' · 9 × 9</p></div><div class="seg"><button data-action="square" class="'+(state.view==='square'?'on':'')+'">Grid</button><button data-action="iso" class="'+(state.view==='iso'?'on':'')+'">Isometric</button></div></div><div class="toolbar">'+['inspect','erase','lock','junk','upgrade','entrance'].map(x=>btn(({inspect:'Inspect',erase:'Erase',lock:'Protect',junk:'Disposable',upgrade:'+ Tier',entrance:'Entrance'})[x],'tool-'+x,'compact '+(tool===x?'active':''))).join('')+'<span class="spacer"></span><span class="small muted">'+(R[tool]?'Placing '+R[tool].n:tool==='inspect'?'Click any tile':esc(tool)+' mode')+'</span></div>'+
 (simulation?'<div class="notice warn"><b>Illustrative loss preview:</b> '+simulation.removed.map(coord).join(', ')+' removed; '+(simulation.converted.map(coord).join(', ')||'none')+' converted to paths. Not a prediction of the actual RNG. '+btn('Discard preview','cancel-sim','compact')+' '+btn('Apply to plan','apply-sim','compact')+'</div>':'')+
 '<div class="boardwrap"><div class="board '+(state.view==='iso'?'iso':'')+'" role="grid" aria-label="Temple layout">'+Array.from({length:81},(_,i)=>{const a=board[i],m=a?R[a.type]:null,h=candidate.includes(i)||(offerIndex===null&&state.hints.includes(i)),g=goals[i],match=g&&goalMatches(i,g),next=recommend&&recommend.tile===i;return '<button role="gridcell" aria-label="'+coord(i)+' '+(m?esc(m.n)+' tier '+a.tier:'empty')+(g?' · target '+esc(R[g.type].n):'')+'" title="'+coord(i)+' · '+(m?esc(m.n)+' · Tier '+a.tier:'Empty tile')+'" data-tile="'+i+'" class="tile '+(m?'occupied '+m.c:'')+(h&&!m?' hint':'')+(i===selected?' selected':'')+(m&&!shownReach.has(i)?' unreachable':'')+(power.has(i)?' powered':'')+(g?' target-tile '+(match?'target-matched':m?'target-conflict':'target-ghost'):'')+(next&&!simulation?' next-placement':'')+'">'+(m?'<span class="glyph">'+roomIcon(a.type)+'</span><span class="tilelabel">'+esc(m.n.replace('Chamber','').replace('Barracks','Bks').replace('Unidentified','Unknown').replace(' Works','').replace('Research ','').trim())+'</span>'+(a.type!=='path'?'<span class="tier">'+['','I','II','III','IV'][a.tier||1]+'</span>':'')+(a.lock||a.junk?'<span class="lock">'+(a.lock?'◆':'·')+'</span>':''):(g?'<span class="ghost-icon">'+roomIcon(g.type)+'</span><span class="ghost-label">'+esc(R[g.type].n.replace(' Chamber','').replace(' Works',''))+'</span><span class="coord">'+coord(i)+'</span>':'<span class="coord">'+coord(i)+'</span>'))+(g&&m&&!match?'<span class="target-corner" title="Target: '+esc(R[g.type].n)+'">◈</span>':'')+(i===state.entrance?'<span class="lock">⌂</span>':'')+'</button>'}).join('')+'</div><div class="foyer">⌂ Foyer · '+coord(state.entrance)+'</div><div class="tiles-meta">'+[['#865649','Military'],['#537787','Tech'],['#766287','Magic'],['#5d8d68','Vault'],['#958364','Unconfirmed'],['#84af87','Suggested slot'],['#af8b48','Target / next move']].map(([c,l])=>'<span class="legend"><i style="background:'+c+'"></i>'+l+'</span>').join('')+'</div></div>'+
 '<p class="help">Grid letters run down-left and numbers down-right in isometric view. Connectivity is an adjacency approximation: the game may reject particular room links, directions, or cards. The planner will never claim a guaranteed legal move.</p>'+
 '<div class="divider"></div><div class="paneltitle"><h2>Room library</h2><button class="btn compact" data-action="apply-tiers">Apply estimated tiers</button></div><div class="palette">'+palettes.map(k=>'<button data-room="'+k+'" class="room-btn '+(tool===k?'active':'')+'"><b>'+roomIcon(k)+'</b>'+esc(R[k].n)+'</button>').join('')+'</div><p class="help">Palette mode edits the plan without consuming inventory. Use the offer cards or medallions to model actual placement. Tier estimates are deliberately separate from your recorded tiers.</p></section>'+
 '<section class="panel sectiongap"><div class="paneltitle"><h2>Selected tile · '+coord(selected)+'</h2><span class="chip '+(cell?'':'amber')+'">'+(cell?'Occupied':'Empty')+'</span></div>'+(cell?'<h3 class="asset-label">'+roomIcon(cell.type)+' '+esc(r.n)+'</h3><p class="sub">'+esc(r.desc)+'</p><div class="statrow"><span>Recorded tier</span><b>'+cell.tier+'</b></div><div class="statrow"><span>Estimated tier from adjacent rooms</span><b>'+tiers[selected].tier+(tiers[selected].convert?' · '+R[tiers[selected].convert].n:'')+'</b></div><div class="statrow"><span>Reachability</span><b>'+ (reach.has(selected)?'Connected':'Disconnected')+'</b></div><div class="fields"><div class="field"><label>Room type (correct screenshot)</label><select data-cell="type">'+Object.entries(R).map(([k,v])=>'<option value="'+k+'" '+(k===cell.type?'selected':'')+'>'+esc(v.n)+'</option>').join('')+'</select></div><div class="field"><label>Recorded tier</label><select data-cell="tier">'+[1,2,3,4].map(n=>'<option '+(n===cell.tier?'selected':'')+'>'+n+'</option>').join('')+'</select></div></div>'+check('Mark disposable room','junk',cell.junk,'cell')+check('Protected by medallion','lock',cell.lock,'cell'):'<p class="sub">Choose a room from the library or an available room card, then click a highlighted empty tile.</p>')+'</section></div>'+
 '<div class="rightstack temple-right">'+nextMovesPanel(st)+restrictedPanel()+
 '<section class="panel"><div class="paneltitle"><h2>Offered cards</h2><small>'+avail+' recorded</small></div>'+state.offers.map((k,i)=>'<button class="roomcard '+(offerIndex===i?'active':'')+'" data-offer="'+i+'"><span class="sigil">'+roomIcon(k)+'</span><span>'+esc(R[k].n)+'<small class="muted" style="display:block">'+(R[k].restricted?'Restricted reward':'Regular room')+'</small></span><span class="count">'+(offerIndex===i?'Selected':'＋')+'</span></button>').join('')+'<div class="formline"><div class="field"><label>Record another card</label><select id="offer-type">'+Object.entries(R).filter(([k])=>k!=='unknown').map(([k,v])=>'<option value="'+k+'">'+esc(v.n)+'</option>').join('')+'</select></div>'+btn('Add','add-offer','compact')+'</div>'+btn('Clear offers','clear-offers','compact')+cardSlotsPanel()+'<p class="help">Select a card, then choose a candidate slot. Restricted room placement is modeled only on the green slots you enter.</p></section>'+
 '<section class="panel"><div class="paneltitle"><h2>Medallions</h2><small>'+Object.values(state.med).reduce((a,b)=>a+b,0)+' / 6</small></div>'+Object.entries(state.med).filter(([k,n])=>n>0).map(([k,n])=>'<button class="roomcard '+(medType===k?'active':'')+'" data-med="'+k+'"><span class="sigil">'+roomIcon(k)+'</span><span>Uromoti · '+esc(R[k].n)+'</span><span class="count">×'+n+'</span></button>').join('')+'<div class="formline"><div class="field"><label>Record room medallion</label><select id="med-type">'+palettes.filter(k=>!R[k].restricted&&!['unknown','path','architect','atziri'].includes(k)).map(k=>'<option value="'+k+'">'+R[k].n+'</option>').join('')+'</select></div>'+btn('Add','add-med','compact')+'</div><p class="help">Room-add medallions can only be used outside an active Temple. Tier/protection tools record other medallions directly on the board.</p></section>'+
 '<section class="panel"><div class="paneltitle"><h2>Temple status</h2></div>'+check('Architect defeated this cycle','arch',state.arch)+check('Omnitect defeated','omn',state.omn)+check('Atziri defeated this cycle','atz',state.atz)+check('Tier IV Atlas upgrade','tier4',state.tier4)+field('Atlas destabilisation reduction (%)',state.atlas,'atlas','temple','min="0" max="100" step="1"')+'<div class="divider"></div><div class="statrow"><span>Powered rooms (estimate)</span><b>'+st.powered+'</b></div><div class="statrow"><span>Disconnected tiles</span><b>'+st.unreachable+'</b></div><div class="statrow"><span>Unconfirmed room types</span><b>'+st.unknown+'</b></div><p class="help">Manual tier records and loss preview are not a full game simulator. Actual loss includes other mechanics and Atlas effects.</p></section>'+
 bonusPanel()+'<section class="panel"><h2>Screenshot statistics</h2><p class="help">Observed baseline, not live recalculation.</p>'+[['Item rarity','+52%'],['Chest rarity','+68%'],['Rare monsters','+15%'],['Monster packs','+9%'],['Humanoid effectiveness','+58%'],['Rare modifier chance','+25%'],['Ritual tribute','+5%']].map(([k,v])=>'<div class="statrow"><span>'+k+'</span><b>'+v+'</b></div>').join('')+'<p class="help">The screenshot is reconstructed approximately; unidentified icons are marked for correction. Architect appears outside the interpreted grid.</p></section></div></div>';
}
const CHAOS_KEY='Metadata/Items/Currency/CurrencyRerollRare',GEAR_TTL=15*60*1000,LIVE_TTL=60*1000;
const isFresh=(at,ttl=GEAR_TTL)=>Number.isFinite(at)&&at>0&&Date.now()-at>=0&&Date.now()-at<ttl;
function marketDiv(){return Number(state.userRates[Market.DIV]||state.market?.rates?.[Market.DIV])||NaN}
function marketChaos(){return Number(state.userRates[CHAOS_KEY]||state.market?.rates?.[CHAOS_KEY])||NaN}
function unitRate(unit){return unit==='Div'?marketDiv():unit==='Chaos'?marketChaos():1}
function unitOptions(unit){return ['Ex','Chaos','Div'].map(v=>'<option '+(v===unit?'selected':'')+'>'+v+'</option>').join('')}
function convertUnit(n,from,to){return n===null||n===undefined?null:Number(n)*unitRate(from)/unitRate(to)}
const unitValue=x=>x/unitRate(state.unit);
const money=(n,unit=state.unit)=>fmt(n,unit==='Div'?4:3)+' '+unit;
function gearQuote(r){return r.category!=='Currency'}
function quoteStatus(r){const q=r.quote||{},base=r.items[0]?.price;return {base:base!=null&&base>0&&isFresh(q.baseAt)&&!q.unavailable,sale:r.sale!=null&&r.sale>0&&isFresh(q.saleAt),unavailable:!!q.unavailable,baseAt:q.baseAt,saleAt:q.saleAt}}
function ev(r){
 const source={...r,unit:'Ex',items:r.items.map(p=>({...p,price:p.price==null?null:convertUnit(p.price,r.unit,'Ex')})),sale:convertUnit(r.sale,r.unit,'Ex'),miss:convertUnit(r.miss,r.unit,'Ex'),quote:{...r.quote,goal:state.roi}};
 const v=Craft.value(source,{...state.market.rates,...state.userRates},marketDiv(),state.budget*unitRate(state.unit),state.checked[r.id]||[]);v.r=r;
 if(gearQuote(r)){const q=quoteStatus(r);v.unverified=!q.base||!q.sale;v.inputsMissing=v.inputsMissing||!q.base;v.saleMissing=v.saleMissing||!q.sale;
  if(v.unverified){v.missing=true;v.reached=false;v.profit=NaN;v.roi=NaN;v.breakEven=NaN;if(!q.sale||q.unavailable)v.cap=null;}
 }
 if(r.premium&&r.hit==null){v.missing=true;v.reached=false;v.cap=null;v.profit=NaN;v.roi=NaN;v.breakEven=NaN;v.probabilityMissing=true}
 return v
}
function rateStrip(){const d=marketDiv(),c=marketChaos(),custom=state.userRates[Market.DIV]||state.userRates[CHAOS_KEY];return '<div class="desk-ratebar"><span>'+currencyIcon('14')+' <b>1 Divine</b> ≈ '+currencyIcon('13')+' <strong>'+fmt(d,3)+'</strong> Ex</span><span>'+currencyIcon('14')+' <b>1 Divine</b> ≈ '+currencyIcon('10')+' <strong>'+fmt(d/c,3)+'</strong> Chaos</span><span>'+currencyIcon('10')+' <b>1 Chaos</b> ≈ '+currencyIcon('13')+' <strong>'+fmt(c,3)+'</strong> Ex</span><small>'+(custom?'Manual conversion overrides':'Hourly conversion estimates')+'</small></div>'}
function conversionPanel(){return '<section class="panel conversion-panel"><div class="paneltitle"><h2>Currency converter</h2><small>Exalted · Chaos · Divine</small></div>'+rateStrip()+'<div class="fields conversion-fields">'+field('Amount',state.conversionAmount,'conversionAmount','craft','min="0" step="any"')+'<div class="field"><label>From currency</label><select data-craft="conversionUnit">'+unitOptions(state.conversionUnit)+'</select></div>'+['Ex','Chaos','Div'].map(u=>'<div class="conversion-result">'+currencyIcon(u==='Ex'?'13':u==='Chaos'?'10':'14')+'<span><small>'+u+'</small><b>'+fmt(convertUnit(state.conversionAmount,state.conversionUnit,u),5)+'</b></span></div>').join('')+'</div><div class="fields sectiongap">'+field('Override Ex per Divine',state.userRates[Market.DIV]||'','divRate','craft','min=".000001" step="any" placeholder="Hourly report"')+field('Override Ex per Chaos',state.userRates[CHAOS_KEY]||'','chaosRate','craft','min=".000001" step="any" placeholder="Hourly report"')+'</div><p class="help">Manual overrides are planning rates, not current market quotes. Clear an override to return to the latest historical report. Chaos per Divine is derived from the two Exalted rates.</p></section>'}
function quotePanel(r){if(!gearQuote(r))return '';const q=quoteStatus(r),at=t=>t?new Date(t).toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'}):'Not checked';return '<section class="gear-check"><div class="paneltitle"><div><h3>Official trade price check</h3><p class="help">Search without a price cap, then enter actual asking prices in the shopping list and sale field. Verify all required modifiers and stock.</p></div><span class="chip '+(q.base&&q.sale?'':'amber')+'">'+(q.unavailable?'No matching base':q.base&&q.sale?'Recent manual quotes':'Price check required')+'</span></div><div class="quote-checks"><div><small>Base listing</small><b>'+ (q.unavailable?'Unavailable':q.base?'Checked '+at(q.baseAt):r.items[0].price!=null?'Unverified / expired':'Not quoted')+'</b></div><div><small>Finished comparable</small><b>'+(q.sale?'Checked '+at(q.saleAt):r.sale!=null?'Unverified / expired':'Not quoted')+'</b></div></div><div class="actions">'+btn('Confirm existing base quote','confirm-base','compact')+btn('Confirm finished quote','confirm-sale','compact')+btn('No matching bases','no-base','compact')+'</div><p class="help">Quotes expire after 15 minutes; prices you entered are preserved but are excluded from profitable recommendations until confirmed again. An asking price is not a completed sale.</p></section>'}
function premiumTradeQuery(r,finished,max){
 const t=r.trade,f=finished?t.finished||{}:t.base||{},filters=[];
 const ids={speed:'explicit.stat_2250533757',cast:'explicit.stat_2891184298'};
 if(f.speed)filters.push({id:ids.speed,value:{min:f.speed}});if(f.cast)filters.push({id:ids.cast,value:{min:f.cast}});
 if(f.life)filters.push({id:'pseudo.pseudo_total_life',value:{min:f.life}});if(f.res)filters.push({id:'pseudo.pseudo_total_elemental_resistance',value:{min:f.res}});
 return {status:{option:'available'},...(t.type?{type:t.type}:{}),stats:[{type:'and',filters}],filters:{type_filters:{filters:{category:{option:t.category},rarity:{option:finished?'rare':t.baseRarity||'magic'},ilvl:{min:t.level||82}}},misc_filters:{filters:{corrupted:{option:'false'},mirrored:{option:'false'},...(!finished?{sanctified:{option:'false'},crafted:{option:'false'}}:{})}},...(!finished&&max!=null&&max>0?{trade_filters:{filters:{price:{max}}}}:{})}}
}

function stamp(epoch){return Number.isFinite(epoch)?new Date(epoch*1000).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'}):'Unknown'}
function age(epoch){const min=Math.floor((Date.now()/1000-(epoch+3600))/60);return min<0?'Report hour not completed':min===0?'Just completed':min<60?min+' min since report ended':Math.floor(min/60)+'h '+(min%60)+'m since report ended'}
const completedHour=()=> (Math.floor(Date.now()/3600000)-1)*3600;
const gggReport=hour=>'https://web.poecdn.com/api/currency-exchange/poe2/'+hour;
function reportPending(){return state.snapshot.epoch<completedHour()}
function freshnessText(){
 const gap=(completedHour()-state.snapshot.epoch)/3600;
 return gap>0?'Delayed by '+gap+' report hour'+(gap===1?'':'s'):'Latest completed hour';
}
function reportRecovery(){
 if(!reportPending())return '';
 return '<div class="notice warn market-recovery"><div><b>Delayed prices · showing older estimates</b><p>For a manual update, <a target="_blank" rel="noopener noreferrer" href="'+gggReport(completedHour())+'">open the latest GGG report ↗</a>, save the JSON and import it here.</p>'+(helperInstalled()?'<p>Market Sync connected · retrying every minute.</p>':'<p><a href="https://github.com/jonz97/Wraeclast_os#automatic-market-sync" target="_blank" rel="noopener">Automatic updates for Chrome and Edge ↗</a></p>')+'</div>'+btn('Import report JSON','import-market','compact')+'</div>';
}
function marketStatus(){const end=state.snapshot.epoch+3600;return '<div class="market-status"><div><b>Report window: '+stamp(state.snapshot.epoch)+' – '+stamp(end)+'</b><small>'+fmt(state.snapshot.pairs.length,0)+' supported base-currency pairs'+(state.snapshot.leagueMarkets?' / '+fmt(state.snapshot.leagueMarkets,0)+' league markets':'')+' · <span id="report-age">'+age(state.snapshot.epoch)+'</span> · Checks every 60s</small></div><span id="report-freshness" class="chip '+(reportPending()?'amber':'')+'">'+freshnessText()+'</span></div><div id="report-recovery" data-hour="'+completedHour()+'">'+reportRecovery()+'</div>'}
function craft(){const r=state.recipes.find(r=>r.id===state.recipeId)||state.recipes[0],values=state.recipes.filter(r=>(state.category==='All'||r.category===state.category)&&(state.craftTier==='All'||state.craftTier==='Premium 20–100 Div'&&r.premium||state.craftTier==='Standard'&&!r.premium)&&(!filter||[r.name,r.goal,r.category].join(' ').toLowerCase().includes(filter.toLowerCase()))).map(ev).sort((a,b)=>Number(b.reached)-Number(a.reached)||Craft.compare(a,b,'profit'));if(!r)return '';
 const e=ev(r),unit=r.unit,own=x=>x/unitRate(unit),available=values.filter(v=>v.reached).length;
 return header('Craft Recipe Library','Plan budget, intermediate and premium 20–100 Divine crafting projects with real quotes and probability-adjusted return.',btn('Weapon Crafting Lab','craft','primary')+btn('Premium 20–100 Div','premium-crafts')+btn('New custom craft','new-recipe')+btn('Refresh market','refresh'))+
 '<div class="kpis">'+kpi('Budget',fmt(state.budget)+' '+state.unit,'Editable below')+kpi('Estimated budget fits',available,'Known inputs; target ROI met')+kpi('Divine exchange',fmt(marketDiv())+' Ex',fmt(marketDiv()/marketChaos())+' Chaos per Divine')+kpi('Market age',age(state.market.hour),stamp(state.market.hour))+'</div>'+
 '<section class="panel"><div class="fields">'+field('Budget',state.budget,'budget','craft','min="0" step=".1"')+'<div class="field"><label>Budget currency</label><select data-craft="unit">'+unitOptions(state.unit)+'</select></div>'+field('Minimum target ROI (%)',state.roi,'roi','craft','min="0" max="1000"')+'</div><p class="help">Market values cover exchangeable currencies; no fabricated gear base or sale quotes. Enter actual trade listings. Report prices are averages, not executable quotes.</p></section>'+conversionPanel()+
 '<div class="columns sectiongap craft-columns"><section class="panel"><div class="paneltitle"><h2>Recipes</h2><small>'+values.length+' results</small></div><div class="field"><input type="search" id="recipe-search" placeholder="Find a craft…" value="'+esc(filter)+'"></div><div class="field sectiongap"><label>Recipe tier</label><select data-craft="craftTier">'+['All','Premium 20–100 Div','Standard'].map(c=>'<option '+(state.craftTier===c?'selected':'')+'>'+c+'</option>').join('')+'</select></div><div class="field sectiongap"><label>Category</label><select data-craft="category">'+['All',...Craft.categories].map(c=>'<option '+(state.category===c?'selected':'')+'>'+c+'</option>').join('')+'</select></div><div class="recipe-select sectiongap">'+values.map(v=>'<button class="recipe '+(v.r.id===r.id?'active':'')+'" data-recipe="'+esc(v.r.id)+'"><div><b>'+esc(v.r.name)+'</b><small>'+esc(v.r.goal)+'</small>'+(v.r.premium?'<span class="chip amber">'+v.r.target.join('–')+' Div target</span>':'')+'</div><div class="profit '+(v.reached?'positive':v.missing?'muted':'negative')+'">'+(v.missing?'Quote needed':(v.profit>=0?'+':'')+fmt(unitValue(v.profit))+' '+state.unit)+'<small>'+(!v.missing?fmt(v.roi)+'% ROI':esc(v.r.category))+'</small></div></button>').join('')+(values.length?'':'<p class="empty">No matching recipes.</p>')+'</div></section><section class="panel"><div class="paneltitle"><div><h2>'+esc(r.name)+'</h2><p class="sub">'+esc(r.goal)+'</p></div><span class="chip '+(e.reached?'':e.missing?'amber':'red')+'">'+(e.reached?'Budget fit':e.missing?'Price check required':'Below target')+'</span></div>'+
 (r.premium?'<div class="premium-box"><span class="chip amber">Premium project</span><h3>'+r.target.join('–')+' Divine target bracket</h3><p class="help">A search goal, not a verified asking or sale price. Search links prefilter known base stats; manually check every remaining target modifier. Enter current comparable gear prices, exact base and measured or estimated odds. These are conditional recipes, not deterministic outcomes.</p><a href="'+esc(r.source)+'" target="_blank" rel="noopener">Crafting reference ↗</a></div>':'')+
 '<div class="kpis" style="grid-template-columns:repeat(2,1fr)">'+kpi('Total cost',e.inputsMissing?'Quote needed':money(own(e.cost),unit),'Remaining '+money(own(e.left),unit))+kpi('Expected profit',e.missing?'—':money(own(e.profit),unit),e.missing?'Complete all quotes':fmt(e.roi)+'% ROI')+kpi('Max affordable base',e.cap==null?'—':money(own(e.cap),unit),'Budget ceiling · not a listing')+kpi('Break-even sale',e.inputsMissing||e.probabilityMissing?'—':money(own(e.breakEven),unit),'Probability-adjusted')+'</div>'+
 (e.cap!==null&&e.cap<=0?'<div class="notice warn">Skip this craft: your current supplies or target margin leave no profitable base budget.</div>':e.probabilityMissing?'<div class="notice warn">Enter an estimated success probability before evaluating this premium craft. The target bracket is not a sale quote.</div>':e.inputsMissing||e.saleMissing?'<div class="notice">Check genuine seller listings and enter a current base and finished-item price. Do not buy a base just because an old estimate looks profitable.</div>':'')+
 '<h3>Requirements</h3><p class="sub">'+esc(r.requirements||'Set the desired base, modifiers and craft requirements.')+'</p><div class="actions sectiongap">'+btn('Search matching bases · no price cap','trade-base','compact')+(r.trade&&r.category==='Rings'&&r.trade.ring?btn('Search other ring bases','trade-broader','compact'):'')+btn('Compare finished items','trade-finished','compact')+'<a class="btn compact" target="_blank" rel="noopener" href="'+Trade.tradeHome+'">Trade website</a></div>'+quotePanel(r)+
 '<div class="divider"></div><div class="paneltitle"><h2>Shopping list</h2><small>Inputs in '+unit+'</small></div><div class="tablewrap"><table><thead><tr><th>Owned</th><th>Ingredient</th><th>Qty</th><th>Unit quote</th><th>Total</th></tr></thead><tbody>'+e.parts.map((p,i)=>'<tr><td><input aria-label="Ingredient owned" type="checkbox" data-owned="'+i+'" '+(p.done?'checked':'')+'></td><td><div class="asset-label">'+ingredientIcon(p)+'<input class="inline" aria-label="Ingredient name" data-partname="'+i+'" value="'+esc(p.name)+'" style="min-width:130px"></div></td><td><input class="inline quoteinput" type="number" min="1" data-partqty="'+i+'" value="'+p.qty+'"></td><td><input class="inline quoteinput" type="number" min="0" step="any" data-partprice="'+i+'" value="'+(r.items[i].price??'')+'" placeholder="'+(p.unknown?'Live ask required':fmt(own(p.each),5))+'"></td><td>'+ (p.unknown?'—':fmt(own(p.total),5))+'</td></tr>').join('')+'</tbody></table></div><div class="actions sectiongap">'+btn('Add ingredient','add-part','compact')+btn('Remove last ingredient','remove-part','compact')+'</div>'+
 '<div class="fields sectiongap"><div class="field"><label>Recipe quote currency</label><select data-rfield="unit">'+unitOptions(unit)+'</select></div>'+field('Finished sale ('+unit+')',r.sale??'','sale','rfield','min="0" step="any" placeholder="Actual comparable ask"')+field('Success probability (%)',r.hit??'','hit','rfield','min="0" max="100"')+field('Failed-item salvage ('+unit+')',r.miss,'miss','rfield','min="0" step=".01"')+'</div>'+
 (r.outputKey?'<p class="help">This currency recipe uses the hourly report for its output. Gear requires your own fresh comparable asking price.</p>':'')+
 '<div class="divider"></div><h2>Crafting instructions</h2><div class="list">'+r.steps.map((s,i)=>'<div class="li"><span class="stepnum">'+(i+1)+'</span><div>'+esc(s)+'</div></div>').join('')+'</div><details class="sectiongap"><summary class="gold">Edit recipe details</summary><div class="fields sectiongap"><div class="field"><label>Recipe name</label><input data-rtext="name" value="'+esc(r.name)+'"></div><div class="field"><label>Goal</label><input data-rtext="goal" value="'+esc(r.goal)+'"></div></div><div class="field sectiongap"><label>Requirements</label><textarea data-rtext="requirements">'+esc(r.requirements)+'</textarea></div><div class="field sectiongap"><label>Steps (one per line)</label><textarea data-rtext="steps">'+esc(r.steps.join('\n'))+'</textarea></div></details><div class="actions sectiongap">'+btn('Log craft cost','log-craft','primary')+btn('Duplicate','duplicate','compact')+btn('Delete recipe','delete-recipe','compact danger')+'</div><p class="help">Recipes are carried over from Exile Forge. Verify exact mod tiers and essence behavior on the live 1.0 item and trade site before spending currency.</p></section></div>';
}
function activeQuotes(){const q={};for(const [key,val] of Object.entries(state.exchange.quotes||{}))if(isFresh(val.at,LIVE_TTL)&&val.rate>0)q[key]=val.rate;return q}
function scanNow(){
 const previous=selectedRoute?.path.join('/')||exResults?.plans?.[exDetail]?.path?.join('/');
 scanRoutes();
 const index=exResults.plans.findIndex(p=>p.path.join('/')===previous);
 exDetail=index<0?0:index;
 if(selectedRoute){
   if(index<0)message('The open route no longer meets your filters. Its entered lots are saved.');
   selectedRoute=index<0?null:{...exResults.plans[index],reportEpoch:state.snapshot.epoch};
 }
}
function scanRoutes(){const ex=state.exchange;try{
 const cap=ex.gold>0?ex.gold:0,funds=ex.wallet>0?Math.max(0,ex.wallet-ex.reserve):Infinity,limit=Math.min(cap||Infinity,funds);
 if(limit===0){exResults={plans:[],exDiv:marketDiv(),exChaos:marketChaos(),cDiv:marketDiv()/marketChaos()};return}
 const snapshot=state.snapshot;const valid=['14','13','10'].every(id=>snapshot.pairs.some(p=>p[0]===id||p[1]===id));if(!valid)throw Error('Missing base currency markets');
 const q=activeQuotes();exResults=Exchange.scan(snapshot,Math.max(1,Math.floor(ex.capital)),ex.buffer,Math.max(1,ex.depth),Number.isFinite(limit)?limit:0,ex.steps,false,q);exResults.plans=exResults.plans.filter(p=>p.roi>=ex.roi);exResults.quoteKeys=Object.keys(q).sort().join('|');
 }catch(err){exResults={plans:[],error:String(err.message||err)};exDetail=null}}
const planKey=p=>p.path.join('/')+'@'+state.exchange.capital;
function actualLots(p){return state.exchange.liveLots?.[planKey(p)]||{}}
function liveEvaluation(p){
 const lots=actualLots(p),legs=p.legs.map((l,i)=>({from:l.from,to:l.to,pay:Number(lots[i]?.pay),take:Number(lots[i]?.take)}));
 const fresh=p.legs.filter((_,i)=>{const l=lots[i];return l&&Number.isSafeInteger(+l.pay)&&Number.isSafeInteger(+l.take)&&+l.pay>0&&+l.take>0&&isFresh(l.at,LIVE_TTL)&&l.stock}).length;
 const all=p.legs.every((_,i)=>Number.isSafeInteger(legs[i].pay)&&Number.isSafeInteger(legs[i].take)&&legs[i].pay>0&&legs[i].take>0);
 const result=all?Exchange.calculate(legs,state.exchange.capital,marketDiv(),marketChaos()):null;
 return {fresh,count:p.legs.length,result,all:all&&fresh===p.legs.length,seconds:fresh===p.legs.length?Math.max(0,Math.ceil((Math.min(...Object.values(lots).map(v=>v.at||0))+LIVE_TTL-Date.now())/1000)):0}
}
function liveSummary(p){const v=liveEvaluation(p);return '<div class="live-summary '+(v.all?'live-confirmed':'')+'"><div><small>Live lot check</small><b>'+v.fresh+' / '+v.count+' legs confirmed within 60s</b></div><div><small>Quote-based net</small><b class="'+(v.result&&!v.result.error&&v.result.net>0?'positive':'')+'">'+(v.result&&!v.result.error?fmt(v.result.net)+' Ex · '+fmt(v.result.net/marketDiv(),4)+' Div':v.result?.error?esc(v.result.error):'Enter all pay / receive amounts')+'</b></div><div><small>Status</small><b>'+(v.all?(v.result?.error?'Insufficient currency':v.result?.divs<state.exchange.capital?'Does not recover stake':v.result?.dust?'Unconverted items remain':v.result?.net>0?'Quotes entered · '+v.seconds+'s left':'No positive return'):'Not live-verified')+'</b></div></div>'}
function historicalRange(l){const r=state.snapshot.ranges||{},direct=r[l.from+'/'+l.to],rev=r[l.to+'/'+l.from];return direct||(rev?[1/rev[1],1/rev[0]]:null)}
function legMarketNote(l){const r=historicalRange(l);if(!r)return '<p class="help">No hourly range reported for this leg.</p>';const spread=(r[1]/r[0]-1)*100;return '<p class="help">Historical received per given: '+fmt(r[0],4)+'–'+fmt(r[1],4)+' · '+fmt(spread,1)+'% range'+(spread>20?' · volatile':'')+'. Not current stock.</p>'}
function purchase(p){return p.legs.find(l=>l.to===p.item)||p.legs[0]}
function saleLeg(p){return p.legs.find(l=>l.from===p.item)||p.legs[p.legs.length-1]}
function routeRate(p){return p.gold&&p.complete?p.net*10000/p.gold:0}
function reportCheckText(){return queuedReport?'New report ready · finish editing to update':marketBusy?'Checking market…':state.marketCheckAt?(state.marketCheckState||'Checked')+' '+new Date(state.marketCheckAt).toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit',second:'2-digit'}):'Waiting for first check'}
function exchange(){if(!exResults)scanNow();const x=state.exchange,plans=exResults.plans||[],deal=selectedRoute||plans[exDetail]||plans[0],currency=id=>esc(Exchange.items[id]?.name||id);
 const q=(x.search||'').toLowerCase(),display=plans.map((p,i)=>({p,i})).filter(({p})=>(!q||Exchange.items[p.item].name.toLowerCase().includes(q))&&(x.category==='All'||!x.category||Exchange.items[p.item].category===x.category)).sort((a,b)=>x.sort==='efficiency'?routeRate(b.p)-routeRate(a.p):x.sort==='gold'?a.p.gold-b.p.gold:x.sort==='roi'?b.p.roi-a.p.roi:b.p.net-a.p.net);
 const visible=display.map(row=>row.p);
 const best=visible.reduce((a,b)=>!a||b.net>a.net?b:a,null),byEfficiency=visible.filter(p=>p.complete&&p.gold>0).sort((a,b)=>routeRate(b)-routeRate(a))[0],lowest=visible.filter(p=>p.complete&&p.gold>0).sort((a,b)=>a.gold-b.gold)[0];
 const features=[['Best estimated profit',best,p=>fmt(p.net)+' Ex'],['Best gold efficiency',byEfficiency,p=>fmt(routeRate(p))+' Ex / 10k'],['Lowest gold cost',lowest,p=>fmt(p.gold,0)+' gold']].map(([label,p,metric])=>'<button class="desk-feature" data-route="'+(p?plans.indexOf(p):0)+'" '+(!p?'disabled':'')+'><small>'+label+'</small><div class="feature-content">'+(p?currencyIcon(p.item,'feature-icon'):'')+'<div><b>'+esc(p?Exchange.items[p.item].name:'No matching route')+'</b><strong>'+esc(p?metric(p):'—')+'</strong><small>'+(p?fmt(p.roi)+'% ROI · '+p.legs.length+' trades':'Adjust filters')+'</small></div></div></button>').join('');
 const cats=[...new Set(plans.map(p=>Exchange.items[p.item].category))].sort();if(x.category&&x.category!=='All'&&!cats.includes(x.category))cats.push(x.category);
 return '<div class="market-desk-head"><div class="desk-title"><div><h1>Market arbitrage desk</h1><div class="desk-meta"><span class="chip amber">Hourly estimates</span><span id="report-check-text" role="status">'+esc(reportCheckText())+'</span><span>'+fmt(state.snapshot.pairs.length,0)+' supported pairs</span></div></div><div class="actions">'+btn('Refresh market','refresh')+btn('Scan routes','scan','primary')+'</div></div>'+marketStatus()+rateStrip()+'</div>'+
 '<div class="notice market-warning"><b>Hourly estimates only.</b> Check current in-game prices and stock before trading. <a href="https://www.pathofexile.com/developer/docs/reference#currencyexchange" target="_blank" rel="noopener">Data source</a>.</div>'+
 '<div class="desk-features">'+features+'</div>'+'<div class="notice '+(x.depth<250?'warn':'')+'"><b>'+ (x.depth<100?'Discovery only':x.depth<250?'Broad research':'Conservative volume screen')+' · ×'+fmt(x.depth,0)+'</b> — every leg must fit into at least '+fmt(x.depth,0)+' historical lots per hour. '+(x.depth<250?'Verify thin-market rates carefully.':'Check live rates.')+'</div>'+
 '<section class="panel desk-filter-panel"><div class="paneltitle"><h2>Route filters</h2><span class="chip amber">Manual execution</span></div><div class="fields">'+field('Stake (Div)',x.capital,'capital','ex','min="1" max="100" step="1"')+'<div class="field"><label>Liquidity profiles</label><div class="wl-tabs">'+[50,100,250,500].map(n=>'<button class="btn compact '+(x.depth===n?'primary':'')+'" data-depth-preset="'+n+'">×'+n+'</button>').join('')+'</div></div>'+field('Minimum ROI (%)',x.roi,'roi','ex','min="0" step=".1"')+'</div><details class="wl-fold" id="exchange-advanced" '+(x.advanced?'open':'')+'><summary>Advanced trade filters</summary><div class="fields sectiongap">'+field('Custom liquidity depth',x.depth,'depth','ex','min="1"')+field('Quote buffer (%)',x.buffer,'buffer','ex','min="0" max="25" step=".25"')+field('Gold cap (0 = no cap)',x.gold,'gold','ex','min="0" step="1000"')+'<div class="field"><label>Trade count</label><select data-ex="steps">'+[0,3,4].map(n=>'<option value="'+n+'" '+(n===x.steps?'selected':'')+'>'+(n===0?'Any':n+' trades')+'</option>').join('')+'</select></div>'+field('Gold balance (0 = unknown)',x.wallet,'wallet','ex','min="0" step="1000"')+field('Gold reserve',x.reserve,'reserve','ex','min="0" step="1000"')+field('Gold per map',x.perMap,'perMap','ex','min="0" step="1000"')+'</div></details></section>'+
 '<section class="panel desk-routes sectiongap"><div class="paneltitle"><div><h2>Estimated routes <span class="chip amber">'+display.length+'</span></h2><small>Historical estimates · select an item for the trade sequence</small></div><span class="chip">'+(Object.keys(activeQuotes()).length)+' fresh manual rates</span></div><div class="desk-toolbar"><div class="field"><label>Search items</label><input id="market-search" type="search" placeholder="Search currency, essence, rune…" value="'+esc(x.search||'')+'"></div><div class="field"><label>Category</label><select data-exview="category">'+['All',...cats].map(k=>'<option '+(k===(x.category||'All')?'selected':'')+'>'+esc(k)+'</option>').join('')+'</select></div><div class="field"><label>Rank by</label><select data-exview="sort">'+[['profit','Est. profit'],['efficiency','Gold efficiency'],['gold','Lowest gold'],['roi','ROI']].map(([k,n])=>'<option value="'+k+'" '+(k===x.sort?'selected':'')+'>'+n+'</option>').join('')+'</select></div></div>'+
 (!display.length?'<div class="empty"><h3>Nothing meets your filters</h3><p class="sub">'+esc(exResults.error||'Adjust search, depth, ROI, buffer or gold constraints. No trade is guaranteed.')+'</p></div>':'<div class="tablewrap"><table class="desk-table"><thead><tr><th>Item / route</th><th>Qty</th><th>Buy est.</th><th>Sell est.</th><th>Est. profit</th><th>ROI</th><th>Gold cost</th><th>Hourly depth</th><th></th></tr></thead><tbody>'+display.slice(0,100).map(({p,i})=>{const b=purchase(p),z=saleLeg(p);return '<tr class="'+((selectedRoute?.path.join('/')===p.path.join('/')||!selectedRoute&&exDetail===i)?'selected-route':'')+'"><td><div class="desk-item">'+currencyIcon(p.item,'desk-art')+'<div><b>'+currency(p.item)+'</b><small>'+esc(Exchange.items[p.item].category||'')+' · '+p.legs.length+' trades</small><div class="route-inline">'+p.path.map((id,j)=>(j?'<i>›</i>':'')+'<span title="'+esc(Exchange.items[id]?.name||id)+'">'+currencyIcon(id,'currency-tiny')+esc(Exchange.short(id))+'</span>').join('')+'</div></div></div></td><td>'+fmt(b.take,0)+'</td><td>'+fmt(b.pay,0)+' '+currencyIcon(b.from,'currency-tiny')+'<small>'+esc(Exchange.short(b.from))+'</small></td><td>'+fmt(z.take,0)+' '+currencyIcon(z.to,'currency-tiny')+'<small>'+esc(Exchange.short(z.to))+'</small></td><td class="positive"><b>+'+fmt(p.net)+' Ex</b><small>≈ '+fmt(p.net/marketDiv(),4)+' Div</small></td><td><span class="roi-tag">'+fmt(p.roi)+'%</span></td><td class="gold"><b>'+fmt(p.gold,0)+(p.complete?'':' + ?')+'</b><small>'+ (p.complete?fmt(routeRate(p))+' Ex/10k':'Unknown fee')+'</small></td><td><b>×'+fmt(p.depth,0)+'</b><small>'+(p.depth>=250?'Conservative':'Research only')+'</small></td><td><button class="btn compact" data-route="'+i+'">View</button></td></tr>'}).join('')+'</tbody></table></div>')+'</section>'+
 '<section class="panel sectiongap route-execution" id="route-execution" '+(selectedRoute?'':'hidden')+'><div class="paneltitle"><div><h2>Route execution</h2><small>Enter exact in-game lots and confirm stock to calculate a separate quote-based estimate.</small></div><span class="chip amber">60s validity</span></div>'+(deal?'<h3 class="gold">'+currencyLabel(deal.item)+'</h3><p class="help">Estimated route from '+stamp(deal.reportEpoch||state.snapshot.epoch)+'; live lots below are separate.</p><div class="pathline sectiongap">'+deal.path.map((id,i)=>(i?'<i>›</i>':'')+'<span class="asset-label">'+currencyIcon(id)+esc(Exchange.short(id))+'</span>').join('')+'</div><div id="live-summary">'+liveSummary(deal)+'</div><div class="desk-legs">'+deal.legs.map((l,i)=>{const record=actualLots(deal)[i]||{};return '<div class="desk-leg"><div class="paneltitle"><b>Trade '+(i+1)+'</b><span class="chip '+(record.stock&&isFresh(record.at,LIVE_TTL)?'':'amber')+'">'+(record.stock&&isFresh(record.at,LIVE_TTL)?'Stock checked':'Unconfirmed')+'</span></div><div class="leg-amounts"><span>'+currencyIcon(l.from)+'<small>Give · estimate</small><b>'+fmt(l.pay,0)+' '+currency(l.from)+'</b></span><span>'+currencyIcon(l.to)+'<small>Receive · estimate</small><b>'+fmt(l.take,0)+' '+currency(l.to)+'</b></span></div>'+legMarketNote(l)+'<div class="fields"><div class="field"><label>Actual give</label><input type="number" step="1" min="1" data-lot="'+i+'/pay" value="'+esc(record.pay??'')+'" placeholder="'+l.pay+'"></div><div class="field"><label>Actual receive</label><input type="number" step="1" min="1" data-lot="'+i+'/take" value="'+esc(record.take??'')+'" placeholder="'+l.take+'"></div></div><button class="btn compact" data-confirmleg="'+i+'">Confirm lot and stock</button><div class="field sectiongap"><label>Rate override (receive per 1 given)</label><input type="number" min="0" step="any" data-quote="'+l.from+'/'+l.to+'" value="'+esc(state.exchange.quotes[l.from+'/'+l.to]?.rate||'')+'" placeholder="Optional for scan"></div></div>'}).join('')+'</div><div class="statrow"><span>Estimated Divines recovered</span><b>'+deal.divs+' Div</b></div><div class="statrow"><span>Estimated liquid surplus</span><b class="positive">'+fmt(deal.net)+' Ex equivalent</b></div><div class="statrow"><span>Estimated gold cost</span><b>'+fmt(deal.gold,0)+(deal.complete?'':' + unknown')+'</b></div><div class="statrow"><span>Estimated repeatable lots by hour</span><b>'+fmt(deal.depth,0)+'</b></div><div class="actions">'+btn('Re-scan with fresh rates','scan','primary')+btn('Clear live lots','clear-lots','compact')+btn('Log estimated route','log-route','compact')+'</div><p class="help">Manual lot checks expire after 60 seconds, even without clicking scan. This does not place orders, guarantee fills, or make the historical scanner live. Enter the full trade amounts shown in game; gold is estimated.</p>':'<p class="muted">Select an opportunity to view its give/receive trades.</p>')+'</section>';
}
function profit(){const rows=state.ledger,net=rows.reduce((s,r)=>s+(r.sold==null?0:r.sold-r.cost),0),spent=rows.reduce((s,r)=>s+r.cost,0),gold=rows.reduce((s,r)=>s+r.gold,0);return header('Profit Ledger','Track completed crafts, arbitrage transactions and temple farming returns.',btn('Add transaction','new-ledger','primary'))+'<div class="kpis">'+kpi('Realized profit',fmt(net)+' Ex','Completed entries only')+kpi('Investment',fmt(spent)+' Ex','Total logged costs')+kpi('Gold spent',fmt(gold,0),'All entries')+kpi('Open entries',rows.filter(r=>r.sold==null).length,'Waiting for realized sale')+'</div><section class="panel"><div class="paneltitle"><h2>Transactions</h2><small>All values in Exalted Orbs</small></div>'+(rows.length?'<div class="tablewrap"><table><thead><tr><th>Date / source</th><th>Item or route</th><th>Cost</th><th>Actual sale</th><th>Gold</th><th>Net</th><th></th></tr></thead><tbody>'+rows.map((r,i)=>'<tr><td>'+new Date(r.date).toLocaleDateString()+'<small class="muted" style="display:block">'+esc(r.source)+'</small></td><td><input class="inline" data-ledgername="'+i+'" value="'+esc(r.name)+'"></td><td><input class="inline quoteinput" data-ledgercost="'+i+'" type="number" min="0" step=".01" value="'+r.cost+'"></td><td><input class="inline quoteinput" data-ledgersold="'+i+'" type="number" min="0" step=".01" value="'+(r.sold??'')+'" placeholder="Pending"></td><td><input class="inline quoteinput" data-ledgergold="'+i+'" type="number" min="0" value="'+r.gold+'"></td><td class="'+(r.sold==null?'muted':r.sold>=r.cost?'positive':'negative')+'">'+(r.sold==null?'Pending':fmt(r.sold-r.cost))+'</td><td><button class="btn compact danger" data-ledgerdel="'+i+'">Remove</button></td></tr>').join('')+'</tbody></table></div>':'<div class="empty"><h3>No transactions yet</h3><p class="sub">Add a trade manually or log a craft or exchange route from the other pages.</p></div>')+'</section>'}
function strategyData(){return TempleGuide.strategy[state.strategy]||TempleGuide.strategy.boss}
function strategyPicker(){return '<div class="field"><label>Farming strategy</label><select data-strategy="mode"><option value="boss" '+(state.strategy!=='snake'?'selected':'')+'>Atziri / unlock Atlas</option><option value="snake" '+(state.strategy==='snake'?'selected':'')+'>Permanent snake / gold &amp; loot</option></select></div>'}
const manhattan=(a,b)=>Math.abs(Math.floor(a/9)-Math.floor(b/9))+Math.abs(a%9-b%9);
function targetGoals(){
 const id=state.targetPlan,base=TempleLayouts.goals(id);if(!TempleLayouts.templates[id])return {};
 // Boss markers follow the user's observed positions. Walk a conservative
 // grid route from the actual entrance to the markers, avoiding unknown and volatile rooms.
 if(id==='boss'){
  const actual=(type)=>Object.keys(state.board).map(Number).find(i=>state.board[i].type===type);
  const arch=actual('architect'),atz=actual('atziri');
  if(arch!==undefined||atz!==undefined||state.entrance!==76){
   const endpoints=[['architect',arch??51],['atziri',atz??4]];
   const out={};out[state.entrance]={type:'path',stage:0,junk:false};
   for(const [type,dest] of endpoints){
    const queue=[[state.entrance]],seen=new Set([state.entrance]);let route=null;
    while(queue.length){const path=queue.shift(),i=path[path.length-1];if(i===dest){route=path;break}
     const ordered=neighbors(i).sort((a,b)=>manhattan(a,dest)-manhattan(b,dest));
     for(const n of ordered){const cell=state.board[n];if(seen.has(n)||cell&&n!==dest&&(cell.type==='unknown'||R[cell.type]?.restricted||R[cell.type]?.volatile))continue;seen.add(n);queue.push([...path,n])}
    }
    if(route)for(const i of route.slice(0,-1))out[i]={type:'path',stage:0,junk:false};
    out[dest]={type,stage:type==='architect'?1:0,junk:false}
   }
   const branches=Object.keys(out).map(Number).filter(i=>out[i].type==='path').flatMap(neighbors).filter(i=>!out[i]&&!state.board[i]);
   [...new Set(branches)].slice(0,7).forEach((i,k)=>out[i]={type:k===0?'royal':'garrison',stage:2,junk:true});
   return out
  }
 }
 return base
}
function goalMatches(i,g,reach=graph()){
 const b=state.board[i];if(!b||!reach.has(i))return false;
 return b.type===g.type||(g.type==='path'&&b.type!=='unknown'&&!R[b.type]?.volatile&&!R[b.type]?.restricted&&!['architect','atziri'].includes(b.type));
}
function targetProgress(goals=targetGoals()){const reach=graph(),entries=Object.entries(goals).filter(([i,g])=>!g.junk&&!R[g.type].restricted),done=entries.filter(([i,g])=>goalMatches(+i,g,reach)).length;
 return {done,total:entries.length,conflicts:entries.filter(([i,g])=>state.board[i]&&!goalMatches(+i,g,reach)).length,stage:entries.find(([i,g])=>!goalMatches(+i,g,reach))?Math.min(...entries.filter(([i,g])=>!goalMatches(+i,g,reach)).map(([i,g])=>g.stage)):null}
}
function layoutPanel(){
 const active=TempleLayouts.templates[state.targetPlan],pr=targetProgress();
 return '<section class="panel layout-panel"><div class="paneltitle"><div><h2>Recommended layouts</h2><small class="muted">Load a target; your recorded temple stays intact.</small></div>'+check('Show target overlay','targetOverlay',state.targetOverlay)+'</div><div class="layout-options">'+Object.entries(TempleLayouts.templates).map(([id,t])=>{const g=TempleLayouts.goals(id);return '<button class="layout-option '+(state.targetPlan===id?'active':'')+'" data-layout="'+id+'"><div class="mini-layout" aria-hidden="true">'+Array.from({length:81},(_,i)=>'<span class="'+(g[i]?(g[i].junk?'mini-junk':R[g[i].type].c):'mini-empty')+'"></span>').join('')+'</div><div><b>'+esc(t.name)+'</b><small>'+esc(t.description)+'</small><span class="chip">'+(state.targetPlan===id?'Current target':'Load target')+'</span></div></button>'}).join('')+'</div>'+
 (active?'<div class="target-progress"><div><b>'+esc(active.name)+'</b><small>'+pr.done+' / '+pr.total+' core targets matched · '+pr.conflicts+' occupied or disconnected targets to review</small></div><div class="meter"><div style="width:'+(pr.total?pr.done/pr.total*100:0)+'%"></div></div>'+btn('Clear target','clear-target','compact')+'</div>':'<p class="help">Choose a template to get guided placement suggestions.</p>')+
 '<p class="help">Original schematic planning templates inspired by current 1.0 guides. Ghost icons are goals, not rooms already built. Boss route follows recorded Architect / Atziri positions. No automatic erasing or overwriting.</p></section>';
}
function guidedMoves(){
 const goals=targetGoals(),pr=targetProgress(goals),reach=graph(),snake=state.strategy==='snake',rank=snake?['armoury','smithy','garrison','commander','golem','dynamo','alchemy','thaum','sacrifice','corruption','kishara','reverence','path']:['royal','terraform_forest','kishara','reverence','jiquani','tablet','extraction','reliquary','path','garrison','armoury','smithy'];
 const needed=Object.entries(goals).filter(([i,g])=>!g.junk&&!goalMatches(+i,g,reach)&&!['architect','atziri'].includes(g.type)&&!R[g.type].restricted).map(([i,g])=>({i:+i,...g}));
 const arr=[];
 const add=(k,index,source)=>{if(!R[k]||['unknown','architect','atziri'].includes(k))return;for(const tile of placementCandidates(k,source==='card'?index:null)){
   const g=goals[tile],exact=g?.type===k,confirmed=source==='card'&&cardConfirmed(index),adj=neighbors(tile),synergy=adj.reduce((v,n)=>{const other=state.board[n]?.type;return v+(R[k].up?.includes(other)||R[other]?.up?.includes(k)?5:0)},0);
   const dist=needed.length?Math.min(...needed.map(v=>manhattan(tile,v.i))):0;
   const order=rank.indexOf(k),priority=order<0?1:Math.max(1,15-order);
   let score=priority+synergy+(confirmed?14:0)+(exact?100-(g.stage||0)*8:0),why=exact?'Matches target '+(g.junk?'buffer':'stage '+(g.stage+1)):'Useful adjacent room';
   if(!exact&&g&&!g.junk){score-=g.type==='path'&&k==='path'?0:65;why='Conflicts with planned '+R[g.type].n}
   if(!g&&needed.length&&k==='path'){score+=Math.max(0,18-dist*3);why='Extends reach toward an unfinished target'}
   if(R[k].restricted){score+=(k==='royal'&&!state.guide.royal?100:0);why=k==='royal'?'Unlocks boss access; use a confirmed green slot':'Temporary reward; keep off core route';if(g&&!g.junk&&g.type!==k)score-=100}
   if(source==='med'&&!exact)continue;
   if(source==='med'){score-=22;why+=' · spends a saved medallion'}
   if(g?.junk&&exact)score-=45;
   if(synergy&&!exact&&!R[k].restricted&&!g)why='Supports an adjacent upgrade; off the core target';
   if(score>0)arr.push({k,index,source,tile,score,why,confirmed,exact});
 }};
 state.offers.forEach((k,i)=>add(k,i,'card'));
 Object.entries(state.med||{}).filter(([k,n])=>n>0).forEach(([k])=>add(k,null,'med'));
 arr.sort((a,b)=>b.score-a.score||a.tile-b.tile);
 // Best slot per offered card and reserve. Make the primary action unambiguous.
 const seen=new Set();return arr.filter(v=>{const key=v.source==='card'?'card:'+v.index:'med:'+v.k;if(seen.has(key))return false;seen.add(key);return true}).slice(0,8)
}
function cardSlotsPanel(){
 if(offerIndex===null||!state.offers[offerIndex])return '<p class="help">Select a card to record its actual green slots. The guide treats those as authoritative for that card.</p>';
 const saved=state.offerSlots[offerIndex],k=state.offers[offerIndex];
 return '<div class="divider"></div><h3>Confirmed green slots · '+esc(R[k].n)+'</h3><div class="field"><label>Enter game-highlighted coordinates (empty = no valid slot)</label><input id="card-slots" value="'+esc((saved||[]).map(coord).join(', '))+'" placeholder="B6, C5, H4"></div><div class="actions">'+btn('Save highlighted slots','save-card-slots','compact')+btn('Use estimated slots','clear-card-slots','compact')+'</div><p class="help">'+(cardConfirmed(offerIndex)?'Using your confirmed positions for this card.':'No confirmed positions; suggestions are approximate.')+'</p>';
}
function nextMovesPanel(st){
 const active=TempleLayouts.templates[state.targetPlan],goals=targetGoals(),pr=targetProgress(goals),moves=guidedMoves(),best=moves[0],g=state.guide;
 const needed=!g.arch?'Defeat the Architect first.':!g.atziri?'Reach Royal Access and Atziri when possible to progress your temple Atlas.':!g.atlas?'Prioritize temple Atlas destabilisation reduction.':'Pick a card that contributes to the current goal.';
 const volatile=Object.entries(state.board).filter(([i,r])=>r.type==='alchemy'&&r.tier>=3&&!r.junk).map(([i])=>coord(+i));
 const item=(v,primary=false)=>'<button class="roomcard guide-move '+(primary?'recommended':'')+'" data-'+(v.source==='card'?'offer="'+v.index+'"':'med="'+v.k+'"')+'><span class="sigil">'+roomIcon(v.k)+'</span><span><b>'+esc(R[v.k].n)+' → '+coord(v.tile)+'</b><small class="muted" style="display:block">'+esc(v.why)+' · '+(v.confirmed?'Game-confirmed slot':'Verify in-game')+'</small></span><span class="count">'+(v.source==='med'?'Medallion':'Select')+'</span></button>';
 return '<section class="panel"><div class="paneltitle"><h2>Step-by-step placement</h2><span class="chip amber">1.0.1</span></div>'+strategyPicker()+'<p class="sub">'+esc(needed)+'</p>'+
 (active?'<div class="step-list">'+active.stages.map((v,i)=>'<div class="guide-stage '+(i===pr.stage?'active':'')+'"><span class="stepnum">'+(pr.stage!==null&&i<pr.stage?'✓':(i+1))+'</span><span>'+esc(v)+'</span></div>').join('')+'</div>':'')+
 (st.unknown?'<div class="notice warn">Confirm '+st.unknown+' unidentified tiles before building a permanent chain.</div>':'')+
 (best?'<h3 class="sectiongap">Next recommended placement</h3>'+item(best,true)+'<p class="help">1. Select the offer. 2. Check the green square in game. 3. Place it there in game, then click the same tile here to record it. The next recommendation recalculates.</p>':'<div class="notice warn">No useful placement from recorded offers. Record new cards, enter their green slots or retain your medallions for the next cycle.</div>')+
 (moves.length>1?'<h3 class="sectiongap">Alternative placements</h3>'+moves.slice(1,5).map(v=>item(v)).join(''):'')+
 '<div class="statrow"><span>Marked expendable</span><b>'+st.junk+' / ~'+st.estimate+'</b></div>'+
 (volatile.length?'<div class="notice warn">Tier III+ Alchemy Labs at '+esc(volatile.join(', '))+' may block a through-route. Inspect doors.</div>':'')+
 ((state.placementHistory||[]).length?'<details class="sectiongap"><summary>Recorded moves · '+state.placementHistory.length+'</summary>'+state.placementHistory.slice(0,8).map(v=>'<div class="statrow"><span>'+roomIcon(v.type)+' '+esc(R[v.type]?.n)+' · '+coord(v.tile)+'</span><small>'+v.source+'</small></div>').join('')+'</details>':'')+
 '<p class="help">Suggestions use your target, offered cards, confirmed slots and adjacent-room synergies. They cannot certify unrecorded game-specific links.</p>'+btn('Open farming guide','guide','compact')+'</section>';
}
function restrictedPanel(){
 const extra=state.secrets?state.researchOffered:0,total=state.restrictedBase+state.restrictedBonus+extra;
 return '<section class="panel"><div class="paneltitle"><h2>Restricted placements</h2><span class="chip">Patch 1.0.1</span></div>'+check('Secrets of the Ancients allocated','secrets',state.secrets)+field('Base placements shown by game',state.restrictedBase,'restrictedBase','temple','min="0" max="18"')+field('Terraforming Research rooms from Architect',state.researchOffered,'researchOffered','temple','min="0" max="18"')+field('Other confirmed extra placements',state.restrictedBonus,'restrictedBonus','temple','min="0" max="18"')+field('Restricted rooms already placed this cycle',state.restrictedPlaced,'restrictedPlaced','temple','min="0" max="18"')+'<div class="statrow"><span>Research bonus</span><b>+'+extra+'</b></div><div class="statrow"><span>Remaining estimated placements</span><b>'+Math.max(0,total-state.restrictedPlaced)+' / '+total+'</b></div><p class="help">With the Atlas notable, each research room awarded by the Architect adds one restricted placement, which can be used on another room. Count the awarded research rooms, not the ones you build. Use the actual console allowance if it differs.</p>'+btn('Reset placed counter','reset-restricted','compact')+'</section>';
}
function guide(){
 const strategy=strategyData(),steps=strategy.milestones,done=steps.filter(([k])=>state.guide[k]).length,st=getStats();
 return header('Temple Farming Guide','Current 1.0 construction routes, updated for 1.0.1.',btn('Open planner','temple','primary'))+
 '<div class="hero-guide"><div class="eyebrow">Choose your goal</div>'+strategyPicker()+'<h2>'+esc(strategy.title)+'</h2><p class="sub">'+esc(strategy.subtitle)+'</p><div class="pathline sectiongap">'+strategy.flow.map((v,i)=>(i?'<i>›</i>':'')+'<span>'+esc(v)+'</span>').join('')+'</div><div class="statrow"><span>Progress</span><b>'+done+' / '+steps.length+'</b></div><div class="meter"><div style="width:'+100*done/steps.length+'%"></div></div></div>'+
 '<div class="grid2"><section class="panel"><h2>Build milestones</h2>'+steps.map(([k,n,d],i)=>'<div class="li"><span class="stepnum">'+(i+1)+'</span><div><label class="check"><input type="checkbox" data-guide="'+k+'" '+(state.guide[k]?'checked':'')+'><b>'+esc(n)+'</b></label><p class="muted">'+esc(d)+'</p></div></div>').join('')+'</section>'+
 '<section class="panel"><h2>Priority order</h2>'+strategy.priorities.map((v,i)=>'<div class="li"><span class="stepnum">'+(i+1)+'</span><div>'+esc(v)+'</div></div>').join('')+'<p class="sub">'+esc(strategy.advice)+'</p><div class="divider"></div><h3>Map charging and Atlas</h3><p class="sub">Use Temple Tablets with extra crystal chance; city maps have an extra Tablet slot. Six crystals charge one temple. Farm a tier your build handles comfortably, then target T16 and Training and Preparation for higher-level bases. Complete the temple Atlas as progression permits.</p><p class="help">Never assume a specific return per run. Loot, map difficulty, market and build strength vary.</p></section>'+
 '<section class="panel"><h2>Snake construction reserve</h2><p class="sub">Track saved room-add medallions before attempting the lab junction.</p>'+Object.entries(TempleGuide.reserve).map(([k,n])=>'<div class="statrow"><span>'+R[k].n+'</span><b>'+Math.min(state.med[k]||0,n)+' / '+n+'</b></div>').join('')+'<div class="divider"></div><h3>Example joining sequence</h3><div class="pathline sectiongap">'+TempleGuide.bridge.map((k,i)=>(i?'<i>›</i>':'')+'<span>'+esc(R[k].n)+'</span>').join('')+'</div><p class="help">Community example, not a guaranteed valid placement. Sacrificial Chamber is acquired as a card; confirm orientation and legal slots.</p></section>'+
 '<section class="panel"><h2>Loss and buffer benchmarks</h2><p class="sub">A community-tested full-Atlas layout had the following losses. This is evidence from one strategy, not a game formula or a promise of snake immunity.</p>'+TempleGuide.lossBands.map(v=>'<div class="statrow"><span>'+v.rooms+' rooms</span><b>'+v.loss+' lost</b></div>').join('')+'<div class="divider"></div><div class="statrow"><span>Your recorded rooms</span><b>'+st.count+'</b></div><div class="statrow"><span>Disposable rooms</span><b>'+st.junk+'</b></div><p class="help">Keep a buffer beyond the anticipated loss count. A destroyed chain room may become a corridor. Do not sacrifice your core lab or unlock a device that consumes it.</p></section>'+
 restrictedPanel()+
 '<section class="panel"><h2>Medallions</h2>'+TempleGuide.medallions.map(([a,b])=>'<div class="li"><div><b>'+esc(a)+'</b><p class="muted">'+esc(b)+'</p></div></div>').join('')+'</section></div>'+
 '<section class="panel sectiongap"><h2>Room construction reference</h2><p class="help">Confirmed relationships from game tables. Power, exact upgrade thresholds, room placement, and conversion are validated in-game rather than guaranteed by this simplified planner.</p><div class="tablewrap"><table><thead><tr><th>Room</th><th>Neighbour / requirement</th><th>Value</th><th>Chain role</th></tr></thead><tbody>'+TempleGuide.rooms.map(([k,a,b,c])=>'<tr><td><b>'+esc(R[k].n)+'</b></td><td>'+esc(a)+'</td><td>'+esc(b)+'</td><td><span class="chip '+(c==='Volatile'?'amber':'')+'">'+esc(c)+'</span></td></tr>').join('')+'</tbody></table></div></section>'+
 '<section class="panel sectiongap"><h2>Sources &amp; version notes</h2><p class="source">Reviewed December 23, 2026 · game patch 1.0.1. Guide summaries are original; community measurements are not official rules.</p>'+TempleGuide.sources.map(v=>'<div class="li"><div><b><a href="'+esc(v.url)+'" target="_blank" rel="noopener">'+esc(v.name)+'</a></b><small class="muted">'+esc(v.kind+' · '+v.date)+'</small><p class="muted">'+esc(v.note)+'</p></div></div>').join('')+'</section>';
}
function settings(){return header('Settings & Data','Keep your plans under your control, export them, and manage market-source freshness.')+'<div class="grid2"><section class="panel"><h2>Saved workspace</h2><p class="sub">Plans, budgets, prices and ledger records are stored in this browser. They are not sent to GitHub, and do not sync automatically between devices.</p><div class="actions sectiongap">'+btn('Export complete save','export','primary')+btn('Import complete save','import')+btn('Reset to screenshot','reset-screenshot','compact')+btn('New empty temple','empty-temple','compact danger')+'</div><div class="divider"></div><h2>Vault placement hints</h2><p class="help">Enter the green slots your game highlights for its selected restricted room. Use grid notation A1–I9 separated by commas.</p><div class="field sectiongap"><label>Game-highlighted slots</label><input id="hint-input" value="'+state.hints.map(coord).join(', ')+'"></div>'+btn('Update highlighted slots','save-hints','compact')+'<p class="help">These hints are manually recorded and may change with each selected card and cycle.</p></section><section class="panel"><h2>Market data</h2><div class="statrow"><span>Crafting report</span><b>'+stamp(state.market.hour)+'</b></div><div class="statrow"><span>Exchange report</span><b>'+stamp(state.snapshot.epoch)+'</b></div><div class="statrow"><span>League</span><b>Conquerors of Wraeclast</b></div><p class="sub">The desk checks for completed GGG reports every minute and on return to this tab. The time the report ended determines its age. <a href="https://github.com/jonz97/Wraeclast_os#automatic-market-sync" target="_blank" rel="noopener">Optional Market Sync for Chrome and Edge ↗</a> can get a missing report directly from GGG. New 1.0.1 Sanguar and Bloodbound Essences are included when traded. If publication falls behind, the desk labels older prices and offers the official report for manual import.</p><div class="actions sectiongap">'+btn('Refresh market','refresh','primary')+btn('Import report JSON','import-market')+'</div><p class="help">Import a GGG report (next_change_id + markets) or a Wraeclast OS market cache. No login or GGG credentials are used. <a href="https://poe2db.tw/Currency_Exchange" target="_blank" rel="noopener">Currency catalog and fee reference</a>.</p><div class="divider"></div><h2>Existing tools</h2><p class="sub">Your earlier private sites remain unchanged. You can continue using them for their original live server-backed functions.</p></section></div><section class="panel sectiongap"><h2>About this release</h2><p class="sub">Wraeclast OS v1.5.1 is a static GitHub Pages-ready companion. The room editor and medallion inventory support your 1.0 workflow. The room rules are a documented approximation rather than a complete exact simulator; uncertain screenshot icons are editable. The crafting and arbitrage calculations derive from your existing projects, with historical market data and manual quotes labeled accordingly.</p><div class="field sectiongap"><label>Personal temple notes</label><textarea data-note="notes" placeholder="Record your plan or next cards…">'+esc(state.notes)+'</textarea></div></section>'}
function currentRecipe(){return state.recipes.find(r=>r.id===state.recipeId)||state.recipes[0]}
function exportSave(){const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='wraeclast-os-save.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);message('Workspace save exported.')}
function processReport(raw){const epoch=Number(raw.next_change_id)-3600;if(!Number.isSafeInteger(epoch)||epoch<=0||epoch>completedHour()||epoch%3600!==0||!Array.isArray(raw.markets))throw Error('Invalid GGG report');const market=Market.parseHour(raw,epoch),pairs=[],ranges={};let leagueMarkets=0,unsupported=0;for(const row of raw.markets){if(row.league!==Market.league)continue;leagueMarkets++;const [ka,kb]=row.market_pair,a=exchangeKeys[ka],b=exchangeKeys[kb],x=Number(row.volume_traded[ka]),y=Number(row.volume_traded[kb]);if(!a||!b||!Exchange.items[a]||!Exchange.items[b]){unsupported++;continue}if(a===b||!([a,b].some(k=>['14','13','10'].includes(k)))||!Number.isSafeInteger(x)||!Number.isSafeInteger(y)||x<=0||y<=0)continue;pairs.push([a,b,x,y]);const low=Number(row.lowest_ratio?.[kb])/Number(row.lowest_ratio?.[ka]),high=Number(row.highest_ratio?.[kb])/Number(row.highest_ratio?.[ka]);if(low>0&&high>0&&Number.isFinite(low)&&Number.isFinite(high))ranges[a+'/'+b]=[Math.min(low,high),Math.max(low,high)];}
 const bases=new Set(['14','13','10']);if(new Set(pairs.filter(([a,b])=>bases.has(a)&&bases.has(b)).map(([a,b])=>[a,b].sort().join('/'))).size!==3)throw Error('Missing base exchange markets');return{market,snapshot:{epoch,pairs,ranges,source:'GGG',leagueMarkets,unsupported,catalogVersion:MARKET_CATALOG_VERSION}}}
function acceptMarket(raw){const data=raw.market&&raw.snapshot?raw:processReport(raw);if(!data.market?.rates?.[Market.DIV]||!Number.isFinite(data.market.hour)||!Array.isArray(data.snapshot.pairs)||!Number.isSafeInteger(data.snapshot.epoch)||data.snapshot.epoch%3600||data.snapshot.epoch>completedHour()||data.market.hour>completedHour())throw Error('Invalid market cache');let fresh=false;if(data.market.hour>=state.market.hour){state.market=data.market;fresh=true}if(data.snapshot.epoch>=state.snapshot.epoch){state.snapshot=data.snapshot;fresh=true}if(!fresh)throw Error('Report is older than your current data');exResults=null;save()}
let marketBusy=false,queuedReport=null,lastGearFreshness='',lastWeaponFreshness=null;
const editingMarket=()=>['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName);
const needsReport=epoch=>epoch>state.snapshot.epoch||epoch>state.market.hour||
 (epoch===state.snapshot.epoch&&state.snapshot.catalogVersion!==MARKET_CATALOG_VERSION);

async function readJSON(url){
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),12000);
 try{
   const response=await fetch(url,{cache:'no-store',credentials:'omit',signal:ctrl.signal});
   if(!response.ok)throw Error('HTTP '+response.status);
   return await response.json();
 }finally{clearTimeout(timer)}
}

function helperInstalled(){return document.documentElement?.dataset?.wosMarketSync==='1'}
function helperReport(){
 const id=Date.now();
 return new Promise((resolve,reject)=>{
   const stop=()=>{clearTimeout(timer);window.removeEventListener('message',receive)};
   const receive=event=>{
     if(event.source!==window||event.origin!==location.origin||event.data?.type!=='wos:hour'||event.data.id!==id)return;
     stop();
     try{
       const data=processReport(event.data.report);
       if(data.snapshot.epoch!==completedHour())throw Error('Helper report unavailable');
       resolve({epoch:data.snapshot.epoch,data,direct:true});
     }catch(err){reject(err)}
   };
   const timer=setTimeout(()=>{stop();reject(Error('Helper timed out'))},15000);
   window.addEventListener('message',receive);
   window.postMessage({type:'wos:request-hour',id},location.origin);
 });
}

async function latestReport(manual){
 // Check the small index first. The two files ship together in one Pages deployment.
 const key='?check='+Math.floor(Date.now()/(manual?1:60000));
 const info=await readJSON('market-status.json'+key).catch(()=>null);
 const epoch=Number(info?.next_change_id)-3600;
 const valid=info?.league===Market.league&&Number.isSafeInteger(epoch)&&epoch>0&&epoch%3600===0&&epoch<=completedHour();
 const target=completedHour();
 if((!valid||epoch<target)&&needsReport(target)&&helperInstalled()){
   const direct=await helperReport().catch(()=>null);
   if(direct)return direct;
 }
 if(valid&&!needsReport(epoch))return {epoch};
 // Older deployments only have market.json. Always validate the actual payload.
 try{
   const data=processReport(await readJSON('market.json'+(valid?'?hour='+epoch:key)));
   if(valid&&data.snapshot.epoch<epoch)throw Error('Pages report is behind its index');
   return {epoch:data.snapshot.epoch,data};
 }catch(err){
   if(valid&&epoch>=target&&needsReport(target)&&helperInstalled())return helperReport();
   throw err;
 }
}

function applyQueuedReport(){
 if(!queuedReport||editingMarket())return false;
 const next=queuedReport;
 queuedReport=null;
 if(!needsReport(next.snapshot.epoch))return false;
 acceptMarket(next);
 render();
 return true;
}

function updateMarketStatus(){
 if(page!=='exchange')return;
 const check=$('#report-check-text'),ageNode=$('#report-age'),fresh=$('#report-freshness'),recovery=$('#report-recovery');
 if(check)check.textContent=reportCheckText();
 if(ageNode)ageNode.textContent=age(state.snapshot.epoch);
 if(fresh){
   fresh.textContent=freshnessText();
   fresh.classList.toggle('amber',reportPending());
 }
 if(recovery&&Number(recovery.dataset.hour)!==completedHour()){
   recovery.dataset.hour=String(completedHour());
   recovery.innerHTML=reportRecovery();
 }
}

async function refresh(manual=true){
 if(marketBusy){if(manual)message('Already checking the market…');return}
 marketBusy=true;
 updateMarketStatus();
 const target=completedHour(),prior=state.snapshot.epoch;
 try{
   const latest=await latestReport(manual);
   if(latest.data&&needsReport(latest.epoch)&&(!queuedReport||latest.epoch>=queuedReport.snapshot.epoch))queuedReport=latest.data;
   state.marketCheckState=latest.direct?'Official report received':latest.epoch>=target?'Latest report checked':
     !needsReport(target)?'Latest report retained':'Published report delayed';
 }catch(err){
   state.marketCheckState='Check failed · retained prices';
 }finally{
   state.marketCheckAt=Date.now();
   marketBusy=false;
   if(!applyQueuedReport())save();
   updateMarketStatus();
 }
 if(manual)message(queuedReport?'New report ready. Finish editing to update routes.':
   state.snapshot.epoch>prior?'Routes updated · '+stamp(state.snapshot.epoch):
   state.marketCheckState+' · '+freshnessText());
}
function appendLedger(source,name,cost=0,gold=0){state.ledger.unshift({date:Date.now(),source,name,cost,gold,sold:null});save();message('Added to ledger · enter actual sale after completion.')}
function newRecipe(){const r=Recipes.blank();r.id='custom-'+Date.now();r.name='New custom craft';r.goal='Your desired item';r.quote={goal:state.roi};state.recipes.unshift(r);state.recipeId=r.id;state.category='All';filter='';render()}
function approve(s){return window.confirm(s)}
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(b.id==='hamb'){$('.sidebar').classList.toggle('open');return}if(d.page){go(d.page);if(d.page==='exchange'&&Date.now()-state.marketCheckAt>15000)refresh(false);return}if(d.depthPreset){state.exchange.depth=Number(d.depthPreset);state.exchange.depthVersion=2;selectedRoute=null;exResults=null;render();return}if(Object.keys(d).some(k=>k.startsWith('wl'))&&weaponClick(d))return;
 if(d.tile!==undefined){if(simulation){message('Discard or apply the preview before editing.');return}setTile(Number(d.tile));return}
 if(d.layout){if(!TempleLayouts.templates[d.layout])return;state.targetPlan=d.layout;state.targetOverlay=true;state.strategy=TempleLayouts.templates[d.layout].mode;render();return}if(d.room){selectTool(d.room);return}if(d.offer!==undefined){selectOffer(Number(d.offer));return}if(d.med){selectMed(d.med);return}if(d.recipe){state.recipeId=d.recipe;render();return}if(d.route!==undefined){exDetail=Number(d.route);selectedRoute=exResults?.plans[exDetail]?{...exResults.plans[exDetail],reportEpoch:state.snapshot.epoch}:null;render();document.querySelector('#route-execution')?.scrollIntoView?.({behavior:'smooth',block:'start'});return}if(d.confirmleg!==undefined){const plan=selectedRoute||exResults?.plans[exDetail]||exResults?.plans[0];if(!plan)return;const i=+d.confirmleg,l=actualLots(plan)[i];if(!l||!Number.isSafeInteger(l.pay)||!Number.isSafeInteger(l.take)||l.pay<1||l.take<1){message('Enter positive whole quantities and check stock in-game first.');return}l.stock=true;l.at=Date.now();const leg=plan.legs[i];state.exchange.quotes[leg.from+'/'+leg.to]={rate:l.take/l.pay,at:l.at};render();return}
 if(d.ledgerdel!==undefined){if(approve('Remove this ledger entry?')){state.ledger.splice(Number(d.ledgerdel),1);render()}return}
 const a=d.action;if(!a)return;
 if(title[a]){go(a);return}if(a.startsWith('tool-')){selectTool(a.slice(5));return}if(a==='square'||a==='iso'){state.view=a;render();return}
 if(a==='undo'){if(!undo.length){message('Nothing to undo in this session.');return}Object.assign(state,undo.pop());simulation=null;tool='inspect';render();return}
 if(a==='simulate'){simulate();return}if(a==='cancel-sim'){simulation=null;render();return}if(a==='apply-sim'){if(simulation&&approve('Apply this illustrative outcome to your plan? It is not the actual game result.')){const next=simulation.board;checkpoint();state.board=next;render()}return}
 if(a==='apply-tiers'){if(approve('Apply adjacency-based estimated tiers to recognized rooms? Unknown rooms and restricted vaults will be left alone.')){checkpoint();const t=tierSuggestions();for(const [i,v] of Object.entries(state.board))if(!['unknown','path','architect','atziri'].includes(v.type)&&!R[v.type].restricted){v.tier=Math.max(v.tier,t[i].tier);if(t[i].convert)v.type=t[i].convert;}render()}return}
 if(a==='clear-target'){state.targetPlan='';render();return}
 if(a==='save-card-slots'&&offerIndex!==null){try{checkpoint();state.offerSlots[offerIndex]=parseCoords($('#card-slots').value);render();message('Confirmed slots saved for this card.')}catch(err){message(err.message)}return}
 if(a==='clear-card-slots'&&offerIndex!==null){checkpoint();state.offerSlots[offerIndex]=null;render();return}
 if(a==='reset-restricted'){checkpoint();state.restrictedPlaced=0;render();return}
 if(a==='add-offer'){if(state.offers.length>=18){message('18 offers already recorded; clear old cards before adding more.');return}checkpoint();state.offers.push($('#offer-type').value);state.offerSlots[state.offers.length-1]=null;render();return}
 if(a==='clear-offers'){if(approve('Clear the recorded card offers?')){checkpoint();state.offers=[];state.offerSlots=[];tool='inspect';offerIndex=null;render()}return}
 if(a==='add-med'){if(Object.values(state.med).reduce((a,b)=>a+b,0)>=6){message('Six medallions already recorded.');return}checkpoint();const k=$('#med-type').value;state.med[k]=(state.med[k]||0)+1;render();return}
 if(a==='save-hints'){const text=$('#hint-input').value,parts=text.toUpperCase().split(/[,\s]+/).filter(Boolean);if(parts.some(t=>!/^([A-I])([1-9])$/.test(t))){message('Use coordinates like B6, A9.');return}checkpoint();state.hints=[...new Set(parts.map(t=>idx(t.charCodeAt(0)-65,Number(t[1])-1)))];render();message('Highlighted slots saved.');return}
 if(a==='reset-screenshot'||a==='empty-temple'){if(approve(a==='reset-screenshot'?'Replace your current temple with the screenshot reconstruction?':'Clear your current temple layout?')){checkpoint();const init=initial();state.board=a==='empty-temple'?{76:{type:'path',tier:1}}:init.board;state.entrance=76;state.hints=a==='empty-temple'?[]:init.hints;state.offers=a==='empty-temple'?[]:init.offers;state.offerSlots=[];state.placementHistory=[];state.med=a==='empty-temple'?{}:init.med;state.layout=a==='empty-temple'?'Custom temple':init.layout;state.restrictedPlaced=0;tool='inspect';go('temple')}return}
 if(a==='export'){exportSave();return}if(a==='import'||a==='import-market'){$('#import').dataset.mode=a;$('#import').click();return}if(a==='refresh'){await refresh();return}if(a==='scan'){if(!applyQueuedReport()){scanNow();render()}message('Routes recalculated.');return}if(a==='clear-lots'){const p=selectedRoute||exResults?.plans[exDetail]||exResults?.plans[0];if(p)delete state.exchange.liveLots[planKey(p)];render();return}
 if(a==='premium-crafts'){state.craftTier='Premium 20–100 Div';state.category='All';filter='';const r=state.recipes.find(r=>r.premium);if(r)state.recipeId=r.id;render();return}if(a==='new-recipe'){state.craftTier='All';newRecipe();return}const r=currentRecipe();
 if(a==='add-part'){r.items.push({name:'New ingredient',qty:1,price:null,gold:null});render();return}
 if(a==='remove-part'){if(r.items.length>1){r.items.pop();render()}return}
 if(a==='duplicate'){const c=clone(r);c.id='custom-'+Date.now();c.name+=' (copy)';state.recipes.unshift(c);state.recipeId=c.id;render();return}
 if(a==='delete-recipe'){if(state.recipes.length<=1){message('Keep at least one recipe.');return}if(approve('Delete this recipe?')){state.recipes=state.recipes.filter(x=>x.id!==r.id);state.recipeId=state.recipes[0].id;render()}return}
 if(['confirm-base','confirm-sale','no-base'].includes(a)){
  r.quote={...r.quote};
  if(a==='no-base'){r.quote.unavailable=true;r.quote.baseAt=0;message('Recorded no matching base. This craft will not be recommended.')}
  else if(a==='confirm-base'){if(!(r.items[0].price>0)){message('Enter the actual seller price in the first shopping-list row.');return}r.quote.baseAt=Date.now();r.quote.unavailable=false;}
  else{if(!(r.sale>0)){message('Enter the actual comparable finished asking price.');return}r.quote.saleAt=Date.now()}
  render();return
 }
 if(['trade-base','trade-finished','trade-broader'].includes(a)){if(!r.trade){window.open(Trade.tradeHome,'_blank','noopener');return}try{
   const pop=window.open('about:blank','_blank'),finished=a==='trade-finished';
   let query=r.premium?premiumTradeQuery(r,finished):Trade.tradeQuery(r,finished);
   if(a==='trade-broader'&&r.trade.ring){const z=r.trade.ring;query=Trade.tradeQuery({...r,trade:{key:'flex',add:z.implicit}},false);query.filters.type_filters.filters.ilvl={min:60};message('Broader ring recipe: check the alternate base and essence before buying.')}
   const url=await Trade.tradeLink(query);if(pop){pop.opener=null;pop.location.href=url}else location.href=url
 }catch{message('Unable to construct search; open official trade website instead.')}return}
 if(a==='log-craft'){const v=ev(r);if(v.inputsMissing){message('Enter and verify current ingredient prices before logging a craft.');return}appendLedger('Crafting',r.name,v.cost,v.gold);go('profit');return}
 if(a==='log-route'){const p=selectedRoute||exResults?.plans[exDetail]||exResults?.plans[0];if(!p)return;appendLedger('Arbitrage',Exchange.items[p.item]?.name||p.item,state.exchange.capital*exResults.exDiv,p.gold);go('profit');return}
 if(a==='new-ledger'){appendLedger('Manual','New transaction');render();return}
});
document.addEventListener('change',e=>{
 const el=e.target,d=el.dataset,v=el.value;
 if(el.id==='import')return;if(weaponChange(el))return;
 if(d.temple){state[d.temple]=el.type==='checkbox'?el.checked:num(v,0,100);if(d.temple==='arch'&&state.arch)state.guide.arch=true;if(d.temple==='omn')state.guide.omn=state.omn;if(d.temple==='atz'&&state.atz)state.guide.atziri=true;render();return}
 if(d.cell){const c=state.board[selected];if(c){checkpoint();c[d.cell]=el.type==='checkbox'?el.checked:d.cell==='tier'?Number(v):v;render()}return}
 if(d.strategy){state.strategy=v==='snake'?'snake':'boss';render();return}
 if(d.guide){state.guide[d.guide]=el.checked;if(d.guide==='omn')state.omn=el.checked;render();return}
 if(d.note){state.notes=v;save();return}
 if(d.craft){if(d.craft==='craftTier'){state.craftTier=v;state.category='All';filter='';const r=state.recipes.find(r=>v==='All'||v==='Premium 20–100 Div'&&r.premium||v==='Standard'&&!r.premium);if(r)state.recipeId=r.id;render();return}if(d.craft==='roi'){state.roi=num(v,0,1000);state.recipes.forEach(r=>r.quote={...r.quote,goal:state.roi})}else if(d.craft==='divRate'||d.craft==='chaosRate'){const key=d.craft==='divRate'?Market.DIV:CHAOS_KEY;if(v==='')delete state.userRates[key];else state.userRates[key]=num(v,.000001);exResults=null}else if(d.craft==='unit'){const prev=state.unit;if(Number.isFinite(convertUnit(state.budget,prev,v))){state.budget=convertUnit(state.budget,prev,v);state.unit=v}else{message('Conversion rate unavailable. Enter a positive manual rate.');}}else state[d.craft]=el.type==='number'?num(v):v;render();return}
 if(d.exview){state.exchange[d.exview]=v;render();return}
 if(d.lot){const p=selectedRoute||exResults?.plans[exDetail]||exResults?.plans[0];if(!p)return;selectedRoute=p.reportEpoch?p:{...p,reportEpoch:state.snapshot.epoch};const [i,k]=d.lot.split('/'),lots=state.exchange.liveLots??={};const row=(lots[planKey(p)]??={})[i]??={};row[k]=v===''?null:Number(v);row.stock=false;row.at=0;save();const live=$('#live-summary');if(live)live.innerHTML=liveSummary(p);return}
 if(d.ex){if(['capital','depth','buffer'].includes(d.ex))selectedRoute=null;const limits={capital:[1,100],buffer:[0,25],depth:[1,1000000],gold:[0,1e10],roi:[0,10000],steps:[0,4],wallet:[0,1e10],reserve:[0,1e10],perMap:[0,1e10]};state.exchange[d.ex]=num(v,...(limits[d.ex]||[0,1e9]));if(['capital','depth','steps'].includes(d.ex))state.exchange[d.ex]=Math.floor(state.exchange[d.ex]);exResults=null;render();return}
 if(d.quote){if(Number(v)>0)state.exchange.quotes[d.quote]={rate:Number(v),at:Date.now()};else delete state.exchange.quotes[d.quote];scanNow();render();message(Number(v)>0?'Quote applied for 60 seconds.':'Quote removed.');return}
 const r=currentRecipe();if(d.owned!==undefined){const s=new Set(state.checked[r.id]||[]);if(el.checked)s.add(+d.owned);else s.delete(+d.owned);state.checked[r.id]=[...s];render();return}
 if(d.partname!==undefined){const i=+d.partname,m=Recipes.ingredient(v,r.items[i].qty);r.items[i]={...m,price:r.items[i].price};if(i===0&&gearQuote(r))r.quote={...r.quote,baseAt:0,unavailable:false};render();return}
 if(d.partqty!==undefined){r.items[+d.partqty].qty=Math.max(1,Math.floor(num(v)));render();return}
 if(d.partprice!==undefined){r.items[+d.partprice].price=v===''?null:num(v);if(+d.partprice===0&&gearQuote(r))r.quote={...r.quote,baseAt:v!==''&&Number(v)>0?Date.now():0,unavailable:false};render();return}
 if(d.rfield){if(d.rfield==='unit'){const old=r.unit,factor=unitRate(old)/unitRate(v);if(old!==v&&Number.isFinite(factor)&&factor>0){r.unit=v;r.items.forEach(p=>{if(p.price!=null)p.price*=factor});if(r.sale!=null)r.sale*=factor;r.miss*=factor;}else if(!Number.isFinite(factor))message('Currency conversion unavailable.');}else {r[d.rfield]=v===''&&['sale','hit'].includes(d.rfield)?null:num(v,0,d.rfield==='hit'?100:1e9);if(d.rfield==='sale'&&gearQuote(r))r.quote={...r.quote,saleAt:v!==''&&Number(v)>0?Date.now():0}}render();return}
 if(d.rtext){r[d.rtext]=d.rtext==='steps'?v.split('\n').map(x=>x.trim()).filter(Boolean):v;render();return}
 for(const [data,key] of [['ledgername','name'],['ledgercost','cost'],['ledgersold','sold'],['ledgergold','gold']])if(d[data]!==undefined){const row=state.ledger[+d[data]];row[key]=key==='name'?v:key==='sold'&&v===''?null:num(v);render();return}
});
document.addEventListener('toggle',e=>{if(e.target.id==='exchange-advanced'){state.exchange.advanced=e.target.open;save()}},true);
document.addEventListener('input',e=>{if(e.target.id==='recipe-search'||e.target.id==='market-search'){const id=e.target.id,v=e.target.value;if(id==='recipe-search')filter=v;else state.exchange.search=v;const pos=v.length;render();const inp=$('#'+id);inp.focus?.();inp.setSelectionRange?.(pos,pos)}});
$('#import').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;try{const raw=JSON.parse(await f.text());if(e.target.dataset.mode==='import-market'){acceptMarket(raw);state.marketCheckState='Imported report';state.marketCheckAt=Date.now();message('Market data imported.')}else{if(raw.version!==1||!raw.board||!Array.isArray(raw.recipes)||!raw.recipes.length||!Array.isArray(raw.ledger)||!raw.market||!raw.snapshot)throw Error('Not a Wraeclast OS save');if(!Object.entries(raw.board).every(([i,v])=>Number.isInteger(+i)&&+i>=0&&+i<81&&R[v.type]&&[1,2,3,4].includes(v.tier)))throw Error('Invalid room data');if(!approve('Replace this browser workspace with the imported save?'))return;state=mergePremium({...initial(),...raw,targetPlan:raw.targetPlan??(raw.strategy==='snake'?'snake':'boss'),premiumCatalogVersion:raw.premiumCatalogVersion||0,exchange:{...initial().exchange,...raw.exchange},guide:{...initial().guide,...raw.guide}});exResults=null;selectedRoute=null;undo=[];tool='inspect';message('Workspace imported.')}render()}catch(err){message('Import failed: '+err.message)}finally{e.target.value=''}});
render();

// Recheck on entry, every minute and when returning to the tab.
// Background refresh avoids overwriting active form edits.
if(typeof fetch==='function'&&typeof document.activeElement!=='undefined'){
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>refresh(false),{once:true});
 else refresh(false);
 setInterval(()=>{if(!document.hidden)refresh(false)},60000);
 setInterval(()=>{
  applyQueuedReport();
  if(page==='exchange'){
   updateMarketStatus();
   const p=selectedRoute||exResults?.plans[exDetail]||exResults?.plans[0],live=$('#live-summary');
   if(p&&live)live.innerHTML=liveSummary(p);
  const keys=Object.keys(activeQuotes()).sort().join('|');if(exResults?.quoteKeys!==undefined&&keys!==exResults.quoteKeys&&!['INPUT','SELECT','TEXTAREA'].includes(document.activeElement?.tagName||'')){const cur=exResults.plans[exDetail];if(cur&&Object.keys(actualLots(cur)).length&&!selectedRoute)selectedRoute={...cur,reportEpoch:state.snapshot.epoch};exResults=null;render()}
 }else if(page==='craft'){const fresh=isFresh(weaponPlan().quoteAt);if(lastWeaponFreshness!==fresh&&!['INPUT','SELECT','TEXTAREA'].includes(document.activeElement?.tagName||'')){lastWeaponFreshness=fresh;render()}}else if(page==='recipes'){const key=state.recipes.filter(gearQuote).map(r=>{const q=quoteStatus(r);return (q.base?'1':'0')+(q.sale?'1':'0')}).join('');if(lastGearFreshness!==key&&!['INPUT','SELECT','TEXTAREA'].includes(document.activeElement?.tagName||'')){lastGearFreshness=key;render()}}},1000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh(false)});
 addEventListener('pageshow',e=>{if(e.persisted)refresh(false)});
}
