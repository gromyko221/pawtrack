/* The story: one collar, one continuous shot. Scrolling moves it through the poses below. */
const $=s=>document.querySelector(s),RU=document.documentElement.lang==="ru";
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,ramp=(v,a,b)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
const still=matchMedia("(prefers-reduced-motion:reduce)").matches;
const NAVY="#14213d",MILK="#fbf6ea";
const DOGS=[
  {name:RU?"Оскар":"Oscar",breed:RU?"Золотистый ретривер":"Golden retriever",photo:"oscar-kreslo.jpg",usual:[90,120],days:[98,112,95,118,104,92,115,108,99,104,66,60,65,61],
   motif:"diamond",cloth:"#c9252c",edge:MILK,thread:[MILK,"#f0ac2b",NAVY],bg:"#dd4f46",fg:"#fff8ec"},
  {name:RU?"Буран":"Buran",breed:RU?"Хаски":"Husky",tint:"#b9d3e4",usual:[110,140],days:[128,117,135,122,131,114,138,126,119,125,74,70,77,72],
   motif:"zigzag",cloth:NAVY,edge:"#7fb0cf",thread:[MILK,"#7fb0cf"],bg:"#93bbd6",fg:NAVY},
  {name:RU?"Арчи":"Archie",breed:RU?"Бигль":"Beagle",tint:"#cfe3c8",usual:[65,90],days:[72,81,68,88,77,70,84,79,66,80,48,44,47,45],
   motif:"squares",cloth:"#17664a",edge:MILK,thread:["#f0ac2b",MILK],bg:"#4f9f7d",fg:"#fdf7e6"},
  {name:RU?"Борис":"Boris",breed:RU?"Мопс":"Pug",tint:"#f3cfd0",usual:[30,45],days:[36,41,33,44,38,31,42,37,35,40,22,20,24,21],
   motif:"blocks",cloth:"#e79a9f",edge:"#c9252c",thread:[NAVY,"#c9252c"],bg:"#f3c9c8",fg:NAVY},
  {name:RU?"Тито":"Tito",breed:RU?"Чихуахуа":"Chihuahua",tint:"#f6dc9a",usual:[35,55],days:[44,52,39,48,41,53,37,46,50,42,27,24,28,25],
   motif:"dots",cloth:"#eaa524",edge:NAVY,thread:["#c9252c",NAVY],bg:"#f7cd66",fg:NAVY}];
const WD=RU?["Пн","Вт","Ср","Чт","Пт","Сб","Вс"]:["Mon","Tue","Wed","Thu","Fri","Sat","Sun"],MIN=RU?"мин":"min";

/* ---------- things that do not need 3D ---------- */
const app=BiotrekApp($("#phone"),{dog:DOGS[0]});
$("#pick").insertAdjacentHTML("beforeend",DOGS.map(d=>`<button type="button"><canvas width="240" height="84" aria-hidden="true"></canvas>${d.name}</button>`).join(""));
const chips=[...document.querySelectorAll("#pick button")];
chips.forEach((b,i)=>{const g=b.firstChild.getContext("2d"),c=84/ROWS;for(let x=0;x*c<240;x++)for(let y=0;y<ROWS;y++){g.fillStyle=dogStitch(DOGS[i],x+P,y);g.fillRect(x*c,y*c,c+.5,c+.5)}});
$("#days").innerHTML=Array.from({length:DAYS},(_,i)=>`<li><b>${WD[i%7]}</b><span></span></li>`).join("");
const labels=[...$("#days").children],stage=$("#stage"),run=$("#run"),tags=[...document.querySelectorAll(".tag")];
function flat(){
  const pad=$("#research .in").getBoundingClientRect().left;
  document.querySelectorAll("[data-woven]").forEach(cv=>{const [bg,ink,edge]=cv.dataset.threads.split(" ");weaveText(cv,cv.dataset.woven,bg,ink,edge,pad)});
  document.querySelectorAll("[data-breed]").forEach(cv=>{const d=DOGS[cv.dataset.breed],full=cv.parentElement.clientWidth;cv.style.width=cv.dataset.max/120*100+"%";
    const c=(innerWidth<=760?34:52)/ROWS,cols=Math.round(full*cv.dataset.max/120/c);weave(cv,cols,ROWS,d.cloth,(x,y)=>{const e=Math.min(y,ROWS-1-y);return x%P>=0&&e<5?dogStitch(d,x,y):(k=>k<0?d.cloth:d.thread[k])(MOTIFS[d.motif](Math.abs(x%P-12),y-17.5,.86))})});
}
document.fonts.load("600 32px Jost",RU?"года":"years").then(flat);
let rz;addEventListener("resize",()=>{clearTimeout(rz);rz=setTimeout(flat,150)});

