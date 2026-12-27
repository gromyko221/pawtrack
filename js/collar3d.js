/* 3D collar with the planned Biotrek sensor.
   Classic script: browsers block local ES modules on file:// pages.
   Axes: the sensor faces +z and sits at the origin; the strap runs along x and can bend from a loop to flat. */
window.Collar3D=()=>import("https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js").then(T=>{
  /* ---------- geometry ---------- */
  /* Solid with a rounded-rectangle outline. profile: [inset, z] rings from back to front. */
  function loft(w,h,r,profile,caps=true){
    const pos=[],uv=[],idx=[],K=20,N=4*(K+1);
    const ring=([i,z])=>{const s=pos.length/3,a=w/2-i,b=h/2-i,q=Math.max(.012,Math.min(r-i,a,b));
      [[1,1],[-1,1],[-1,-1],[1,-1]].forEach(([sx,sy],c)=>{for(let k=0;k<=K;k++){const t=(c+k/K)*Math.PI/2,x=sx*(a-q)+Math.cos(t)*q,y=sy*(b-q)+Math.sin(t)*q;pos.push(x,y,z);uv.push(x/w+.5,y/h+.5)}});return s};
    const cap=(f,front)=>{const s=ring(f),c=pos.length/3;pos.push(0,0,f[1]);uv.push(.5,.5);for(let k=0;k<N;k++){const n=(k+1)%N;front?idx.push(c,s+k,s+n):idx.push(c,s+n,s+k)}};
    if(caps)cap(profile[0],false);
    let p=ring(profile[0]);
    for(const f of profile.slice(1)){const q=ring(f);for(let k=0;k<N;k++){const n=(k+1)%N;idx.push(p+k,p+n,q+n,p+k,q+n,q+k)}p=q}
    if(caps)cap(profile.at(-1),true);
    const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;
  }
  const round=(r,z,dir,n=12)=>Array.from({length:n+1},(_,k)=>{const t=k/n*Math.PI/2;return [r-r*Math.cos(t),z+dir*r*Math.sin(t)]});
  const slab=(w,h,d,r=.04,b=.015)=>loft(w,h,r,[...round(b,-d/2+b,-1,4).reverse(),...round(b,d/2-b,1,4)]);
  const mat=(color,roughness,o={})=>new T.MeshPhysicalMaterial({color,roughness,...o});
  const mesh=(g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o};
  const paint=(w,h,fn,srgb=true)=>{const c=document.createElement("canvas");c.width=w;c.height=h;fn(c.getContext("2d"),w,h);const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
  const seeded=q=>()=>(q=q*16807%2147483647)/2147483647;

  /* ---------- studio light ---------- */
  function studio(canvas){
    const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
    renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.toneMapping=T.NeutralToneMapping;
    renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(22,1,1,400),room=new T.Scene();
    const box=(w,h,x,y,z,v)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color().setScalar(v),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);room.add(m)};
    room.background=new T.Color().setScalar(.13);
    box(8,3.4,-4,9,4,11);          /* big softbox, up left: the wide highlight on rounded edges */
    box(1.1,10,-10,1,1.5,9);       /* strip, left edge */
    box(.8,9,9.5,3,-2.5,14);       /* strip, right and behind: rim light */
    box(5,1.2,3,-8,6,1.2);         /* weak fill from below */
    box(7,7,-11,3,9,1.5);           /* broad, dim: gives the glossy face a gradient */
    box(4,5,8,5,8,2.2);
    const pm=new T.PMREMGenerator(renderer);scene.environment=pm.fromScene(room,.02).texture;
    const key=new T.DirectionalLight(0xfff6ea,1.7);key.position.set(-6,11,10);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.radius=5;key.shadow.normalBias=.03;key.shadow.bias=-.0003;
    Object.assign(key.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:1,far:40});scene.add(key);
    const size=()=>{const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()};size();
    return {renderer,scene,camera,key,size};
  }

  /* ---------- sensor ---------- */
  const W=3.5,H=2.9,R=.92,BW=W-.42,BH=H-.42;
  const grain=paint(512,512,(c,w,h)=>{const d=c.createImageData(w,h),r=seeded(3);for(let i=0;i<d.data.length;i+=4){d.data[i]=d.data[i+1]=d.data[i+2]=110+r()*90;d.data[i+3]=255}c.putImageData(d,0,0)},false);
  grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(3,2.5);
  const metal=mat(0xc9ccd0,.28,{metalness:1}),gold=mat(0xd9a94e,.3,{metalness:1}),epoxy=mat(0x121315,.52),tin=mat(0xd6d8da,.35,{metalness:1});

  /* Laser-marked chip top */
  const marked=(lines,color,ink,dot=true)=>paint(256,256,(c,w,h)=>{c.fillStyle=color;c.fillRect(0,0,w,h);c.fillStyle=ink;c.textAlign="center";c.font="500 36px Helvetica,Arial";lines.forEach((l,i)=>c.fillText(l,w/2,h/2+(i-(lines.length-1)/2)*46+12));if(dot){c.beginPath();c.arc(36,38,10,0,7);c.fill()}});

  function boardMaps(){
    const cw=2048,ch=Math.round(cw*BH/BW),X=x=>(x/BW+.5)*cw,Y=y=>(.5-y/BH)*ch,u=cw/BW;
    /* the same drawing twice: once as color, once as roughness (green) and metalness (blue) */
    const draw=(c,phys)=>{
      const S=phys?{base:"rgb(0,112,0)",trace:"rgb(0,96,0)",pour:"rgb(0,120,0)",pad:"rgb(0,78,255)",hole:"rgb(0,220,0)",silk:"rgb(0,190,0)"}
                  :{base:"#0a2b20",trace:"#134636",pour:"#0d3326",pad:"#d9a94e",hole:"#050807",silk:"#d5dcd6"};
      const rnd=seeded(11);c.fillStyle=S.base;c.fillRect(0,0,cw,ch);
      c.fillStyle=S.pour;c.fillRect(X(-1.5),Y(-.25),u*1.35,u*.9);c.fillRect(X(.25),Y(1.15),u*1.1,u*.55);
      const bus=(pts,n,gap,wd=.016)=>{c.strokeStyle=S.trace;c.lineWidth=u*wd;c.lineJoin="round";for(let i=0;i<n;i++){const o=(i-(n-1)/2)*gap;c.beginPath();pts.forEach(([x,y,ox=1,oy=1],k)=>c[k?"lineTo":"moveTo"](X(x+o*ox),Y(y+o*oy)));c.stroke()}};
      const via=(x,y)=>{c.fillStyle=S.pad;c.beginPath();c.arc(X(x),Y(y),u*.023,0,7);c.fill();c.fillStyle=S.hole;c.beginPath();c.arc(X(x),Y(y),u*.011,0,7);c.fill()};
      const pad=(x,y,w,h)=>{c.fillStyle=S.pad;c.beginPath();c.roundRect(X(x-w/2),Y(y+h/2),u*w,u*h,u*.012);c.fill()};
      bus([[-.2,.25,0,1],[.05,.25,0,1],[.32,-.02,-.4,1],[.32,-.2,1,0]],8,.05);
      bus([[.42,-.75,1,0],[.42,-.92,1,0],[.2,-1.12,0,-1],[-1.0,-1.12,0,-1]],6,.032);
      bus([[.75,-.42,0,1],[1.0,-.42,0,1],[1.2,-.22,-.4,1],[1.2,.12,1,0]],6,.036);
      bus([[.55,-.15,1,0],[.55,.05,1,0],[.72,.22,1,-.4],[.72,.42,1,0]],5,.036);
      bus([[.72,.78,1,0],[.72,.95,1,0],[.52,1.1,0,-1],[-.05,1.1,0,-1]],5,.03);
      bus([[-.75,-.45,1,0],[-.75,-.8,1,0],[-.6,-.95,1,0]],7,.045);
      bus([[1.3,-.35,1,0],[1.3,-.75,1,0],[1.05,-1.0,0,-1],[.7,-1.0,0,-1]],4,.03,.024);
      for(let i=0;i<130;i++)via(-1.45+rnd()*2.9,-1.15+rnd()*2.3);
      for(let i=0;i<9;i++){via(.3+i*.12,1.17);via(-1.42,-.3-i*.09)}
      for(let i=0;i<5;i++)pad(-1.2+i*.16,-.62,.09,.09);                       /* test pads */
      for(const s of [-1,1])for(const t of [-1,1]){c.fillStyle=S.pad;c.beginPath();c.arc(X(s*1.26),Y(t*.98),u*.115,0,7);c.fill();c.fillStyle=S.hole;c.beginPath();c.arc(X(s*1.26),Y(t*.98),u*.062,0,7);c.fill()}
      c.strokeStyle=c.fillStyle=S.silk;c.lineWidth=u*.009;
      c.strokeRect(X(.12),Y(-.14),u*.64,u*.64);c.strokeRect(X(.5),Y(.83),u*.44,u*.4);
      c.font=`600 ${u*.085}px Helvetica,Arial`;c.fillText("U2",X(.12),Y(-.88));c.fillText("U3",X(.98),Y(.7));c.fillText("X1",X(-.42),Y(-.36));
      c.font=`600 ${u*.12}px Geologica,Helvetica,Arial`;c.fillText("biotrek",X(-1.18),Y(-.9));
    };
    const mk=(phys)=>paint(cw,ch,c=>draw(c,phys),!phys);
    return {map:mk(false),orm:mk(true)};
  }

  function sensor(){
    const group=new T.Group(),parts={};for(const k of ["back","battery","board","seal","front"])group.add(parts[k]=new T.Group());
    const {front,seal,board,battery,back}=parts,anchors={};
    const shell=mat(0x25272b,.46,{bumpMap:grain,bumpScale:.35,clearcoat:.12,clearcoatRoughness:.6});

    /* lid */
    front.add(mesh(loft(W,H,R,[[.09,.02],[.012,.02],[0,.034],[0,.2],...round(.3,.2,1,18),[.325,.5],[.338,.482]]),shell));
    front.add(mesh(loft(W-.69,H-.69,R-.345,[[0,.468],[0,.482],[.01,.488]]),mat(0x0a0b0d,.12,{clearcoat:1,clearcoatRoughness:.03})));
    const word=paint(1024,256,(c,w,h)=>{c.fillStyle="#d9dcdf";c.font="600 150px Geologica,Helvetica,Arial";c.textAlign="center";c.textBaseline="middle";c.fillText("biotrek",w/2,h/2)});
    const print=mesh(new T.PlaneGeometry(1.16,.29),new T.MeshBasicMaterial({map:word,transparent:true,opacity:.55}),0,0,.4905);
    const led=mesh(new T.CircleGeometry(.03,24),new T.MeshBasicMaterial({color:0x8dffb0}),0,-.82,.4905);
    print.castShadow=led.castShadow=false;front.add(print,led);

    /* silicone seal */
    seal.add(mesh(loft(W-.16,H-.16,R-.08,[[.03,-.03],[0,0],[.03,.03],[.075,.03],[.1,0],[.075,-.03],[.03,-.03]],false),mat(0x8c1c21,.55,{sheen:.4})));

    /* circuit board */
    const {map,orm}=boardMaps(),z=.085;
    board.add(mesh(loft(BW,BH,R-.21,[[0,.02],[0,.078]]),mat(0x8b8a58,.7)));
    const top=mesh(loft(BW,BH,R-.21,[[0,.078],[.004,z]]),mat(0xffffff,1,{map,roughnessMap:orm,metalnessMap:orm,metalness:1,clearcoat:.35,clearcoatRoughness:.3}));board.add(top);
    const put=(w,h,d,x,y,m,r=.02,b=.008,lift=0)=>{const o=mesh(slab(w,h,d,r,b),m,x,y,z+lift+d/2);board.add(o);return o};
    const face=(w,h,x,y,d,tex,o={})=>{const f=mesh(new T.PlaneGeometry(w,h),mat(0xffffff,.55,{map:tex,...o}),x,y,z+d+.0015);f.castShadow=false;board.add(f)};
    /* radio module: its own small black board, a meander antenna and a metal can */
    put(1.06,1.42,.035,-.78,.34,mat(0x0d0f10,.5),.03);
    const ant=paint(512,192,(c,w,h)=>{c.fillStyle="#0d0f10";c.fillRect(0,0,w,h);c.strokeStyle="#c79a48";c.lineWidth=13;c.beginPath();c.moveTo(34,176);c.lineTo(34,24);for(let i=0;i<6;i++){const x=34+i*74;c.lineTo(x+37,24);c.lineTo(x+37,130);c.lineTo(x+74,130);c.lineTo(x+74,24)}c.stroke()});
    face(1.0,.36,-.78,.84,.035,ant,{roughness:.4});
    put(.94,.9,.13,-.78,.14,metal,.05,.028,.035);
    face(.8,.76,-.78,.14,.165,paint(512,488,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle="rgba(40,42,46,.72)";c.font="600 66px Helvetica,Arial";c.fillText("BLE",46,110);c.font="500 32px Helvetica,Arial";c.fillText("biotrek radio",46,160);for(let i=0;i<13;i++)for(let j=0;j<13;j++)if((i*7+j*5+i*j)%3)c.fillRect(330+i*10,320+j*10,10,10)}),{transparent:true,metalness:.6,roughness:.4});
    /* processor with its pins */
    put(.52,.52,.075,.44,-.46,epoxy);face(.5,.5,.44,-.46,.075,marked(["BT-1","PROTO"],"#141517","#8f9498"));
    /* the motion sensor */
    put(.3,.27,.08,.72,.62,epoxy);face(.29,.26,.72,.62,.08,marked(["XYZ"],"#17181a","#b9bec2"));
    anchors.board=new T.Vector3(.72,.62,z+.09);
    /* crystal, inductor, USB port, battery socket, side button */
    put(.3,.17,.075,-.3,-.52,metal,.07,.02);
    put(.27,.27,.15,1.02,-.68,mat(0x2a2b2d,.7),.05,.03);
    put(.36,.5,.17,1.36,.28,metal,.08,.03);
    put(.24,.34,.2,1.2,-.3,mat(0xe9e4d6,.5),.02,.012);
    const pin=new T.BoxGeometry(1,1,1),dummy=new T.Object3D();
    const many=(list,m)=>{const o=new T.InstancedMesh(pin,m,list.length);list.forEach(([x,y,w,h,d,lift=0],i)=>{dummy.position.set(x,y,z+lift+d/2);dummy.scale.set(w,h,d);dummy.updateMatrix();o.setMatrixAt(i,dummy.matrix)});o.castShadow=o.receiveShadow=true;board.add(o)};
    const legs=[];for(let i=0;i<10;i++){const o=-.2025+i*.045;legs.push([.44+o,-.185,.022,.05,.014],[.44+o,-.735,.022,.05,.014],[.715,-.46+o,.05,.022,.014],[.165,-.46+o,.05,.022,.014])}
    for(let i=0;i<4;i++){const o=-.09+i*.06;legs.push([.72+o,.77,.026,.05,.012],[.72+o,.47,.026,.05,.012])}
    for(let i=0;i<11;i++)legs.push([-1.31,-.27+i*.09,.05,.045,.03],[-.25,-.27+i*.09,.05,.045,.03]);
    many(legs,gold);
    /* tiny capacitors and resistors: a body with two metal ends */
    const caps=[],res=[],ends=[],add=(x,y,v,l,k)=>{const w=v?.058:.075,h=v?.075:.058;l.push([x,y,w,h,k]);const o=.052;ends.push([x-(v?0:o),y-(v?o:0),v?.062:.032,v?.032:.062,k+.004],[x+(v?0:o),y+(v?o:0),v?.062:.032,v?.032:.062,k+.004])};
    for(let i=0;i<6;i++){add(.12+i*.13,.02,true,i%2?res:caps,i%2?.03:.05);add(.02+i*.13,1.0,true,caps,.05)}
    for(let i=0;i<5;i++){add(.16,.3+i*.12,false,i%2?caps:res,i%2?.05:.03);add(-.02,-.42-i*.12,false,caps,.05);add(1.0,.42+i*.11,false,i%3?res:caps,i%3?.03:.05)}
    for(let i=0;i<7;i++)add(-.98+i*.13,-.72+(i%2)*.0,true,i%3?caps:res,i%3?.05:.03);
    many(caps,mat(0xa9875f,.55));many(res,mat(0x17181a,.4));many(ends,tin);

    /* foil pouch battery */
    const wrinkle=paint(1024,768,(c,w,h)=>{c.fillStyle="#808080";c.fillRect(0,0,w,h);const r=seeded(29);for(let i=0;i<260;i++){const x=r()*w,y=r()*h,l=60+r()*260,g=r()>.5?255:0;c.strokeStyle=`rgba(${g},${g},${g},${.02+r()*.05})`;c.lineWidth=4+r()*26;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+l*(r()-.5),y+l*(r()-.5),x+l*(r()-.5)*2,y+l*(r()-.5)*2);c.stroke()}},false);
    const foil=mat(0xbfc2c6,.33,{metalness:1,bumpMap:wrinkle,bumpScale:2.4}),bw=2.36,bh=1.8;
    battery.add(mesh(loft(bw,bh,.13,[[.5,-.17],[.16,-.16],[.05,-.125],[0,-.05],[0,.03],[.05,.1],[.16,.135],[.45,.15]]),foil,-.12,0,-.13));
    for(const s of [-1,1])battery.add(mesh(slab(bw-.12,.045,.15,.02,.015),foil,-.12,s*(bh/2+.012),-.14));
    battery.add(mesh(slab(.2,bh-.1,.05,.02,.01),mat(0x0f4030,.5),1.14,0,-.13));
    battery.add(mesh(slab(.36,bh-.02,.012,.02,.004),mat(0xb8690c,.22,{transparent:true,opacity:.86,clearcoat:1,clearcoatRoughness:.15}),1.04,0,.0));
    const label=paint(1024,640,(c,w,h)=>{c.fillStyle="#e9e9e5";c.fillRect(0,0,w,h);c.fillStyle="#1a1b1d";c.font="600 104px Geologica,Helvetica,Arial";c.fillText("Li-Po",64,150);c.font="500 42px Geologica,Helvetica,Arial";c.fillText("Rechargeable battery",66,222);c.font="500 32px Geologica,Helvetica,Arial";c.fillText("Do not puncture, bend or heat",66,540);c.fillText("biotrek",66,586);
      const r=seeded(5);for(let x=560;x<960;){const b=3+r()*9;c.fillRect(x,440,b,146);x+=b+3+r()*8}c.font="600 120px Helvetica,Arial";c.fillText("+",830,160);c.fillText("−",900,160)});
    const sticker=mesh(new T.PlaneGeometry(1.42,.8875),mat(0xffffff,.62,{map:label}),-.3,0,.0215);sticker.castShadow=false;battery.add(sticker);
    for(const [k,c] of [[0,0xb51f24],[1,0x151618]]){
      const y=.5-k*.12,curve=new T.CatmullRomCurve3([[1.14,y,-.09],[1.24,y,.0],[1.33,y-.12,.1],[1.33,y-.5,.14],[1.25,-.18-k*.09,.17]].map(p=>new T.Vector3(...p)));
      battery.add(mesh(new T.TubeGeometry(curve,40,.036,10),mat(c,.42)));
    }
    battery.add(mesh(slab(.2,.27,.12,.02,.012),mat(0xe9e4d6,.5),1.17,-.225,.17));
    anchors.battery=new T.Vector3(.72,.72,.02);

    /* tray: wall, rim with a groove for the seal, floor, screw posts, ribs, strap bars */
    back.add(mesh(loft(W,H,R,[...round(.26,-.24,-1).reverse(),[0,0],[.014,.012],[.06,.012],[.07,-.02],[.1,-.02],[.11,.004],[.135,.004],[.145,-.01],[.15,-.4],[.18,-.43]]),shell));
    for(const s of [-1,1])for(const t of [-1,1]){
      const post=mesh(new T.CylinderGeometry(.13,.15,.36,28),shell,s*1.26*.98,t*.98*.98,-.26);post.rotation.x=Math.PI/2;
      const nut=mesh(new T.CylinderGeometry(.075,.075,.012,28),gold,post.position.x,post.position.y,-.077);nut.rotation.x=Math.PI/2;
      const hole=mesh(new T.CircleGeometry(.042,24),mat(0x050505,.9),post.position.x,post.position.y,-.07);back.add(post,nut,hole);
    }
    for(let i=0;i<5;i++)back.add(mesh(slab(2.0,.035,.07,.01,.005),shell,0,-.56+i*.28,-.4));
    for(const x of [-1,1])back.add(mesh(slab(.32,2.62,.34,.15,.12),shell,x*(W/2+.04),0,-.36));
    back.add(mesh(slab(.03,.44,.16,.014,.01),mat(0x020202,.9),W/2+.002,.28,-.13));
    anchors.front=new T.Vector3(0,1.2,.4);anchors.back=new T.Vector3(.2,-1.3,-.05);
    group.scale.setScalar(.9);
    return {group,parts,anchors,explode(t){front.position.z=t*3.5;seal.position.z=t*2.55;board.position.z=t*1.6;battery.position.z=t*.12;back.position.z=-t*1.45}};
  }

  /* ---------- strap ---------- */
  /* One strap, bent and slid on every frame. Colors change through a weaving front (reveal). */
  /* Knitted fabric as a texture. color(x,y) gives one stitch; without color it is the relief (bump) of the same fabric. */
  const knit=(cols,rows,px,color)=>paint(cols*px,rows*px,(c,w,h)=>{c.lineCap="round";c.fillStyle=color?color(0,0):"#000";c.fillRect(0,0,w,h);if(color){c.fillStyle="rgba(5,6,18,.5)";c.fillRect(0,0,w,h)}
      for(let x=0;x<cols;x++)for(let y=0;y<rows;y++){const l=x%2?1:-1,cx=(x+.5)*px,cy=(y+.5)*px,n=(((x*73856093)^(y*19349663))>>>0)%100/100,st=(lw,s,o=0)=>{c.lineWidth=lw*px;c.strokeStyle=s;c.beginPath();c.moveTo(cx-px*.24*l+o,cy-px*.3);c.lineTo(cx+px*.24*l+o,cy+px*.3);c.stroke()};
        if(color){st(.74,color(x,y));if(n>.5)st(.74,`rgba(0,0,0,${(n-.5)*.24})`);st(.1,"rgba(255,255,255,.1)",-px*.12);st(.1,"rgba(0,0,0,.14)",px*.14)}else{st(.74,"#666");st(.5,"#aaa");st(.24,"#fff")}}},!!color);
  function strap(length,width,cols,rows){
    const thick=.2,max=8192,px=Math.min(innerWidth<=760?10:16,Math.floor(max/cols));
    const cloth=color=>knit(cols,rows,px,color);
    const sec=[],e=thick/2,k1=1/rows,hw=width/2-e;       /* [y, depth, v, normal y, normal depth] */
    for(let k=0;k<=6;k++)sec.push([-hw+2*hw*k/6,e,k1+(1-2*k1)*k/6,0,1]);
    for(let k=1;k<8;k++){const t=k/8*Math.PI;sec.push([hw+Math.sin(t)*e,Math.cos(t)*e,1-k1*Math.abs(1-k/4),Math.sin(t),Math.cos(t)])}
    for(let k=0;k<=6;k++)sec.push([hw-2*hw*k/6,-e,1-k1-(1-2*k1)*k/6,0,-1]);
    for(let k=1;k<=8;k++){const t=k/8*Math.PI;sec.push([-hw-Math.sin(t)*e,-Math.cos(t)*e,k1*Math.abs(1-k/4),-Math.sin(t),-Math.cos(t)])}
    const S=300,n=sec.length,pos=new Float32Array((S+1)*n*3),nor=new Float32Array((S+1)*n*3),uv=[],idx=[];
    for(let i=0;i<=S;i++)for(const q of sec)uv.push(i/S,q[2]);
    for(let i=0;i<S;i++)for(let k=0;k<n-1;k++){const a=i*n+k,b=a+n;idx.push(a,b,b+1,a,b+1,a+1)}
    const g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(pos,3));g.setAttribute("normal",new T.BufferAttribute(nor,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(idx);
    const uni={mapB:{value:null},reveal:{value:0}};
    const m=new T.MeshPhysicalMaterial({bumpMap:cloth(null),bumpScale:3,roughness:.85,sheen:.35,sheenRoughness:.5,side:T.DoubleSide});
    m.onBeforeCompile=s=>{Object.assign(s.uniforms,uni);s.fragmentShader="uniform sampler2D mapB;uniform float reveal;\n"+s.fragmentShader.replace("#include <map_fragment>",
      `float front=abs(vMapUv.x-.5)*2.+(mod(floor(vMapUv.y*${rows}.),2.)-.5)*.012;diffuseColor*=mix(texture2D(map,vMapUv),texture2D(mapB,vMapUv),step(front,reveal));`)};
    const group=new T.Group(),band=mesh(g,m);band.frustumCulled=false;group.add(band);
    const clasp=[0,1].map(()=>{const c=new T.Group(),k=mat(0x3a3c41,.36,{metalness:.7,clearcoat:.3});c.add(mesh(slab(.66,width+.34,.44,.13,.1),k),mesh(slab(.12,width-.5,.03,.05,.012),mat(0x050505,.8),0,0,.225));group.add(c);return c});
    const at=(s,c)=>{const a=s*c;return Math.abs(c)<1e-4?[s,-s*s*c/2,a]:[Math.sin(a)/c,(Math.cos(a)-1)/c,a]};
    const z0=-.45-thick/2+.02;
    return {group,cloth,uni,m,
      /* bend: 1/radius. offset: where the strap starts, measured from the sensor. */
      shape(bend,offset){
        let p=0;for(let i=0;i<=S;i++){const [x,z,a]=at(offset+length*i/S,bend),sn=Math.sin(a),cs=Math.cos(a);for(const q of sec){pos[p]=x+sn*q[1];pos[p+1]=q[0];pos[p+2]=z+cs*q[1]+z0;nor[p]=sn*q[4];nor[p+1]=q[3];nor[p+2]=cs*q[4];p+=3}}
        g.attributes.position.needsUpdate=g.attributes.normal.needsUpdate=true;
        [offset+.3,offset+length-.3].forEach((s,i)=>{const [x,z,a]=at(s,bend);clasp[i].position.set(x,0,z+z0);clasp[i].rotation.y=a;clasp[i].visible=Math.abs(s)>1.35||bend>.15});
      },
      point:(s,bend,y=0)=>{const [x,z]=at(s,bend);return new T.Vector3(x,y,z+z0)}};
  }
  /* soft dark ellipse that grounds the collar on the page */
  function shade(w,h){const t=paint(256,256,(c)=>{const g=c.createRadialGradient(128,128,8,128,128,128);g.addColorStop(0,"rgba(0,0,0,.55)");g.addColorStop(.5,"rgba(0,0,0,.2)");g.addColorStop(1,"rgba(0,0,0,0)");c.fillStyle=g;c.fillRect(0,0,256,256)});
    return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}))}
  return {T,studio,sensor,strap,shade,knit};
});
