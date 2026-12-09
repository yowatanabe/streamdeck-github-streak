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
function image(streak,error=false){
  const color=error?'#8b949e':streak?'#56d364':'#e3b341';
  const mark='<path fill="'+color+'" d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.44 9.8 8.21 11.39.6.11.82-.26.82-.58v-2.23c-3.34.73-4.04-1.42-4.04-1.42-.55-1.39-1.33-1.76-1.33-1.76-1.09-.74.08-.73.08-.73 1.2.08 1.84 1.23 1.84 1.23 1.07 1.83 2.81 1.3 3.49.99.11-.78.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.23-3.22-.12-.3-.53-1.52.12-3.17 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.65 1.65.24 2.87.12 3.17.76.84 1.23 1.91 1.23 3.22 0 4.61-2.81 5.63-5.49 5.93.43.37.82 1.1.82 2.22v3.3c0 .32.22.69.83.57A12 12 0 0 0 24 12C24 5.37 18.63 0 12 0Z"/>';
  const label=error?'ERR':String(streak);
  const content=error||streak?`<g transform="translate(52 10) scale(1.67)">${mark}</g><text x="72" y="101" fill="${color}" font-size="${label.length>3?36:48}" font-weight="bold" text-anchor="middle" font-family="Arial">${label}</text><text x="72" y="125" fill="${color}" font-size="19" text-anchor="middle" font-family="Arial">${error?'API':'DAYS'}</text>`:`<g transform="translate(24 24) scale(4)">${mark}</g>`;
  return 'data:image/svg+xml;base64,'+Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="144" height="144" viewBox="0 0 144 144"><rect width="144" height="144" rx="12" fill="#161b22"/>${content}</svg>`).toString('base64');
}
function main(){
 const args=process.argv.slice(2);const arg=k=>args[args.indexOf(k)+1];
 const ws=new WebSocket('ws://127.0.0.1:'+arg('-port'));const actions=new Map();let inFlight=null;
 const send=(event,context,payload)=>{if(ws.readyState===1)ws.send(JSON.stringify({event,context,payload}));};
 const interval=s=>{const n=Number(s?.interval);return [5,15,30,60,120,360].includes(n)?n:60;};
 async function refresh(context){
  if(!actions.has(context))return;
  if(!inFlight) inFlight=getStreak(fetchWindow,today()).then(streak=>image(streak)).catch(e=>{console.error('GitHub refresh failed:',e.message);return image(0,true);}).finally(()=>{inFlight=null;});
  const result=await inFlight;if(actions.has(context))send('setImage',context,{image:result,target:0});
 }
 function configure(context,settings){const old=actions.get(context);if(old)clearInterval(old.timer);const minutes=interval(settings);actions.set(context,{timer:setInterval(()=>refresh(context),minutes*60000)});refresh(context);}
 ws.addEventListener('open',()=>ws.send(JSON.stringify({event:arg('-registerEvent'),uuid:arg('-pluginUUID')})));
 ws.addEventListener('message',e=>{try{const m=JSON.parse(e.data);switch(m.event){case 'willAppear':case 'didReceiveSettings':configure(m.context,m.payload?.settings);break;case 'willDisappear':clearInterval(actions.get(m.context)?.timer);actions.delete(m.context);break;case 'keyUp':refresh(m.context);break;}}catch(e){console.error(e.message);}});
 let last=Date.now(),lastDate=today();setInterval(()=>{const now=Date.now(),d=today();if(now-last>90000||d!==lastDate)for(const context of actions.keys())refresh(context);last=now;lastDate=d;},30000);
 ws.addEventListener('close',()=>process.exit(0));ws.addEventListener('error',()=>process.exit(1));
}
module.exports={getStreak,image};if(require.main===module)main();
