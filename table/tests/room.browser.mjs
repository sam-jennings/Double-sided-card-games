// Not run by node --test. First: npx http-server -p 8123 -c-1 (from the repo root). Pictures go to /tmp/t.
// node table/tests/room.browser.mjs — three browsers in one live room: joining, watching, undo, lost connection, moves at once.
// Real room: two or three separate browsers through the live database. Deletes its own room at the end.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const { chromium } = createRequire(process.env.PW_ROOT || '/opt/node22/lib/node_modules/')('playwright');
mkdirSync('/tmp/t', { recursive: true });
const proxy=process.env.HTTPS_PROXY; const b=await chromium.launch({proxy:proxy?{server:proxy,bypass:'localhost'}:undefined});
const errs=[],P=[]; const names=['Ana','Ben','Cy'];
const mk=async(i,url)=>{const c=await b.newContext({viewport:{width:390,height:780}});const p=await c.newPage();p.setDefaultTimeout(6000);p.on('pageerror',e=>errs.push(names[i]+e.message));p.on('console',m=>m.type()=='error'&&errs.push(names[i]+m.text()));await p.goto(url);return p;};
let code;
try{
 const a=await mk(0,'http://localhost:8123/table/');P.push(a);await a.fill('#name','Ana');await a.click('.btn:text-is("Start a table")');await a.waitForSelector('.seats li');code=new URL(a.url()).hash.slice(1);console.log('room',code);
 for(const i of [1,2]){const p=await mk(i,'http://localhost:8123/table/#'+code);P.push(p);await p.fill('#name',names[i]);await p.click('text="Sit down"');if(i<2||1)await a.waitForSelector(`.seats li:has-text("${names[i]}")`);}
 await a.screenshot({path:'/tmp/t/net-lobby.png'});
 await a.click('.btn:has-text("Deal SILK")');await a.click('dialog .btn:text-is("Deal")');
 await Promise.all(P.map(p=>p.waitForSelector('.felt')));
 await P[1].waitForSelector('.flash-card');await P[1].screenshot({path:'/tmp/t/net-flash.png'});
 console.log('Ben sees',await P[1].locator('.flash p').innerText(),'| Ana own flash text:',await a.locator('.flash p').innerText());
 console.log('watcher:',await P[2].locator('.acts').innerText(),'hand shown:',await P[2].locator('.hand').count());
 for(let k=0;k<3;k++){await a.locator('.hand .tc').first().click();await a.click(k<2?'[data-key="p:two"]':'[data-key="p:one"]');}
 console.log('Ben sees packs before offer:',await P[1].locator('.middle .area.row .tc').count());
 let t=Date.now();await a.click('[data-key=offer]');await P[1].waitForSelector('text="Take the pile of two"');console.log('move reached Ben in',Date.now()-t,'ms');
 await P[1].click('text="Take the pile of two"');await P[1].click('text="Place them like this"');await a.click('text="Place them like this"');await a.click('.btn:has-text("Draw 3")');
 await P[1].waitForSelector('.status.yours');await P[1].screenshot({path:'/tmp/t/net-ben.png'});
 // reload keeps seat and hand; undo by the other asks first
 const before=await P[1].locator('.hand .tc').count();await P[1].reload();await P[1].waitForSelector('.hand');console.log('after reload',before,await P[1].locator('.hand .tc').count(),'flash hidden',await P[1].locator('#flash').isHidden());
 await P[1].click('[data-key=undo]');console.log(await P[1].locator('dialog h2').innerText());await P[1].click('dialog .btn:text-is("Undo it")');await a.waitForSelector('.btn:has-text("Draw 3")');console.log('undo reached Ana');
 // offline and back
 await P[1].context().setOffline(true);await P[1].waitForSelector('.offline');await a.click('.btn:has-text("Draw 3")');await P[1].context().setOffline(false);await P[1].waitForSelector('.status.yours',{timeout:9000});console.log('caught up after losing connection');
 // new game for three, then two press at once
 await a.click('[data-key=menu]');await a.click('text="New game"');await a.click('dialog .pick:text-is("BLIGHT")');await a.click('dialog .btn:text-is("Deal")');await Promise.all(P.map(p=>p.waitForSelector('.felt.blight')));
 for(const p of P){await p.waitForSelector('.status.yours');await p.locator('.hand .tc').first().click();await p.click('.acts .btn:has-text("Play as")');}
 await Promise.all(P.map(p=>p.waitForSelector('text="Turn the cards over"')));
 await Promise.all(P.map(p=>p.click('text="Turn the cards over"')));await Promise.all(P.map(p=>p.waitForSelector('.wins')));
 const can=await Promise.all(P.map(p=>p.locator('text="I take the trick"').count()));console.log('one player may take it:',can,await P[2].locator('.status b').innerText());
 await Promise.all(P.map((p,i)=>p.screenshot({path:`/tmp/t/net-trick${i}.png`})));await P[can.indexOf(1)].click('text="I take the trick"');await P[2].waitForSelector('text=/leads/');await a.waitForTimeout(1500);
 console.log('after the trick:',await Promise.all(P.map(p=>p.locator('.status b').innerText())), 'rot',await P[2].locator('.area.strip h3 span').allInnerTexts());
 await P[2].screenshot({path:'/tmp/t/net-cy.png'});
 // LODGE: everybody looks at the same moment; what one player sees privately is on nobody else's screen
 await a.click('[data-key=menu]');await a.click('text="New game"');await a.click('dialog .pick:text-is("LODGE")');await a.click('dialog .btn:text-is("Deal")');await Promise.all(P.map(p=>p.waitForSelector('.felt.lodge')));
 console.log('everyone may act:',await Promise.all(P.map(p=>p.locator('.status.yours').count())));
 await Promise.all(P.map(p=>p.click('text="Look under my two end cards"')));await Promise.all(P.map(p=>p.waitForSelector('dialog .peek')));
 console.log('each looked under two:',await Promise.all(P.map(p=>p.locator('dialog figure').count())));await P[1].screenshot({path:'/tmp/t/net-peek.png'});
 await Promise.all(P.map(p=>p.click('dialog .btn')));await P[2].waitForSelector('text="Ana takes a card from the draw pile or the pond."');
 const top=await P[1].locator('.pile .tc').getAttribute('aria-label');await a.click('text="Take from the draw pile"');await a.waitForSelector('.holds');await P[1].waitForSelector('.flash-card');await P[1].screenshot({path:'/tmp/t/net-lodge-ben.png'});
 const both=await a.locator('.holds .tc').evaluateAll(x=>x.map(e=>e.getAttribute('aria-label')));
 console.log(top,'| Ana holds',both.join('/'),'| Ben is told:',await P[1].locator('.flash p').innerText(),'| Ben sees a held card:',await P[1].locator('.holds').count(),'| page names the other side near Ana:',(await P[1].locator('.others').innerText()).includes(both[1]));
 await a.locator('.mat.mine .slots .tc').nth(1).click();await a.locator('.acts .btn').first().click();await P[1].waitForSelector('.others .just');
 console.log('Ben and Cy see which card changed:',await Promise.all([P[1],P[2]].map(p=>p.locator('.others [aria-label="Ana"] .slots .tc').evaluateAll(x=>x.map(e=>e.classList.contains('just'))))));
 await a.click('text="Knock"');await P[1].waitForSelector('.status.yours');console.log(await P[1].locator('.status').innerText(),'|',await P[1].locator('.others').innerText());
 // PRETENDER: sides chosen in secret and uncovered together, two people calling at once, and what a card hides on its owner's screen only
 await a.click('[data-key=menu]');await a.click('text="New game"');await a.click('dialog .pick:text-is("PRETENDER")');await a.click('dialog .btn:text-is("Deal")');await Promise.all(P.map(p=>p.waitForSelector('.felt.pretender')));
 const names9=['Moon','Leaf','Wave','Flame','Eye','Mask','Key','Star','Crown'];const rowsOf=(p,who)=>p.locator(`.mat[aria-label="${who}"] .slots .tc`).evaluateAll(x=>x.map(e=>[e.dataset.key,e.getAttribute('aria-label')]));
 await a.locator('.dress .under').first().click();await a.click('text="I’m ready"');await P[1].waitForSelector('.others [aria-label="Ana"] >> text=ready');
 console.log('one ready, cards of Ana that Ben and Cy see:',(await rowsOf(P[1],'Ana')).length,(await rowsOf(P[2],'Ana')).length,'| flash:',await P[1].locator('#flash').isHidden());
 await Promise.all([P[1],P[2]].map(p=>p.click('text="I’m ready"')));await Promise.all(P.map(p=>p.waitForSelector('.others .slots .tc')));
 console.log('uncovered together:',await Promise.all(P.map(p=>p.locator('.slots .tc').count())),'| “hides” notes on each screen:',await Promise.all(P.map(p=>p.locator('.slot small').count())),'| on somebody else’s cards:',await Promise.all(P.map(p=>p.locator('.others .slot small').count())));
 // Ana strikes Ben's first card and tells the truth or a lie, whichever number comes first; Ben and Cy both call at once
 const strike=async()=>{await a.waitForSelector('.status.yours');await a.locator('.others [aria-label="Ben"] .slots .tc').first().click();await a.click('.acts .btn >> nth=0');await a.click('.acts .btn.small >> nth=0');};
 await strike();await Promise.all([P[1],P[2]].map(p=>p.waitForSelector('.acts .btn:text-is("Liar!")')));await P[1].screenshot({path:'/tmp/t/net-claim.png'});
 await Promise.all([P[1],P[2]].map(p=>p.click('.acts .btn:text-is("Liar!")')));await a.waitForSelector('text="Turn my card over"');await a.waitForTimeout(1200);
 const first=await a.locator('.status b').innerText();const also=await P[1].locator('text="I called “Liar!” too"').count();console.log('both called:',first,'| Ben may come first:',also);
 if(also){await P[1].click('text="I called “Liar!” too"');await a.waitForSelector('.status b:has-text("Ben calls")');}
 await a.click('text="Turn my card over"');await P[2].waitForSelector('.status b:has-text("It hid a")');console.log(await Promise.all(P.map(p=>p.locator('.status b').innerText())));await P[2].screenshot({path:'/tmp/t/net-shown.png'});
 const lied=(await a.locator('.status b').innerText()).startsWith('A lie');
 if(lied)await a.click('text="My card is out"');else{await P[1].locator('.mat.mine .slots .tc').first().click();await P[1].click('text="Lose this card"');await a.click('text="Draw a new card"');await a.waitForSelector('.dress .tc');console.log('Ben sees a drawn card:',await P[1].locator('.flash-card').count(),await P[1].locator('.dress').count(),await P[1].locator('.others').innerText());await a.click('text="Put it in my row"');}
 await P[1].waitForSelector('.status.yours');console.log('then:',await P[2].locator('.status b').innerText(),'| out:',await P[2].locator('.duo').count());
 // every screen has the same cards showing the same sides
 const seen=await Promise.all(P.map(async p=>JSON.stringify((await p.locator('.slots .tc').evaluateAll(x=>x.map(e=>e.dataset.key+e.getAttribute('aria-label').replace(/^Card \d+/,'')))).sort())));console.log('all screens agree:',seen.every(x=>x===seen[0]));
}catch(e){console.log('FAIL',e.message.split('\n').slice(0,4).join(' '));for(const [i,p] of P.entries())await p.screenshot({path:`/tmp/t/fail${i}.png`});}
finally{console.log('errors',errs);await b.close();if(/^[A-Z]{6}$/.test(code||'')){const u=`https://archmage-trials-default-rtdb.firebaseio.com/rooms/dk-${code}.json`;const {execFileSync}=await import('child_process');console.log('deleted own test room:',execFileSync('curl',['-s','-X','DELETE',u]).toString(),execFileSync('curl',['-s',u]).toString());}}
