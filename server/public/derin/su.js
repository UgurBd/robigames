// Su optiği: tüm malzemeler aynı ışık emilimi, kostik, sis ve fener hesabını paylaşır.
import * as T from 'three';
export const GUNES = new T.Vector3(.38, .86, -.34).normalize();
export const U = {
  uT: { value: 0 }, uKostik: { value: null }, uDalga: { value: null }, uGunes: { value: GUNES },
  uFPos: { value: new T.Vector3() }, uFYon: { value: new T.Vector3(0, 0, -1) }, uFener: { value: 0 },
  uPatPos: { value: new T.Vector3() }, uPat: { value: 0 },
};
const ORTAK = /* glsl */`
precision highp float;
uniform float uT,uFener,uPat; uniform sampler2D uKostik,uDalga; uniform vec3 uGunes,uFPos,uFYon,uPatPos;
const vec3 EMIS=vec3(.24,.062,.052);   // yatay görüş (kırmızı önce kaybolur)
const vec3 DERIN=vec3(.105,.030,.024); // yüzeyden inen ışık
vec3 suRengi(vec3 d,float derinlik){
  float y=d.y*.5+.5; float g=max(dot(d,uGunes),0.);
  vec3 c=mix(vec3(.004,.040,.075),vec3(.040,.300,.400),y*y*.9+.06);
  c+=vec3(.20,.42,.40)*(pow(g,6.)*.35+pow(g,40.)*.6);
  return c*exp(-DERIN*max(derinlik,0.)*1.15);
}
vec3 gok(vec3 d){
  float y=max(d.y,0.); vec3 c=mix(vec3(.78,.80,.78),vec3(.13,.32,.62),pow(y,.45));
  float g=max(dot(d,uGunes),0.); 
  vec2 p=d.xz/(d.y+.18); float b=texture2D(uDalga,p*.09+uT*.0006).r*.6+texture2D(uDalga,p*.23).g*.4;
  c=mix(c,vec3(.95),smoothstep(.5,.72,b)*.55*smoothstep(.02,.25,y));
  return c+vec3(1.,.9,.7)*(pow(g,24.)*.35+smoothstep(.9992,.9997,g)*30.);
}
vec3 sis(vec3 c,vec3 wp){
  vec3 v=wp-cameraPosition; float d=length(v);
  if(cameraPosition.y>0.) return mix(vec3(.62,.70,.74),c,exp(-d*.0035));
  vec3 e=exp(-EMIS*d); vec3 s=suRengi(v/max(d,.001),-cameraPosition.y);
  float f=0.; // fener ışığının suda saçılması
  vec3 a=uFPos-cameraPosition; f=pow(max(dot(v/max(d,.001),uFYon),0.),90.)*uFener*.035;
  s+=vec3(.35,.75,.8)*f;
  float pr=length(uPatPos-cameraPosition); s+=vec3(1.,.5,.2)*uPat*pow(max(dot(v/max(d,.001),(uPatPos-cameraPosition)/pr),0.),5.)*exp(-pr*.02);
  return c*e+s*(1.-e);
}`;
const VERT = /* glsl */`
#include <common>
#include <skinning_pars_vertex>
varying vec3 vW,vN; varying vec2 vUv; varying float vD;
uniform float uT; uniform vec4 uYuz; uniform vec2 uTekrar;
void main(){
  vUv=uv*uTekrar; vD=0.;
  #include <beginnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <begin_vertex>
  #include <skinning_vertex>
  float ph=uYuz.w;
  #ifdef USE_INSTANCING
    ph+=float(gl_InstanceID)*1.7;
  #endif
  #ifdef YUZME
    float k=(uYuz.y-position.z)/(2.*uYuz.y); // 0 baş, 1 kuyruk
    float w=uYuz.x*(.12+k*k)*uYuz.y; transformed.x+=sin(ph-k*4.2)*w;
    objectNormal.z+=cos(ph-k*4.2)*uYuz.x*k*1.6*sign(objectNormal.x);
  #endif
  vec4 wp=vec4(transformed,1.); vec3 n=objectNormal;
  #ifdef USE_INSTANCING
    wp=instanceMatrix*wp; n=mat3(instanceMatrix)*n;
  #endif
  wp=modelMatrix*wp; n=mat3(modelMatrix)*n;
  #ifdef SALLAN
    float h=position.y*position.y; wp.x+=(sin(uT*.9+wp.x*.35+wp.z*.2)*.22+sin(uT*2.1+ph)*.04)*h; wp.z+=cos(uT*.7+wp.z*.4)*.12*h; n=vec3(0.,1.,0.); vD=position.y;
  #endif
  vW=wp.xyz; vN=n; gl_Position=projectionMatrix*viewMatrix*wp;
}`;
const FRAG = ORTAK + /* glsl */`
varying vec3 vW,vN; varying vec2 vUv; varying float vD;
uniform vec3 uRenk,uIsi; uniform float uPar,uSert,uKabart; uniform sampler2D uMap,uNor,uMap2,uNor2;
vec3 egri(vec3 N,vec3 m,vec2 uv){ // teğetsiz normal haritası
  vec3 a=dFdx(vW),b=dFdy(vW); vec2 s=dFdx(uv),t=dFdy(uv);
  vec3 p=cross(b,N),q=cross(N,a); vec3 X=p*s.x+q*t.x,Y=p*s.y+q*t.y;
  float k=inversesqrt(max(max(dot(X,X),dot(Y,Y)),1e-12)); return normalize(X*k*m.x*uKabart+Y*k*m.y*uKabart+N*m.z);
}
float kostik(float der){
  vec2 p=vW.xz+uGunes.xz/uGunes.y*der; float bl=clamp(der*.09,0.,2.6);
  float a=texture2D(uKostik,p*.19+vec2(uT*.021,uT*.013),bl).r,b=texture2D(uKostik,p*.23+vec2(-uT*.017,uT*.019)+.4,bl).r;
  return min(a,b)*3.6;
}
void main(){
  vec3 N=normalize(vN); if(!gl_FrontFacing) N=-N; vec3 V=normalize(cameraPosition-vW); float par=uPar; vec3 al=uRenk;
  #ifdef ZEMIN
    vec2 g=vW.xz; float egim=1.-N.y; float ben=texture2D(uDalga,g*.017).r;
    float t=smoothstep(.10,.30,egim+(ben-.5)*.55);
    vec3 k=texture2D(uMap,g*.16).rgb; float ky=dot(k,vec3(.3,.5,.2)); k=mix(vec3(ky),k,.35)*vec3(2.5,2.45,2.2);
    k*=.78+.5*texture2D(uDalga,g*.05).g;
    vec3 a3=abs(N); vec2 kg=a3.y>.62?g:(a3.x>a3.z?vW.zy:vW.xy); vec3 r=texture2D(uMap2,kg*.22).rgb*texture2D(uMap2,kg*.061+.3).rgb*1.55; r*=mix(vec3(.55,.62,.48),vec3(1.),ben);
    al=mix(k,r,t);
    vec3 m=mix(texture2D(uNor,g*.16).xyz,texture2D(uNor2,kg*.22).xyz,t)*2.-1.; m.xy*=mix(1.5,1.9,t);
    N=normalize(N+(a3.y>.62||t<.5?vec3(m.x,0.,-m.y):(a3.x>a3.z?vec3(0.,m.y,m.x):vec3(m.x,m.y,0.)))*.8);
  #elif defined(UCEKSEN)
    vec3 an=abs(N); vec2 uv2=an.y>an.x&&an.y>an.z?vW.xz:(an.x>an.z?vW.zy:vW.xy); uv2*=uSert;
    al=texture2D(uMap,uv2).rgb*uRenk; vec3 m=texture2D(uNor,uv2).xyz*2.-1.; N=egri(N,m,uv2);
    float us=smoothstep(.45,.95,N.y+(texture2D(uDalga,vW.xz*.3).r-.5)*.9); al=mix(al,texture2D(uMap2,uv2*1.3).rgb*vec3(.50,.52,.38),us*.8); par*=1.-us;
  #else
    #ifdef HARITA
      vec4 tx=texture2D(uMap,vUv); 
      #ifdef KESIK
        if(tx.a<.45) discard; al=tx.rgb*uRenk*mix(.6,2.1,clamp(vD,0.,1.));
      #else
        al=tx.rgb*uRenk;
      #endif
    #endif
    #ifdef NORMALH
      N=egri(N,texture2D(uNor,vUv).xyz*2.-1.,vUv);
    #endif
  #endif
  float der=max(-vW.y,0.); vec3 at=exp(-DERIN*der); float gl=dot(N,uGunes);
  #ifdef SALLAN
    gl=.55+.35*max(-dot(V,uGunes),0.);
  #endif
  float ks=vW.y>0.?1.:mix(1.,kostik(der),.80*exp(-der*.035));
  vec3 I=vec3(1.,.96,.88)*2.5*max(gl,0.)*ks*at;
  I+=mix(vec3(.10,.16,.15),vec3(.42,.62,.68),N.y*.5+.5)*at*1.05;
  vec3 h=normalize(V+uGunes); float sp=pow(max(dot(N,h),0.),mix(12.,90.,par))*par*1.3*max(gl,0.)*ks;
  vec3 S=at*sp;
  if(uFener>0.){ vec3 L=uFPos-vW; float d=length(L); L/=d; float kn=smoothstep(.80,.985,dot(-L,uFYon)); 
    if(kn>0.){ vec3 f=vec3(1.,.97,.9)*uFener*kn/(1.+d*d*.055)*exp(-EMIS*d*.6)*(.3+.7*smoothstep(.5,9.,d)); I+=f*max(dot(N,L),0.)*2.3; S+=f*pow(max(dot(N,normalize(L+V)),0.),40.)*par*2.; } }
  if(uPat>0.){ vec3 L=uPatPos-vW; float d=length(L); I+=vec3(1.,.55,.25)*uPat*40.*max(dot(N,L/d),0.)/(1.+d*d*.03)*exp(-d*.05); }
  vec3 c=al*I+S+uIsi;
  gl_FragColor=vec4(sis(c,vW),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export function malzeme(o = {}) {
  const def = {};
  for (const [k, d] of [['zemin', 'ZEMIN'], ['uceksen', 'UCEKSEN'], ['kesik', 'KESIK'], ['sallan', 'SALLAN'], ['yuzme', 'YUZME'], ['map', 'HARITA'], ['nor', 'NORMALH']]) if (o[k]) def[d] = '';
  return new T.ShaderMaterial({
    defines: def, side: o.side ?? T.FrontSide, vertexShader: VERT, fragmentShader: FRAG,
    uniforms: {
      ...U, uRenk: { value: new T.Color(o.renk ?? 0xffffff) }, uIsi: { value: new T.Color(0, 0, 0) }, uPar: { value: o.par ?? .1 }, uSert: { value: o.olcek ?? .2 }, uKabart: { value: o.kabart ?? 1 },
      uMap: { value: o.map ?? null }, uNor: { value: o.nor ?? null }, uMap2: { value: o.map2 ?? null }, uNor2: { value: o.nor2 ?? null }, uYuz: { value: new T.Vector4(...(o.yuzme || [0, 1, 0, 0])) }, uTekrar: { value: new T.Vector2(o.tek ?? 1, o.tek ?? 1) },
    },
  });
}
const basit = (vs, fs, o = {}) => new T.ShaderMaterial({ uniforms: { ...U, ...(o.u || {}) }, vertexShader: vs, fragmentShader: ORTAK + fs, transparent: !!o.seffaf, depthWrite: o.dw ?? !o.seffaf, depthTest: o.dt ?? true, side: o.side ?? T.FrontSide, blending: o.bl ?? T.NormalBlending });
const SON = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';

export function arkaplan() { // sonsuz mavi / gökyüzü
  const m = new T.Mesh(new T.SphereGeometry(300, 32, 20), basit('varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);gl_Position=p.xyww;}',
    'varying vec3 d;void main(){vec3 n=normalize(d);vec3 c=cameraPosition.y>0.?gok(n):sis(vec3(0.),cameraPosition+n*300.);gl_FragColor=vec4(c,1.);' + SON + '}', { side: T.BackSide, dw: false }));
  m.material.depthFunc = T.LessEqualDepth; m.frustumCulled = false; m.renderOrder = 5; return m;
}
export function yuzey() { // Snell penceresi: alttan bakınca gök yalnız ~97° koni içinde görünür
  const g = new T.CircleGeometry(170, 64); g.rotateX(-Math.PI / 2);
  const m = new T.Mesh(g, basit('varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}', /* glsl */`
  varying vec3 w;
  void main(){ vec3 v=w-cameraPosition;float d=length(v);v/=d; float yk=exp(-d*.02);
    vec2 a=texture2D(uDalga,w.xz*.045+uT*vec2(.011,.007)).xy+texture2D(uDalga,w.xz*.13-uT*vec2(.013,.017)).xy*.6+texture2D(uDalga,w.xz*.41+uT*vec2(.03,-.02)).xy*.35*yk-.975;
    vec3 N=normalize(vec3(a.x*.62,1.,a.y*.62)); vec3 c;
    if(cameraPosition.y<0.){
      vec3 r=refract(v,-N,1.333); float dr=-cameraPosition.y;
      vec3 ic=suRengi(reflect(v,-N),1.)*.9;
      if(dot(r,r)>.01){ float f=pow(1.-max(dot(r,N),0.),4.); vec3 g=min(gok(r),vec3(9.)); c=mix(g*vec3(.75,.95,.95),ic,clamp(f,0.,1.)); } else c=ic;
      c=sis(c,w);
    } else {
      float f=.02+.98*pow(1.-max(dot(-v,N),0.),5.); vec3 r=reflect(v,N); r.y=abs(r.y);
      c=mix(vec3(.008,.085,.12),gok(r),f); c+=vec3(1.,.9,.7)*pow(max(dot(r,uGunes),0.),260.)*6.; c=sis(c,w);
    }
    gl_FragColor=vec4(c,1.);${SON}}`, { side: T.DoubleSide }));
  m.frustumCulled = false; m.renderOrder = 4; return m;
}
export function isinlar(n = 16) { // güneş huzmeleri
  const g = new T.InstancedBufferGeometry(), p = new T.PlaneGeometry(1, 1); g.index = p.index; g.attributes.position = p.attributes.position; g.instanceCount = n;
  g.setAttribute('s', new T.InstancedBufferAttribute(new Float32Array(Array.from({ length: n * 4 }, () => Math.random())), 4));
  const m = new T.Mesh(g, basit(/* glsl */`attribute vec4 s;varying vec2 q;varying float a;uniform float uT;uniform vec3 uGunes;
  void main(){ q=position.xy+.5; float R=36.; vec2 c=mod(s.xy*R-cameraPosition.xz,R)-R*.5+cameraPosition.xz;
    vec3 ek=normalize(uGunes+vec3(0.,.5,0.)); vec3 b=vec3(c.x,0.,c.y); float L=26.; vec3 o=b-ek*L*(1.-q.y);
    vec3 yan=normalize(cross(ek,cameraPosition-o)); vec3 w=o+yan*position.x*(.7+s.z*2.6)*(1.6-.6*q.y);
    float d=length(c-cameraPosition.xz); a=smoothstep(R*.5,R*.3,d)*smoothstep(1.5,5.,d)*(.35+.65*pow(.5+.5*sin(uT*(.25+s.w*.4)+s.z*40.),2.))*exp(min(cameraPosition.y,0.)*.055)*step(cameraPosition.y,0.);
    gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
    `varying vec2 q;varying float a;void main(){float x=abs(q.x-.5)*2.;float f=(1.-x*x);f*=f;f*=smoothstep(0.,.75,q.y)*smoothstep(1.,.93,q.y)*(.7+.3*texture2D(uKostik,vec2(q.x*.35+a,uT*.01)).r);gl_FragColor=vec4(vec3(.30,.62,.62)*f*a*.16,1.);}`, { seffaf: true, bl: T.AdditiveBlending, side: T.DoubleSide }));
  m.frustumCulled = false; m.renderOrder = 8; return m;
}
export function tanecik(n = 800) { // suda asılı parçacıklar: derinlik ve hız hissi verir
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(Array.from({ length: n * 3 }, () => Math.random())), 3));
  const m = new T.Points(g, basit(/* glsl */`uniform float uT;varying vec3 w;varying float a;void main(){float R=11.;vec3 p=position*R+vec3(sin(uT*.2+position.z*9.)*.3,-uT*.03,cos(uT*.17+position.x*9.)*.3);
    p=mod(p-cameraPosition,R)-R*.5+cameraPosition;w=p;vec4 v=viewMatrix*vec4(p,1.);float d=-v.z;a=smoothstep(R*.5,R*.25,length(p-cameraPosition))*smoothstep(.25,.7,d)*step(p.y,-.05);gl_PointSize=clamp((3.+position.x*7.)/max(d,.2),1.,14.);gl_Position=projectionMatrix*v;}`,
    /* glsl */`varying vec3 w;varying float a;void main(){float r=length(gl_PointCoord-.5)*2.;float f=exp(-r*r*3.)*a;vec3 at=exp(-DERIN*max(-w.y,0.));vec3 L=w-uFPos;float d=length(L);float k=smoothstep(.82,.98,dot(L/d,uFYon))*uFener/(1.+d*d*.12);gl_FragColor=vec4(vec3(.5,.75,.72)*at*.32+vec3(1.)*k*1.3,f*(.45+k*.5));${SON}}`, { seffaf: true }));
  m.frustumCulled = false; m.renderOrder = 9; return m;
}
export class Puf { // kabarcık (tip 0), kan/kum bulutu (tip 1), kıvılcım (tip 2)
  constructor(n = 420) {
    this.n = n; this.i = 0; this.p = Array.from({ length: n }, () => ({ o: 0 }));
    const g = new T.BufferGeometry(); this.pos = new Float32Array(n * 3).fill(-999); this.v = new Float32Array(n * 4);
    g.setAttribute('position', new T.BufferAttribute(this.pos, 3)); g.setAttribute('v', new T.BufferAttribute(this.v, 4));
    this.mesh = new T.Points(g, basit(`attribute vec4 v;varying vec4 q;varying vec3 w;void main(){q=v;w=position;vec4 p=viewMatrix*vec4(position,1.);gl_PointSize=min(v.x*projectionMatrix[1][1]*700./max(-p.z,.15),420.);gl_Position=projectionMatrix*p;}`,
      /* glsl */`varying vec4 q;varying vec3 w;void main(){vec2 u=gl_PointCoord-.5;float r=length(u)*2.;if(r>1.)discard;vec3 at=exp(-DERIN*max(-w.y,0.));vec4 c;
      if(q.z<.5){float k=smoothstep(.55,.97,r)*smoothstep(1.,.95,r);float p=smoothstep(.28,.05,length(u-vec2(-.17,-.2)));c=vec4(vec3(.55,.85,.9)*at*(.25+k*.9+p*1.6),(.10+k*.6+p*.8)*q.y);}
      else if(q.z<1.5){float n=texture2D(uDalga,u*.5+q.w).r;float f=smoothstep(1.,.1,r+(n-.5)*.9);vec3 al=q.w>.5?vec3(.42,.012,.008):vec3(.5,.45,.36);vec3 L=w-uFPos;float d=length(L);float k=smoothstep(.82,.98,dot(L/d,uFYon))*uFener/(1.+d*d*.06);c=vec4(sis(al*(at*1.1+k*2.),w),f*q.y);}
      else{c=vec4(vec3(1.,.55,.2)*4.,q.y*(1.-r));}
      gl_FragColor=c;${SON}}`, { seffaf: true }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 10;
  }
  ekle(tip, x, y, z, boy, omur, vx = 0, vy = 0, vz = 0, buyu = 0, alfa = 1, kan = 0) { const p = this.p[this.i = (this.i + 1) % this.n]; Object.assign(p, { tip, x, y, z, boy, omur, o: omur, vx, vy, vz, buyu, alfa, kan: tip === 1 ? (kan ? .55 + Math.random() * .4 : Math.random() * .45) : 0 }); }
  kabarcik(p, n, yay = .15, boy = .03) { for (let i = 0; i < n; i++) this.ekle(0, p.x + (Math.random() - .5) * yay, p.y + (Math.random() - .5) * yay, p.z + (Math.random() - .5) * yay, boy * (.3 + Math.random()), 3 + Math.random() * 3, (Math.random() - .5) * yay * 2, .5 + Math.random() * .6, (Math.random() - .5) * yay * 2); }
  bulut(p, n, yay, boy, kan, omur = 7) { for (let i = 0; i < n; i++) this.ekle(1, p.x + (Math.random() - .5) * yay, p.y + (Math.random() - .5) * yay, p.z + (Math.random() - .5) * yay, boy * (.5 + Math.random()), omur * (.6 + Math.random() * .6), (Math.random() - .5) * yay * .4, (Math.random() - .3) * yay * .2, (Math.random() - .5) * yay * .4, boy * .35, kan ? .5 : .32, kan); }
  guncelle(dt) {
    for (let i = 0; i < this.n; i++) {
      const p = this.p[i]; if (p.o <= 0) { this.pos[i * 3 + 1] = -999; this.v[i * 4 + 1] = 0; continue; }
      p.o -= dt; const s = Math.exp(-dt * (p.tip ? 1.2 : 1.8)); p.vx *= s; p.vz *= s; if (p.tip) p.vy *= s; else if (p.y > -.05) p.o = 0;
      p.x += p.vx * dt + (p.tip ? 0 : Math.sin(p.o * 9 + i) * .12 * dt); p.y += p.vy * dt; p.z += p.vz * dt; p.boy += p.buyu * dt;
      this.pos.set([p.x, p.y, p.z], i * 3); const k = p.o / p.omur; this.v.set([p.boy, p.alfa * Math.min(1, k * 2.2) * Math.min(1, (1 - k) * 12 + .1), p.tip, p.kan], i * 4);
    }
    this.mesh.geometry.attributes.position.needsUpdate = this.mesh.geometry.attributes.v.needsUpdate = true;
  }
}
export function maske() { // maske çerçevesi + hızda daralan görüş (mide bulantısını azaltır) + ekran flaşları
  const u = { uDar: { value: 0 }, uCol: { value: new T.Vector4(0, 0, 0, 0) } };
  const m = new T.Mesh(new T.SphereGeometry(.4, 40, 30), new T.ShaderMaterial({ uniforms: u, side: T.BackSide, transparent: true, depthTest: false, depthWrite: false, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 p;uniform float uDar;uniform vec4 uCol;void main(){vec3 d=normalize(p);float a=acos(clamp(-d.z,-1.,1.));float e=mix(1.10,.52,uDar);float k=smoothstep(e-.10-.12*uDar,e+.08,a)*mix(.9,.97,uDar);gl_FragColor=vec4(mix(vec3(.0,.012,.02),uCol.rgb,uCol.a*(1.-k*.5)),max(k,uCol.a));}' }));
  m.renderOrder = 999; m.frustumCulled = false; m.userData.u = u; return m;
}
