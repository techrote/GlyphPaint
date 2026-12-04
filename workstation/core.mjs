/* GlyphPaint experimental v2 core; no DOM dependency. */
export default function GlyphCore(){
  "use strict";
  const LIMIT={width:256,height:256,layers:16,frames:32,slots:262144,bytes:32*1024*1024};
  const clone=x=>JSON.parse(JSON.stringify(x));
  const require=(ok,msg)=>{if(!ok)throw Error(msg)};
  const integer=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
  const color=v=>typeof v==="string"&&v.length<=64&&(/^(#[0-9a-f]{3,4}|#[0-9a-f]{6}|#[0-9a-f]{8})$/i.test(v)||/^(rgb|rgba|hsl|hsla)\([0-9.,% +\-\/]+\)$/i.test(v)||/^[a-z]{1,24}$/i.test(v));
  const glyph=v=>typeof v==="string"&&v.length<=16&&v.length>0&&!/[\x00-\x1f\x7f-\x9f]/.test(v)&&!/[\uD800-\uDFFF]/u.test(v);
  const font=v=>typeof v==="string"&&v.length>0&&v.length<=100&&!/[\x00-\x1f\x7f<>"\\;]/.test(v);
  const base=(fg="#ffffff",bg="#000000")=>({ch:" ",fg,bg,font:"Cascadia Mono",bold:false,italic:false,underline:false});
  const cell=(ch,fg,bg)=>({ch,fg,bg,font:"Cascadia Mono",bold:false,italic:false,underline:false});
  const validCell=c=>{
    if(c===null)return true;
    if(!c||typeof c!=="object"||Array.isArray(c))return false;
    const keys=["ch","fg","bg","font","bold","italic","underline"];
    return Object.keys(c).every(k=>keys.includes(k))&&
      (!("ch"in c)||glyph(c.ch))&&(!("fg"in c)||color(c.fg))&&(!("bg"in c)||color(c.bg))&&
      (!("font"in c)||font(c.font))&&["bold","italic","underline"].every(k=>!(k in c)||typeof c[k]==="boolean");
  };
  const dimensions=(w,h)=>{require(integer(w,1,LIMIT.width)&&integer(h,1,LIMIT.height),"Dimensions must be 1–256 cells");return w*h};
  const budget=(d,delta=0)=>require(d.frames.reduce((n,f)=>n+f.layers.length*d.cols*d.rows,0)+delta<=LIMIT.slots,"Document cell-slot budget exceeded");
  const freshId=d=>{let ids=new Set(d.frames.flatMap(f=>[f.id,...f.layers.map(l=>l.id)]));let n=1;while(ids.has("id-"+n))n++;return "id-"+n};
  const blankLayer=(id,name,n)=>({id,name,visible:true,locked:false,cells:Array(n).fill(null)});
  function make(w=80,h=40){
    const n=dimensions(w,h);
    return {format:"glyphpaint-v2",cols:w,rows:h,defaultFg:"#ffffff",defaultBg:"#000000",glyphSet:"Unicode",paletteId:"Warm spectral",palette:["#000000","#ffffff","#ff7f27","#ed1c24","#ffc90e","#3f48cc","#12c8e8","#91f3ff","#a349a4","#22b14c"],frames:[{id:"id-1",duration:120,layers:[blankLayer("id-2","Base",n)]}]};
  }
  function normalize(raw){
    require(raw&&typeof raw==="object","Invalid document");
    const n=dimensions(raw.cols,raw.rows);
    if(raw.format==="glyphpaint-v1"){
      require(Array.isArray(raw.cells)&&raw.cells.length===n,"Legacy cell count mismatch");
      const d=make(raw.cols,raw.rows);
      d.defaultFg=raw.defaultFg||"#ffffff";d.defaultBg=raw.defaultBg||"#000000";
      require(color(d.defaultFg)&&color(d.defaultBg),"Invalid legacy defaults");
      d.frames[0].layers[0].cells=raw.cells.map(c=>{require(c!==null&&validCell(c),"Invalid legacy cell");return {...base(d.defaultFg,d.defaultBg),...c}});
      return d;
    }
    require(raw.format==="glyphpaint-v2","Unknown document version");
    require(color(raw.defaultFg)&&color(raw.defaultBg),"Invalid default colours");
    const name=v=>typeof v==="string"&&v.length>0&&v.length<=100&&!/[\x00-\x1f\x7f]/.test(v);
    require(name(raw.glyphSet)&&name(raw.paletteId),"Invalid metadata");
    require(Array.isArray(raw.palette)&&raw.palette.length>=1&&raw.palette.length<=64&&raw.palette.every(color),"Invalid palette");
    require(Array.isArray(raw.frames)&&integer(raw.frames.length,1,LIMIT.frames),"Invalid frame count");
    const seen=new Set();
    function id(v){require(name(v)&&!seen.has(v),"Missing or duplicate identity");seen.add(v);return v}
    let slots=0;
    const frames=raw.frames.map(f=>{
      require(f&&integer(f.duration,20,10000)&&Array.isArray(f.layers)&&integer(f.layers.length,1,LIMIT.layers),"Invalid frame");
      const fid=id(f.id);
      return {id:fid,duration:f.duration,layers:f.layers.map(l=>{
        slots+=n;require(slots<=LIMIT.slots,"Document cell-slot budget exceeded");
        require(l&&name(l.name)&&typeof l.visible==="boolean"&&typeof l.locked==="boolean"&&Array.isArray(l.cells)&&l.cells.length===n&&l.cells.every(validCell),"Invalid layer");
        return {id:id(l.id),name:l.name,visible:l.visible,locked:l.locked,cells:l.cells.map(c=>c===null?null:{...c})};
      })};
    });
    return {format:raw.format,cols:raw.cols,rows:raw.rows,defaultFg:raw.defaultFg,defaultBg:raw.defaultBg,glyphSet:raw.glyphSet,paletteId:raw.paletteId,palette:[...raw.palette],frames};
  }
  function compose(d,f,i){
    const out=base(d.defaultFg,d.defaultBg);
    for(const l of d.frames[f].layers){if(l.visible&&l.cells[i])Object.assign(out,l.cells[i])}
    return out;
  }
  const flatten=(d,f=0)=>({format:"glyphpaint-v1",cols:d.cols,rows:d.rows,defaultFg:d.defaultFg,defaultBg:d.defaultBg,cells:Array.from({length:d.cols*d.rows},(_,i)=>compose(d,f,i))});
  function addLayer(d,f,name="Layer"){const layers=d.frames[f].layers;require(layers.length<LIMIT.layers,"Layer limit");budget(d,d.cols*d.rows);layers.push(blankLayer(freshId(d),name,d.cols*d.rows));return layers.length-1}
  function duplicateFrame(d,f){
    require(d.frames.length<LIMIT.frames,"Frame limit");budget(d,d.cols*d.rows*d.frames[f].layers.length);
    const copy=clone(d.frames[f]);copy.id=freshId(d);d.frames.splice(f+1,0,copy);
    for(const l of copy.layers)l.id=freshId(d);
    return f+1;
  }
  const inside=(d,x,y)=>integer(x,0,d.cols-1)&&integer(y,0,d.rows-1);
  function write(d,f,l,x,y,value){
    const target=d.frames[f].layers[l];if(target.locked||!inside(d,x,y))return false;
    const i=y*d.cols+x;target.cells[i]=value===null?null:{...value};return true;
  }
  function line(x0,y0,x1,y1,fn){
    let dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1,e=dx+dy;
    while(true){fn(x0,y0);if(x0===x1&&y0===y1)break;const q=e*2;if(q>=dy){e+=dy;x0+=sx}if(q<=dx){e+=dx;y0+=sy}}
  }
  function noise(seed,x,y,k=0){
    let v=(seed^Math.imul(x+1,0x9e3779b1)^Math.imul(y+1,0x85ebca77)^Math.imul(k+1,0xc2b2ae3d))>>>0;
    v=Math.imul(v^(v>>>16),0x7feb352d);v=Math.imul(v^(v>>>15),0x846ca68b);return ((v^(v>>>16))>>>0)/4294967296;
  }
  const ramp=" .░▒▓█";
  function stamp(d,f,l,x,y,o,seen=new Set()){
    const r=Math.max(0,Math.min(16,Math.floor((o.size-1)/2))), density=Math.max(0,Math.min(1,o.density??1)),seed=o.seed|0;
    const mode=o.mode||"pencil",syms=o.symmetry?[false,true]:[false];
    for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){
      const dist=Math.hypot(dx,dy);if(dist>r+.25)continue;
      const a=x+dx,b=y+dy;if(!inside(d,a,b))continue;
      for(const mirrored of syms){
        const px=mirrored?d.cols-1-a:a,py=b,i=py*d.cols+px;if(seen.has(i))continue;
        seen.add(i);const n=noise(seed,px,py);
        if(n>=density||mode==="spray"&&n>=density*(1-dist/(r+1))||mode==="dither"&&(px+py)%2)continue;
        if(mode==="eraser"){write(d,f,l,px,py,null);continue}
        let ch=o.ch,fg=o.fg,bg=o.bg;
        if(mode==="density")ch=ramp[Math.min(ramp.length-1,Math.floor((1-dist/(r+1))*(ramp.length-1)+n))];
        if(mode==="pattern"){const p=[...(o.pattern||"░▒▓█")];ch=p[(px+py*3)%p.length]}
        if(mode==="gradient"){const p=o.palette||d.palette;fg=p[Math.floor(px/Math.max(1,d.cols-1)*(p.length-1))]}
        if(mode==="spray")ch=["·",".",":","*"][Math.floor(noise(seed,px,py,1)*4)];
        const old=d.frames[f].layers[l].cells[i]||{};
        const patch=o.channels==="background"?{bg}:o.channels==="foreground"?{ch,fg}:{ch,fg,bg};
        write(d,f,l,px,py,{...old,...patch});
      }
    }
  }
  function stroke(d,f,l,points,o){
    const seen=new Set();let last=null,step=0;
    for(const p of points){
      if(!inside(d,p[0],p[1]))continue;
      const visit=(x,y)=>{if(last&&last[0]===x&&last[1]===y)return;last=[x,y];if(step++%Math.max(1,o.spacing||1)===0)stamp(d,f,l,x,y,o,seen)};
      if(last)line(last[0],last[1],p[0],p[1],visit);else visit(...p);
    }
  }
  function fill(d,f,l,x,y,o,match="all"){
    if(!inside(d,x,y)||d.frames[f].layers[l].locked)return 0;
    const cells=d.frames[f].layers[l].cells,n=cells.length,w=d.cols,first=cells[y*w+x],keys=match==="glyph"?["ch"]:match==="color"?["fg","bg"]:["ch","fg","bg","font","bold","italic","underline"];
    const same=c=>c===null||first===null?c===first:keys.every(k=>c[k]===first[k]);
    const visited=new Uint8Array(n),q=[y*w+x];let count=0;visited[q[0]]=1;
    for(let head=0;head<q.length;head++){
      const i=q[head];if(!same(cells[i]))continue;
      const old=cells[i]||{},patch=o.channels==="background"?{bg:o.bg}:o.channels==="foreground"?{ch:o.ch,fg:o.fg}:{ch:o.ch,fg:o.fg,bg:o.bg};
      cells[i]={...old,...patch};count++;
      for(const j of [i%w?i-1:-1,i%w<w-1?i+1:-1,i-w,i+w])if(j>=0&&j<n&&!visited[j]){visited[j]=1;q.push(j)}
    }return count;
  }
  function region(d,f,l,rect,operation,dx=0,dy=0){
    const {x,y,w,h}=rect;require(integer(w,1,d.cols)&&integer(h,1,d.rows)&&inside(d,x,y)&&inside(d,x+w-1,y+h-1),"Invalid selection");
    const target=d.frames[f].layers[l];if(target.locked)return;
    const src=Array.from({length:h},(_,j)=>Array.from({length:w},(_,i)=>clone(target.cells[(y+j)*d.cols+x+i])));
    if(operation==="move"||operation==="clear")for(let j=0;j<h;j++)for(let i=0;i<w;i++)write(d,f,l,x+i,y+j,null);
    if(operation==="clear")return;
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      let a=i,b=j;if(operation==="flipH")a=w-1-i;if(operation==="flipV")b=h-1-j;
      write(d,f,l,x+a+dx,y+b+dy,src[j][i]);
    }
  }
  const hex=(r,g,b)=>"#"+[r,g,b].map(v=>v.toString(16).padStart(2,"0")).join("");
  const rgb=c=>/^#[a-f0-9]{6}$/i.test(c)?[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)):null;
  const ansi16=["#000000","#800000","#008000","#808000","#000080","#800080","#008080","#c0c0c0","#808080","#ff0000","#00ff00","#ffff00","#0000ff","#ff00ff","#00ffff","#ffffff"];
  function ansiExport(d,f=0){
    const p=flatten(d,f);let out="",previous="";
    for(let i=0;i<p.cells.length;i++){
      if(i&&i%p.cols===0)out+="\x1b[0m\n",previous="";
      const c=p.cells[i],a=rgb(c.fg),b=rgb(c.bg);require(a&&b,"ANSI requires six-digit RGB colours");
      const sig=[a,b,c.bold,c.italic,c.underline].join(";");if(sig!==previous){out+="\x1b[0;"+(c.bold?"1;":"")+(c.italic?"3;":"")+(c.underline?"4;":"")+"38;2;"+a.join(";")+";48;2;"+b.join(";")+"m";previous=sig}
      require([...c.ch].length===1&&glyph(c.ch),"ANSI requires one Unicode scalar per cell");out+=c.ch;
    }return out+"\x1b[0m";
  }
  function importText(s,ansi=false){
    require(typeof s==="string"&&s.length<=2*1024*1024,"Text exceeds limit");
    s=s.replace(/\r\n/g,"\n");const rows=[[]];let style=base();
    for(let i=0;i<s.length;){
      const cp=s.codePointAt(i),ch=String.fromCodePoint(cp);
      if(ch==="\x1b"&&ansi){
        const m=/^\x1b\[([0-9;]{0,80})m/.exec(s.slice(i,i+84));require(m,"Only bounded ANSI SGR sequences supported");
        const a=m[1]===""?[0]:m[1].split(";").map(v=>v===""?0:Number(v));
        for(let j=0;j<a.length;j++){
          const v=a[j];
          if(v===0)style=base();else if(v===1)style.bold=true;else if(v===3)style.italic=true;else if(v===4)style.underline=true;
          else if(v===22)style.bold=false;else if(v===23)style.italic=false;else if(v===24)style.underline=false;
          else if(v===39)style.fg="#ffffff";else if(v===49)style.bg="#000000";
          else if(v>=30&&v<=37)style.fg=ansi16[v-30];else if(v>=40&&v<=47)style.bg=ansi16[v-40];
          else if(v>=90&&v<=97)style.fg=ansi16[v-82];else if(v>=100&&v<=107)style.bg=ansi16[v-92];
          else if(v===38||v===48){
            const target=v===38?"fg":"bg",kind=a[++j];
            if(kind===2){const parts=a.slice(j+1,j+4);require(parts.length===3&&parts.every(n=>integer(n,0,255)),"Malformed RGB");style[target]=hex(...parts);j+=3}
            else if(kind===5){const n=a[++j];require(integer(n,0,255),"Malformed indexed colour");if(n<16)style[target]=ansi16[n];else if(n<232){const z=n-16,scale=[0,95,135,175,215,255];style[target]=hex(scale[Math.floor(z/36)],scale[Math.floor(z/6)%6],scale[z%6])}else style[target]=hex(...Array(3).fill(8+(n-232)*10))}
            else throw Error("Unsupported SGR colour mode");
          }else throw Error("Unsupported SGR parameter "+v);
        }i+=m[0].length;continue;
      }
      if(ch==="\n"){require(rows.length<LIMIT.height,"Too many rows");rows.push([])}
      else{require(glyph(ch),"Unsupported control character");const row=rows[rows.length-1];require(row.length<LIMIT.width,"Too many columns");row.push({...style,ch})}
      i+=ch.length;
    }
    if(rows.length>1&&!rows.at(-1).length)rows.pop();
    const d=make(Math.max(1,...rows.map(r=>r.length)),rows.length);
    d.frames[0].layers[0].cells=rows.flatMap(r=>Array.from({length:d.cols},(_,i)=>r[i]||base()));return d;
  }
  function nearest(value,palette){
    const a=rgb(value);if(!a)return value;
    const lin=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4};
    const p=a.map(lin);let best=value,score=Infinity;
    for(const c of palette){const b=rgb(c);if(!b)continue;const q=b.map(lin),s=q.reduce((n,v,i)=>n+[.2126,.7152,.0722][i]*(v-p[i])**2,0);if(s<score){score=s;best=c}}
    return best;
  }
  return {LIMIT,clone,make,base,cell,color,glyph,normalize,compose,flatten,addLayer,duplicateFrame,write,line,noise,stamp,stroke,fill,region,ansiExport,importText,nearest,budget};
}
