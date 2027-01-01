// Not run by node --test. First: npx http-server -p 8123 -c-1 (from the repo root). Pictures go to /tmp/t.
// node table/tests/solo.browser.mjs ph|pc "GAME NAME" players — plays a whole round alone. Teach it a new game's taps below.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const { chromium } = createRequire(process.env.PW_ROOT || '/opt/node22/lib/node_modules/')('playwright');
mkdirSync('/tmp/t', { recursive: true });
const b = await chromium.launch();
const U='http://localhost:8123/table/';
const errs=[];
async function open(w,h){const c=await b.newContext({viewport:{width:w,height:h},hasTouch:w<500});await c.addInitScript(()=>{let k=7;crypto.getRandomValues=x=>{for(let i=0;i<x.length;i++)x[i]=k=(k*1103515245+12345)%2147483648;return x;};});/* the same deals every time, so that two runs can be compared */const p=await c.newPage();p.setDefaultTimeout(5000);p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()=='error'&&errs.push(m.text()));await p.goto(U);return p;}
const over=async(p,l)=>{const x=await p.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,(()=>{const f=document.querySelector('.felt');return f?[f.scrollHeight,f.clientHeight,f.scrollWidth-f.clientWidth]:0})()]);const out=await p.evaluate(()=>[...document.querySelectorAll('.mat')].reduce((a,m)=>{const r=m.getBoundingClientRect();return a+[...m.querySelectorAll('.tc')].filter(c=>{const q=c.getBoundingClientRect();return q.left<r.left-1||q.right>r.right+1}).length},0));console.log(l,JSON.stringify(x),out?`CARDS OUTSIDE THEIR PLACE: ${out}`:'');};
const [T,Gm,N]=process.argv.slice(2); for(const [w,h,tag] of T=='ph'?[[390,780,'ph']]:[[1280,800,'pc']]){
 for(const g of [Gm]) for(const n of [+N]){
  const p=await open(w,h);
  if(g=='SILK CUT') await p.screenshot({path:`/tmp/t/${tag}-home.png`});
  await p.click('text="Try it alone" >> nth=-1');
  await p.click(`.pick:has-text("${g}")`); if(await p.locator('.counts').count()) await p.click(`.counts .pick:has-text("${n}")`);
  if(g=='BLIGHT'&&n==3) await p.screenshot({path:`/tmp/t/${tag}-setup.png`});
  if(await p.locator('text="I play every seat"').count()) await p.click('text="I play every seat"');
  await p.click('.btn:text-is("Deal")'); await p.waitForSelector('.felt');
  const seen={}; const shot=async t=>{await p.screenshot({path:`/tmp/t/${tag}-${g[0]}${n}-${t}.png`});await over(p,tag+g+n+t)};
  await shot('0');
  for(let i=0;i<400;i++){
   if(await p.locator('[data-key=count]').count()) break;
   const st=await p.locator('.status b').innerText();
   const views=p.locator('.views .chip'); const names=await views.allInnerTexts();
   const who=names.findIndex(x=>st.startsWith(x)); if(who>=0 && g!='PRETENDER' && await views.nth(who).getAttribute('aria-pressed')=='false') await views.nth(who).click();
   if(g=='SILK CUT'){
     if(st.includes('cuts')){ for(let k=0;k<3;k++){ await p.locator('.hand .tc').first().click(); if(i==0&&k==1) await shot('sel'); await p.locator(k<2?'[data-key="p:two"]':'[data-key="p:one"]').click(); } if(i==0) await shot('packed'); await p.click('[data-key=offer]'); if(i==0) await shot('offered'); }
     else if(st.includes('chooses')){ await p.click(`.acts .btn >> nth=${i%2}`); if(i<3) await shot('taken');}
     else await p.click('.acts .btn');
     if(i==40) await shot('mid');
   } else if(g=='LODGE'){
     const own=p.locator('.mat.mine .slots .tc'); const acts=p.locator('.acts .btn:not(.line)'); const go=t=>p.click(`.acts .btn:has-text("${t}")`);
     if(st.startsWith('Everyone')){ if(i==0) await shot('look'); await go('Look under'); if(i==0) await shot('peek'); await p.click('dialog .btn'); }
     else if(st.includes('takes')) { if(i==n) await shot('take'); await acts.nth(i%5==0?1:0).click(); }
     else if(st.includes('discards the card')&&i%2){ if(i<n+6) await shot('discard'); const pw=p.locator('.acts .btn').filter({hasText:/Eye|Mask|Star/}); await (await pw.count()?pw.first():acts.first()).click(); }
     else if(st.includes('discards the card')||st.includes('has to')){ await own.nth(i%4).click(); if(i<n+9) await shot('keep'); await acts.first().click(); }
     else if(st.includes('two cards')){ await p.locator('.others .slots .tc').last().click(); await shot('mask'); await go('My 2nd'); await shot('swapped'); }
     else if(st.includes('own cards')){ await own.nth(1).click(); await shot('eye'); await go('Look under this'); await p.click('dialog .btn'); }
     else if(st.includes('turn over any')){ await p.locator('.others .slots .tc').first().click(); await go('Turn this card'); await shot('star'); }
     else if(st.includes('may knock')){ await go(i>70?'Knock':'End my turn'); if(i>70) await shot('knocked'); }
     else await acts.first().click();
   } else if(g=='PRETENDER'){
     const theirs=p.locator('.others .slots .tc'); const own=p.locator('.mat.mine .slots .tc'); const acts=p.locator('.acts .btn:not(.line)'); const go=t=>p.click(`.acts .btn:has-text("${t}")`); const k=t=>{seen[t]=(seen[t]||0)+1;return seen[t]<=(['aim','doubt'].includes(t)?2:1)?shot(t+seen[t]):0};
     if(st.startsWith('Everyone')){ await p.locator('.dress .under').nth(1).click(); await k('dress'); await go('ready'); }
     else if(st.includes('Is it a lie')){ await k('doubt'); await go(i%7==0?'Liar!':'Let it go'); if(i%7==0) await k('called'); }
     else if(st.includes('says what number')){ await k('number'); await acts.nth(i%3).or(acts.last()).first().click(); }
     else if(st.includes('picks which')){ await own.first().click(); await k('lose'); await go('Lose this'); }
     else if(st.includes('pick somebody')){ const flat=p.locator('.mat.mine .slots [aria-label$="sideways"]'); if(await flat.count()&&i%3==0){ await flat.first().click(); await k('withdraw'); await go('Withdraw'); } else { await theirs.nth(i%(await theirs.count())).click(); if(i>30) await k('aim'); await acts.nth(i%2&&i>60?(await acts.count())-1:0).click(); } }
     else { await k(st.includes('new card')?'place':st.includes('out')?'caught':st.includes('bag')?'renew':'turn'); await acts.first().click(); }
   } else if(g=='DEADLOCK'){ await p.locator('.grid .tc:not(.owned)').nth((i*7)%(36-i)).click(); if(i==20) await shot('mid'); await p.click(`.acts .btn >> nth=${i%2}`); }
   else { if(st.includes('leads')||st.includes('plays')){ await p.locator('.hand .tc').first().click(); if(i==1) await shot('sel'); await p.click('.acts .btn:has-text("Play as")'); } else { await p.click('.acts .btn'); if(i<8&&st.includes('Everybody')) await shot('turned'); } if(i==Math.floor(36*.9)) await shot('mid'); }
  }
  await shot('end'); await p.click('[data-key=count]'); await shot('count'); await p.click('dialog .btn'); await p.waitForSelector('dialog >> text=Total'); await shot('score');
  await p.click('dialog .btn'); await p.waitForTimeout(200); console.log(g,n,'round 2:',await p.locator('.status').innerText()); await p.context().close();
 }}
console.log('errors',errs); await b.close();
