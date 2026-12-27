// Not run by node --test. First: npx http-server -p 8123 -c-1 (from the repo root). Pictures go to /tmp/t.
// node table/tests/solo.browser.mjs ph|pc "GAME NAME" players — plays a whole round alone. Teach it a new game's taps below.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const { chromium } = createRequire(process.env.PW_ROOT || '/opt/node22/lib/node_modules/')('playwright');
mkdirSync('/tmp/t', { recursive: true });
const b = await chromium.launch();
const U='http://localhost:8123/table/';
const errs=[];
async function open(w,h){const c=await b.newContext({viewport:{width:w,height:h},hasTouch:w<500});const p=await c.newPage();p.setDefaultTimeout(5000);p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()=='error'&&errs.push(m.text()));await p.goto(U);return p;}
const over=async(p,l)=>{const x=await p.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,(()=>{const f=document.querySelector('.felt');return f?[f.scrollHeight,f.clientHeight,f.scrollWidth-f.clientWidth]:0})()]);console.log(l,JSON.stringify(x));};
const [T,Gm,N]=process.argv.slice(2); for(const [w,h,tag] of T=='ph'?[[390,780,'ph']]:[[1280,800,'pc']]){
 for(const g of [Gm]) for(const n of [+N]){
  const p=await open(w,h);
  if(g=='SILK CUT') await p.screenshot({path:`/tmp/t/${tag}-home.png`});
  await p.click('text="Try it alone" >> nth=-1');
  await p.click(`.pick:has-text("${g}")`); if(g=='BLIGHT') await p.click(`.counts .pick:has-text("${n}")`);
  if(g=='BLIGHT'&&n==3) await p.screenshot({path:`/tmp/t/${tag}-setup.png`});
  await p.click('.btn:text-is("Deal")'); await p.waitForSelector('.felt');
  let shots=0; const shot=async t=>{await p.screenshot({path:`/tmp/t/${tag}-${g[0]}${n}-${t}.png`});await over(p,tag+g+n+t)};
  await shot('0');
  for(let i=0;i<400;i++){
   if(await p.locator('[data-key=count]').count()) break;
   const st=await p.locator('.status b').innerText();
   const views=p.locator('.views .chip'); const names=await views.allInnerTexts();
   const who=names.findIndex(x=>st.startsWith(x)); if(who>=0 && await views.nth(who).getAttribute('aria-pressed')=='false') await views.nth(who).click();
   if(g=='SILK CUT'){
     if(st.includes('cuts')){ for(let k=0;k<3;k++){ await p.locator('.hand .tc').first().click(); if(i==0&&k==1) await shot('sel'); await p.locator(k<2?'[data-key="p:two"]':'[data-key="p:one"]').click(); } if(i==0) await shot('packed'); await p.click('[data-key=offer]'); if(i==0) await shot('offered'); }
     else if(st.includes('chooses')){ await p.click(`.acts .btn >> nth=${i%2}`); if(i<3) await shot('taken');}
     else await p.click('.acts .btn');
     if(i==40) await shot('mid');
   } else if(g=='DEADLOCK'){ await p.locator('.grid .tc:not(.owned)').nth((i*7)%(36-i)).click(); if(i==20) await shot('mid'); await p.click(`.acts .btn >> nth=${i%2}`); }
   else { if(st.includes('leads')||st.includes('plays')){ await p.locator('.hand .tc').first().click(); if(i==1) await shot('sel'); await p.click('.acts .btn:has-text("Play it")'); } else { await p.click('.acts .btn'); if(i<8&&st.includes('Everybody')) await shot('turned'); } if(i==Math.floor(36*.9)) await shot('mid'); }
  }
  await shot('end'); await p.click('[data-key=count]'); await shot('count'); await p.click('dialog .btn'); await p.waitForSelector('dialog >> text=Total'); await shot('score');
  await p.click('dialog .btn'); await p.waitForTimeout(200); console.log(g,n,'round 2:',await p.locator('.status').innerText()); await p.context().close();
 }}
console.log('errors',errs); await b.close();
