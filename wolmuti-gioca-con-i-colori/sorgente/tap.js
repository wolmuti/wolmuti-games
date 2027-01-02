// Doppio tocco (policy 39): in ogni schermata nessun tocco fermo deve arrivare al browser (preventDefault), pulsanti compresi, e ogni tocco deve fare un solo clic.
const {chromium,devices}=require('/opt/node-tools/node_modules/playwright');
(async()=>{const W=process.argv[2]?{url:process.argv[2],close(){}}:await require('./server.js')(__dirname+'/out');const b=await chromium.launch({proxy:process.argv[2]&&process.env.HTTPS_PROXY?{server:process.env.HTTPS_PROXY}:undefined});let bad=0;const ok=(d,n,v,x='')=>{if(!v)bad++;console.log(v?'ok ':'NO ',d,n,x);};
await Promise.all(['iPhone 13','iPad (gen 7)','Pixel 7'].map(async d=>{const c=await b.newContext({...devices[d],locale:'it-IT'}),p=await c.newPage(),s=await c.newCDPSession(p);const er=[];p.on('pageerror',e=>er.push(e.message));
await p.addInitScript(()=>{window.T={end:0,held:0,click:0};addEventListener('touchend',e=>{T.end++;if(e.defaultPrevented)T.held++;});addEventListener('click',()=>T.click++,true);});await p.goto(W.url);await p.waitForTimeout(400);
const te=(type,pts)=>s.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y],id)=>({x,y,id}))});
const two=async(x,y,gap=60)=>{for(let i=0;i<2;i++){await te('touchStart',[[x,y]]);await te('touchEnd',[]);await p.waitForTimeout(gap);}await p.waitForTimeout(150);};
const at=async q=>{const r=await p.locator(q+':visible').first().boundingBox({timeout:3000}).catch(()=>null);if(!r)throw Error(d+' non si vede '+q);return[r.x+r.width/2,r.y+r.height/2];};
const reset=()=>p.evaluate(()=>{T.end=T.held=T.click=0;});const get=()=>p.evaluate(()=>({...T,z:visualViewport.scale}));
const check=async(n,pts,clicks)=>{await reset();for(const q of pts)await two(...q);const r=await get();ok(d,n,r.end===pts.length*2&&r.held===r.end&&r.z===1&&r.click===clicks,JSON.stringify(r));};
await check('inizio, fuori dai pulsanti',[await at('#h1'),await at('#wHome')],4);
await two(...await at('#bPlay'));ok(d,'Colora apre i disegni',await p.evaluate(()=>!document.querySelector('#pick').hidden||!document.querySelector('#play').hidden));
await p.evaluate(()=>goPick());await p.waitForTimeout(300);await check('temi',[await at('#themes button:nth-child(2)'),await at('#themes button:nth-child(1)')],4);
// scorrere i disegni con il dito funziona ancora e non apre nulla
await reset();const v=p.viewportSize();await te('touchStart',[[v.width/2,v.height*.8]]);for(let i=1;i<9;i++){await te('touchMove',[[v.width/2,v.height*(.8-.06*i)]]);await p.waitForTimeout(16);}await te('touchEnd',[]);await p.waitForTimeout(300);
ok(d,'scorrere non fa clic',(await get()).click===0&&await p.evaluate(()=>!document.querySelector('#pick').hidden),'scorso '+await p.evaluate(()=>Math.max(document.querySelector('#pick').scrollTop,document.querySelector('#cards').scrollTop,scrollY)));
await p.evaluate(()=>open('elephant',true));await p.waitForFunction(()=>!__game.loading);
await check('colori e strumenti',[await at('#colors button:nth-child(1)'),await at('#colors button:nth-child(3)'),await at('#tools button:nth-child(2)'),await at('#sizes button'),await at('#bubble')],10);
ok(d,'colore e strumento scelti',await p.evaluate(()=>document.querySelector('#colors [aria-checked=true]')===document.querySelector('#colors button:nth-child(3)')&&document.querySelector('#tools [aria-checked=true]')===document.querySelector('#tools button:nth-child(2)')));
await check('foglio',[await at('#paper'),[...(await at('#paper')),330]],0);ok(d,'il tocco sul foglio colora',await p.evaluate(()=>{const a=document.getElementById('cPaint').getContext('2d').getImageData(400,400,200,200).data;return a.some((x,i)=>i%4===3&&x>0);}));
await reset();await te('touchStart',[await at('#top .bGrown')]);await te('touchEnd',[]);await p.waitForTimeout(300);ok(d,'un tocco apre il menu',await p.evaluate(()=>document.querySelector('#dMenu').open)&&(await get()).click===1);
const m=await p.evaluate(()=>S.music);await check('menu, interruttori',[await at('#sets .set')],2);ok(d,'due tocchi, due cambi',m===await p.evaluate(()=>S.music));
await reset();await two(...await at('#lang'));ok(d,'la lingua resta al telefono',(await get()).held===0);await p.keyboard.press('Escape');await p.evaluate(()=>{if(!document.querySelector('#dMenu').open)menu();});
const sm=p.locator('#dMenu summary').nth(1);await sm.scrollIntoViewIfNeeded();const q=await sm.boundingBox();await p.waitForTimeout(150);await te('touchStart',[[q.x+40,q.y+q.height/2]]);await te('touchEnd',[]);await p.waitForTimeout(200);ok(d,'il manuale si apre',await sm.evaluate(e=>e.parentElement.open));
await p.evaluate(()=>{document.querySelector('#dMenu').scrollTop=0;});await p.waitForTimeout(150);await te('touchStart',[[3,3]]);await te('touchEnd',[]);await p.waitForTimeout(200);ok(d,'toccare fuori chiude il menu',await p.evaluate(()=>!document.querySelector('#dMenu').open));
ok(d,'musica sbloccata dal tocco',await p.evaluate(()=>__game.audio&&__game.audio.state==='running'));
// due trattini veloci sul foglio
{const [x,y]=await at('#paper');await reset();for(let k=0;k<2;k++){await te('touchStart',[[x,y]]);for(let i=1;i<5;i++)await te('touchMove',[[x+i*6,y]]);await te('touchEnd',[]);}const r=await get();ok(d,'trattini veloci',r.end===2&&r.held===2&&r.click===0,JSON.stringify(r));}
// una mano appoggiata non ferma il tocco dell'altra
{const [hx,hy]=await at('#bubble'),[kx,ky]=await at('#colors button:nth-child(1)');await reset();await te('touchStart',[[hx,hy]]);await p.waitForTimeout(400);for(let i=0;i<2;i++){await te('touchStart',[[hx,hy],[kx,ky]]);await te('touchMove',[[hx,hy]]);await p.waitForTimeout(60);}await te('touchEnd',[]);await p.waitForTimeout(150);const r=await get();ok(d,'mano appoggiata',r.z===1&&r.click>=2&&r.held===r.end&&await p.evaluate(()=>document.querySelector('#colors button:nth-child(1)').getAttribute('aria-checked')==='true'),JSON.stringify(r));}
// due dita: l'ingrandimento voluto resta
const [cx,cy]=await at('#paper');await te('touchStart',[[cx-30,cy],[cx+30,cy]]);for(let i=1;i<10;i++){await te('touchMove',[[cx-30-i*8,cy],[cx+30+i*8,cy]]);await p.waitForTimeout(16);}await te('touchEnd',[]);await p.waitForTimeout(300);ok(d,'due dita ingrandiscono ancora',(await get()).z>1);
ok(d,'nessun errore',!er.length,er.join());await c.close();}));
await b.close();W.close();console.log(bad?'NON VA '+bad:'tutto ok');process.exit(bad?1:0)})().catch(e=>{console.log(e);process.exit(1)})
