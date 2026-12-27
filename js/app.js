/* The Biotrek app as a clickable mock. Drawn at 390 x 844 and scaled to fit its element.
   BiotrekApp(el, {dog, view, upto}) returns set({...}).
   view: lock | today | history | vet | dog.  upto: how many days of data exist.
   Today: a knitted collar where one lap is 24 hours. It is tall where the dog moved. Drag it to travel through the day.
   History: a tower with one ring per day. A wide ring is a day with a lot of moving.
   Needs patterns.js (MOTIFS, dogStitch, weave) and collar3d.js (light, fabric). Without 3D it shows bars. */
(()=>{
/* screen color and ink for each strap, so that the strap stands out */
const SKIN={diamond:["#bcd6e6","#14213d"],zigzag:["#f4c65a","#14213d"],squares:["#f6cfcb","#143a2c"],blocks:["#1d5f49","#fbf6ea"],dots:["#9cc4dc","#14213d"]};
const css=`
.bt-phone{position:relative;aspect-ratio:414/868;border-radius:14.6%/7%;background:#0b0c0e;box-shadow:0 0 0 1px #45484d inset,0 0 0 1.5px #1c1e21,0 40px 80px -24px rgba(0,0,0,.42),0 12px 26px -10px rgba(0,0,0,.28)}
.bt{position:absolute;left:2.9%;top:1.4%;width:390px;height:844px;transform-origin:0 0;border-radius:49px;overflow:hidden;background:var(--sk);color:var(--ik);font:400 19px/1.3 Jost,Futura,sans-serif;-webkit-font-smoothing:antialiased;text-align:left;user-select:none;-webkit-user-select:none;transition:background .5s,color .3s}
.bt *{box-sizing:border-box;margin:0;padding:0;font-family:inherit}
.bt button{border:0;background:none;color:inherit;font:inherit;cursor:pointer;text-align:left}
.bt :focus-visible{outline:3px solid currentColor;outline-offset:2px;border-radius:8px}
.bt .g3{position:absolute;left:0;width:390px;touch-action:pan-y;cursor:grab;opacity:0;transition:opacity .25s}.bt .g3.on{opacity:1}.bt .g3:focus-visible{outline-offset:-8px}.bt .g3:active{cursor:grabbing}
.bt .ui{position:absolute;inset:0;pointer-events:none}.bt .ui button{pointer-events:auto}
.bt .isl{position:absolute;z-index:5;left:133px;top:11px;width:124px;height:36px;border-radius:20px;background:#000}
.bt .st{position:absolute;z-index:4;inset:0 0 auto;height:54px;padding:17px 30px 0 42px;display:flex;justify-content:space-between;font:600 16px/1.3 -apple-system,system-ui,Roboto,sans-serif}.bt .st svg{height:13px;margin-top:4px}
.bt .hd{position:absolute;left:24px;right:24px;top:64px;height:44px;display:flex;align-items:center;justify-content:space-between;font-size:26px;font-weight:500;letter-spacing:-.02em}
.bt .av{width:44px;height:44px;border-radius:50%;display:grid!important;place-items:center;font-size:19px!important;font-weight:600!important;color:#14213d!important}
.bt .num{position:absolute;left:20px;top:112px;font-size:128px;font-weight:500;line-height:.86;letter-spacing:-.06em;font-variant-numeric:lining-nums;white-space:nowrap}.bt .num span{font-size:26px;letter-spacing:-.02em;margin-left:10px}
.bt .say{position:absolute;left:24px;right:24px;top:230px;font-size:23px;line-height:1.18;letter-spacing:-.01em}
.bt .rd{position:absolute;left:14px;right:14px;top:626px;display:flex;align-items:center;justify-content:space-between;text-align:center}
.bt .rd>div{width:250px}.bt .rd b{display:block;font-size:34px;font-weight:500;line-height:1.05;letter-spacing:-.03em;font-variant-numeric:tabular-nums}.bt .rd p{line-height:1.25;white-space:nowrap}
.bt .rd button{width:48px;height:60px;display:grid;place-items:center}.bt .rd svg{width:26px}
.bt .pin{position:absolute;left:194px;top:596px;width:2px;height:24px;background:currentColor}
.bt .go{display:block;text-align:center!important;border-radius:14px;padding:13px 16px 15px!important;font-weight:500!important;font-size:21px!important;line-height:1.1!important;background:var(--ik)!important;color:var(--sk)!important}
.bt .quiet .go{position:absolute;left:24px;right:24px;top:704px;width:342px}
.bt .dy{position:absolute;right:14px;width:44px;height:27px;margin-top:-13px;text-align:right!important;padding-right:8px!important;font-size:17px!important;line-height:27px!important;opacity:.62}.bt .dy.on{opacity:1;font-weight:600!important}.bt .dy.on::before{content:"";position:absolute;right:48px;top:13px;width:10px;height:2px;background:currentColor}
.bt .cap{position:absolute;left:24px;right:24px;top:696px}
.bt .quiet .pin{top:586px}.bt .quiet .rd{top:612px}
.bt .tb{position:absolute;inset:auto 0 0;height:86px;padding:8px 14px 0;display:flex}
.bt .tb button{flex:1;text-align:center;font-size:14px;line-height:1.1;height:50px;opacity:.62}.bt .tb svg{display:block;width:26px;margin:0 auto 3px}.bt .tb .on{opacity:1;font-weight:600}
.bt .hm{position:absolute;left:128px;bottom:8px;width:134px;height:5px;border-radius:3px;background:currentColor}
.bt .bars{position:absolute;left:24px;right:24px;top:330px;height:250px;display:flex;align-items:flex-end;gap:3px}.bt .bars i,.bt .bars button{flex:1;min-height:4px;border-radius:3px 3px 0 0;background:var(--cl)}.bt .bars .on{outline:2px solid currentColor;outline-offset:2px}
.bt .doc{position:absolute;left:16px;right:16px;top:122px;background:#fff;color:#17191b;border-radius:6px;padding:22px 20px 18px;box-shadow:0 18px 34px -14px rgba(10,20,40,.4)}
.bt .doc .pc{font-size:104px;font-weight:500;line-height:.88;letter-spacing:-.06em;margin:16px 0 6px -4px}
.bt .doc .ch{position:relative;display:flex;gap:4px;align-items:flex-end;height:150px;margin:22px 0 6px}.bt .doc .ch u{position:absolute;left:0;right:0;background:#e9e7df}.bt .doc .ch i{position:relative;flex:1;background:var(--cl)}.bt .doc .ch i.l{background:#17191b}
.bt .ax{display:flex;gap:4px;font-size:14px;text-align:center}.bt .ax span{flex:1}
.bt .rw{display:flex;justify-content:space-between;gap:12px;border-top:1px solid #17191b2e;padding:9px 0}.bt .rw b{font-weight:600;white-space:nowrap}.bt .doc small{font-size:14px;display:block;padding-top:4px;color:#5b5f64}
.bt .pr{position:absolute;left:0;right:0;top:0;height:330px}.bt .pr canvas{position:absolute;left:0;bottom:-34px;width:390px}
.bt .fx{position:absolute;left:24px;right:24px;top:390px}.bt .fx h4{font-size:64px;font-weight:500;letter-spacing:-.05em;line-height:.95}.bt .fx h4+p{margin:6px 0 20px}.bt .fx .rw{border-color:color-mix(in srgb,currentColor 30%,transparent);padding:11px 0}
.bt .lk{position:absolute;inset:0;background:#4c4a42 url(oscar.jpg) 84% 0/auto 100%;color:#fff}
.bt .lk::before{content:"";position:absolute;inset:0;background:linear-gradient(rgba(20,16,10,.5),rgba(20,16,10,.06) 36%,rgba(20,16,10,.35))}
.bt .lk>div{position:relative;text-align:center;padding-top:80px;font-size:21px;font-weight:500}.bt .lk time{display:block;font-size:98px;font-weight:500;line-height:1;letter-spacing:-.04em}
.bt .nt{position:absolute;left:12px;right:12px;bottom:112px;background:rgba(251,249,244,.95)!important;color:#17191b!important;border-radius:24px;padding:14px!important;display:flex!important;gap:12px;align-items:center;font-size:17px!important;line-height:1.25!important}
.bt .nt svg{flex:none;width:42px}.bt .nt b{display:flex;justify-content:space-between;font-weight:600}.bt .nt small{font-weight:400;font-size:14px;color:#5b5f64}
`;
document.head.append(Object.assign(document.createElement("style"),{textContent:css}));
const ic=(d,o="")=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" ${o}>${d}</svg>`;
const I={today:ic('<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8"/>'),
 history:ic('<path d="M5 20v-7M12 20V4M19 20v-11"/>'),vet:ic('<path d="M6 3h8l4 4v14H6zM14 3v4h4M12 11v6M9 14h6"/>'),
 dog:ic('<path d="M7 9c0-3 2-5 5-5s5 2 5 5v5a5 5 0 0 1-10 0zM7 6 4 7l-.5 6L7 12M17 6l3 1 .5 6-3.500-1M10 10v.01M14 10v.01M11 14h2l-1 1.200z"/>'),
 walk:ic('<path d="M4 17c3 0 3-10 8-10s5 10 8 10"/><path d="M4 21h16"/>','style="color:#2f7a4d"'),play:ic('<circle cx="12" cy="12" r="8"/><path d="M5 8c5 1 8 5 8 12M19 8c-4 1-7 0-9-3.500"/>','style="color:#2f7a4d"'),
 bat:'<svg viewBox="0 0 74 13" fill="currentColor"><rect x="0" y="8" width="3" height="5" rx="1"/><rect x="5" y="5.500" width="3" height="7.500" rx="1"/><rect x="10" y="3" width="3" height="10" rx="1"/><rect x="15" y="0" width="3" height="13" rx="1"/><path d="M31 2.500c3 0 5.600 1.200 7.400 3l1.300-1.400A12.500 12.500 0 0 0 31 .6a12.500 12.500 0 0 0-8.700 3.500l1.300 1.400A10.500 10.500 0 0 1 31 2.500zm0 4.200c1.700 0 3.200.7 4.300 1.700l1.300-1.400A8.200 8.200 0 0 0 31 4.800 8.200 8.200 0 0 0 25.400 7l1.300 1.400A6.200 6.200 0 0 1 31 6.700zm0 3.800L28.400 11.100 31 13l2.600-1.900z"/><rect x="46.500" y=".5" width="23" height="12" rx="3.500" fill="none" stroke="currentColor" opacity=".45"/><rect x="48" y="2" width="17" height="9" rx="2.200"/><rect x="71" y="4" width="2" height="5" rx="1" opacity=".5"/></svg>'};
const logo='<svg viewBox="0 0 42 42"><rect width="42" height="42" rx="10" fill="#c9252c"/><rect x="0" y="16" width="42" height="10" fill="#a4191f"/><rect x="12" y="10" width="18" height="22" rx="5" fill="#131416"/><circle cx="25.500" cy="27.500" r="1.500" fill="#7ee29a"/></svg>';

const ru=document.documentElement.lang==="ru";
const S=ru?{min:"мин",D:["Пн","Вт","Ср","Чт","Пт","Сб","Вс"],full:["Понедельник","Вторник","Среда","Четверг","Пятница","Суббота","Воскресенье"],
  date:"Воскресенье, 15 ноября",now:"сейчас",push:n=>`${n} двигается меньше`,pushText:c=>`Уже 4 дня примерно на ${c}% меньше обычного. Нажмите, чтобы узнать, что делать.`,
  usualDay:"Обычный для него день",quietDay:"Сегодня тише обычного",low4:c=>`На ${c}% меньше обычного, и так четвёртый день подряд`,mk:"Подготовить отчёт врачу",
  walk:"Утренняя прогулка",walk2:"Короткая прогулка",play:"Игра",night:"Ночной отдых",rest:"Отдых",steps:(m,n)=>`${m} мин движения, ${n} шагов`,live:m=>`${m} мин, самая активная часть дня`,
  hours:(h,long)=>`${String(h).replace(".",",")} ч${long?", самый долгий за день":""}`,spin:"Поверните ошейник, чтобы увидеть день",prev:"Раньше",next:"Позже",
  lo:"тише обычного",ok:"обычный день",tower:"Одно кольцо — один день. Чем больше он двигался, тем кольцо шире.",
  vet:"Отчёт для врача",less:"меньше движения с четверга",u:"Обычный день",l:"Последние 4 дня",diag:"Данные датчика на ошейнике. Это не диагноз.",pdf:"Отправить PDF",
  norm:"Его норма",learned:"Изучено дней",bat:"Заряд датчика",sync:"Обновлено",ago:"2 мин назад",after:"Предупредить после",quiet:"4 тихих дней",tabs:["Сегодня","История","Врачу"]}
 :{min:"min",D:["Mon","Tue","Wed","Thu","Fri","Sat","Sun"],full:["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"],
  date:"Sunday 15 November",now:"now",push:n=>`${n} is quieter than usual`,pushText:c=>`He has moved about ${c}% less for 4 days. Tap to see what to do.`,
  usualDay:"A usual day for him",quietDay:"Quieter than usual today",low4:c=>`${c}% less than usual, for the fourth day in a row`,mk:"Prepare a report for the vet",
  walk:"Morning walk",walk2:"Short walk",play:"Play",night:"Night rest",rest:"Rest",steps:(m,n)=>`${m} min moving, ${n} steps`,live:m=>`${m} min, the liveliest part of his day`,
  hours:(h,long)=>`${h} h${long?", his longest today":""}`,spin:"Turn the collar to see his day",prev:"Earlier",next:"Later",
  lo:"quieter than usual",ok:"a usual day",tower:"One ring is one day. The more he moved, the wider it is.",
  vet:"Vet report",less:"less movement since Thursday",u:"Usual day",l:"Last 4 days",diag:"Measured by a collar sensor. This is not a diagnosis.",pdf:"Send as PDF",
  norm:"His usual day",learned:"Days learned",bat:"Sensor battery",sync:"Last sync",ago:"2 min ago",after:"Alert me after",quiet:"4 quiet days",tabs:["Today","History","Vet"]};
const mean=a=>Math.round(a.reduce((x,y)=>x+y,0)/a.length),soft=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
const calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
const clock=h=>{const m=Math.round(h*6)*10;return `${String(Math.floor(m/60)%24).padStart(2,"0")}:${String(m%60).padStart(2,"0")}`};

/* ---------- one day, as events ---------- */
const PER=8,COLS24=24*PER,TALL=34,LOW=11;                  /* stitches per hour, stitches around, tallest and lowest row */
function dayOf(d,i){
  const m=d.days[i],k=m/d.usual[1],j=n=>((m*7+i*13+n*29+d.name.length*5)%11)/11-.5;      /* small shifts, so no two days are the same */
  const w=Math.round(m*.34),p=Math.round(m*.52);
  const move=[{type:"walk",at:7.6+j(1),w:2,min:w,v:.74},{type:"walk2",at:13.4+j(2)*1.6,w:1.4,min:m-w-p,v:.42},{type:"play",at:19.2+j(3),w:2.7,min:p,v:1.08}].map(e=>({...e,v:Math.min(1,e.v*k),from:e.at-e.w/2,to:e.at+e.w/2}));
  const all=[];let t=0;for(const e of move){all.push({type:t?"rest":"night",from:t,to:e.from},e);t=e.to}all.push({type:"night",from:t,to:24});
  const long=all.filter(e=>e.type==="rest").sort((a,b)=>b.to-b.from-a.to+a.from)[0];if(long)long.long=true;
  const hills=[...move.map(e=>[e.at,e.w*.42,e.v]),[10.3+j(4),.4,.13*k],[16.3+j(5),.5,.16*k],[21.9,.4,.1*k]];                 /* the last three: he only stretched his legs */
  const rows=h=>LOW+(TALL-LOW)*Math.min(1,hills.reduce((v,[at,w,top])=>v+top*Math.exp(-((h-at)**2)/(2*w*w)),0));
  return {move,all,rows,at:h=>all.find(e=>h<e.to)||all.at(-1)};
}
function describe(e){
  if(e.min)return [S[e.type],e.type==="play"?S.live(e.min):S.steps(e.min,(Math.round(e.min*1.37)*100).toLocaleString(ru?"ru":"en"))];
  return [S[e.type],S.hours(Math.round((e.to-e.from)*2)/2,e.long)];
}
/* color of one stitch on the day collar; b counts rows from the bottom. The ornament stretches with the hill. */
const CELL=16;
function dayStitch(d,day,x,b){
  const tall=day.rows((x+.5)/PER),top=Math.round(tall),e=Math.min(b,top-1-b);
  if(e<0||e===1)return d.edge;if(e<3)return d.cloth;
  const wide=Math.min(1,.5+tall/50),k=MOTIFS[d.motif](Math.abs(x%CELL-(CELL-1)/2)*12.5/(CELL/2*wide),(b+.5-tall/2)*13/(tall/2-3),1);
  return k<0?d.cloth:d.thread[k];
}

/* ---------- 3D ---------- */
const R=4,STITCH=2*Math.PI*R/COLS24;
function scene3D(K,cv,on){
  const {T}=K,st=K.studio(cv);st.renderer.localClippingEnabled=true;
  const floorCut=new T.Plane(new T.Vector3(0,1,0),0),relief=K.knit(8,8,10,null);relief.wrapS=relief.wrapT=T.RepeatWrapping;
  const cloth=(map,uRep,vRep)=>{const b=relief.clone();b.needsUpdate=true;b.repeat.set(uRep/8,vRep/8);
    return new T.MeshPhysicalMaterial({map,bumpMap:b,bumpScale:2.5,roughness:.85,sheen:.35,sheenRoughness:.5,side:T.DoubleSide,clippingPlanes:[floorCut],clipShadows:true})};
  /* closed ring; high(t) is its height at t = 0..1 of the lap */
  function ring(r,thick,high,vTop,S=240){
    const pos=[],uv=[],idx=[],e=thick/2,sec=[];
    for(let k=0;k<=5;k++)sec.push([e,k/5,0]);for(let k=1;k<6;k++){const a=k/6*Math.PI;sec.push([Math.cos(a)*e,1,Math.sin(a)*e])}for(let k=0;k<=3;k++)sec.push([-e,1-k/3,0]);
    for(let i=0;i<=S;i++){const a=i/S*2*Math.PI,h=high(i/S)-e;for(const [o,f,u] of sec){pos.push((r+o)*Math.sin(a),h*f+u,(r+o)*Math.cos(a));uv.push(i/S,(h*f+u)/vTop)}}
    const n=sec.length;for(let i=0;i<S;i++)for(let k=0;k<n-1;k++){const a=i*n+k,b=a+n;idx.push(a,b,b+1,a,b+1,a+1)}
    const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
    const q=g.attributes.normal;for(let k=0;k<n;k++){const b=S*n+k,v=new T.Vector3(q.getX(k)+q.getX(b),q.getY(k)+q.getY(b),q.getZ(k)+q.getZ(b)).normalize();q.setXYZ(k,v.x,v.y,v.z);q.setXYZ(b,v.x,v.y,v.z)}      /* hide the seam at midnight */
    return g;
  }
  const mesh=(g,m)=>{const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;return o};
  const free=o=>{o.traverse(c=>{if(c.geometry){c.geometry.dispose();const m=c.material;m.map?.dispose();m.bumpMap?.dispose();m.dispose()}});o.removeFromParent()};
  const ground=new T.Mesh(new T.PlaneGeometry(60,60),new T.ShadowMaterial({opacity:.24}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;st.scene.add(ground);
  st.key.shadow.camera.top=st.key.shadow.camera.right=12;st.key.shadow.camera.left=st.key.shadow.camera.bottom=-12;st.key.shadow.camera.updateProjectionMatrix();

  function collar(d,i,ink){
    const g=new T.Group(),day=dayOf(d,i),turn=new T.Group(),top=TALL*STITCH;g.add(turn);
    const px=innerWidth<=760?7:9,map=K.knit(COLS24,TALL,px,(x,y)=>dayStitch(d,day,x,TALL-1-y));map.wrapS=T.RepeatWrapping;
    const body=mesh(ring(R,.36,t=>day.rows(t*24)*STITCH,top,384),cloth(map,COLS24,TALL));turn.add(body);
    if(d.days[i]<d.usual[0]){                              /* the shape of a usual day, so you see what is missing */
      const u=dayOf({...d,days:[mean(d.days.slice(0,10))]},0),ghost=new T.Mesh(ring(R,.1,t=>u.rows(t*24)*STITCH,top,384),new T.MeshBasicMaterial({color:ink,transparent:true,opacity:.13,side:T.DoubleSide,depthWrite:false}));
      const line=[];for(let k=0;k<384;k++){const a=k/384*2*Math.PI;line.push(new T.Vector3(R*Math.sin(a),u.rows(k/16)*STITCH,R*Math.cos(a)))}
      turn.add(ghost,new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(line,true),500,.028,6,true),new T.MeshBasicMaterial({color:ink})));
    }
    for(let h=0;h<24;h++){const arm=new T.Group();arm.rotation.y=h/24*2*Math.PI;turn.add(arm);
      if(h%6){const t=new T.Mesh(new T.PlaneGeometry(.05,h%3?.22:.4),new T.MeshBasicMaterial({color:ink}));t.rotation.x=-Math.PI/2;t.position.set(0,.01,4.85);arm.add(t);continue}
      const c=document.createElement("canvas");c.width=192;c.height=128;const x=c.getContext("2d");x.fillStyle="#fff";x.font="500 104px Jost";x.textAlign="center";x.textBaseline="middle";x.fillText(String(h).padStart(2,"0"),96,68);
      const n=new T.Mesh(new T.PlaneGeometry(1.2,.8),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),color:ink,transparent:true}));n.rotation.x=-Math.PI/2;n.position.set(0,.01,4.95);arm.add(n)}
    return {g,turn,body,tall:top};
  }
  const STEP=.7;
  function tower(d,n){
    const g=new T.Group(),rows=8,rings=[],wide=Math.max(...d.days);
    for(let i=0;i<n;i++){
      const low=d.days[i]<d.usual[0],r=R*d.days[i]/wide,cols=Math.round(2*Math.PI*r/(STEP*.94/rows)/12)*12,ground=low?d.thread[0]:d.cloth,ink=low?d.cloth:d.thread[0],dot=low?d.cloth:d.thread[1];
      const map=K.knit(12,rows,10,(x,y)=>{const e=Math.min(y,rows-1-y),q=Math.abs(x%6-2.5)+Math.abs(y-3.5);return e===0?ground:q<=1?dot:q<=3&&e>0?ink:ground});map.wrapS=T.RepeatWrapping;map.repeat.x=cols/12;
      const o=mesh(ring(r,.3,()=>STEP*.94,STEP*.94,120),cloth(map,cols,rows));o.position.y=i*STEP;o.userData.i=i;g.add(o);rings.push(o);
    }
    return {g,rings};
  }

  let mode="",obj=null,key="",turn=0,goal=0,rise=1,pick=0,raf=0,last=0,seen=true,hint=0,skin="";
  const aim=(y,dist,tilt,x=0)=>{st.camera.position.set(x,y+dist*Math.sin(tilt),dist*Math.cos(tilt));st.camera.lookAt(x,y,0)};
  const v=new T.Vector3();
  function pose(){
    if(mode==="today"){obj.turn.rotation.y=-turn/24*2*Math.PI;obj.body.position.y=-Math.pow(1-rise,3)*obj.tall;aim(.95,25.3,.46)}
    else{const n=obj.rings.length,open=.55;aim(n*STEP/2-.1,Math.max(32,n*STEP*2.75+7),.34,.95);
      obj.rings.forEach((o,i)=>{const t=soft(rise*2.2-i/n*1.2),lift=i>pick?open:i===pick?open/2:0,y=i*STEP+lift+(1-t)*3;o.position.y+=(y-o.position.y)*(rise<1?1:.2);o.scale.setScalar(Math.max(.001,t));o.rotation.y=-turn/24*2*Math.PI*(i%2?1:.8)})}
  }
  function frame(now){
    raf=0;if(!mode)return;const dt=Math.min(50,now-last)/1000;last=now;let busy=false;
    if(rise<1){rise=Math.min(1,rise+dt/1.3);if(mode==="today")on.count(1-Math.pow(1-rise,3));busy=true}
    if(Math.abs(goal-turn)>.004){turn+=(goal-turn)*(1-Math.exp(-dt*(hint?1.5:9)));busy=true}else hint=0;
    pose();
    if(mode==="history"){if(obj.rings.some((o,i)=>Math.abs(o.position.y-(i*STEP+(i>pick?.55:i===pick?.275:0)))>.01))busy=true;
      on.days(obj.rings.map(o=>{v.set(0,o.position.y+STEP/2,0).project(st.camera);return (1-v.y)/2*cv.clientHeight}))}
    else on.hour(((turn%24)+24)%24);
    st.renderer.render(st.scene,st.camera);cv.classList.add("on");
    if(busy)wake();
  }
  const box=cv.parentElement,shown=()=>seen&&(!box.checkVisibility||box.checkVisibility({opacityProperty:true,visibilityProperty:true}));
  const wake=()=>{if(!raf&&mode&&shown()){if(!last||performance.now()-last>100)last=performance.now();raf=requestAnimationFrame(frame)}};
  new IntersectionObserver(e=>{seen=e.at(-1).isIntersecting;wake()}).observe(cv);

  let drag=null;const ray=new T.Raycaster();
  cv.onpointerdown=e=>{drag={x:e.clientX,from:turn,moved:0};goal=turn;hint=0;cv.setPointerCapture(e.pointerId)};
  cv.onpointermove=e=>{if(!drag)return;const dx=e.clientX-drag.x;drag.moved=Math.max(drag.moved,Math.abs(dx));goal=drag.from-dx/cv.getBoundingClientRect().width*13;wake()};
  cv.onpointercancel=()=>drag=null;
  cv.onpointerup=e=>{const tap=drag&&drag.moved<5;drag=null;if(!tap||mode!=="history")return;const b=cv.getBoundingClientRect();
    ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),st.camera);const hit=ray.intersectObjects(obj.rings)[0];if(hit)on.pick(hit.object.userData.i)};
  cv.onkeydown=e=>{const k={ArrowLeft:-.5,ArrowRight:.5}[e.key];if(k&&mode==="today"){e.preventDefault();hint=0;goal+=k;wake()}};

  return {
    show(m,d,i,ink,p){
      const k=[m,d.name,i].join();pick=p;
      if(m!==mode){cv.style.top="262px";cv.style.height=m==="today"?"350px":"432px";st.size()}
      if(k!==key){
        if(obj)free(obj.g);obj=m==="today"?collar(d,i,ink):tower(d,i+1);st.scene.add(obj.g);key=k;rise=calm?1:0;
        if(m==="today"){const best=dayOf(d,i).move[2].at;goal=best;turn=calm?best:best-12.5;hint=1}else{turn=0;goal=calm?0:3;hint=1}
      }
      mode=m;ground.visible=m==="today";wake();
    },
    hide(){mode="";cv.classList.remove("on")},
    go(h){hint=0;const now=((goal%24)+24)%24;let by=h-now;if(by>12)by-=24;if(by<-12)by+=24;goal+=by;wake()},
    step(dir,day){const now=((goal%24)+24)%24,mid=day.all.slice(0,-1).map((e,i)=>i?(e.from+e.to)/2:3),next=dir>0?mid.find(h=>h>now+.2)??mid[0]+24:[...mid].reverse().find(h=>h<now-.2)??mid.at(-1)-24;hint=0;goal+=next-now;wake()}
  };
}