/* Menu links. Near targets scroll. Far ones cut straight there, so the 3D story is not played through on the way. */
document.addEventListener("click",e=>{
  const a=e.target.closest('a[href^="#"]'),to=a&&$(a.getAttribute("href"));if(!to)return;
  e.preventDefault();history.pushState(null,"",a.hash);
  const far=Math.abs(to.getBoundingClientRect().top)>innerHeight*2,jump=()=>to.scrollIntoView({behavior:"instant"});
  if(still)jump();else if(!far)to.scrollIntoView({behavior:"smooth"});else if(document.startViewTransition)document.startViewTransition(jump);else jump();
});

/* ---------- the collar ---------- */
const canGL=(()=>{try{return !!document.createElement("canvas").getContext("webgl2")}catch{return false}})();
const noGL=()=>{document.body.classList.add("nogl");chips.forEach((b,i)=>b.onclick=()=>theme(i))};
function theme(i){const d=DOGS[i];chips.forEach((b,n)=>b.setAttribute("aria-pressed",n===i));app({dog:d,view:"today",upto:10});
  labels.forEach((l,k)=>{l.lastChild.textContent=d.days[k];l.classList.toggle("low",d.days[k]<d.usual[0])});
  document.querySelectorAll("[data-name]").forEach(e=>e.textContent=d.name);stage.style.setProperty("--bg",d.bg);stage.style.setProperty("--fg",d.fg)}
theme(0);

