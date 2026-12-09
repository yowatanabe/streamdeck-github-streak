const {execFile} = require('node:child_process');
const {promisify} = require('node:util');
const {existsSync} = require('node:fs');
const run = promisify(execFile);
const day = 86400000;
const date = n => new Date(n).toISOString().slice(0,10);
const today = () => new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const query = `query($from:DateTime!,$to:DateTime!){viewer{createdAt contributionsCollection(from:$from,to:$to){contributionCalendar{weeks{contributionDays{date contributionCount}}}}}}`;
const gh = ['/opt/homebrew/bin/gh','/usr/local/bin/gh'].find(existsSync) || 'gh';
async function getStreak(fetchWindow, currentDate) {
  let cursor = Date.parse(currentDate+'T00:00:00Z'), streak=0;
  while(true){
    const start=cursor-179*day;
    const {days,createdAt}=await fetchWindow(date(start),date(cursor));
    const counts=new Map(days.map(d=>[d.date,d.contributionCount]));
    for(let t=cursor;t>=start;t-=day){
      if(t<Date.parse(createdAt.slice(0,10)+'T00:00:00Z')) return streak;
      if(!counts.has(date(t))) throw Error('Missing calendar date '+date(t));
      if(counts.get(date(t))===0) return streak;
      streak++;
    }
    cursor=start-day;
  }
}
async function fetchWindow(from,to){
  const {stdout}=await run(gh,['api','--hostname','github.com','graphql','-f','query='+query,'-f','from='+from+'T00:00:00+09:00','-f','to='+to+'T23:59:59+09:00'],{timeout:30000,maxBuffer:4*1024*1024,env:{...process.env,PATH:'/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin',GH_PROMPT_DISABLED:'1'}});
  const r=JSON.parse(stdout);if(r.errors?.length) throw Error('GraphQL returned errors');
  const v=r.data.viewer;return {createdAt:v.createdAt,days:v.contributionsCollection.contributionCalendar.weeks.flatMap(w=>w.contributionDays)};
}
function image(streak,error=false,mode='streak'){
  const color=error?'#8b949e':streak?(mode==='today'?'#56d364':'#ff5a36'):'#e3b341';
  const mark=mode==='today'?`<g fill="${color}">${[[1,0],[2,0],[0,1],[1,1],[2,1],[0,2],[1,2],[2,2]].map(([x,y])=>`<rect x="${1+x*8}" y="${1+y*8}" width="6" height="6" rx="1" opacity="${(x+y)%3===0?0.45:1}"/>`).join('')}</g>`:`<path fill="${color}" fill-rule="evenodd" d="M13 1C14 7 21 10 21 16A9 9 0 0 1 3 16C3 12 5 9 8 6C7 11 10 12 11 9C12 7 13 4 13 1ZM12 13C10 16 8 17 8 19A4 4 0 0 0 16 19C16 17 14 15 12 13Z"/>`;
  const label=error?'ERR':String(streak);
  const transform=mode==='today'?'translate(43.25 0) scale(2.5)':'translate(42 0) scale(2.5)';
  const fontSize=error?36:Math.min(36,Math.floor(216/label.length));
  const content=error||streak||mode==='today'?`<g transform="translate(0 8)"><g transform="${transform}">${mark}</g><text x="72" y="101" fill="${color}" font-size="${fontSize}" font-weight="bold" text-anchor="middle" font-family="Arial">${label}</text><text x="72" y="125" fill="${color}" font-size="19" text-anchor="middle" font-family="Arial">${error?'API':mode==='today'?'TODAY':'DAYS'}</text></g>`:`<g transform="translate(24 24) scale(4)">${mark}</g>`;
  return 'data:image/svg+xml;base64,'+Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="144" height="144" viewBox="0 0 144 144"><rect width="144" height="144" rx="12" fill="#000000"/>${content}</svg>`).toString('base64');
}
// Share a calendar fetch between visible actions. Today's count does not
// require fetching historical windows, and a historical error cannot hide it.
function createContributionRequest(fetcher,currentDate) {
 const cursor=Date.parse(currentDate+'T00:00:00Z');
 const start=date(cursor-179*day);
 const windows=new Map();
 const shared=(from,to)=>{
   const key=from+'/'+to;
   if(!windows.has(key))windows.set(key,Promise.resolve().then(()=>fetcher(from,to)));
   return windows.get(key);
 };
 let countPromise,streakPromise;
 return {
   count(){
     if(!countPromise)countPromise=shared(start,currentDate).then(({days})=>{
       const value=days.find(d=>d.date===currentDate)?.contributionCount;
       if(!Number.isSafeInteger(value)||value<0)throw Error('Missing or invalid contribution count for '+currentDate);
       return value;
     });
     return countPromise;
   },
   streak(){
     if(!streakPromise)streakPromise=getStreak(shared,currentDate);
     return streakPromise;
   }
 };
}
function main(){
 const args=process.argv.slice(2);const arg=k=>args[args.indexOf(k)+1];
 const ws=new WebSocket('ws://127.0.0.1:'+arg('-port'));
 const actions=new Map();
 let activeBatch=null;
 const send=(event,context,payload)=>{if(ws.readyState===1)ws.send(JSON.stringify({event,context,payload}));};
 const interval=s=>{const n=Number(s?.interval);return [5,15,30,60,120,360].includes(n)?n:60;};
 const modeFor=uuid=>uuid==='io.github.yowatanabe.github-streak.today'?'today':'streak';
 function getBatch(){
   const d=today();
   if(!activeBatch||activeBatch.date!==d){
     activeBatch={date:d,request:createContributionRequest(fetchWindow,d),pending:0};
   }
   return activeBatch;
 }
 async function refresh(context){
   const action=actions.get(context);if(!action)return;
   const batch=getBatch();batch.pending++;
   const generation=++action.generation;
   let result;
   try{
     const value=await (action.mode==='today'?batch.request.count():batch.request.streak());
     result=image(value,false,action.mode);
   }catch(e){
     console.error('GitHub refresh failed. Check GitHub CLI authentication and network connectivity.');
     result=image(0,true,action.mode);
   }finally{
     batch.pending--;
     if(batch.pending===0&&activeBatch===batch)activeBatch=null;
   }
   if(actions.get(context)!==action||action.generation!==generation)return;
   if(today()!==batch.date){refresh(context);return;}
   send('setImage',context,{image:result,target:0});
 }
 function configure(context,settings,uuid){
   const old=actions.get(context);if(old)clearInterval(old.timer);
   const mode=uuid?modeFor(uuid):old?.mode||'streak';
   const minutes=interval(settings);
   actions.set(context,{mode,generation:0,timer:setInterval(()=>refresh(context),minutes*60000)});
   refresh(context);
 }
 ws.addEventListener('open',()=>ws.send(JSON.stringify({event:arg('-registerEvent'),uuid:arg('-pluginUUID')})));
 ws.addEventListener('message',e=>{try{
   const m=JSON.parse(e.data);
   switch(m.event){
     case 'willAppear':configure(m.context,m.payload?.settings,m.action);break;
     case 'didReceiveSettings':if(actions.has(m.context))configure(m.context,m.payload?.settings,m.action);break;
     case 'willDisappear':clearInterval(actions.get(m.context)?.timer);actions.delete(m.context);break;
     case 'keyUp':refresh(m.context);break;
   }
 }catch(e){console.error('Failed to process Stream Deck message.');}});
 let last=Date.now(),lastDate=today();
 setInterval(()=>{const now=Date.now(),d=today();if(now-last>90000||d!==lastDate)for(const context of actions.keys())refresh(context);last=now;lastDate=d;},30000);
 ws.addEventListener('close',()=>process.exit(0));ws.addEventListener('error',()=>process.exit(1));
}
module.exports={getStreak,image,createContributionRequest};if(require.main===module)main();
