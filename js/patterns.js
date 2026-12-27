/* Woven ornaments. One day is a cell of P x ROWS stitches; the ornament grows with that day's minutes. */
const P=25,ROWS=36,DAYS=14,COLS=P*(DAYS+2);          /* two plain days at the end, under the sensor */
const LENGTH=28.9,WIDTH=LENGTH*ROWS/COLS,DAY=LENGTH/(DAYS+2);

/* Each motif gets the distance from the middle of the day and a size of 0..1. It returns a thread index or -1. */
const MOTIFS={
  diamond(dx,dy,s){const q=(dx/12.5+Math.abs(dy)/13)/s;return q<=.2?-1:q<=.42?1:q<=.58?2:q<=.72?-1:q<=1?0:-1},
  zigzag(dx,dy,s){if(Math.abs(dy)>13*s)return -1;const d=((dy+dx*.8)%9+9)%9;return d<2.6?0:d>=4.4&&d<6?1:-1},
  squares(dx,dy,s){const m=Math.max(dx,Math.abs(dy)*.9)/(11.6*s);return m>.76&&m<=1?0:dx+Math.abs(dy)<6*s?1:-1},
  blocks(dx,dy,s){const k=Math.round(dy/8)*8;return Math.abs(k)<=8&&Math.abs(dy-k)<=2.5&&dx<=11.500*s?((dx+Math.abs(dy))%4<2?0:1):-1},
  dots(dx,dy,s){const cx=Math.round(dx/8)*8,cy=Math.round(dy/8)*8;if(Math.abs(cx)>8||Math.abs(cy)>8||(cx+Math.abs(cy))/17>s)return -1;const d=Math.abs(dx-cx)+Math.abs(dy-cy);return d<1.6?1:d<=3.9?0:-1}
};
const dogSize=(d,i)=>i<0||i>=DAYS?0:Math.max(.27,Math.min(1.03,(d.days[i]/d.usual[1]-.28)/.68));
/* color of one stitch on a dog's strap */
function dogStitch(d,x,y){
  const e=Math.min(y,ROWS-1-y);if(e===1)return d.edge;if(e===3)return x%4<2?d.thread[1]:d.cloth;if(e<5)return d.cloth;
  const i=Math.floor(x/P),dx=Math.abs(x%P-(P-1)/2),dy=y-(ROWS-1)/2,s=dogSize(d,i);
  if(s){const k=MOTIFS[d.motif](dx,dy,s);if(k>=0)return d.thread[k]}
  if(d.motif==="diamond"){                                                     /* triangles between two usual days */
    const b=Math.round((x+.5)/P);
    if(Math.max(dogSize(d,b-1),dogSize(d,b))>.6){const t=Math.abs(x+.5-b*P)/12.5+(13-Math.min(13,Math.abs(dy)))/13;if(t<=.34)return d.thread[1];if(t<=.5)return d.thread[2]}
  }
  return d.cloth;
}

/* Flat weaving on a normal canvas, for everything outside the 3D scene */
function weave(cv,cols,rows,bg,at){
  const w=cv.clientWidth,c=w/cols,h=c*rows,d=Math.min(2,devicePixelRatio||1);
  cv.width=w*d;cv.height=h*d;cv.style.height=h+"px";const g=cv.getContext("2d");g.scale(d,d);
  g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle="rgba(8,10,25,.5)";g.fillRect(0,0,w,h);g.lineCap="round";
  for(let x=0;x<cols;x++)for(let y=0;y<rows;y++){const l=x%2?1:-1,cx=(x+.5)*c,cy=(y+.5)*c,n=(((x*73856093)^(y*19349663))>>>0)%100/100;
    const st=(o,lw,s)=>{g.strokeStyle=s;g.lineWidth=lw;g.beginPath();g.moveTo(cx-c*.24*l+o,cy-c*.3);g.lineTo(cx+c*.24*l+o,cy+c*.3);g.stroke()};
    st(0,c*.72,at(x,y));if(n>.6)st(0,c*.72,`rgba(0,0,0,${(n-.6)*.28})`);if(c>3)st(-c*.1,c*.16,"rgba(255,255,255,.2)")}
  const s=g.createLinearGradient(0,0,0,h);s.addColorStop(0,"rgba(0,0,0,.26)");s.addColorStop(.08,"rgba(0,0,0,0)");s.addColorStop(.92,"rgba(0,0,0,0)");s.addColorStop(1,"rgba(0,0,0,.32)");g.fillStyle=s;g.fillRect(0,0,w,h);
}
/* Words woven into a strap: the text is drawn tiny, then every pixel becomes a stitch */
function weaveText(cv,text,bg,ink,edge,left){
  const rows=40,w=cv.clientWidth,c=document.createElement("canvas"),g=c.getContext("2d",{willReadFrequently:true}),font="600 30px Jost";
  g.font=font;const fit=Math.ceil((g.measureText(text).width+3)/(1-2*left/w));                 /* enough stitches for the whole text */
  const cols=Math.max(fit,Math.round(w/Math.max(4.6,w/300)));c.width=cols;c.height=rows;g.font=font;g.textBaseline="alphabetic";g.fillText(text,Math.round(left/w*cols),29);
  const px=g.getImageData(0,0,cols,rows).data;
  weave(cv,cols,rows,bg,(x,y)=>{const e=Math.min(y,rows-1-y);if(e===1)return edge;if(e===3)return x%4<2?edge:bg;return px[(y*cols+x)*4+3]>120?ink:bg});
}
