import GlyphCore from './core.mjs';
function GlyphTests(C){
  const results=[];
  const eq=(a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error("Mismatch: "+JSON.stringify(a)+" != "+JSON.stringify(b))};
  const fail=f=>{let rejected=false;try{f()}catch{rejected=true}if(!rejected)throw Error("Expected rejection")};
  const test=(name,f)=>{try{f();results.push({name,pass:true})}catch(e){results.push({name,pass:false,error:e.message})}};
  const opt={mode:"pattern",size:5,spacing:1,seed:29,density:0.73,ch:"x",fg:"#ff0000",bg:"#000000"};
  test("legacy exact cell semantics",()=>{const p={format:"glyphpaint-v1",cols:2,rows:1,defaultFg:"#ffffff",defaultBg:"#000000",cells:[{...C.cell(" ","#00ff00","#010203"),bold:true},C.cell("⠿","#ff0000","#ffffff")]};eq(C.flatten(C.normalize(p)),p)});
  test("transparent versus explicit space and independent channels",()=>{const d=C.make(2,1);C.write(d,0,0,0,0,C.cell("A","#123456","#654321"));C.addLayer(d,0);eq(C.compose(d,0,0).ch,"A");C.write(d,0,1,0,0,{bg:"#111111"});eq(C.compose(d,0,0).ch,"A");eq(C.compose(d,0,0).bg,"#111111");C.write(d,0,1,0,0,{ch:" "});eq(C.compose(d,0,0).ch," ");d.frames[0].layers[1].visible=false;eq(C.compose(d,0,0).ch,"A")});
  test("locked layers",()=>{const d=C.make(1,1);d.frames[0].layers[0].locked=true;eq(C.write(d,0,0,0,0,{ch:"A"}),false);eq(C.fill(d,0,0,0,0,opt),0)});
  test("seeded stroke and collinear sampling",()=>{const a=C.make(24,20),b=C.clone(a);C.stroke(a,0,0,[[2,8],[20,8]],opt);C.stroke(b,0,0,[[2,8],[7,8],[7,8],[10,8],[20,8]],opt);eq(a,b)});
  test("bounded connected fill",()=>{const d=C.make(3,3);C.write(d,0,0,1,0,{ch:"X"});C.write(d,0,0,1,1,{ch:"X"});C.write(d,0,0,1,2,{ch:"X"});eq(C.fill(d,0,0,0,1,opt),3);eq(d.frames[0].layers[0].cells[2],null)});
  test("overlapping move preserves cells",()=>{const d=C.make(4,1);C.write(d,0,0,0,0,{ch:"A"});C.write(d,0,0,1,0,{ch:"B"});C.region(d,0,0,{x:0,y:0,w:2,h:1},"move",1,0);eq(d.frames[0].layers[0].cells,[null,{ch:"A"},{ch:"B"},null])});
  test("frame identity and isolation",()=>{const d=C.make(2,1);C.write(d,0,0,0,0,{ch:"A"});C.duplicateFrame(d,0);C.write(d,1,0,0,0,{ch:"B"});eq(C.compose(d,0,0).ch,"A");eq(C.normalize(d),d)});
  test("v2 roundtrip",()=>{const d=C.make(8,7);C.addLayer(d,0);C.stroke(d,0,1,[[0,0],[7,6]],opt);eq(C.normalize(JSON.parse(JSON.stringify(d))),d)});
  test("ANSI truecolor and style roundtrip",()=>{const d=C.make(3,2);C.write(d,0,0,1,1,{ch:"█",fg:"#ffaa11",bg:"#102030",bold:true,italic:true,underline:true});eq(C.flatten(C.importText(C.ansiExport(d),true)),C.flatten(d))});
  test("ANSI indexed colour",()=>{const p=C.importText("\x1b[38;5;196mA",true);eq(C.compose(p,0,0).fg,"#ff0000")});
  test("reject terminal commands and malformed RGB",()=>{for(const s of ["\x1b[2J","\x1b]52;x\x07","\x1b[38;2;999;0;0m","\x1b[38;2;1;2m","\x00"])fail(()=>C.importText(s,true))});
  test("reject dimensions, counts, unknown keys and duplicate identities",()=>{fail(()=>C.make(257,1));let d=C.make(2,1);d.frames[0].layers[0].cells.pop();fail(()=>C.normalize(d));d=C.make(2,1);d.frames[0].layers[0].cells[0]={url:"x"};fail(()=>C.normalize(d));d=C.make(2,1);d.frames[0].layers[0].id=d.frames[0].id;fail(()=>C.normalize(d))});
  test("slot budget",()=>{const d=C.make(256,256);C.addLayer(d,0);C.addLayer(d,0);C.addLayer(d,0);fail(()=>C.addLayer(d,0));fail(()=>C.duplicateFrame(d,0))});
  test("palette distance",()=>eq(C.nearest("#fe0000",["#ff0000","#0000ff"]),"#ff0000"));
  return results;
}
const results=GlyphTests(GlyphCore());
console.table(results); if(results.some(r=>!r.pass))process.exitCode=1;
