// No caller-controlled URL, credentials, account access or persistent storage.
const league='Conquerors of Wraeclast';
const currentHour=()=>Math.floor(Date.now()/3600000)*3600;
let lastRequest=0,pending=null;
async function latest(){
  const end=currentHour();
  if(pending && pending.end===end && Date.now()-lastRequest<60000)return pending.result;
  lastRequest=Date.now();
  const result=download(end).catch(()=>null);
  pending={end,result};
  return result;
}
async function download(end){
  const res=await fetch('https://web.poecdn.com/api/currency-exchange/poe2/'+(end-3600),{
    credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(12000)
  });
  if(!res.ok)throw Error('Report unavailable');
  const raw=await res.json();
  if(Number(raw.next_change_id)!==end || !Array.isArray(raw.markets))throw Error('Missing hour');
  const markets=[];
  for(const {league:name,market_pair,volume_traded,lowest_ratio,highest_ratio} of raw.markets){
    if(name===league)markets.push({league,market_pair,volume_traded,lowest_ratio,highest_ratio});
  }
  if(markets.length<10)throw Error('Missing league data');
  return {next_change_id:end,markets};
}
chrome.runtime.onMessage.addListener((request,sender,respond)=>{
  if(sender.id!==chrome.runtime.id || sender.frameId!==0 || request?.type!=='completed-hour')return;
  if(!sender.url?.startsWith('https://jonz97.github.io/Wraeclast_os/'))return;
  latest().then(respond,()=>respond(null));
  return true;
});
