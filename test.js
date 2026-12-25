// Проверка перед обновлением: npm i jsdom fake-indexeddb && node test.js
const {JSDOM}=require('jsdom'),{indexedDB}=require('fake-indexeddb'),assert=require('assert'),html=require('fs').readFileSync(__dirname+'/index.html','utf8');
const wait=()=>new Promise(r=>setTimeout(r,150)),errors=[];
const boot=async()=>{const w=new JSDOM(html,{runScripts:'dangerously',url:'https://x.test/',beforeParse(w){w.indexedDB=indexedDB;w.addEventListener('error',e=>errors.push(e.message))}}).window;await wait();return w};
(async()=>{let w=await boot();const $=s=>w.document.querySelector(s),tap=s=>{assert($(s),s);$(s).click()},save=()=>$('.ov form').requestSubmit(),counts=()=>w.eval('STORES.map(n=>S[n].length).join()');
tap('[data-a=addsub]');$('[name=name]').value='Алгебра';save();
tap('#fab');tap('[data-a=addles]');save();
tap('#fab');tap('[data-a=addhw]');$('[name=title]').value='№ 5';$('[name=due]').value=w.eval('plus(today(),1)');save();
tap('#fab');tap('[data-a=addgr]');save();
assert.equal(counts(),'1,1,1,1');
for(const t of ['home','sched','cal','hw','stats'])tap(`nav [data-id=${t}]`);
tap('[data-a=work]');$('[name=type]').value='Диктант';save();assert.equal(counts(),'1,1,1,2');
tap('[data-a=search]');$('#q').value='алг';$('#q').dispatchEvent(new w.Event('input',{bubbles:true}));tap('#res [data-a=subp]');tap('.ov [data-a=tmr]');
tap('[data-a=settings]');tap('[data-a=export]');const backup=$('#ex').value;
w.eval('fSub(S.subjects[0].id)');tap('[data-a=delsub]');tap('[data-a=delsub]');assert.equal(counts(),'0,0,0,0');
tap('[data-a=settings]');tap('[data-a=import]');$('#im').value=backup;tap('[data-a=doimport]');assert($('#er').textContent.includes('оценок — 2'));tap('[data-a=doimport]');await wait();assert.equal(counts(),'1,1,1,2');
w=await boot();assert.equal(w.eval('STORES.map(n=>S[n].length).join()'),'1,1,1,2');
assert.deepEqual(errors,[]);console.log('OK');process.exit(0)})().catch(e=>{console.error(e.message,errors);process.exit(1)});