window.BiotrekApp=(el,init={})=>{
  let s={view:"today",upto:10,pick:null,...init},g3=null,flat=false,ev=null;
  el.classList.add("bt-phone");el.innerHTML='<div class="bt"><canvas class="g3" tabindex="0"></canvas><div class="ui"></div></div>';
  const r=el.firstChild,cv=r.firstChild,ui=r.lastChild,q=c=>ui.querySelector(c);
  const fit=()=>r.style.transform=`scale(${el.clientWidth*.942/390})`;new ResizeObserver(fit).observe(el);fit();
  const row=(a,b)=>`<p class="rw"><span>${a}</span><b>${b}</b></p>`;
  const picked=()=>s.pick==null||s.pick>=s.upto?s.upto-1:s.pick;

  function hour(h){
    const e=s.day.at(h),t=q(".rd b");if(!t)return;const c=clock(h);if(t.textContent!==c)t.textContent=c;
    if(e!==ev){ev=e;const [a,b]=describe(e);q(".rd .a").textContent=a;q(".rd .d").textContent=b}
    cv.setAttribute("aria-valuenow",Math.round(h*10)/10);cv.setAttribute("aria-valuetext",`${c}, ${describe(e).join(", ")}`);
  }
  const days=ys=>ui.querySelectorAll(".dy").forEach((b,i)=>b.style.top=262+ys[i]+"px");
  function choose(i){s.pick=i;draw()}

  function draw(){
    const d=s.dog,n=s.upto,[lo]=d.usual,u=mean(d.days.slice(0,10)),l=mean(d.days.slice(10)),drop=Math.round((1-l/u)*100),[sk,ik]=SKIN[d.motif];
    r.style.setProperty("--sk",sk);r.style.setProperty("--ik",ik);r.style.setProperty("--cl",d.cloth);
    const three=s.view==="today"||s.view==="history";if(!three)g3?.hide();cv.style.visibility=three&&!flat?"":"hidden";
    if(s.view==="lock"){
      ui.innerHTML=`<div class="lk" ${d.photo?"":`style="background:${d.bg}"`}><div>${S.date}<time>9:41</time></div><button type="button" class="nt" data-go="today">${logo}<span><b>${S.push(d.name)} <small>${S.now}</small></b>${S.pushText(drop)}</span></button></div><div class="st" style="color:#fff"><span></span>${I.bat}</div><i class="isl"></i><i class="hm" style="color:#fff"></i>`;return;
    }
    const face=`<button type="button" class="av" data-go="dog" aria-label="${d.name}" style="background:${d.photo?`url(${d.photo}) 16% 0/240%`:d.tint}">${d.photo?"":d.name[0]}</button>`;
    const head=t=>`<div class="hd"><span>${t}</span>${face}</div>`,num=m=>`<p class="num">${m}<span>${S.min}</span></p>`;
    let h="";
    if(s.view==="today"){
      const m=d.days[n-1],low=m<lo;s.day=dayOf(d,n-1);ev=null;
      h=head(d.name)+num(m)+`<p class="say">${!low?S.usualDay:n===14?S.low4(Math.round((1-m/u)*100)):S.quietDay}</p>`+
        (flat?`<div class="bars">${Array.from({length:48},(_,i)=>`<i style="height:${s.day.rows(i/2)/TALL*100}%"></i>`).join("")}</div>`:"")+
        `<i class="pin"></i><div class="rd"><button type="button" data-step="-1" aria-label="${S.prev}">${ic('<path d="M15 5l-7 7 7 7"/>')}</button><div><b></b><p class="a"></p><p class="d"></p></div><button type="button" data-step="1" aria-label="${S.next}">${ic('<path d="M9 5l7 7-7 7"/>')}</button></div>`;
      for(const [k,v] of Object.entries({role:"slider","aria-label":S.spin,"aria-valuemin":0,"aria-valuemax":24}))cv.setAttribute(k,v);
    }
    if(s.view==="today"&&d.days[n-1]<lo&&n===14)h=`<div class="quiet">${h}<button type="button" class="go" data-go="vet">${S.mk}</button></div>`;
    if(s.view==="history"){
      const p=picked(),m=d.days[p];
      h=head(d.name)+num(m)+`<p class="say">${S.full[p%7]}, ${m<lo?S.lo:S.ok}</p>`+
        (flat?`<div class="bars">${d.days.slice(0,n).map((v,i)=>`<button type="button" data-pick="${i}" aria-label="${S.full[i%7]}" class="${i===p?"on":""}" style="height:${v/Math.max(...d.days)*100}%"></button>`).join("")}</div>`
          :d.days.slice(0,n).map((v,i)=>`<button type="button" class="dy ${i===p?"on":""}" data-pick="${i}" aria-label="${S.full[i%7]}, ${v} ${S.min}" style="top:-40px">${S.D[i%7]}</button>`).join(""))+`<p class="cap">${S.tower}</p>`;
      cv.setAttribute("role","img");cv.setAttribute("aria-label",S.tower);
    }
    if(s.view==="vet"){const max=Math.max(...d.days,d.usual[1])*1.04;
      h=head(S.vet)+`<div class="doc"><p>${d.name}, ${d.breed.toLowerCase()}</p><p class="pc">−${drop}%</p><p>${S.less}</p><div class="ch"><u style="bottom:${lo/max*100}%;height:${(d.usual[1]-lo)/max*100}%"></u>${d.days.map(v=>`<i class="${v<lo?"l":""}" style="height:${v/max*100}%"></i>`).join("")}</div><p class="ax">${d.days.map((_,i)=>`<span>${S.D[i%7][0]}</span>`).join("")}</p><div style="height:14px"></div>${row(S.u,`${u} ${S.min}`)}${row(S.l,`${l} ${S.min}`)}<small>${S.diag}</small></div><span class="go" style="position:absolute;left:16px;right:16px;top:690px">${S.pdf}</span>`;
    }
    if(s.view==="dog")h=`<div class="pr" style="background:${d.photo?`url(${d.photo}) 12% 0/150%`:d.tint}"><canvas></canvas></div><div class="fx"><h4>${d.name}</h4><p>${d.breed}</p>${row(S.norm,`${lo}–${d.usual[1]} ${S.min}`)}${row(S.learned,n)}${row(S.bat,"82%")}${row(S.sync,S.ago)}${row(S.after,S.quiet)}</div>`;
    const tab=s.view==="dog"&&d.photo?"color:#fff":"";
    ui.innerHTML=`<div class="st" style="${tab}"><span>9:41</span>${I.bat}</div><i class="isl"></i>${h}<div class="tb">${[...["today","history","vet"].map((k,i)=>[k,S.tabs[i]]),["dog",d.name]].map(([k,t])=>`<button type="button" data-go="${k}" class="${s.view===k?"on":""}">${I[k]}${t}</button>`).join("")}</div><i class="hm"></i>`;
    if(s.view==="dog")weave(q(".pr canvas"),P*4,ROWS,d.cloth,(x,y)=>dogStitch(d,x,y));
    if(s.view==="today")hour(s.day.move[2].at);
    if(three)g3?.show(s.view,d,n-1,ik,picked());
  }
  ui.onclick=e=>{const b=e.target.closest("button");if(!b)return;
    if(b.dataset.step){if(g3)g3.step(+b.dataset.step,s.day);else{const m=s.day.all.slice(0,-1),i=(m.indexOf(ev)+ +b.dataset.step+m.length)%m.length;hour((m[i].from+m[i].to)/2)}return}
    if(b.dataset.pick)return choose(+b.dataset.pick);
    if(b.dataset.go){s.view=b.dataset.go;s.pick=null;if(s.view==="vet")s.upto=14;draw()}};
  draw();
  Promise.all([Collar3D(),document.fonts.load("500 100px Jost")]).then(([K])=>{g3=scene3D(K,cv,{hour,days,pick:choose,count:t=>{const e=q(".num");if(e)e.firstChild.data=Math.round(s.dog.days[s.upto-1]*t)}});draw()}).catch(e=>{console.warn("App without 3D:",e);flat=true;draw()});
  return o=>{s={...s,pick:null,...o};draw()};
};
})();
