const fs=require('fs'), vm=require('vm'), assert=require('node:assert/strict');
const store=new Map();const elements=new Map();
function elem(sel){if(!elements.has(sel))elements.set(sel,{innerHTML:'',textContent:'',style:{},classList:{toggle(){},remove(){}},addEventListener(){},dataset:{}});return elements.get(sel)}
const ctx=vm.createContext({console, Date, setTimeout,clearTimeout,URL,Blob,CompressionStream,Response,location:{hash:''},document:{title:'',querySelector:elem,querySelectorAll:()=>[],addEventListener(){}},localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},addEventListener(){},window:{confirm:()=>true}});
const call=s=>vm.runInContext(s,ctx);
call(fs.readFileSync('data.js','utf8')+'\n'+['temple-guides.js','temple-layouts.js','game-icons.js','premium-crafts.js','weapon-data.js','weapon-lab.js'].map(p=>fs.readFileSync(p,'utf8')).join('\n')+'\n'+fs.readFileSync('app.js','utf8'));
assert.equal((elem('#app').innerHTML.match(/role="gridcell"/g)||[]).length,81);
assert.equal(call('Object.values(state.board).filter(x=>x.type==="golem").length'),2);
assert.equal(call('state.offers.length'),6);
assert.equal(call('state.med.golem'),1);
call('selectOffer(0);setTile(14)');
assert.equal(call('state.board[14].type'),'jiquani');
assert.equal(call('state.offers.length'),5);
call('selectTool("dynamo");setTile(0)');
assert.equal(call('state.board[0].type'),'dynamo');
call('simulate()');
assert.equal(call('!!simulation'),true);
call('simulation=null;go("recipes")');
assert(elem('#app').innerHTML.includes('Shopping list'));
assert.equal(call('ev(currentRecipe()).missing'),true);
call('currentRecipe().items[0].price=2;currentRecipe().items[1].price=1;currentRecipe().sale=100;currentRecipe().hit=100;currentRecipe().quote={baseAt:Date.now(),saleAt:Date.now()}');
assert.equal(call('ev(currentRecipe()).profit'),97);
call('go("exchange")');
assert(elem('#app').innerHTML.includes('Route filters'));
console.log('Exchange scan',call('JSON.stringify({plans:exResults.plans.length,best:exResults.plans[0]?.net,error:exResults.error})'));
assert.equal(call('Boolean(exResults.error)'),false);
call('appendLedger("Test","test",3,100);go("profit")');
assert(elem('#app').innerHTML.includes('Transactions'));
assert.equal(call('state.ledger.length'),1);
assert.equal(JSON.parse(store.get('wraeclast-os-save-v1')).ledger[0].name,'test');
call('go("guide")');assert(elem('#app').innerHTML.includes('Build milestones'));
assert(elem('#app').innerHTML.includes('Atziri / unlock Atlas'));
call('state.strategy="snake";go("guide")');
assert(elem('#app').innerHTML.includes('Snake construction reserve'));
assert(elem('#app').innerHTML.includes('Example joining sequence'));
assert(elem('#app').innerHTML.includes('Sources &amp; version notes'));
call('state.secrets=true;state.researchOffered=2;state.restrictedBase=3;state.restrictedBonus=1;state.restrictedPlaced=1;render()');
assert(elem('#app').innerHTML.includes('5 / 6'));
assert.equal(call('R.terraform_forest.restricted'),true);
call('state.board={0:{type:"alchemy",tier:1},1:{type:"thaum",tier:1},9:{type:"thaum",tier:1}}');
assert.equal(call('tierSuggestions()[0].tier'),3);
call('state.board={0:{type:"commander",tier:1},1:{type:"garrison",tier:1},9:{type:"garrison",tier:1}}');
assert.equal(call('tierSuggestions()[0].tier'),2);
call('go("exchange")');assert(elem('#app').innerHTML.includes('Report window'));
call('go("settings")');assert(elem('#app').innerHTML.includes('Vault placement hints'));
console.log('PASS: 81 board cells, screenshot, card placement, medallion inventory, layout editing, loss simulation, crafting math, arbitrage scan, ledger and persisted save; all pages rendered.');

