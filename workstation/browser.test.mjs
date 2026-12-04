import { chromium, firefox } from 'playwright';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';
import { createHash } from 'node:crypto';

const engine=process.argv[2]||'chromium';
assert(['chromium','firefox'].includes(engine));
const out=resolve(process.env.GP_EVIDENCE||'workstation-evidence',engine);
mkdirSync(out,{recursive:true});
const tmp=mkdtempSync(join(tmpdir(),'gp-legacy-'));
const base='983880c7d7a05bf639a49db73f1fa3cdb165d436';
const baseHTML=execFileSync('git',['show',base+':GlyphPaint.html'],{encoding:'utf8',maxBuffer:4*1024*1024});
writeFileSync(join(tmp,'legacy.html'),baseHTML);
const file=pathToFileURL(resolve('GlyphPaint.html')).href, legacyFile=pathToFileURL(join(tmp,'legacy.html')).href;
const sha=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
const htmlHash=createHash('sha256').update(readFileSync('GlyphPaint.html')).digest('hex');
const browser=await ({chromium,firefox}[engine]).launch({headless:true});
const context=await browser.newContext({viewport:{width:1920,height:1080},acceptDownloads:true,offline:true});
const rows=[],errors=[],external=[],metrics=[];
const page=await context.newPage();
page.on('pageerror',e=>errors.push(String(e)));
page.on('request',r=>{if(/^https?:/.test(r.url()))external.push(r.url())});
page.on('dialog',dialog=>dialog.accept());
const $=id=>page.locator('#gp-'+id);
const state=()=>page.evaluate(()=>window.GlyphPaintWorkstation.getDocument());
const api=fn=>page.evaluate(fn);
const click=id=>$(id).click();
const waitRender=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
const fixtureCell=(ch,fg,bg,style={})=>({ch,fg,bg,font:'Cascadia Mono',bold:false,italic:false,underline:false,...style});
const v1={format:'glyphpaint-v1',cols:3,rows:2,defaultFg:'#ffffff',defaultBg:'#000000',cells:[fixtureCell('A','#ff0000','#123456',{bold:true}),fixtureCell(' ','#ffffff','#0b1429'),fixtureCell('⠿','#12c8e8','#000000'),fixtureCell('▒','#ffbc70','#012345',{italic:true}),fixtureCell('Ω','#a88cff','#221100',{underline:true}),fixtureCell('╬','#55e6d9','#000000')]};
async function row(name,fn){const start=performance.now();try{await fn();rows.push({name,status:'PASS',ms:performance.now()-start});console.log('PASS',name)}catch(e){rows.push({name,status:'FAIL',ms:performance.now()-start,error:e.stack||String(e)});console.error('FAIL',name,e)}}
async function legacyImport(p){await p.locator('#openProjectInput').setInputFiles({name:'legacy-fixture.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(v1))});await p.waitForFunction(()=>document.querySelectorAll('#canvasGrid .cell').length===6)}
async function open(){if(!await api(()=>window.GlyphPaintWorkstation.isOpen()))await page.locator('#openWorkstation').click();await waitRender()}
async function reset(w=24,h=16){await open();await page.evaluate(([w,h])=>{const a=window.GlyphPaintWorkstation;a.loadDocument(a.core.make(w,h),'browser-fixture')},[w,h]);await waitRender()}
async function brush(tool='pencil',ch='A'){await $('tool').selectOption(tool);await $('ch').fill(ch);await $('size').fill('1');await $('spacing').fill('1');await $('density').fill('100');await $('fg').fill('#ff0000');await $('bg').fill('#123456');await $('channels').selectOption('foreground')}
async function point(x,y){const box=await $('canvas').boundingBox(),doc=await state();assert(box);return {x:box.x+(x+.5)*box.width/doc.cols,y:box.y+(y+.5)*box.height/doc.rows}}
async function drag(x,y,ex,ey,steps=1){const a=await point(x,y),b=await point(ex,ey);await page.mouse.move(a.x,a.y);await page.mouse.down();await page.mouse.move(b.x,b.y,{steps});await page.mouse.up();await waitRender()}
async function download(id){const pending=page.waitForEvent('download');await click(id);const d=await pending;return readFileSync(await d.path())}
async function importVia(id,filename,buffer){const pending=page.waitForEvent('filechooser');await click(id);await (await pending).setFiles({name:filename,mimeType:'application/octet-stream',buffer:Buffer.from(buffer)})}
function pngDimensions(b){assert.equal(b.subarray(0,8).toString('hex'),'89504e470d0a1a0a');return [b.readUInt32BE(16),b.readUInt32BE(20)]}
function dataPNG(s){assert(s.startsWith('data:image/png;base64,'));return Buffer.from(s.split(',')[1],'base64')}
try{
  await page.goto(file);
  await row('offline legacy startup / warm defaults',async()=>{
    await page.locator('#canvasGrid .cell').first().waitFor();
    assert.equal(await page.locator('#canvasGrid .cell').count(),6400);
    assert.equal(await page.locator('#brushType').inputValue(),'airbrush');assert.equal(await page.locator('#brushSize').inputValue(),'5');
    assert.equal(await page.locator('#color1Box').evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(255, 127, 39)');
    assert.equal(await page.locator('#color2Box').evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(237, 28, 36)');
    assert.equal(await api(()=>typeof window.GlyphPaintWorkstation.open),'function');
  });
  await row('accepted-baseline legacy fixture: DOM styles and pixels',async()=>{
    const reference=await context.newPage();reference.on('dialog',d=>d.accept());
    try{
      await reference.goto(legacyFile);await legacyImport(reference);await legacyImport(page);
      const cells=p=>p.locator('#canvasGrid .cell').evaluateAll(a=>a.map(e=>{const s=getComputedStyle(e);return [e.textContent,s.color,s.backgroundColor,s.fontFamily,s.fontWeight,s.fontStyle,s.textDecorationLine]}));
      assert.deepEqual(await cells(page),await cells(reference));
      const actual=await page.locator('#canvasGrid').screenshot(),expected=await reference.locator('#canvasGrid').screenshot();
      writeFileSync(join(out,'legacy-candidate.png'),actual);writeFileSync(join(out,'legacy-accepted.png'),expected);
      assert(actual.equals(expected),'Legacy raster differs from accepted baseline in this browser');
      assert.deepEqual(await api(()=>window.GlyphPaintWorkstation.legacySnapshot()),v1);
      await open();assert.deepEqual(await api(()=>window.GlyphPaintWorkstation.flatten()),v1);
      await click('back');
    }finally{await reference.close()}
  });
  await row('Ribbon / Win98 Classic persistence and workstation parity',async()=>{
    if(await page.locator('#app').evaluate(e=>e.classList.contains('classic')))await page.locator('#uiModeToggle').click();
    await page.locator('#uiModeToggle').click();assert(await page.locator('#app').evaluate(e=>e.classList.contains('classic')));
    await page.reload();assert(await page.locator('#app').evaluate(e=>e.classList.contains('classic')));
    await open();assert(await page.locator('#gp-workstation').evaluate(e=>e.classList.contains('gp-classic')));
    assert(await page.locator('#app').evaluate(e=>e.inert));await click('mode');
    assert(!(await page.locator('#gp-workstation').evaluate(e=>e.classList.contains('gp-classic'))));
    await page.locator('#gp-workstation').screenshot({path:join(out,'ribbon-workstation.png')});await click('mode');
    await page.locator('#gp-workstation').screenshot({path:join(out,'classic-workstation.png')});
  });
  await row('all embedded pure model fixtures',async()=>{await open();const r=await api(()=>window.GlyphPaintWorkstation.tests());assert.equal(r.length,14);assert(r.every(x=>x.pass),JSON.stringify(r));writeFileSync(join(out,'core-fixtures.json'),JSON.stringify(r,null,2))});
  await row('pointer drawing, one-stroke undo/redo, lock and visibility',async()=>{
    await reset();await click('addLayer');await brush();
    const before=await state(),historyBefore=(await api(()=>window.GlyphPaintWorkstation.metrics())).history;
    await drag(2,5,8,5,6);const after=await state();
    for(let x=2;x<=8;x++)assert.equal(after.frames[0].layers[1].cells[5*24+x].ch,'A');
    assert.equal((await api(()=>window.GlyphPaintWorkstation.metrics())).history,historyBefore+1);
    await click('undo');assert.deepEqual(await state(),before);await click('redo');assert.deepEqual(await state(),after);
    await $('locked').check();const locked=await state();await drag(2,6,8,6);assert.deepEqual(await state(),locked);await $('locked').uncheck();
    await $('visible').uncheck();assert.equal((await api(()=>window.GlyphPaintWorkstation.flatten())).cells[5*24+2].ch,' ');await $('visible').check();
    assert.equal((await api(()=>window.GlyphPaintWorkstation.flatten())).cells[5*24+2].ch,'A');
  });
  await row('region selection, overlapping move, keyboard painting, glyph/font palette',async()=>{
    await reset();await brush();await drag(2,5,8,5,6);
    await $('tool').selectOption('select');await drag(2,5,8,5);await $('dx').fill('1');await $('dy').fill('2');await click('move');
    let doc=await state();for(let x=3;x<=9;x++)assert.equal(doc.frames[0].layers[0].cells[7*24+x].ch,'A');assert.equal(doc.frames[0].layers[0].cells[5*24+2],null);
    await click('deselect');await brush('pencil','Z');await $('canvas').focus();await page.keyboard.press('ArrowRight');await page.keyboard.press('Enter');
    doc=await state();assert(doc.frames[0].layers[0].cells.some(c=>c?.ch==='Z'));
    await $('family').selectOption('Braille');assert.equal(await $('glyphs').locator('button').count(),256);
    await $('font').selectOption('DejaVu Sans Mono');await click('applyFont');doc=await state();assert(doc.frames[0].layers[0].cells.filter(Boolean).every(c=>c.font==='DejaVu Sans Mono'));
    await $('paletteName').fill('Fixture bank');await $('palette').fill('#ffffff, #ff0000, #000000');await click('setPalette');assert.equal((await state()).paletteId,'Fixture bank');await click('quantize');
    const bank=JSON.parse((await download('paletteSave')).toString('utf8'));assert.equal(bank.format,'glyphpaint-palette-v1');assert.deepEqual(bank.colors,['#ffffff','#ff0000','#000000']);
  });
  await row('actual stroke sampling, patterned deposition and flood fill',async()=>{
    await reset();await brush('pattern','X');await $('size').fill('5');await $('density').fill('73');await drag(2,8,20,8,1);const a=await state();
    await reset();await brush('pattern','X');await $('size').fill('5');await $('density').fill('73');await drag(2,8,20,8,15);assert.deepEqual(await state(),a);
    await reset();await brush('pencil','X');await drag(12,0,12,15,15);await $('tool').selectOption('fill');await $('ch').fill('F');await drag(0,0,0,0);
    const d=await state(),cells=d.frames[0].layers[0].cells;assert.equal(cells.filter(c=>c?.ch==='F').length,12*16);assert.equal(cells[13],null);
  });
  await row('v2 JSON, flat v1, PNG and ANSI downloads; safe import refusal',async()=>{
    await reset(12,8);await brush('pencil','█');await drag(2,3,6,3);
    const d=await state(),v2=JSON.parse((await download('save')).toString('utf8'));assert.deepEqual(v2,d);
    const flat=JSON.parse((await download('v1')).toString('utf8'));assert.deepEqual(flat,await api(()=>window.GlyphPaintWorkstation.flatten()));
    const png=await download('png');assert.deepEqual(pngDimensions(png),[120,128]);writeFileSync(join(out,'browser-export.png'),png);
    const ansi=await download('ansi');
    await importVia('ansiImport','roundtrip.ans',ansi);
    await page.waitForFunction(()=>document.querySelector('#gp-message').textContent.includes('Opened roundtrip'));
    assert.deepEqual(await api(()=>window.GlyphPaintWorkstation.flatten()),flat);
    const before=await state();await importVia('ansiImport','unsupported.ans',Buffer.from([27,91,50,74]));
    await page.waitForFunction(()=>document.querySelector('#gp-message').textContent.includes('Import refused'));assert.deepEqual(await state(),before);
    await importVia('open','invalid.json','{"format":"glyphpaint-v2","cols":999999999,"rows":999999999}');
    await page.waitForFunction(()=>document.querySelector('#gp-message').textContent.includes('Import refused'));assert.deepEqual(await state(),before);
    await importVia('open','roundtrip.gp.json',JSON.stringify(d));await page.waitForFunction(()=>document.querySelector('#gp-message').textContent.includes('Opened roundtrip'));assert.deepEqual(await state(),d);
  });
  await row('animation identities, frame duration, playback, onion skin and sprite sheet',async()=>{
    await reset(18,10);await brush('pencil','X');await drag(1,1,8,1);
    await click('duplicate');await brush('pencil','Y');await drag(1,3,8,3);
    const d=await state();assert.equal(d.frames.length,2);assert.notEqual(d.frames[0].id,d.frames[1].id);assert.notEqual(d.frames[0].layers[0].id,d.frames[1].layers[0].id);
    await $('duration').fill('250');await click('setDuration');assert.equal((await state()).frames[1].duration,250);
    const before=await api(()=>window.GlyphPaintWorkstation.png());await $('onion').check();await waitRender();assert.equal(await api(()=>window.GlyphPaintWorkstation.png()),before);
    await click('play');await page.waitForFunction(()=>window.GlyphPaintWorkstation.metrics().fi===0);await click('play');assert(!(await api(()=>window.GlyphPaintWorkstation.metrics().playing)));
    const sprite=await download('sheet');assert.deepEqual(pngDimensions(sprite),[360,160]);writeFileSync(join(out,'animation-sheet.png'),sprite);
    await $('frames').selectOption('1');await click('frameLeft');assert.equal((await state()).frames[0].id,d.frames[1].id);
  });
  await row('eight stored example sources, actual canvas PNGs and animated sheets',async()=>{
    await reset();const cat=await api(()=>window.GlyphPaintWorkstation.catalogue());assert.equal(cat.length,8);
    for(const [key,title] of cat){
      const stored=JSON.parse(readFileSync('examples/'+key+'.json','utf8'));
      const generated=await page.evaluate(key=>window.GlyphPaintWorkstation.example(key),key);
      assert.deepEqual(generated,stored);await page.evaluate(([doc,label])=>window.GlyphPaintWorkstation.loadDocument(doc,label),[stored,title]);await waitRender();
      const b=dataPNG(await api(()=>window.GlyphPaintWorkstation.png(0)));assert.deepEqual(pngDimensions(b),[880,640]);writeFileSync(join(out,key+'.png'),b);
      if(stored.frames.length>1){
        const frames=await api(()=>[window.GlyphPaintWorkstation.png(0),window.GlyphPaintWorkstation.png(1)]);assert.notEqual(frames[0],frames[1]);
        const s=dataPNG(await api(()=>window.GlyphPaintWorkstation.spritePNG()));assert.deepEqual(pngDimensions(s),[2640,1280]);writeFileSync(join(out,key+'-sprites.png'),s);
      }
    }
  });
  await row('local project recovery and flat transfer to original editor',async()=>{
    await reset(8,6);await brush('pencil','B');await drag(1,1,3,1);const expected=await state();
    await click('store');assert((await $('message').textContent()).includes('Saved recovery copy'));
    await page.reload();await open();await click('recover');assert.deepEqual(await state(),expected);
    const flat=await api(()=>window.GlyphPaintWorkstation.flatten());await click('flatten');
    assert.equal(await api(()=>window.GlyphPaintWorkstation.isOpen()),false);assert.deepEqual(await api(()=>window.GlyphPaintWorkstation.legacySnapshot()),flat);
  });
  await row('large canvas dirty redraw and bounded history telemetry',async()=>{
    await reset(256,256);let m=await api(()=>window.GlyphPaintWorkstation.metrics());assert.equal(m.lastCount,65536);metrics.push({phase:'256x256 full redraw',...m});
    await brush('pencil','X');await drag(1,1,12,1,3);m=await api(()=>window.GlyphPaintWorkstation.metrics());
    assert(m.lastCount<65536,'Dirty render should not redraw the whole canvas');assert(m.historyBytes<=24*1024*1024);metrics.push({phase:'256x256 incremental stroke',...m});
  });
  await row('no external application requests or uncaught page errors',async()=>{assert.deepEqual(external,[]);assert.deepEqual(errors,[])});
}finally{
  const report={engine,browserVersion:browser.version(),sourceCommit:sha,htmlSha256:htmlHash,baseline:base,rows,metrics,errors,external};
  writeFileSync(join(out,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
  await browser.close();rmSync(tmp,{recursive:true,force:true});
}
if(rows.some(r=>r.status==='FAIL')||rows.length!==12)process.exitCode=1;
