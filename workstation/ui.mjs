export default function GlyphWorkstation(C,Tests,GalleryFactory){
  "use strict";
  const G=GalleryFactory(C),el=(id)=>document.getElementById("gp-"+id),app=document.getElementById("app");
  const root=document.createElement("section");root.id="gp-workstation";root.hidden=true;root.setAttribute("aria-label","GlyphPaint character graphics workstation");
  root.innerHTML=`
<header class="gp-title"><strong>▧ GlyphPaint / Character Workstation</strong><span id="gp-title">untitled</span><button id="gp-mode">Classic</button><button id="gp-back">Return to original editor</button></header>
<div class="gp-command">
  <fieldset><legend>Document</legend><label>W <input id="gp-width" type="number" min="1" max="256" value="88"></label><label>H <input id="gp-height" type="number" min="1" max="256" value="40"></label><button id="gp-new">New</button><button id="gp-open">Open project</button><button id="gp-save">Save v2</button><button id="gp-store">Save locally</button><button id="gp-recover">Recover</button><button id="gp-capture">Capture original</button><button id="gp-flatten">Transfer flat to original</button></fieldset>
  <fieldset><legend>Interchange</legend><button id="gp-textImport">Import text</button><button id="gp-ansiImport">Import ANSI</button><button id="gp-txt">TXT</button><button id="gp-ansi">ANSI</button><button id="gp-v1">Flat v1</button><button id="gp-png">PNG</button><button id="gp-sheet">Sprite sheet</button></fieldset>
  <fieldset><legend>History &amp; view</legend><button id="gp-undo">Undo</button><button id="gp-redo">Redo</button><button id="gp-minus">−</button><label>Zoom <input id="gp-zoom" type="range" min="25" max="300" step="25" value="100"></label><button id="gp-plus">+</button><label><input id="gp-grid" type="checkbox"> Grid</label><button id="gp-test">Self-test</button></fieldset>
</div>
<div class="gp-main">
  <aside class="gp-tools" aria-label="Tools and glyphs">
    <section class="gp-panel"><h3>Mark making</h3>
      <label>Tool <select id="gp-tool"><option value="pencil">Glyph pencil</option><option value="spray" selected>Seeded airbrush</option><option value="density">Density ramp</option><option value="pattern">Pattern brush</option><option value="dither">Dither brush</option><option value="gradient">Palette gradient</option><option value="eraser">Erase layer contribution</option><option value="fill">Flood fill</option><option value="select">Region selection</option></select></label>
      <label>Glyph <input id="gp-ch" value="#" maxlength="16" autocomplete="off"></label>
      <label>Pattern <input id="gp-pattern" value="░▒▓█" maxlength="64"></label>
      <label>Size <input id="gp-size" type="number" min="1" max="33" step="2" value="5"></label>
      <label>Spacing <input id="gp-spacing" type="number" min="1" max="16" value="1"></label>
      <label>Density <input id="gp-density" type="range" min="0" max="100" value="70"><output id="gp-densityValue">70%</output></label>
      <label>Seed <input id="gp-seed" type="number" min="0" max="2147483647" value="271"></label>
      <label>Channels <select id="gp-channels"><option value="foreground" selected>Glyph + foreground</option><option value="background">Background only</option><option value="both">All channels</option></select></label>
      <label>Fill matches <select id="gp-match"><option value="all">All cell attributes</option><option value="glyph">Glyph only</option><option value="color">Colours only</option></select></label>
      <label class="gp-check"><input id="gp-sym" type="checkbox"> Mirror horizontal</label>
      <div class="gp-colors"><label>Foreground <input id="gp-fg" type="color" value="#ff7f27"></label><label>Background <input id="gp-bg" type="color" value="#ed1c24"></label></div>
    </section>
    <section class="gp-panel"><h3>Glyph laboratory</h3><label>Family <select id="gp-family"><option>Unicode</option><option>CP437-style</option><option>Blocks / quadrants</option><option>Braille</option><option>Box drawing</option><option>ASCII</option></select></label><label>Preview / apply font <select id="gp-font"><option>Cascadia Mono</option><option>Consolas</option><option>DejaVu Sans Mono</option><option>Courier New</option><option>monospace</option></select></label><div id="gp-glyphs" class="gp-glyphs" aria-label="Glyph picker"></div><button id="gp-applyFont">Apply font to layer / region</button><small>Unicode identity is preserved independently of the installed font. CP437-style is a Unicode repertoire, not byte encoding.</small></section>
  </aside>
  <main class="gp-stage"><div class="gp-stagebar"><span id="gp-meta"></span><span id="gp-selection">No region selected</span><span id="gp-render">Ready</span></div><div id="gp-scroll" class="gp-scroll"><div id="gp-canvasbox" class="gp-canvasbox"><canvas id="gp-canvas" aria-label="Character artwork canvas" tabindex="0"></canvas><canvas id="gp-overlay" aria-hidden="true"></canvas></div></div></main>
  <aside class="gp-inspector" aria-label="Layers, palette and gallery">
    <section class="gp-panel"><h3>Layers <small>top first</small></h3><select id="gp-layers" size="5" aria-label="Active layer"></select><label>Name <input id="gp-layerName" maxlength="100"></label><div class="gp-row"><button id="gp-addLayer">+ Layer</button><button id="gp-renameLayer">Rename</button><button id="gp-removeLayer">Remove</button><button id="gp-layerUp">↑</button><button id="gp-layerDown">↓</button></div><div class="gp-row"><label><input id="gp-visible" type="checkbox"> Visible</label><label><input id="gp-locked" type="checkbox"> Locked</label></div><small>Empty cells contribute nothing; a space glyph explicitly masks the lower glyph. Background-only marks retain lower glyphs.</small></section>
    <section class="gp-panel"><h3>Region operations</h3><small>Choose Region selection, then drag a rectangle. Operations affect the active unlocked layer.</small><div class="gp-row"><button id="gp-selectAll">All</button><button id="gp-clearRegion">Clear</button><button id="gp-flipH">Flip H</button><button id="gp-flipV">Flip V</button><button id="gp-deselect">None</button></div><div class="gp-row"><label>Δx <input id="gp-dx" type="number" value="1" min="-256" max="256"></label><label>Δy <input id="gp-dy" type="number" value="0" min="-256" max="256"></label><button id="gp-move">Move</button><button id="gp-copyRegion">Copy</button></div></section>
    <section class="gp-panel"><h3>Palette laboratory</h3><div id="gp-swatches" class="gp-swatches"></div><small>Click foreground · right-click background</small><label>Bank name <input id="gp-paletteName" maxlength="100"></label><textarea id="gp-palette" rows="3" aria-label="Palette RGB hex values" placeholder="#123456, #abcdef"></textarea><div class="gp-row"><button id="gp-setPalette">Apply bank</button><button id="gp-quantize">Quantize layer</button><button id="gp-cycle">Cycle colours</button><button id="gp-paletteSave">Export bank</button><button id="gp-paletteOpen">Import bank</button></div></section>
    <section class="gp-panel"><h3>Original art catalogue</h3><select id="gp-gallery" aria-label="Example composition"></select><p id="gp-galleryDesc"></p><button id="gp-loadExample">Open editable example</button></section>
  </aside>
</div>
<footer class="gp-timeline"><strong>Frames</strong><select id="gp-frames" aria-label="Animation frame"></select><button id="gp-duplicate">Duplicate</button><button id="gp-blankFrame">Blank</button><button id="gp-removeFrame">Remove</button><button id="gp-frameLeft">←</button><button id="gp-frameRight">→</button><label>Duration (ms) <input id="gp-duration" type="number" min="20" max="10000" value="120"></label><button id="gp-setDuration">Set</button><label><input id="gp-onion" type="checkbox"> Onion skin</label><button id="gp-play">Play</button><span id="gp-message" role="status" aria-live="polite">Draft / HOLD</span></footer>
<input id="gp-file" type="file" hidden>
`;
  const css=document.createElement("style");css.textContent=`
#gp-workstation[hidden]{display:none!important}
#gp-workstation{position:fixed;inset:0;z-index:500;background:#202632;color:#e4edf7;display:grid;grid-template-rows:auto auto minmax(0,1fr) auto;font:12px/1.35 "Segoe UI",Arial,sans-serif;--gp-panel:#273142;--gp-input:#161e2b;--gp-border:#47566b;--gp-accent:#63cce4;--gp-text:#e4edf7;--gp-muted:#9fafc2}
#gp-workstation *{box-sizing:border-box}
#gp-workstation button,#gp-workstation input,#gp-workstation select,#gp-workstation textarea{font:inherit;color:var(--gp-text);background:var(--gp-input);border:1px solid var(--gp-border);border-radius:3px;min-width:0}
#gp-workstation button{padding:5px 8px;cursor:pointer;white-space:normal}
#gp-workstation button:hover:not(:disabled){border-color:var(--gp-accent);color:var(--gp-accent)}
#gp-workstation button:focus-visible,#gp-workstation input:focus-visible,#gp-workstation select:focus-visible,#gp-workstation textarea:focus-visible{outline:2px solid var(--gp-accent);outline-offset:1px}
#gp-workstation button:disabled{opacity:.4;cursor:default}
#gp-workstation input[type=number]{width:58px}
#gp-workstation input[type=range]{width:90px;vertical-align:middle;accent-color:var(--gp-accent)}
#gp-workstation input[type=color]{width:36px;height:26px;padding:2px}
#gp-workstation input[type=checkbox]{accent-color:var(--gp-accent)}
#gp-workstation select,#gp-workstation input:not([type=checkbox]):not([type=color]):not([type=range]),#gp-workstation textarea{padding:4px}
#gp-workstation .gp-title{display:flex;align-items:center;gap:12px;padding:7px 12px;background:#121925;border-bottom:1px solid var(--gp-border)}
#gp-workstation .gp-title strong{font-size:14px;color:var(--gp-accent);letter-spacing:.025em}
#gp-title{flex:1;min-width:0;text-overflow:ellipsis;overflow:hidden;white-space:nowrap;color:var(--gp-muted)}
#gp-workstation .gp-command{display:flex;align-items:stretch;gap:5px;flex-wrap:wrap;padding:5px 8px;background:#273142;border-bottom:1px solid var(--gp-border)}
#gp-workstation fieldset{min-width:0;margin:0;border:1px solid var(--gp-border);display:flex;gap:4px;align-items:center;flex-wrap:wrap;padding:4px 6px 7px}
#gp-workstation legend{color:var(--gp-muted);padding:0 4px}
#gp-workstation .gp-main{display:grid;grid-template-columns:225px minmax(0,1fr) 290px;min-height:0;min-width:0}
#gp-workstation aside{overflow:auto;min-width:0;padding:7px;background:var(--gp-panel);border-inline-end:1px solid var(--gp-border)}
#gp-workstation .gp-inspector{border-inline-start:1px solid var(--gp-border);border-inline-end:0}
#gp-workstation .gp-panel{display:grid;gap:5px;padding:8px 0 12px;border-bottom:1px solid var(--gp-border)}
#gp-workstation .gp-panel h3{font-size:12px;margin:0 0 3px;color:var(--gp-accent);font-weight:600;letter-spacing:.035em;text-transform:uppercase}
#gp-workstation .gp-panel h3 small{font-weight:normal;text-transform:none}
#gp-workstation .gp-panel>label:not(.gp-check){display:flex;align-items:center;justify-content:space-between;gap:5px}
#gp-workstation .gp-panel>label input:not([type=range]):not([type=color]):not([type=checkbox]):not([type=number]),#gp-workstation .gp-panel>label select{width:55%;min-width:0}
#gp-workstation .gp-panel select[size]{width:100%}
#gp-workstation .gp-row,#gp-workstation .gp-colors{display:flex;align-items:center;flex-wrap:wrap;gap:4px}
#gp-workstation small,#gp-workstation .gp-stagebar{color:var(--gp-muted);font-size:11px}
#gp-workstation .gp-panel p{margin:2px 0;color:var(--gp-muted)}
#gp-workstation .gp-glyphs{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:2px;max-height:175px;overflow:auto}
#gp-workstation .gp-glyphs button{padding:2px 0;height:25px;font:16px monospace}
#gp-workstation .gp-swatches{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:3px}
#gp-workstation .gp-swatches button{padding:0;height:23px;border-radius:2px}
#gp-workstation .gp-stage{display:grid;grid-template-rows:auto minmax(0,1fr);min-width:0;min-height:0;background:#101722}
#gp-workstation .gp-stagebar{padding:7px 10px;display:flex;gap:10px;justify-content:space-between;flex-wrap:wrap;border-bottom:1px solid var(--gp-border)}
#gp-workstation .gp-scroll{overflow:auto;padding:22px;position:relative;min-width:0;min-height:0}
#gp-workstation .gp-canvasbox{width:max-content;position:relative;box-shadow:0 0 0 1px #65758b,0 8px 24px #0009;line-height:0}
#gp-workstation #gp-canvas{display:block;image-rendering:pixelated;touch-action:none;cursor:crosshair}
#gp-workstation #gp-overlay{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
#gp-workstation .gp-timeline{display:flex;align-items:center;flex-wrap:wrap;gap:5px;background:#273142;border-top:1px solid var(--gp-border);padding:6px 9px}
#gp-workstation .gp-timeline strong{color:var(--gp-accent)}
#gp-message{flex:1;min-width:100px;text-align:right;color:var(--gp-muted);overflow-wrap:anywhere}
#gp-workstation.gp-classic{color:#000;--gp-text:#000;--gp-panel:#c0c0c0;--gp-input:#e6e6e6;--gp-border:#808080;--gp-accent:#000080;--gp-muted:#333;background:#c0c0c0}
#gp-workstation.gp-classic .gp-title{background:linear-gradient(90deg,#000080,#1084d0);color:white}
#gp-workstation.gp-classic .gp-title strong,#gp-workstation.gp-classic #gp-title{color:white}
#gp-workstation.gp-classic .gp-command,#gp-workstation.gp-classic .gp-timeline{background:#c0c0c0}
#gp-workstation.gp-classic button{border:2px solid;border-color:#fff #404040 #404040 #fff;border-radius:0;background:#c0c0c0}
#gp-workstation.gp-classic .gp-stage{background:#808080}
#gp-workstation.gp-classic .gp-stagebar{background:#c0c0c0}
#gp-workstation.gp-classic .gp-panel h3{color:#000080}
@media(max-width:900px){#gp-workstation .gp-main{grid-template-columns:180px minmax(0,1fr) 210px}#gp-workstation .gp-command{max-height:130px;overflow:auto}}
@media(max-width:620px){#gp-workstation .gp-main{grid-template-columns:135px minmax(180px,1fr) 170px;overflow:auto}#gp-workstation .gp-title{flex-wrap:wrap}#gp-workstation .gp-timeline{max-height:135px;overflow:auto}}
@media print{#gp-workstation:not([hidden]){position:static;display:block;background:white}#gp-workstation:not([hidden]) .gp-title,#gp-workstation:not([hidden]) .gp-command,#gp-workstation:not([hidden]) aside,#gp-workstation:not([hidden]) .gp-stagebar,#gp-workstation:not([hidden]) .gp-timeline,#gp-workstation:not([hidden]) #gp-overlay{display:none}#gp-workstation:not([hidden]) .gp-main,#gp-workstation:not([hidden]) .gp-stage,#gp-workstation:not([hidden]) .gp-scroll{display:block;overflow:visible;padding:0;background:white}}
`;
  document.head.appendChild(css);document.body.appendChild(root);
  const launch=document.createElement("button");launch.id="openWorkstation";launch.textContent="Workstation";launch.title="Open the experimental layered character-art workstation";document.querySelector(".quick").appendChild(launch);
  const canvas=el("canvas"),overlay=el("overlay"),ctx=canvas.getContext("2d"),ox=overlay.getContext("2d"),CW=10,CH=16;
  const cache=new Map(),dirty=new Set(),HISTORY_BYTES=24*1024*1024,HISTORY_COUNT=24;
  let d=null,fi=0,li=0,sel=null,selectionStart=null,stroke=null,history=[],future=[],name="untitled",modified=false,scheduled=false,full=true,playing=false,timer=null,importMode="project",lastDraw=0,lastCount=0,lastStroke=0,keyCursor=[0,0];
  const frame=()=>d.frames[fi],layer=()=>frame().layers[li];
  const msg=s=>{el("message").textContent=s};
  const bounded=(value,min,max,fallback)=>{const n=Number(value);return Number.isFinite(n)?Math.min(max,Math.max(min,Math.trunc(n))):fallback};
  const num=(id,min,max,fallback)=>bounded(el(id).value,min,max,fallback);
  const value=id=>el(id).value;
  function withError(fn){try{return fn()}catch(e){msg("Refused: "+e.message);return false}}
  function on(id,fn){el(id).addEventListener("click",()=>withError(fn))}
  function saved(){return {json:JSON.stringify(d),fi,li,sel:sel?{...sel}:null}}
  function trim(stack){let bytes=stack.reduce((n,e)=>n+e.json.length*2,0);while(stack.length>HISTORY_COUNT||bytes>HISTORY_BYTES){bytes-=stack.shift().json.length*2}}
  function push(stack,item){stack.push(item);trim(stack)}
  function changed(){modified=true;el("title").textContent="* "+name}
  function undoable(fn){
    if(stroke||selectionStart)throw Error("Finish the current pointer gesture first");
    if(playing)stop();
    const before=saved();
    try{fn();d=C.normalize(d)}catch(e){restore(before);throw e}
    const after=JSON.stringify(d);
    if(before.json!==after){push(history,before);future=[];changed()}
    sync();request(true);
  }
  function restore(entry){d=JSON.parse(entry.json);fi=Math.min(entry.fi,d.frames.length-1);li=Math.min(entry.li,frame().layers.length-1);sel=entry.sel;sync();request(true)}
  function undo(){if(stroke||!history.length)return;stop();push(future,saved());restore(history.pop());changed();msg("Undo")}
  function redo(){if(stroke||!future.length)return;stop();push(history,saved());restore(future.pop());changed();msg("Redo")}
  function install(doc,label){
    const normalized=C.normalize(doc);stop();d=normalized;fi=0;li=frame().layers.length-1;sel=null;stroke=null;selectionStart=null;keyCursor=[0,0];history=[];future=[];name=label;modified=false;el("title").textContent=name;
    sync();request(true);msg("Opened "+label);
  }
  function legacySnapshot(){return {format:"glyphpaint-v1",cols:state.cols,rows:state.rows,defaultFg:state.defaultFg,defaultBg:state.defaultBg,cells:state.cells.map(deepCell)}}
  function setMode(){root.classList.toggle("gp-classic",state.uiMode==="classic");el("mode").textContent=state.uiMode==="classic"?"Ribbon":"Classic"}
  function open(){
    if(!d){try{install(legacySnapshot(),"original canvas")}catch(e){install(C.make(),"untitled");msg("Original canvas could not be captured: "+e.message)}}
    root.hidden=false;app.inert=true;setMode();sync();request(true);canvas.focus();
  }
  function close(){if(stroke)finishStroke();selectionStart=null;stop();root.hidden=true;app.inert=false;launch.focus()}
  function confirmReplace(){return !modified||confirm("Replace the modified workstation document? Save v2 first if needed.")}
  function editable(){if(layer().locked){msg("Active layer is locked");return false}return true}
  function option(select,label,v){const item=document.createElement("option");item.textContent=label;item.value=String(v);select.append(item)}
  function sync(){
    if(!d)return;
    fi=Math.min(fi,d.frames.length-1);li=Math.min(li,frame().layers.length-1);
    const layers=el("layers");layers.replaceChildren();
    for(let j=frame().layers.length-1;j>=0;j--){const l=frame().layers[j];option(layers,`${l.visible?"●":"○"} ${l.locked?"[locked] ":""}${l.name}`,j)}
    layers.value=String(li);el("layerName").value=layer().name;el("visible").checked=layer().visible;el("locked").checked=layer().locked;
    const frames=el("frames");frames.replaceChildren();d.frames.forEach((f,i)=>option(frames,`${i+1} · ${f.duration} ms`,i));frames.value=String(fi);el("duration").value=String(frame().duration);
    el("width").value=String(d.cols);el("height").value=String(d.rows);
    el("paletteName").value=d.paletteId;el("palette").value=d.palette.join(", ");
    if([...el("family").options].some(o=>o.value===d.glyphSet))el("family").value=d.glyphSet;
    swatches();glyphs();
    controls();resize();meta();
  }
  function controls(){
    el("undo").disabled=!history.length||playing;el("redo").disabled=!future.length||playing;
    el("removeLayer").disabled=frame().layers.length===1;el("layerUp").disabled=li===frame().layers.length-1;el("layerDown").disabled=li===0;
    el("removeFrame").disabled=d.frames.length===1;el("frameLeft").disabled=fi===0;el("frameRight").disabled=fi===d.frames.length-1;
    el("play").disabled=d.frames.length<2;el("play").textContent=playing?"Stop":"Play";
  }
  function meta(){
    const slots=d.frames.reduce((n,f)=>n+f.layers.length*d.cols*d.rows,0);
    el("meta").textContent=`${d.cols} × ${d.rows} · frame ${fi+1}/${d.frames.length} · ${slots.toLocaleString()} cell slots`;
    el("selection").textContent=sel?`${sel.w} × ${sel.h} at ${sel.x}, ${sel.y}`:"No region selected";
    el("render").textContent=`Draw ${lastDraw.toFixed(2)} ms / ${lastCount} cells · stroke CPU ${lastStroke.toFixed(2)} ms`;
  }
  function resize(){
    const w=d.cols*CW,h=d.rows*CH;
    if(canvas.width!==w||canvas.height!==h){canvas.width=overlay.width=w;canvas.height=overlay.height=h;full=true}
    const z=num("zoom",25,300,100)/100;
    canvas.style.width=w*z+"px";canvas.style.height=h*z+"px";
  }
  function glyphImage(c){
    const k=JSON.stringify([c.ch,c.fg,c.font,c.bold,c.italic,c.underline]);
    if(cache.has(k))return cache.get(k);
    const cv=document.createElement("canvas");cv.width=CW;cv.height=CH;const g=cv.getContext("2d");
    const family=c.font==="monospace"?"monospace":'"'+c.font+'",monospace';
    g.font=`${c.italic?"italic ":""}${c.bold?"700 ":"400 "}14px ${family}`;
    g.textAlign="center";g.textBaseline="middle";g.fillStyle="#ffffff";g.fillStyle=c.fg;
    g.fillText(c.ch,CW/2,CH/2+.5);
    if(c.underline)g.fillRect(0,CH-2,CW,1);
    if(cache.size>=1024)cache.delete(cache.keys().next().value);
    cache.set(k,cv);return cv;
  }
  function drawCell(target,c,i,ghost=null){
    const x=i%d.cols*CW,y=Math.floor(i/d.cols)*CH;
    target.clearRect(x,y,CW,CH);
    target.fillStyle="#000000";target.fillStyle=d.defaultBg;target.fillRect(x,y,CW,CH);
    target.fillStyle=d.defaultBg;target.fillStyle=c.bg;target.fillRect(x,y,CW,CH);
    if(c.ch!==" "||c.underline)target.drawImage(glyphImage(c),x,y);
    if(ghost&&ghost.ch!==" "&&ghost.ch!==c.ch){
      target.save();target.globalAlpha=.28;target.drawImage(glyphImage(ghost),x,y);target.restore();
    }
  }
  function drawOverlay(){
    ox.clearRect(0,0,overlay.width,overlay.height);
    if(el("grid").checked){ox.strokeStyle="#9bb6d02b";ox.lineWidth=1;ox.beginPath();for(let x=0;x<=d.cols;x++){ox.moveTo(x*CW+.5,0);ox.lineTo(x*CW+.5,overlay.height)}for(let y=0;y<=d.rows;y++){ox.moveTo(0,y*CH+.5);ox.lineTo(overlay.width,y*CH+.5)}ox.stroke()}
    if(sel){ox.fillStyle="#26b7ef22";ox.fillRect(sel.x*CW,sel.y*CH,sel.w*CW,sel.h*CH);ox.lineWidth=2;ox.strokeStyle="#63e4ff";ox.setLineDash([4,3]);ox.strokeRect(sel.x*CW+1,sel.y*CH+1,sel.w*CW-2,sel.h*CH-2);ox.setLineDash([])}
    if(document.activeElement===canvas&&!playing){ox.lineWidth=1;ox.strokeStyle="#ffbc70";ox.strokeRect(keyCursor[0]*CW+.5,keyCursor[1]*CH+.5,CW-1,CH-1)}
    meta();
  }
  function render(){
    scheduled=false;if(root.hidden||!d)return;const start=performance.now();
    const onion=el("onion").checked&&fi>0&&!playing;
    let n=0;const draw=i=>{drawCell(ctx,C.compose(d,fi,i),i,onion?C.compose(d,fi-1,i):null);n++};
    if(full){for(let i=0;i<d.cols*d.rows;i++)draw(i)}else for(const i of dirty)draw(i);
    dirty.clear();full=false;lastDraw=performance.now()-start;lastCount=n;drawOverlay();
  }
  function request(all=false){if(all)full=true;if(!scheduled){scheduled=true;requestAnimationFrame(render)}}
  function bounds(a,b){return {x:Math.min(a[0],b[0]),y:Math.min(a[1],b[1]),w:Math.abs(a[0]-b[0])+1,h:Math.abs(a[1]-b[1])+1}}
  function point(e,clip=false){const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return null;let x=Math.floor((e.clientX-r.left)/r.width*d.cols),y=Math.floor((e.clientY-r.top)/r.height*d.rows);if(clip){x=bounded(x,0,d.cols-1,0);y=bounded(y,0,d.rows-1,0)}return x>=0&&x<d.cols&&y>=0&&y<d.rows?[x,y]:null}
  function brushOptions(button){
    const ch=value("ch"),pattern=value("pattern"),mode=value("tool");
    if(!C.glyph(ch)||[...ch].length!==1)throw Error("Brush glyph must be one printable Unicode scalar");
    if(mode==="pattern"&&(!pattern||[...pattern].some(c=>!C.glyph(c))))throw Error("Pattern requires printable glyphs");
    return {mode,ch,pattern,fg:value(button===2?"bg":"fg"),bg:value(button===2?"fg":"bg"),size:num("size",1,33,5),spacing:num("spacing",1,16,1),density:num("density",0,100,70)/100,seed:num("seed",0,2147483647,271),channels:value("channels"),symmetry:el("sym").checked,palette:[...d.palette]};
  }
  class DirtySeen extends Set{add(i){dirty.add(i);return super.add(i)}}
  function deposit(p){
    const s=stroke;if(!s||!p)return;const t=performance.now();
    const visit=(x,y)=>{if(s.last&&s.last[0]===x&&s.last[1]===y)return;s.last=[x,y];if(s.steps++%s.options.spacing===0)C.stamp(d,fi,li,x,y,s.options,s.seen)};
    if(s.last)C.line(s.last[0],s.last[1],p[0],p[1],visit);else visit(...p);s.cpu+=performance.now()-t;request();
  }
  function finishStroke(cancel=false){
    if(!stroke)return;
    const old=stroke;stroke=null;const endStart=performance.now();
    if(cancel){restore(old.before);msg("Stroke cancelled");return}
    if(JSON.stringify(d)!==old.before.json){push(history,old.before);future=[];changed()}
    lastStroke=old.cpu+performance.now()-endStart;controls();request();msg("Stroke complete · seed "+old.options.seed);
  }
  canvas.addEventListener("contextmenu",e=>e.preventDefault());
  canvas.addEventListener("pointerdown",e=>{
    if(playing||stroke||selectionStart||e.button>2||e.button===1)return;
    const p=point(e);if(!p)return;e.preventDefault();keyCursor=p;canvas.focus();
    withError(()=>{
      if(value("tool")==="select"){canvas.setPointerCapture(e.pointerId);selectionStart={p,id:e.pointerId};sel=bounds(p,p);drawOverlay();return}
      if(!editable())return;
      const opt=brushOptions(e.button);
      if(opt.mode==="fill"){undoable(()=>C.fill(d,fi,li,...p,opt,value("match")));msg("Filled connected region");return}
      canvas.setPointerCapture(e.pointerId);
      const t=performance.now(),before=saved();stroke={before,options:opt,seen:new DirtySeen(),last:null,steps:0,cpu:performance.now()-t,id:e.pointerId};deposit(p);
    });
  });
  canvas.addEventListener("pointermove",e=>{
    if(selectionStart&&selectionStart.id===e.pointerId){sel=bounds(selectionStart.p,point(e,true));drawOverlay();return}
    if(!stroke||stroke.id!==e.pointerId)return;
    const events=e.getCoalescedEvents?.()||[];for(const v of events.length?events:[e]){const p=point(v,true);if(p)deposit(p)}
  });
  canvas.addEventListener("pointerup",e=>{if(selectionStart?.id===e.pointerId){sel=bounds(selectionStart.p,point(e,true));selectionStart=null;drawOverlay()}if(stroke?.id===e.pointerId){deposit(point(e,true));finishStroke()}});
  canvas.addEventListener("pointercancel",e=>{if(selectionStart?.id===e.pointerId){selectionStart=null;sel=null;drawOverlay()}if(stroke?.id===e.pointerId)finishStroke(true)});
  canvas.addEventListener("lostpointercapture",e=>{if(selectionStart?.id===e.pointerId)selectionStart=null;if(stroke?.id===e.pointerId)finishStroke()});
  function swatches(){
    const box=el("swatches");box.replaceChildren();
    d.palette.forEach(c=>{const b=document.createElement("button");b.title=c+" (right-click for background)";b.setAttribute("aria-label",c);b.style.backgroundColor=c;
      const set=(id)=>{if(/^#[0-9a-f]{6}$/i.test(c))el(id).value=c;else msg("Colour picker requires six-digit RGB")};
      b.addEventListener("click",()=>set("fg"));b.addEventListener("contextmenu",e=>{e.preventDefault();set("bg")});box.append(b)});
  }
  const chars=(start,n)=>Array.from({length:n},(_,i)=>String.fromCodePoint(start+i));
  const repertoire={
    "Unicode":[..." .·:;*#@✦✧◉○●◌◇◆□■△▲▽▼╱╲│─┌┐└┘├┤┬┴┼═║╔╗╚╝╬░▒▓█▀▄▌▐▖▗▘▙▚▛▜▝▞▟⠁⠉⠛⠿⣿"],
    "CP437-style":[..."☺☻♥♦♣♠•◘○◙♂♀♪♫☼►◄↕‼¶§▬↨↑↓→←∟↔▲▼⌂ÇüéâäàåçêëèïîìÄÅÉæÆôöòûùÿÖÜ¢£¥₧ƒáíóúñÑªº¿⌐¬½¼¡«»░▒▓│┤╡╢╖╕╣║╗╝╜╛┐└┴┬├─┼╞╟╚╔╩╦╠═╬╧╨╤╥╙╘╒╓╫╪┘┌█▄▌▐▀αßΓπΣσµτΦΘΩδ∞φε∩≡±≥≤⌠⌡÷≈°∙·√ⁿ²■"],
    "Blocks / quadrants":chars(0x2580,32),"Braille":chars(0x2800,256),"Box drawing":chars(0x2500,128),"ASCII":chars(32,95)
  };
  function glyphs(){const box=el("glyphs");box.replaceChildren();for(const c of repertoire[value("family")]||repertoire.Unicode){const b=document.createElement("button");b.textContent=c===" "?"␠":c;b.title="U+"+c.codePointAt(0).toString(16).toUpperCase().padStart(4,"0");b.setAttribute("aria-label",b.title);b.style.fontFamily=value("font")+",monospace";b.onclick=()=>{el("ch").value=c;msg("Selected "+b.title)};box.append(b)}}
  function named(value){const n=value.trim();if(!n||n.length>100||/[\x00-\x1f\x7f]/.test(n))throw Error("Enter a name of 1–100 printable characters");return n}
  function palette(p){if(!Array.isArray(p)||!p.length||p.length>64||p.some(c=>!/^#[0-9a-f]{6}$/i.test(c)))throw Error("Palette requires 1–64 six-digit RGB values");return p.map(c=>c.toLowerCase())}
  function regionAction(kind){
    if(!sel){msg("Select a region first");return}if(!editable())return;
    const dx=kind==="move"||kind==="copy"?num("dx",-256,256,0):0,dy=kind==="move"||kind==="copy"?num("dy",-256,256,0):0;
    const r={...sel};undoable(()=>C.region(d,fi,li,r,kind,dx,dy));msg(kind+" region (clipped at document edge)");
  }
  function eachActive(fn){const cells=layer().cells;for(let i=0;i<cells.length;i++){const x=i%d.cols,y=Math.floor(i/d.cols);if(cells[i]&&(!sel||x>=sel.x&&x<sel.x+sel.w&&y>=sel.y&&y<sel.y+sel.h))fn(cells[i])}}
  function swap(arr,i,j){if(j<0||j>=arr.length)return;[arr[i],arr[j]]=[arr[j],arr[i]]}
  function stop(){playing=false;if(timer!==null){clearTimeout(timer);timer=null}if(d)controls()}
  function play(){
    if(playing){stop();sync();request(true);return}if(d.frames.length<2||stroke)return;
    playing=true;controls();const tick=()=>{if(!playing)return;request(true);timer=setTimeout(()=>{fi=(fi+1)%d.frames.length;li=Math.min(li,frame().layers.length-1);sel=null;el("frames").value=String(fi);el("duration").value=String(frame().duration);tick()},frame().duration)};tick();
  }
  function freezePlayback(){if(playing){stop();sync();request(true)}}
  function saveFile(content,type,suffix){downloadBlob(content,type,name.replace(/[^\p{L}\p{N}_.-]+/gu,"-").slice(0,80)+suffix)}
  function projectText(){return JSON.stringify(d)}
  function raster(f=fi){
    const cv=document.createElement("canvas");cv.width=d.cols*CW;cv.height=d.rows*CH;const g=cv.getContext("2d");
    for(let i=0;i<d.cols*d.rows;i++)drawCell(g,C.compose(d,f,i),i);return cv;
  }
  function sprite(){
    const cols=Math.ceil(Math.sqrt(d.frames.length)),rows=Math.ceil(d.frames.length/cols),w=d.cols*CW,h=d.rows*CH;
    if(cols*w>8192||rows*h>8192||cols*w*rows*h>16777216)throw Error("Sprite sheet exceeds 16 megapixels or 8192 pixels per axis");
    const cv=document.createElement("canvas");cv.width=cols*w;cv.height=rows*h;const g=cv.getContext("2d");
    d.frames.forEach((f,i)=>g.drawImage(raster(i),i%cols*w,Math.floor(i/cols)*h));return cv;
  }
  function png(cv,suffix){cv.toBlob(b=>{if(!b){msg("PNG encoding failed");return}saveFile(b,"image/png",suffix);msg("PNG exported")})}
  const LOCAL="glyphpaint.workstation.v2";
  function pick(mode){if(mode!=="palette"&&!confirmReplace())return;freezePlayback();importMode=mode;el("file").accept=mode==="project"||mode==="palette"?".json,application/json":".txt,.ans,.ansi,text/plain";el("file").value="";el("file").click()}
  el("file").addEventListener("change",async()=>{
    const f=el("file").files[0],mode=importMode;el("file").value="";if(!f)return;
    try{
      if(f.size>(mode==="project"?C.LIMIT.bytes:2*1024*1024))throw Error("File exceeds import byte limit");
      const text=await f.text();
      if(mode==="palette"){const p=JSON.parse(text);if(p.format!=="glyphpaint-palette-v1")throw Error("Unknown palette format");undoable(()=>{d.palette=palette(p.colors);d.paletteId=named(p.name)});msg("Palette imported")}
      else install(mode==="project"?JSON.parse(text):C.importText(text,mode==="ansi"),f.name.replace(/\.[^.]+$/,"").slice(0,80));
    }catch(e){msg("Import refused: "+e.message)}
  });
  const gallery=el("gallery");G.catalog.forEach(([key,title])=>option(gallery,title,key));
  function galleryDesc(){el("galleryDesc").textContent=G.catalog.find(x=>x[0]===gallery.value)?.[2]||""}
  gallery.onchange=galleryDesc;galleryDesc();
  launch.onclick=()=>withError(open);on("back",close);
  on("mode",()=>{setUiMode(state.uiMode==="classic"?"ribbon":"classic");setMode()});
  on("new",()=>{if(confirmReplace())install(C.make(num("width",1,256,88),num("height",1,256,40)),"untitled")});
  on("capture",()=>{if(confirmReplace())install(legacySnapshot(),"original canvas")});
  on("flatten",()=>{
    if(!confirm("Transfer this frame as flat v1 artwork? The original canvas will be replaced; workstation layers remain intact."))return;
    const p=C.flatten(d,fi);snapshot();state.cols=p.cols;state.rows=p.rows;state.cells=p.cells;state.defaultFg=p.defaultFg;state.defaultBg=p.defaultBg;state.selection=null;state.docName=name+"-flat";rebuildGrid();markDirty();close();setMessage("Transferred workstation frame");
  });
  on("open",()=>pick("project"));on("textImport",()=>pick("text"));on("ansiImport",()=>pick("ansi"));on("paletteOpen",()=>pick("palette"));
  on("save",()=>{saveFile(projectText(),"application/json",".gp.json");modified=false;el("title").textContent=name;msg("Saved v2 project")});
  on("store",()=>{if(!safeStorageSet(LOCAL,JSON.stringify({name,document:d})))throw Error("Local storage is unavailable or full");msg("Saved recovery copy locally")});
  on("recover",()=>{if(!confirmReplace())return;const s=safeStorageGet(LOCAL);if(!s)throw Error("No recovery copy");if(s.length>C.LIMIT.bytes)throw Error("Recovery copy exceeds limit");const x=JSON.parse(s);install(x.document,typeof x.name==="string"?x.name.slice(0,80):"recovered")});
  on("txt",()=>{const p=C.flatten(d,fi);let s="";for(let i=0;i<p.cells.length;i++)s+=p.cells[i].ch+((i+1)%p.cols===0?"\n":"");saveFile(s,"text/plain",".txt");msg("Plain text exported; colours and layers omitted")});
  on("ansi",()=>{saveFile(C.ansiExport(d,fi),"text/plain",".ans");msg("ANSI SGR exported; layers and font family omitted")});
  on("v1",()=>{saveFile(JSON.stringify(C.flatten(d,fi)),"application/json",".v1.json");msg("Flat v1 exported")});
  on("png",()=>png(raster(),".png"));on("sheet",()=>png(sprite(),"-sprites.png"));
  on("undo",undo);on("redo",redo);
  el("zoom").oninput=resize;on("minus",()=>{el("zoom").value=String(num("zoom",25,300,100)-25);resize()});on("plus",()=>{el("zoom").value=String(num("zoom",25,300,100)+25);resize()});
  el("grid").onchange=drawOverlay;el("onion").onchange=()=>request(true);
  el("density").oninput=()=>{el("densityValue").textContent=value("density")+"%"};
  el("layers").onchange=()=>{freezePlayback();li=+value("layers");sync();request(true)};
  on("addLayer",()=>undoable(()=>{li=C.addLayer(d,fi,"Layer "+(frame().layers.length+1))}));
  on("removeLayer",()=>{if(frame().layers.length>1&&!layer().locked&&confirm("Remove active layer?"))undoable(()=>{frame().layers.splice(li,1);li=Math.min(li,frame().layers.length-1)})});
  on("renameLayer",()=>undoable(()=>{layer().name=named(value("layerName"))}));
  on("layerUp",()=>undoable(()=>{if(li<frame().layers.length-1){swap(frame().layers,li,li+1);li++}}));
  on("layerDown",()=>undoable(()=>{if(li>0){swap(frame().layers,li,li-1);li--}}));
  el("visible").onchange=()=>withError(()=>undoable(()=>{layer().visible=el("visible").checked}));
  el("locked").onchange=()=>withError(()=>undoable(()=>{layer().locked=el("locked").checked}));
  on("selectAll",()=>{sel={x:0,y:0,w:d.cols,h:d.rows};drawOverlay()});
  on("deselect",()=>{sel=null;drawOverlay()});on("clearRegion",()=>regionAction("clear"));on("flipH",()=>regionAction("flipH"));on("flipV",()=>regionAction("flipV"));on("move",()=>regionAction("move"));on("copyRegion",()=>regionAction("copy"));
  el("family").onchange=()=>withError(()=>undoable(()=>{d.glyphSet=value("family")}));
  el("font").onchange=glyphs;
  on("applyFont",()=>{if(editable())undoable(()=>eachActive(c=>{c.font=value("font")}))});
  on("setPalette",()=>undoable(()=>{d.paletteId=named(value("paletteName"));d.palette=palette(value("palette").split(/[\s,;]+/).filter(Boolean))}));
  on("quantize",()=>{if(editable())undoable(()=>eachActive(c=>{for(const k of ["fg","bg"])if(k in c)c[k]=C.nearest(c[k],d.palette)}))});
  on("cycle",()=>undoable(()=>{for(const l of frame().layers)if(!l.locked)for(const c of l.cells)if(c)for(const k of ["fg","bg"]){const i=d.palette.indexOf(c[k]);if(i>=0)c[k]=d.palette[(i+1)%d.palette.length]}}));
  on("paletteSave",()=>saveFile(JSON.stringify({format:"glyphpaint-palette-v1",name:d.paletteId,colors:d.palette}),"application/json","-palette.json"));
  on("loadExample",()=>{if(confirmReplace())install(G.create(gallery.value),G.catalog.find(x=>x[0]===gallery.value)[1])});
  el("frames").onchange=()=>{const next=+value("frames");freezePlayback();fi=next;li=Math.min(li,frame().layers.length-1);sel=null;sync();request(true)};
  on("duplicate",()=>undoable(()=>{fi=C.duplicateFrame(d,fi);sel=null}));
  on("blankFrame",()=>undoable(()=>{fi=C.duplicateFrame(d,fi);frame().layers.forEach(l=>{l.cells.fill(null);l.locked=false});sel=null}));
  on("removeFrame",()=>{if(d.frames.length>1&&confirm("Remove active animation frame?"))undoable(()=>{d.frames.splice(fi,1);fi=Math.min(fi,d.frames.length-1);li=Math.min(li,frame().layers.length-1);sel=null})});
  on("frameLeft",()=>undoable(()=>{if(fi>0){swap(d.frames,fi,fi-1);fi--}}));
  on("frameRight",()=>undoable(()=>{if(fi<d.frames.length-1){swap(d.frames,fi,fi+1);fi++}}));
  on("setDuration",()=>undoable(()=>{frame().duration=num("duration",20,10000,120)}));
  on("play",play);
  on("test",()=>{const r=Tests(C),pass=r.filter(x=>x.pass).length;msg(`${pass}/${r.length} model fixtures passed${pass===r.length?"":" — inspect console"}`);console.table(r)});
  canvas.addEventListener("focus",()=>{if(d)drawOverlay()});canvas.addEventListener("blur",()=>{if(d)drawOverlay()});
  window.addEventListener("keydown",e=>{
    if(root.hidden)return;
    const input=/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName||"");
    const key=e.key.toLowerCase(),mod=e.ctrlKey||e.metaKey;
    const arrows={arrowleft:[-1,0],arrowright:[1,0],arrowup:[0,-1],arrowdown:[0,1]};
    if(e.target===canvas&&arrows[key]&&!playing&&!stroke){e.preventDefault();const a=arrows[key],p=[bounded(keyCursor[0]+a[0],0,d.cols-1,0),bounded(keyCursor[1]+a[1],0,d.rows-1,0)];if(e.shiftKey){const origin=sel?[sel.x,sel.y]:keyCursor;sel=bounds(origin,p)}keyCursor=p;drawOverlay()}
    else if(e.target===canvas&&(key==="enter"||key===" ")&&!playing&&!stroke){e.preventDefault();withError(()=>{if(value("tool")==="select"){sel=bounds(keyCursor,keyCursor);drawOverlay();return}if(!editable())return;const o=brushOptions(0);undoable(()=>o.mode==="fill"?C.fill(d,fi,li,...keyCursor,o,value("match")):C.stamp(d,fi,li,...keyCursor,o));msg("Keyboard mark")})}
    else if(mod&&key==="s"){e.preventDefault();el("save").click()}
    else if(!input&&mod&&key==="z"){e.preventDefault();e.shiftKey?redo():undo()}
    else if(!input&&mod&&key==="y"){e.preventDefault();redo()}
    else if(!input&&key==="delete"){e.preventDefault();withError(()=>regionAction("clear"))}
    else if(!input&&key==="escape"){sel=null;drawOverlay()}
    else if(!input&&(key==="+"||key==="=")){e.preventDefault();el("plus").click()}
    else if(!input&&key==="-"){e.preventDefault();el("minus").click()}
    e.stopImmediatePropagation();
  },true);
  window.addEventListener("beforeunload",e=>{if(modified){e.preventDefault();e.returnValue=""}});
  // Portable evaluator API; no external access or network dependencies.
  window.GlyphPaintWorkstation=Object.freeze({
    open,close,isOpen:()=>!root.hidden,
    getDocument:()=>d?C.clone(d):null,loadDocument:(p,label="fixture")=>{install(p,label);return C.clone(d)},
    legacySnapshot,flatten:(f=fi)=>C.flatten(d,f),tests:()=>Tests(C),
    catalogue:()=>C.clone(G.catalog),example:key=>G.create(key),
    png:(f=fi)=>raster(f).toDataURL("image/png"),spritePNG:()=>sprite().toDataURL("image/png"),
    metrics:()=>({lastDraw,lastCount,lastStroke,history:history.length,future:future.length,historyBytes:[...history,...future].reduce((n,e)=>n+e.json.length*2,0),documentBytes:d?JSON.stringify(d).length*2:0,fi,li,playing}),
    core:C
  });
}
