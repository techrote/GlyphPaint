export default function GlyphGallery(C){
  const catalog=[
    ["cathedral-of-signal","Cathedral of Signal","Gothic architecture, mirrored structural ink and stained-glass stipple"],
    ["night-meridian","Night Meridian","Mountain silhouettes, stars, moon and reflected water"],
    ["tidal-interference","Tidal Interference","Interlocking waves, palette gradients and density ramps"],
    ["spectral-mycelium","Spectral Mycelium","Branching recursive growth and seeded luminous deposition"],
    ["terminal-city","Terminal City","Layered skyline, window texture and neon signage"],
    ["braille-nebula","Braille Nebula","Braille density patterns and spectral dust"],
    ["orbital-loom","Orbital Loom","Six-frame orbital weave with persistent layer identities per frame"],
    ["neon-rain","Neon Rain","Six-frame animated rainfall and chromatic reflections"]
  ];
  function create(key){
    const index=catalog.findIndex(x=>x[0]===key);if(index<0)throw Error("Unknown example");
    const d=C.make(88,40);d.defaultBg="#080d19";d.paletteId="Spectral night";
    d.palette=["#080d19","#15243b","#34506d","#64748b","#b8d6e5","#f6ead7","#ffbc70","#f16b8e","#a88cff","#55e6d9","#279ba9","#4358a0"];
    const W=d.cols,H=d.rows;
    const put=(f,l,x,y,ch,fg,bg)=>C.write(d,f,l,x,y,bg===undefined?{ch,fg}:{ch,fg,bg});
    const brush=(f,l,points,ch,fg,extra={})=>C.stroke(d,f,l,points,{mode:"pencil",ch,fg,bg:d.defaultBg,channels:"foreground",density:1,spacing:1,size:1,seed:271,...extra});
    const rect=(f,l,x,y,w,h,c)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)put(f,l,i,j," ",c,c)};
    const title=(f,l,s,x=3,y=2)=>[...s].forEach((ch,i)=>put(f,l,x+i,y,ch,"#b8d6e5"));
    const layer=(name)=>C.addLayer(d,0,name);
    const stars=(f,l,seed)=>{for(let y=0;y<26;y++)for(let x=0;x<W;x++)if(C.noise(seed,x,y)>.973)put(f,l,x,y,["·","∙","✦"][Math.floor(C.noise(seed,x,y,1)*3)],d.palette[3+Math.floor(C.noise(seed,x,y,2)*3)])};
    if(index===0){
      const glass=layer("Stained glass"),structure=layer("Stonework"),ink=layer("Inscription");
      for(let y=5;y<36;y++)for(let x=9;x<79;x++){
        const u=Math.abs(x-43.5),v=y-21;
        if(u<15&&v> -Math.sqrt(Math.max(0,225-u*u))&&v<14||u>20&&u<31&&y>12&&y<35){
          const c=d.palette[6+Math.floor(C.noise(2,x,y)*6)];put(0,glass,x,y,["░","▒","▓","◆"][(x+2*y)%4],c,"#15243b");
        }
      }
      for(const x of [8,15,28,43,59,72,79]){brush(0,structure,[[x,35],[x,17]],"│","#b8d6e5");brush(0,structure,[[x-1,35],[x+1,35]],"═","#64748b")}
      for(let i=0;i<5;i++){const left=27-i,right=60+i,top=4-i;
        brush(0,structure,[[left,30],[left,15],[43,top]],"╱","#b8d6e5");
        brush(0,structure,[[right,30],[right,15],[43,top]],"╲","#64748b");
      }
      for(let r=2;r<9;r+=2)for(let j=0;j<80;j++){const a=j*Math.PI/40;put(0,structure,Math.round(43+Math.cos(a)*r*1.65),Math.round(17+Math.sin(a)*r),"○","#f6ead7")}
      brush(0,structure,[[7,36],[80,36]],"═","#b8d6e5");title(0,ink,"C A T H E D R A L   /   O F   S I G N A L",3,38);
    }else if(index===1){
      stars(0,0,17);const moon=layer("Moon"),terrain=layer("Mountain ridges"),lake=layer("Reflection"),ink=layer("Inscription");
      for(let y=3;y<16;y++)for(let x=48;x<75;x++){let q=Math.hypot((x-62)*.58,y-9);if(q<6.3&&Math.hypot((x-66)*.58,y-7)>5.8)put(0,moon,x,y,"▓","#f6ead7")}
      for(let z=0;z<3;z++)for(let x=0;x<W;x++){
        let ridge=Math.round(16+z*4+4*Math.sin(x*.11+z)+2*Math.sin(x*.27+z*3));
        for(let y=ridge;y<29;y++)put(0,terrain,x,y,y===ridge?"▲":z===2?"▓":"▒",d.palette[2+z],"#15243b");
      }
      for(let y=29;y<H-3;y++)for(let x=0;x<W;x++){
        if(C.noise(9,x,y)>.45){const bright=Math.exp(-((x-62)**2)/(70+20*(y-29)));put(0,lake,x,y,"─",bright>.55?"#f6ead7":d.palette[2+Math.floor(C.noise(9,x,y,2)*3)])}
      }
      title(0,ink,"N I G H T   M E R I D I A N",3,38);
    }else if(index===2){
      const interference=layer("Interference"),ink=layer("Wave contours");
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){
        const a=Math.sin(Math.hypot((x-16)*.55,y-18)*.63),b=Math.sin(Math.hypot((x-72)*.55,y-18)*.63);
        const v=(a+b+2)/4;put(0,0,x,y,[" ","·","░","▒","▓","█"][Math.min(5,Math.floor(v*6))],d.palette[8+Math.min(3,Math.floor(v*4))],"#080d19");
        if(Math.abs(a-b)<.065)put(0,interference,x,y,"·","#f6ead7");
      }
      for(let j=0;j<3;j++){const points=Array.from({length:W},(_,x)=>[x,Math.round(19+8*Math.sin(x*.10+j*2))]);brush(0,ink,points,"·","#ffbc70",{spacing:2})}
      rect(0,ink,2,36,38,3,"#080d19");title(0,ink,"T I D A L   I N T E R F E R E N C E",3,37);
    }else if(index===3){
      const branches=layer("Branching threads"),spores=layer("Luminous spores"),ink=layer("Inscription");
      for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(C.noise(66,x,y)>.83)put(0,0,x,y,"·","#34506d");
      function grow(x,y,a,len,depth,id){
        if(depth===0)return;
        const nx=Math.max(0,Math.min(W-1,Math.round(x+Math.cos(a)*len*1.8))),ny=Math.max(0,Math.min(H-4,Math.round(y+Math.sin(a)*len)));
        brush(0,branches,[[x,y],[nx,ny]],depth>3?"╱":"·",d.palette[6+depth%6],{size:depth>4?3:1});
        C.stamp(d,0,spores,nx,ny,{mode:"spray",size:7,density:.8,seed:id,fg:"#55e6d9",bg:d.defaultBg,ch:"·",channels:"foreground"});
        if(nx!==x||ny!==y){grow(nx,ny,a-.43-C.noise(id,x,y)*.3,len*.71,depth-1,id*3+1);grow(nx,ny,a+.42+C.noise(id,y,x)*.3,len*.72,depth-1,id*3+2)}
      }
      for(let i=0;i<5;i++)grow(15+i*14,35,-Math.PI/2+(i-2)*.14,12,6,i+1);
      title(0,ink,"S P E C T R A L   M Y C E L I U M",3,38);
    }else if(index===4||index===7){
      stars(0,0,77);const buildings=layer("Buildings"),windows=layer("Window lights"),foreground=layer("Street reflections"),rain=layer(index===7?"Rain":"Signage");
      for(let x=1;x<86;){
        const bw=6+Math.floor(C.noise(11,x,1)*7),bh=8+Math.floor(C.noise(11,x,2)*21);
        rect(0,buildings,x,33-bh,bw,bh,"#15243b");
        brush(0,buildings,[[x,33-bh],[Math.min(W-1,x+bw-1),33-bh]],"═","#64748b");
        for(let y=35-bh;y<32;y+=2)for(let k=x+1;k<x+bw-1;k+=2)if(C.noise(3,k,y)>.25)put(0,windows,k,y,"▪",C.noise(4,k,y)>.7?"#55e6d9":"#ffbc70");
        x+=bw+2;
      }
      for(let y=33;y<38;y++)for(let x=0;x<W;x++)if(C.noise(33,x,y)>.4)put(0,foreground,x,y,"─",d.palette[6+Math.floor(C.noise(31,x,y)*6)]);
      if(index===4){title(0,rain,"T E R M I N A L   C I T Y",3,38);title(0,rain,"[SYNTH] ",5,26);title(0,rain,"{VOLT}",59,22)}
      else{
        d.frames[0].duration=95;
        for(let f=1;f<6;f++)C.duplicateFrame(d,f-1);
        for(let f=0;f<6;f++){
          for(let j=0;j<130;j++){const x=Math.floor(C.noise(80,j,1)*W),y=(Math.floor(C.noise(80,j,2)*H)+f*3)%H;
            put(f,rain,x,y,"╎",j%4===0?"#a88cff":"#55e6d9");
          }
          title(f,rain,"N E O N   R A I N   /   0"+(f+1),3,38);
        }
      }
    }else if(index===5){
      const dust=layer("Braille stars"),ink=layer("Spectral core");
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){
        const a=(x-43.5)/40,b=(y-20)/18,angle=Math.atan2(b,a),r=Math.hypot(a,b),field=Math.exp(-r*r*3)*(0.5+0.5*Math.sin(angle*3+r*13));
        let bits=0;for(let k=0;k<8;k++)if(C.noise(82,x,y,k)<field*.93)bits|=1<<k;
        if(bits)put(0,dust,x,y,String.fromCodePoint(0x2800+bits),d.palette[6+Math.floor(Math.min(.999,field)*6)]);
        if(C.noise(73,x,y)>.987)put(0,ink,x,y,"✦","#f6ead7");
      }
      C.stamp(d,0,ink,44,20,{mode:"density",ch:"*",fg:"#f6ead7",bg:d.defaultBg,channels:"foreground",size:11,seed:7,density:.7});
      title(0,ink,"B R A I L L E   N E B U L A",3,38);
    }else{
      stars(0,0,41);const orbit=layer("Orbital weave"),core=layer("Core and inscription");
      d.frames[0].duration=120;for(let f=1;f<6;f++)C.duplicateFrame(d,f-1);
      for(let f=0;f<6;f++){
        for(let j=0;j<5;j++){
          const pts=[];for(let i=0;i<=180;i++){const a=i*Math.PI/90,b=a+f*Math.PI/9+j*Math.PI/5;
            pts.push([Math.round(43+35*Math.cos(a)*Math.cos(b*.5)),Math.round(19+15*Math.sin(a+j*.5))]);
          }
          brush(f,orbit,pts,["·","░","▒","▓","○"][j],d.palette[6+j],{spacing:1});
        }
        C.stamp(d,f,core,43,19,{mode:"density",ch:"*",fg:"#f6ead7",bg:d.defaultBg,channels:"foreground",size:9,density:1,seed:3});
        title(f,core,"O R B I T A L   L O O M   /   0"+(f+1),3,38);
      }
    }
    return C.normalize(d);
  }
  return {catalog,create};
}
