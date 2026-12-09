const test = require('node:test');
const assert = require('node:assert/strict');
const {getStreak,image,createContributionRequest} = require('../io.github.yowatanabe.github-streak.sdPlugin/bin/plugin.js');
const date='2026-12-09';
const day=86400000;
function mock(n,streak=3){
 let calls=0;
 const fetcher=async(from,to)=>{
   calls++;
   const days=[];
   for(let t=Date.parse(from+'T00:00:00Z');t<=Date.parse(to+'T00:00:00Z');t+=day){
     const d=new Date(t).toISOString().slice(0,10);
     const age=(Date.parse(date)-t)/day;
     days.push({date:d,contributionCount:age===0?n:age<streak?1:0});
   }
   return {days,createdAt:'2020-01-01T00:00:00Z'};
 };
 return {fetcher,calls:()=>calls};
}
const svg=(...args)=>Buffer.from(image(...args).split(',')[1],'base64').toString();
test('both actions share first calendar request',async()=>{
 const m=mock(10);const r=createContributionRequest(m.fetcher,date);
 assert.deepEqual(await Promise.all([r.count(),r.streak()]),[10,3]);
 assert.equal(m.calls(),1);
});
test('zero today',async()=>{
 const m=mock(0);const r=createContributionRequest(m.fetcher,date);
 assert.deepEqual(await Promise.all([r.count(),r.streak()]),[0,0]);
 assert.equal(m.calls(),1);
});
test('count alone does not fetch historical windows',async()=>{
 const m=mock(10,400);const r=createContributionRequest(m.fetcher,date);
 assert.equal(await r.count(),10);assert.equal(m.calls(),1);
 assert.equal(await r.streak(),400);assert.equal(m.calls(),3);
});
test('historical error does not hide today count',async()=>{
 const m=mock(10,400);const r=createContributionRequest((from,to)=>to===date?m.fetcher(from,to):Promise.reject(Error('history')),date);
 assert.equal(await r.count(),10);await assert.rejects(r.streak(),/history/);
});
test('missing today is error',async()=>{
 const r=createContributionRequest(async()=>({days:[],createdAt:'2020-01-01T00:00:00Z'}),date);
 await assert.rejects(r.count(),/Missing/);
});
test('today images and existing streak images',()=>{
 assert.match(svg(0,false,'today'),/#e3b341/);assert.match(svg(0,false,'today'),/>0<\/text>/);
 assert.match(svg(10,false,'today'),/#56d364/);assert.match(svg(10,false,'today'),/>10<\/text>/);assert.match(svg(10,false,'today'),/>TODAY<\/text>/);
 assert.match(svg(0,true,'today'),/>ERR<\/text>/);assert.match(svg(0,true,'today'),/#8b949e/);
 assert.match(svg(1282),/>DAYS<\/text>/);assert.doesNotMatch(svg(0),/<text/);
});

test('all button states use a black background',()=>{
 for(const args of [[0],[1282],[0,true],[0,false,'today'],[11,false,'today'],[0,true,'today']]){
   assert.match(svg(...args),/<rect[^>]*fill="#000000"/);
 }
});

test('approved icon design and centered typography',()=>{
 assert.match(svg(0),/#e3b341/);
 assert.match(svg(1282),/#ff5a36/);
 for(const args of [[1],[1282],[0,true],[0,false,'today'],[11,false,'today'],[0,true,'today']]){
  assert.match(svg(...args),/font-size="36"/);
  assert.match(svg(...args),/font-size="19"/);
  assert.match(svg(...args),/translate\(0 8\)/);
  assert.match(svg(...args),/scale\(2\.5\)/);
 }
});