// v1.2 regression checks.
assert.equal(call('PremiumCrafts.list.length'),12);
assert.equal(call('PremiumCrafts.list.every(r=>r.hit===null && r.items.slice(1).every(i=>i.key))'),true);
assert.equal(call('mergePremium({...initial(),premiumCatalogVersion:0,recipes:clone(Recipes.starters)}).recipes.length'),call('Recipes.starters.length+12'));
assert.equal(call('mergePremium(initial()).recipes.length'),call('initial().recipes.length'));
assert.equal(call(`Object.entries(TempleLayouts.templates).every(([id,t])=>{
 const g=TempleLayouts.goals(id),seen=new Set([76]),queue=[76];while(queue.length){for(const n of neighbors(queue.shift()))if(g[n]&&!g[n].junk&&!seen.has(n)){seen.add(n);queue.push(n)}}
 return t.rows.length===9&&t.rows.every(r=>r.length===9)&&Object.entries(g).every(([i,v])=>v.junk||seen.has(+i))
})`),true);
call('state=initial();go("temple")');
const before=call('JSON.stringify(state.board)');
call('state.targetPlan="snake";render()');
assert.equal(call('JSON.stringify(state.board)'),before);
assert(elem('#app').innerHTML.includes('Permanent snake blueprint'));
assert(elem('#app').innerHTML.includes('Step-by-step placement'));
call('state.board={76:{type:"path",tier:1}};state.targetPlan="forge";state.strategy="snake";state.offers=["garrison","smithy"];state.offerSlots=[[77],[75]];state.med={};render()');
assert.equal(call('guidedMoves().every(v=>v.confirmed&&[75,77].includes(v.tile))'),true);
assert.equal(call('guidedMoves().length'),2);
call('selectOffer(0);setTile(77)');
assert.equal(call('state.board[77].type'),'garrison');
assert.equal(call('state.placementHistory[0].tile'),77);
assert.equal(call('state.offerSlots[0][0]'),75);
assert.equal(call('guidedMoves()[0].tile'),75);
assert.equal(call('roomIcon("garrison").includes("IconGarrison.webp")'),true);
call('go("recipes");state.craftTier="Premium 20–100 Div";state.recipeId=PremiumCrafts.list[0].id;render()');
assert(elem('#app').innerHTML.includes('Premium 20–100 Div'));
assert.equal(call('ev(currentRecipe()).missing'),true);
call('state=initial();go("exchange")');
assert(elem('#app').innerHTML.includes('currency-icon'));
console.log('PASS: all target schematics connected, board preserved, confirmed placement and history, premium migration and no assumed hit rate, room/currency icons.');

// v1.3: three-currency conversion, price provenance, live-lot validation.
call('state=initial();state.userRates[Market.DIV]=300;state.userRates[CHAOS_KEY]=10;go("recipes")');
assert.equal(call('convertUnit(1,"Div","Chaos")'),30);
assert.equal(call('convertUnit(7,"Chaos","Ex")'),70);
assert.equal(call('convertUnit(300,"Ex","Div")'),1);
assert(elem('#app').innerHTML.includes('Currency converter'));
call('state.recipeId="ruby-ring";currentRecipe().unit="Chaos";currentRecipe().items[0].price=3;currentRecipe().items[1].price=2;currentRecipe().sale=10;state.budget=1;state.unit="Div"');
assert.equal(call('ev(currentRecipe()).missing'),true);
call('currentRecipe().quote={baseAt:Date.now(),saleAt:Date.now()};currentRecipe().hit=100');
assert.equal(call('ev(currentRecipe()).cost'),50);
assert.equal(call('ev(currentRecipe()).profit'),50);
assert.equal(call('Trade.tradeQuery(currentRecipe(),false).filters.trade_filters'),undefined);
call('currentRecipe().quote.baseAt=Date.now()-GEAR_TTL-1000');
assert.equal(call('ev(currentRecipe()).missing'),true);
call('currentRecipe().quote={baseAt:Date.now(),saleAt:Date.now(),unavailable:true}');
assert.equal(call('ev(currentRecipe()).reached'),false);
call('state=initial();go("exchange")');
assert(elem('#app').innerHTML.includes('Market arbitrage desk'));
assert(elem('#app').innerHTML.includes('Actual give'));
assert.equal(call('liveEvaluation(exResults.plans[0]).all'),false);
call('let testPlan=exResults.plans[0];state.exchange.liveLots[planKey(testPlan)]={};testPlan.legs.forEach((l,i)=>state.exchange.liveLots[planKey(testPlan)][i]={pay:l.pay,take:l.take,stock:true,at:Date.now()})');
assert.equal(call('liveEvaluation(testPlan).all'),true);
assert.equal(call('liveEvaluation(testPlan).result.error'),'');
call('state.exchange.liveLots[planKey(testPlan)][0].at=Date.now()-LIVE_TTL-1000');
assert.equal(call('liveEvaluation(testPlan).all'),false);
console.log('PASS: Chaos conversion, actual quote freshness, no-match blocking, uncapped trade search, live lot verification and expiry.');