if(!canGL)noGL();
else Promise.all([Collar3D(),document.fonts.load("600 40px Geologica").catch(()=>{})]).then(([K])=>{
  const {T}=K,st=K.studio($("#c")),sn=K.sensor(),band=K.strap(LENGTH,WIDTH,COLS,ROWS);
  const rig=new T.Group(),spin=new T.Group(),inner=new T.Group();st.scene.add(rig);rig.add(spin);spin.add(inner);inner.add(sn.group,band.group);
  const floor=K.shade(15,15),under=K.shade(36,6);floor.rotation.x=-Math.PI/2;floor.position.y=-WIDTH/2-.25;rig.add(floor);inner.add(under);under.position.set(-LENGTH/2+2,-.55,-1.1);
  const HALF=-LENGTH/2,R0=LENGTH/(2*Math.PI),cloths=[];
  const cloth=i=>cloths[i]??=band.cloth((x,y)=>dogStitch(DOGS[i],x,y));

  /* poses: p in screens scrolled. x, y: position; d: camera distance; bend, slide: strap; ex: how far apart. */
  const pose=(p,yaw,pitch,roll,x,y,d,bend,zc,slide,ex)=>({p,yaw,pitch,roll,x,y,d,bend,zc,slide,ex});
  const poses=()=>{const small=innerWidth<=760,END=-LENGTH+2.1;return small?[
      pose(0,-.55,.32,-.09,0,.3,50,1/R0,R0,HALF,0),pose(.15,-.55,.32,-.09,0,.3,50,1/R0,R0,HALF,0),
      pose(1.1,-.3,-.1,.05,0,-.6,27,1/16,0,-.9,0),pose(2.0,-.62,-.5,-.2,0,-.5,43,1/16,0,-.9,1),pose(2.8,-.56,-.5,-.2,0,-.5,43,1/16,0,-.9,1),
      pose(3.7,0,-.1,0,21.5,-1,64,0,0,END,0),pose(4.6,0,-.1,0,5.6,-1,64,0,0,END,0),
      pose(5.3,.1,-.12,-.1,4.2,-3.4,46,0,0,END,0),pose(7,.1,-.12,-.1,4.2,-3.4,46,0,0,END,0)]:[
      pose(0,-.55,.3,-.09,-2.55,-1.35,35,1/R0,R0,HALF,0),pose(.15,-.55,.3,-.09,-2.55,-1.35,35,1/R0,R0,HALF,0),
      pose(1.1,-.42,-.02,.04,0,-.35,16.5,1/16,0,-.9,0),pose(2.0,-.98,.36,0,.1,-.35,18.8,1/16,0,-.9,1),pose(2.8,-.9,.36,0,.1,-.35,18.8,1/16,0,-.9,1),
      pose(3.6,0,-.12,0,12.55,-2.7,50,0,0,END,0),pose(4.5,0,-.12,0,12.55,-2.7,50,0,0,END,0),
      pose(5.2,.16,-.16,-.07,1.6,-1.7,25,0,0,END,0),pose(7,.16,-.16,-.07,1.6,-1.7,25,0,0,END,0)]};
  let list=poses(),turn=0,goal=0,drag=null,reveal=0,anim=0,cur=-1,phase="";
  const mixPose=p=>{let i=1;while(i<list.length-1&&p>list[i].p)i++;const a=list[i-1],b=list[i],t=ramp(p,a.p,b.p),o={};for(const k in a)o[k]=lerp(a[k],b[k],t);return o};
  const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mixC=(a,b,t)=>a.map((v,i)=>Math.round(lerp(v,b[i],t)));
  const night=[12,13,15],paper=rgb(MILK),v=new T.Vector3();
  let page=rgb(DOGS[0].bg),sway=0;

  function draw(){
    const W=innerWidth,H=stage.clientHeight,small=W<=760,p=clamp((scrollY-run.offsetTop)/H,0,6.4),o=mixPose(p),hero=1-ramp(p,.15,.8);
    const dark=ramp(p,.4,.85)*(1-ramp(p,2.95,3.3)),light=ramp(p,2.95,3.3);
    stage.style.backgroundColor=`rgb(${mixC(mixC(page,night,ramp(p,.4,.85)),paper,light)})`;
    /* scene */
    st.camera.position.set(0,0,o.d);
    const fitX=small?1:clamp((W/H)/1.6,.8,1.15);
    rig.position.set(o.x*(p<1?fitX:1),o.y,0);rig.rotation.set(o.pitch,0,o.roll);spin.rotation.y=o.yaw+(turn+sway)*hero;inner.position.z=o.zc;
    band.shape(o.bend,o.slide);band.group.position.z=-o.ex*2.2;sn.explode(o.ex);
    st.scene.environmentIntensity=lerp(lerp(.95,1.75,dark),1.05,light);st.key.intensity=lerp(1.9,1.3,dark);
    floor.material.opacity=hero*.8;under.material.opacity=light*.4;under.visible=light>.01;floor.visible=hero>.01;
    st.renderer.render(st.scene,st.camera);
    /* text */
    const show=(s,a)=>{const e=$(s);e.style.opacity=a;e.style.visibility=a<.02?"hidden":"visible"};
    show("#s-hero",1-ramp(p,.1,.4));show("#s-parts",ramp(p,.75,1.05)*(1-ramp(p,2.75,3.0)));show("#s-chart",ramp(p,3.1,3.4)*(1-ramp(p,4.5,4.75)));show("#s-alert",ramp(p,4.85,5.1)*(1-ramp(p,5.55,5.7)));show("#s-vet",ramp(p,5.7,5.9));
        /* phone: here at the start, away for the hardware, back for the message */
    const gone=ramp(p,.12,.7)*(1-ramp(p,4.6,5.15)),ph=$("#phone");ph.style.transform=`translateY(${gone*H*1.15}px)`;ph.style.visibility=gone>.98?"hidden":"visible";
    if(small)ph.style.opacity=p<4.4?0:1;
    const now=p<2?"today":p<5.6?"lock":"vet";if(now!==phase){phase=now;app({view:now,upto:now==="today"?10:14})}
    /* the "3D concept" note keeps next to the sensor */
    const note=$(".concept"),nh=note.offsetHeight,nw=note.offsetWidth;
    if(small){
      let y=lerp(H-188-nh,H*.8,ramp(p,.3,1));y=lerp(y,H*.69,ramp(p,2.95,3.4));y=lerp(y,ph.offsetTop-nh-16,ramp(p,4.5,5));
      note.style.bottom=H-nh-y+"px";
    }else{
      const side=ramp(p,2.95,3.6),pad=$("#s-hero nav").offsetLeft;                       /* left of it at first, then above it */
      sn.group.localToWorld(v.set(0,1.75,0)).project(st.camera);
      note.style.left=lerp(pad,Math.min(W-pad-nw,(v.x+1)/2*W-nw/2),side)+"px";note.style.bottom=lerp(138,H-(1-v.y)/2*H+16,side)+"px";
    }
    /* labels on the parts */
    tags.forEach((t,i)=>{
      const k=t.dataset.part,a=ramp(p,1.75+i*.08,2.0+i*.08)*(1-ramp(p,2.75,2.95));t.style.opacity=a;if(a<.01)return;
      sn.parts[k].localToWorld(v.copy(sn.anchors[k])).project(st.camera);
      const x=(v.x+1)/2*W,y=(1-v.y)/2*H,up=i%2===0,tw=t.offsetWidth,th=t.offsetHeight,line=t.querySelector("i");
      const edge=up?(small?(i?.35:.31):(i?.215:.4))*H:(small?.7:.83)*H+(i>2?(small?34:-70):0),ly=up?edge-th:edge,lx=clamp(x-14,16,W-tw-16);
      t.style.transform=`translate(${lx}px,${ly}px)`;line.style.cssText=up?`left:${x-lx}px;top:${th+8}px;height:${Math.max(0,y-edge-8)}px`:`left:${x-lx}px;bottom:${th+8}px;height:${Math.max(0,edge-y-8)}px`;line.className=up?"dn":"up";
    });
    /* days under the flat strap */
    const la=ramp(p,3.5,3.75)*(1-ramp(p,small?4.7:4.5,small?4.95:4.7));$("#days").style.opacity=la;
    if(la>.01)labels.forEach((l,i)=>{inner.localToWorld(v.copy(band.point(o.slide+(i+.5)*DAY,o.bend,-WIDTH/2-.35))).project(st.camera);l.style.transform=`translate(${(v.x+1)/2*W}px,${(1-v.y)/2*H}px) translateX(-50%)`});
  }

  /* one loop, awake only while something moves */
  let raf=0,last=0,inView=true;
  const loop=t=>{const dt=Math.min(50,t-last);last=t;raf=0;let busy=false;
    if(Math.abs(goal-turn)>.001){turn+=(goal-turn)*.1;busy=true}
    if(reveal<1.05){reveal=Math.min(1.05,reveal+dt/1250);band.uni.reveal.value=1-Math.pow(1-Math.min(1,reveal),1.6)+(reveal>1?.05:0);const b=rgb(DOGS[cur].bg);page=page.map((c,i)=>lerp(c,b[i],.09));busy=true}else page=rgb(DOGS[cur].bg);
    if(!still&&inView&&scrollY<innerHeight*.8&&!drag){sway=Math.sin(t/2600)*.09;busy=true}
    draw();if(busy&&!raf)raf=requestAnimationFrame(loop)};
  const wake=()=>{if(!raf){last=performance.now();raf=requestAnimationFrame(loop)}};
  function choose(i){if(i===cur)return;
    if(cur>=0)band.m.map=cloth(cur);cur=i;band.uni.mapB.value=cloth(i);reveal=still?1.05:0;band.uni.reveal.value=still?1.05:0;theme(i);if(!still)goal+=(goal>.2?-1:1)*.35;wake()}
  band.m.map=band.cloth((x,y)=>y===1||y===ROWS-2?"#d8cfb8":"#efe7d3");           /* undyed strap before the first weave */
  chips.forEach((b,i)=>b.onclick=()=>choose(i));
  const c=$("#c");c.onpointerdown=e=>{if(scrollY<innerHeight*.5){drag=[e.clientX,goal];c.setPointerCapture(e.pointerId)}};c.onpointermove=e=>{if(drag){goal=drag[1]+(e.clientX-drag[0])*.008;wake()}};c.onpointerup=c.onpointercancel=()=>{drag=null;wake()};
  new IntersectionObserver(e=>{inView=e[0].isIntersecting;if(inView)wake()}).observe(stage);
  addEventListener("scroll",()=>{if(inView)wake()},{passive:true});addEventListener("resize",()=>{list=poses();st.size();wake()});
  choose(0);document.body.classList.add("ready");
}).catch(e=>{console.error(e);noGL()});
