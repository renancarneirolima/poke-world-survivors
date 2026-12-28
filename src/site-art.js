// Os detalhes imóveis são pintados uma vez por estação e orientação.
// Apenas a luz, a fumaça e as inscrições mudam durante a partida.
const siteArt = (() => {
  const cache = new Map();
  const ink = '#282035', shade = '#24193155', deep = '#4d3948';
  function render(site, season, mirror, used) {
    const key = [site,season,mirror,used].join('/');
    if (cache.has(key)) return cache.get(key);
    const canvas = cv(224, 176), pieces = [];
    let g = canvas.getContext('2d');
    g.translate(112,110);
    const snow = season === 0, moss = season === 1;
    const [rock, face, top, edge, stain] = [
      ['#544e63','#766879','#aaa4b1','#f6fbff','#bdd3eb'],
      ['#414151','#65606a','#938885','#cbce87','#66843c'],
      ['#724451','#a66654','#d79669','#ffe3a1','#ce7343'],
      ['#433951','#625272','#97839b','#e6caae','#a490bc'],
    ][season];
    const b = (...args) => rect(g,...args);
    const pad = (...args) => pixoval(g,...args);
    const random = rng(2590 + season * 7 + mirror);
    const n = (max) => Math.floor(random() * max);
    const layer = (x,y,w,h,fn) => {
      const prev = g, art = cv(w,h);
      g = art.getContext('2d');
      g.translate(w / 2, h - 3);
      fn();
      pieces.push({ x,y,art });
      g = prev;
    };
    const patch = (x,y,rx,ry) => {
      pad(x,y,rx,ry,shade);
      pad(x,y-1,rx-3,ry-2,snow?'#b7bfd4':moss?'#bb935f':season===2?'#e1a36c':'#8b7391');
      for (let i=0;i<200;i++) {
        const a = (n(200)-100)/100, d = (n(200)-100)/100;
        if (a*a+d*d<1) b(x+rx*a,y+ry*d,1+n(4),1+n(2),i%3?'#2615382c':'#fff7ba55');
      }
    };
    const cap = (x,y,w) => {
      b(x,y,w,3,top);
      b(x+1,y,w-3,1,edge);
      if (season>1) return;
      for(let i=1;i<w-2;i+=2) {
        const len=n(4);
        b(x+i,y-1,2,len+2,stain);
        b(x+i,y-2,2,len+1,edge);
      }
    };
    const brick = (x,y,w,h) => {
      b(x+1,y,w-2,h,ink); b(x,y+2,w,h-3,ink);
      b(x+1,y+1,w-2,h-3,rock); b(x+1,y+1,w-5,h-4,face);
      b(x+2,y+2,2,h-6,top); b(x+4+n(Math.max(1,w-9)),y+3,2,1,rock);
      cap(x+1,y+1,w-2);
    };
    const plank = (x,y,w) => {
      b(x-1,y-1,w+2,5,ink); b(x,y,w,3,'#854235'); b(x+1,y,w-3,1,'#e09051');
      b(x+2,y+1,2,1,'#683636'); b(x+w-3,y+1,1,1,'#582638');
    };
    function log(x,y,w) {
      pad(x,y,w/2+3,4,shade);
      const left=x-w/2;
      plank(left,y-7,w); plank(left,y-4,w);
      b(left+4,y-6,w/2,1,'#f5bd68');
      b(left+6,y-4,3,3,deep);
      pad(left+w-1,y-4,4,4,ink); pad(left+w-1,y-4,3,2,'#ffb761');
      b(left+w-2,y-5,2,2,'#975036');
      if(snow) cap(left,y-9,w-1);
    }
    if (site === 'camp') {
      patch(-5,-5,71,37);
      log(18,-28,26); log(43,2,24);
      pad(-35,-23,33,9,shade);
      layer(-35,-22,72,48,()=>{
        // Laços e cavilhas ancoram os dois lados da lona.
        for(let i=0;i<27;i++) {
          b(-10-i*0.83,-33+i,2,2,deep);
          b(10+i*0.83,-33+i,2,2,deep);
        }
        for(const x of [-32,31]) { b(x,-10,2,9,ink); b(x-1,-10,4,2,'#ebae61'); }
        for(let i=0;i<34;i++) {
          const r = Math.floor(i*0.58);
          b(-r-10,i-33,r*2+20,2,ink);
          b(-r-9,i-33,r*2+18,1,'#a0392b');
          b(-r-8,i-33,14,1,i<30?'#da5226':'#f99134');
          b(4-r,i-33,r*2+2,1,'#ffa048');
          b(5-r,i-33,2,1,'#ffe07c');
          b(4+r,i-33,2,1,'#bf4328');
          if(i>11) {const d=Math.floor((i-10)*0.46); b(5-d,i-33,d*2,1,'#793039'); b(6-d,i-33,d*2-2,1,ink);}
        }
        b(-10,-35,17,2,ink); b(-9,-34,15,1,'#ffc673');
        if(snow)cap(-10,-36,18);
        b(4,-30,3,4,'#fff5a1');
      });
      pad(18,-5,17,8,shade);
      for(let i=0;i<12;i++) {
        const a=i*TAU/12;
        brick(15+13*Math.cos(a),-8+6*Math.sin(a),7,6);
      }
      plank(10,-8,15);plank(14,-6,12);
      // Mochila no ponto real de interação.
      pad(0,1,10,3,shade);
      b(-6,-12,12,14,ink); b(-8,-7,16,8,ink);
      b(-5,-11,10,11,used?'#685055':'#ac4c2f');
      b(-6,-6,12,2,'#f5c15e'); b(-2,-7,4,5,ink); b(-1,-6,2,3,'#ffd777');
      b(-4,-10,8,2,'#ea9452'); plank(-7,-14,14);
      for(const x of [-4,3]) b(x,-15,2,5,deep);
    } else if (site === 'ruins') {
      patch(0,0,82,56);
      for(let y=-47;y<48;y+=8) for(let x=-76;x<76;x+=14) {
        const a=x+((y+47)%16?0:7);
        if((a/74)**2+(y/48)**2>1||n(10)===0)continue;
        b(a-6,y-4,14,8,rock);b(a-6,y-4,13,7,face);b(a-6,y-4,12,1,top);
        b(a-4+n(7),y-1,3,1,rock);
      }
      for(let i=0;i<72;i++){
        const a=i*TAU/72;
        b(42*Math.cos(a),30*Math.sin(a),3,2,used?'#5ce4e8':top);
      }
      for(let i=0;i<9;i++){
        const a=Math.PI/2+0.55+(TAU-1.1)*i/6;
        const x=i===7?-88:i===8?90:Math.round(62*Math.cos(a));
        const y=i===7?-24:i===8?16:Math.round(46*Math.sin(a));
        const height=i===7?40:i===8?23:27+n(8);
        pad(x,y,14,5,shade);
        layer(x,y,30,54,()=>{
          brick(-10,-6,20,7);
          brick(-8,-height,16,height-3);
          if(i>6) {
            b(-3,-height+5,1,height-11,rock); b(1,-height+4,2,height-10,rock);
            brick(-11,-height-4,22,8);
          } else {
            const gem=used?'#80ffff':ink;
            b(-1,-height+5,2,height-12,gem);
            b(-5,-height+10,10,6,gem);b(-3,-height+9,6,8,gem);
            b(-3,-height+11,6,4,used?'#443466':top);
            b(-1,-height+12,2,2,used?'#cffffd':ink);
            b(i%2?-4:0,-height+6,5,2,gem);
            b(i%3?-4:0,-10,5,2,gem);
            if(i%2) b(3,-height+18,4,1,rock);
          }
        });
      }
      brick(-18,-4,36,11); brick(-15,-10,30,13); brick(-17,-12,34,7);
      b(-6,-4,12,2,used?'#65f6e8':rock);
    } else {
      // Frente de pedra com uma só abertura, alinhada à boca do túnel.
      pad(0,-6,55,15,shade);
      for(let i=0;i<5;i++) {
        const r=54-i*6;
        for(let x=-r;x<r;x+=17) brick(x,-12-i*10,Math.min(18,r-x+4),15);
      }
      b(-18,-26,36,28,ink);b(-14,-32,28,9,ink);
      for(const side of [-1,1]) {
        for(let i=0;i<3;i++)brick(side*22-6,-10-i*9,12,11);
        brick(side*16-6,-36,13,11);
        b(side*32-2,-23,4,24,ink);plank(side*32-6,-24,12);
        b(side*32-5,-20,10,12,ink); b(side*32-3,-18,6,8,used?rock:'#f68939');
        b(side*32-2,-17,4,5,used?face:'#fff093');
      }
      brick(-11,-41,22,12);plank(-17,-28,34);
      b(-13,-23,26,22,'#181630');
      for(let i=0;i<4;i++){const w=5+i*3;b(-w,-9+i*4,2*w,2,'#a47b63');}
      if(used) for(const [x,y,w] of [[-8,-21,16],[-15,-14,13],[-3,-12,17],[-18,-6,15],[-4,-5,13],[7,-7,11]]) brick(x,y,w,10);
    }
    const result={canvas,pieces};
    cache.set(key,result);
    return result;
  }
  function draw(g,o,actors,used) {
    const id = biomeAt(o.x,o.y).id, season=[0,2,1,1,3,0,2,2][id];
    const sign = o.site === 'tunnel' ? 1 : seed(o.x,o.y)<.5?-1:1;
    const {canvas,pieces} = render(o.site,season,sign,used);
    g.save();g.scale(sign,1);g.drawImage(canvas,-112,-110);
    for(const part of pieces) actors.push({type:'stonework', x:o.x+part.x*sign, y:o.y+part.y, art:part.art, sign});
    const t=clock;
    if(o.site==='camp') {
      glow(g,18,-14,27,1,.75);
      stamp(g,'flame',1,18,-15,24+2*Math.sin(t*9));
      for(let j=0;j<8;j++) {
        const f=(j/8+t*.63)%1, w=2+Math.floor(f*4);
        rect(g,17+f*8+Math.sin(j*4+t*5)*4,-19-34*f,w,w,f<.45?'#ffe27f':'#fff4dd50');
      }
    } else if(o.site==='tunnel' && !used) {
      for(const x of [-32,32])glow(g,x,-14,18,6,.62+.16*Math.sin(t*8+x));
    } else if(o.site==='ruins' && used) {
      for(let j=0;j<9;j++) {
        const f=(t*.46+j/9)%1;
        rect(g,Math.sin(j*8+t)*21,-5-26*f,2,2,'#9affea');
      }
    }
    if(o.site!=='tunnel'&&!used)stamp(g,'star',6,0,-19,7+2*Math.sin(t*5));
    g.restore();
  }
  function front(g,e) {
    g.save();g.translate(e.x,e.y);g.scale(e.sign,1);
    if(Math.abs(p.x-e.x)<e.art.width/2+5 && p.y<e.y && e.y-p.y<e.art.height)g.globalAlpha=.45;
    g.drawImage(e.art,-e.art.width/2,3-e.art.height);
    g.restore();
  }
  return {draw,front};
})();