assert.equal(call('currencyIcon("14").includes("currency-sprite")'),true);
assert.equal(call('LocalCurrencyAtlas.ids.length'),90);

call('go("craft")');
assert(elem('#app').innerHTML.includes('Weapon Crafting Lab'));
assert(elem('#app').innerHTML.includes('Bankroll stress test'));
assert.equal(call('weaponPlan().bankroll'),8);
assert.equal(call('weaponPlan().markup'),25);
assert.equal(call('WeaponData.dagger.filter(g=>g.side==="prefix").flatMap(g=>g.tiers).reduce((n,t)=>n+t.weight,0)'),44655);
assert.equal(call('WeaponData.quarterstaff.filter(g=>g.side==="prefix").flatMap(g=>g.tiers).reduce((n,t)=>n+t.weight,0)'),44655);
assert.equal(call('Object.values(WeaponData).every(gs=>gs.every(g=>g.tiers.every((t,i)=>t.tier===i+1&&t.weight>0)))'),true);
assert.equal(call('WeaponLab.eligibleTiers({tiers:[{tier:1,ilvl:30,weight:100},{tier:2,ilvl:15,weight:200}]},82,50).length'),1);
assert.equal(call('WeaponLab.eligibleTiers({tiers:[{tier:1,ilvl:30,weight:100},{tier:2,ilvl:15,weight:200}]},20,50)[0].tier'),2);
assert.equal(call('WeaponLab.roll(weaponPlan(),WeaponLab.methods[0]).total'),33055); // 44655 - 6300 - 5300
assert.equal(call('WeaponLab.roll(weaponPlan(),WeaponLab.methods[0]).target'),175); // T1–T3 % phys
call('state.weaponLab=WeaponLab.preset("dagger");Object.assign(state.weaponLab,{discount:0,cap:2,quoteAt:Date.now()});for(const [k,v] of Object.entries({base:1,setup:0,finish:0,sale:3,miss:1,omen:.1,normal:.1,greater:.1,perfect:.1}))state.weaponLab.prices[k]={value:v,unit:"Div"};Object.assign(state.weaponLab.manual,{enabled:true,confirmed:true,method:"greater",target:50,total:100})');
const wres=JSON.parse(call('JSON.stringify(WeaponLab.evaluate(weaponPlan(),WeaponLab.methods[1],unitRate))'));
assert(Math.abs(wres.profit-.8)<1e-7);assert(Math.abs(wres.roi-2/3)<1e-7);assert.equal(wres.attempts,6);assert.equal(wres.qualifies,true);assert(Math.abs(wres.required-2)<1e-7);assert(Math.abs(wres.maxBase-1.4)<1e-7);assert(Math.abs(wres.lossChance-1/64)<1e-7);
call('weaponPlan().quoteAt=Date.now()-900001');assert.equal(call('WeaponLab.evaluate(weaponPlan(),WeaponLab.methods[1],unitRate).qualifies'),false);
call('weaponPlan().quoteAt=Date.now();weaponPlan().baseUnavailable=true');assert.equal(call('WeaponLab.evaluate(weaponPlan(),WeaponLab.methods[1],unitRate).qualifies'),false);
call('state.weaponLab=WeaponLab.preset("bow");weaponPlan().side="suffix";weaponPlan().owned=[];weaponPlan().occupied=0;weaponPlan().opposite=3;weaponPlan().control="full"');assert.equal(call('WeaponLab.roll(weaponPlan(),WeaponLab.methods[0]).uncertain'),true);
call('state.weaponLab=WeaponLab.preset("dagger");weaponPlan().occupied=3');assert.equal(call('WeaponLab.roll(weaponPlan(),WeaponLab.methods[0]).p'),null);
console.log('PASS: five weapon pools, tier floors/fallbacks and blockers, exact/manual probabilities, expected ROI, required sale, bankroll stress test, quote expiry and uncertainty gates.');
