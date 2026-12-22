// One solid material for the whole world, a furnished-room window shader, leaves, water and sky.
import { MeshLambertMaterial, ShaderMaterial, LineBasicMaterial, DoubleSide, BackSide, Color, Vector3, Matrix4, CanvasTexture, SRGBColorSpace } from 'three';

export const env = {            // shared by every material
  uFog: { value: new Color() }, uFogD: { value: .0034 }, uGlow: { value: 0 }, uDay: { value: 1 },
  uTop: { value: new Color() }, uHor: { value: new Color() }, uSun: { value: new Vector3(0, 1, 0) }, uSunC: { value: new Color() }, uStars: { value: 0 },
  uBpE: { value: 0 }, uTime: { value: 0 },
};
export const drawing = {        // the house can be shown as a drawing above a moving cut line
  uBp: { value: 0 }, uClay: { value: 0 }, uSweep: { value: 99 },
};
const inert = { uBp: env.uBpE, uClay: { value: 0 }, uSweep: { value: -99 } };

const COMMON = /* glsl */`
uniform vec3 uFog,uTop,uHor; uniform float uFogD,uGlow,uDay,uBpE,uBp,uClay,uSweep;
float h11(float n){return fract(sin(n*127.1)*43758.5453);}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.5+vn(p*2.1+7.)*.3+vn(p*4.3+3.)*.2;}
const vec3 BP=vec3(.012,.036,.105), BPL=vec3(.33,.52,.95), HOT=vec3(1.6,.42,.16);
float grid(vec2 p,float s){vec2 q=p/s,w=fwidth(q)*1.2;vec2 g=smoothstep(w,vec2(0),abs(fract(q-.5)-.5));return max(g.x,g.y)*clamp(.6/max(max(w.x,w.y),1e-4)*.06,0.,1.);}
vec3 finish(vec3 c,vec3 wp,vec3 n){
  float above=smoothstep(uSweep-.02,uSweep+.02,wp.y), k=uBp*above;
  vec3 d=BP*(1.+.9*max(n.y,0.)+.45*max(n.z,0.));
  if(n.y>.9&&wp.y<.2){float v=1.-smoothstep(18.,95.,length(wp.xz));d=BP+BPL*(.05*grid(wp.xz,1.)+.16*grid(wp.xz,5.))*v;}
  c=mix(c,d,k);
  c+=HOT*uBp*smoothstep(.09,.0,abs(wp.y-uSweep))*step(-50.,uSweep);
  float dist=length(wp-cameraPosition), f=1.-exp(-pow(dist*uFogD,1.6));
  return mix(c,mix(uFog,BP,uBpE),clamp(f,0.,1.));
}`;

const PATTERN = /* glsl */`
vec3 pattern(vec3 col,float id,vec3 p,vec3 n,out float emit){
  emit=0.; vec3 a=abs(n); vec2 uv=a.y>.6?p.xz:(a.x>a.z?p.zy:p.xy); int i=int(id+.5); float big=(i==1||i==2||i==5||i==7)?vn(uv*.42+p.y*.1)*.7+vn(uv*1.1+7.)*.3:0.;
  if(i==1){ vec2 q=uv/vec2(.24,.082); float r=floor(q.y); q.x+=mod(r,2.)*.5; vec2 b=floor(q),f=fract(q); vec2 w=fwidth(q);
    float fade=1.-smoothstep(.35,.9,max(w.x,w.y)); vec2 m=smoothstep(vec2(.0),vec2(.05,.13)+w,min(f,1.-f)*vec2(1.,1.));
    float mort=(1.-m.x*m.y)*fade; float t=h21(b+3.); col*=mix(1.,.68+.6*t,fade*.9+.1); col=mix(col,vec3(.44,.38,.31),mort*.75); col*=.86+.28*big; }
  else if(i==2){ float l=a.y>.6?uv.y:uv.y; float w=fwidth(l/.28); float s=fract(l/.28); float line=smoothstep(.05+w,.0,min(s,1.-s))*(1.-smoothstep(.3,.8,w));
    if(a.y>.6){line=0.;l=0.;} col*=(.88+.22*big)*(1.-.14*line)*(.97+.06*h11(floor(l/.28))); }
  else if(i==3){ float g=vn(vec2(uv.x*22.,uv.y*1.3)); col*=.74+.5*g; col*=.92+.16*h11(floor((p.x+p.z)*6.)); }
  else if(i==4){ float g=vn(p.xz*2.6)*.5+vn(p.xz*9.)*.5; float far=smoothstep(8.,50.,length(p-cameraPosition)); col*=mix(.6+.8*g,1.,far*.6); col=mix(col,col*vec3(1.35,1.14,.7),vn(p.xz*.45)*.5); }
  else if(i==5){ vec2 q=p.xz/.8,f=fract(q),w=fwidth(q); vec2 m=smoothstep(vec2(0),vec2(.018)+w,min(f,1.-f)); float fade=1.-smoothstep(.3,.9,max(w.x,w.y)); col*=mix(1.,.62,(1.-m.x*m.y)*fade); col*=.9+.18*h21(floor(q))*fade+.1*big; }
  else if(i==6){ col*=.78+.3*vn(p.xz*1.2)+.18*vn(p.xz*14.); }
  else if(i==7){ float st=vn(vec2(uv.x*2.2,uv.y*.18)); col*=.9+.16*big; col*=1.-.11*st*st*(a.y>.6?0.:1.); }
  else if(i==8){ vec2 q=p.xz/vec2(.22,.11); q.x+=mod(floor(q.y),2.)*.5; vec2 f=fract(q),w=fwidth(q); float fade=1.-smoothstep(.35,.9,max(w.x,w.y)); vec2 m=smoothstep(vec2(0),vec2(.07,.13)+w,min(f,1.-f)); col*=mix(1.,.66+.6*h21(floor(q)),fade); col*=mix(1.,.6,(1.-m.x*m.y)*fade); }
  else if(i==9){ emit=1.; }
  else if(i==10){ col*=.72+.5*fbm(p.xz*.22); col=mix(col,vec3(.13,.17,.07),smoothstep(.5,.72,fbm(p.xz*.09+11.))*.75); }
  else if(i==11){ emit=2.; }
  else if(i==13){ float s=sin(uv.x*26.); col*=.86+.14*s; }
  return col;
}`;

function patch(m, d, o = {}) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, env, d);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\n${o.solid ? 'attribute vec2 aP; varying vec2 vP;' : ''} ${o.leaf ? 'attribute vec3 aN; attribute float aT; varying float vT;' : ''} varying vec3 vWp,vWn;`)
      .replace('#include <beginnormal_vertex>', o.leaf ? 'vec3 objectNormal=aN;' : '#include <beginnormal_vertex>')
      .replace('#include <defaultnormal_vertex>', o.leaf ? 'vec3 transformedNormal=normalMatrix*objectNormal;' : '#include <defaultnormal_vertex>')
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 wq=vec4(transformed,1.); vec3 wn=${o.leaf ? 'aN' : 'objectNormal'};
        #ifdef USE_INSTANCING
          wq=instanceMatrix*wq; ${o.leaf ? '' : 'wn=mat3(instanceMatrix)*(wn/vec3(dot(instanceMatrix[0],instanceMatrix[0]),dot(instanceMatrix[1],instanceMatrix[1]),dot(instanceMatrix[2],instanceMatrix[2])));'}
        #endif
        vWp=(modelMatrix*wq).xyz; vWn=normalize(mat3(modelMatrix)*wn); ${o.solid ? 'vP=aP;' : ''} ${o.leaf ? 'vT=aT;' : ''}`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vWp,vWn; ${o.solid ? 'varying vec2 vP;' : ''} ${o.leaf ? 'varying float vT;' : ''}\n${COMMON}\n${o.solid ? PATTERN : ''}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float emit=0.; float clay=uClay*smoothstep(uSweep-.02,uSweep+.02,vWp.y);
        ${o.solid ? 'diffuseColor.rgb=pattern(diffuseColor.rgb,vP.x,vWp,vWn,emit);' : ''}
        ${o.leaf ? 'diffuseColor.rgb*=.8+.9*vT;' : ''}
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.7,.66,.58),clay);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        ${o.solid ? `float warm=uGlow*(1.-uBp)*(1.-clay);
        if(emit>1.5) totalEmissiveRadiance+=vec3(1.,.62,.28)*9.*uGlow;
        else if(emit>.5){ totalEmissiveRadiance+=mix(vec3(1.,.55,.2),vec3(1.,.78,.5),h11(floor(vP.y+.5)*7.))*step(.42,h11(floor(vP.y+.5)))*(.35+1.1*h11(floor(vP.y+.5)+4.))*uGlow; diffuseColor.rgb=mix(uHor,uTop,.6)*.16; }
        else totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.55,.22)*vP.y*warm*(vWn.y<-.5?1.5:.55);` : ''}
        ${o.leaf ? 'totalEmissiveRadiance+=diffuseColor.rgb*uSunColLeaf*(.05+.5*pow(max(dot(normalize(vWp-cameraPosition),uSun),0.),5.));' : ''}`)
      .replace('#include <fog_fragment>', 'gl_FragColor.rgb=finish(gl_FragColor.rgb,vWp,normalize(vWn));');
    if (o.leaf) s.fragmentShader = s.fragmentShader.replace('uniform vec3 uFog', 'uniform vec3 uSun,uSunC;\n#define uSunColLeaf uSunC\nuniform vec3 uFog');
  };
  m.customProgramCacheKey = () => JSON.stringify(o) + (d === drawing);
  return m;
}

export const solid = d => patch(new MeshLambertMaterial({ vertexColors: true }), d || inert, { solid: 1 });
export const jaliMat = d => patch(new MeshLambertMaterial({ color: '#dccba9' }), d || inert, {});

function leafTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  x.clearRect(0, 0, 128, 128);
  for (let i = 0; i < 78; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 51; x.save(); x.translate(64 + Math.cos(a) * d, 64 + Math.sin(a) * d); x.rotate(r() * 6.283); const g = 165 + r() * 90 | 0; x.fillStyle = `rgb(${g},${g},${g})`; x.beginPath(); x.ellipse(0, 0, 8.6, 3.3, 0, 0, 6.3); x.fill(); x.restore(); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t;
}
export const leafMat = () => patch(new MeshLambertMaterial({ map: leafTexture(), alphaTest: .42, side: DoubleSide }), inert, { leaf: 1 });

export const edgeMat = d => {
  const m = new LineBasicMaterial({ color: '#cfe0ff', transparent: true, depthWrite: false });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, d);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vY;').replace('#include <project_vertex>', '#include <project_vertex>\nvY=(modelMatrix*vec4(transformed,1.)).y; gl_Position.z-=.0006*gl_Position.w;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vY; uniform float uBp,uClay,uSweep;').replace('#include <opaque_fragment>', '#include <opaque_fragment>\nif(vY<uSweep) discard; gl_FragColor.a=max(uBp,uClay*.35); gl_FragColor.rgb=mix(vec3(.09,.08,.07),gl_FragColor.rgb*1.15,uBp);');
  };
  return m;
};

/** Windows with rooms behind them, traced per pixel, no geometry. aP = (sky occlusion, seed). */
export const roomGlass = d => new ShaderMaterial({
  uniforms: { ...env, ...(d || inert) },
  vertexShader: /* glsl */`attribute vec2 aP; varying vec3 vL,vN,vWp; varying vec2 vP;
    void main(){ vP=aP; vN=normalize(normal); vec3 sc=vec3(length(modelMatrix[0].xyz),1.,length(modelMatrix[2].xyz)); vL=position*sc; vec4 w=modelMatrix*vec4(position,1.); vWp=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: /* glsl */`varying vec3 vL,vN,vWp; varying vec2 vP; ${COMMON}
    void main(){
      vec3 n=normalize(vN), rd=normalize(vWp-cameraPosition);
      if(abs(n.y)>.5){ gl_FragColor=vec4(finish(vec3(.02),vWp,n),1.); return; }
      bool sx=abs(n.x)>.5; float u=sx?vL.z:vL.x; vec3 d=vec3(sx?rd.z:rd.x,rd.y,max(-dot(rd,n),.02));
      float hg=floor(vP.y/100.)/10., base=floor(vP.x)/20., oc=fract(vP.x)/.9; vec3 R=vec3(3.1,hg,4.6); float seed=floor(mod(vP.y,100.))*17.+floor(u/R.x)*3.7+(sx?91.:0.); float x=mod(u,R.x), y=clamp(vL.y-base,0.,hg);
      float tx=(d.x>0.?R.x-x:x)/max(abs(d.x),1e-4), ty=(d.y>0.?R.y-y:y)/max(abs(d.y),1e-4), tz=R.z/d.z;
      float t=min(tx,min(ty,tz)); vec3 h=vec3(x,y,0.)+d*t;
      float hs=h11(seed); vec3 wall=hs<.3?vec3(.72,.62,.48):hs<.55?vec3(.62,.36,.22):hs<.8?vec3(.76,.72,.64):vec3(.3,.36,.33);
      vec3 al=wall; if(t==ty) al=d.y>0.?vec3(.82,.78,.7):vec3(.3,.19,.11)*(.8+.4*step(.5,fract(h.x*3.)));
      if(t==tz){ vec2 a=vec2(h.x-R.x*(.35+.3*h11(seed+2.)),h.y-1.75); if(abs(a.x)<.55&&abs(a.y)<.38) al=mix(vec3(.12,.1,.09),vec3(.5,.3,.16),h11(seed+5.)); }
      vec3 lamp=vec3(R.x*.5,R.y-.35,2.); vec3 L=lamp-h; float at=1./(1.+dot(L,L)*.55);
      float on=step(.16,h11(seed+9.)); float shade=(.25+1.9*at);
      vec3 col=al*vec3(1.,.6,.29)*shade*uGlow*on*1.25 + al*uDay*.34*exp(-h.z*.42);
      if(t==ty&&d.y>0.){ float r=length(h.xz-lamp.xz); col+=vec3(1.,.72,.42)*smoothstep(.34,.2,r)*4.*uGlow*on; }
      float tf=1.9/d.z; if(tf<t){ vec3 f=vec3(x,y,0.)+d*tf; float c=R.x*(.3+.4*h11(seed+3.)); float sofa=step(abs(f.x-c),1.05)*step(f.y,.78-.25*step(abs(f.x-c),.85)*step(.52,f.y)); float pl=step(length((f.xy-vec2(c+1.25,1.15))*vec2(1.,.62)),.3);
        if(sofa>.5) col=mix(vec3(.2,.13,.09),vec3(.42,.3,.2),h11(seed+7.))*(vec3(1.,.66,.36)*uGlow*on*.8+uDay*.16); else if(pl>.5) col=vec3(.05,.09,.04)*(uGlow*on*1.3+uDay*.4); }
      if(h11(seed+12.)>.5){ float w=.32+.3*h11(seed+13.); float cx=h11(seed+14.)>.5?x:R.x-x; if(cx<R.x*w){ float fold=.72+.28*sin(cx*30.); col=mix(col,vec3(.86,.76,.6)*fold*(uGlow*on*vec3(1.,.68,.4)*.75+uDay*.24),.82); } }
      vec3 r=reflect(rd,n); float fr=.05+.95*pow(1.-clamp(-dot(rd,n),0.,1.),5.); vec3 sky=mix(uHor,uTop,smoothstep(0.,.55,max(r.y,0.)))*(r.y<0.?.35:1.);
      col=mix(col,sky,fr*oc);
      float m=mod(u,1.55); float fw=fwidth(u); float frame=1.-smoothstep(.028,.028+fw,min(m,1.55-m)); frame=max(frame,1.-smoothstep(.06,.06+fw,y)); 
      col=mix(col,vec3(.03,.028,.026)*(.4+uDay),frame);
      col=mix(col,vec3(.5,.47,.41)*(.35+uDay*.8),uClay*smoothstep(uSweep-.02,uSweep+.02,vWp.y));
      gl_FragColor=vec4(finish(col,vWp,n),1.);
    }`,
});

export const SKY = /* glsl */`
uniform vec3 uSun,uSunC; uniform float uStars;
vec3 skyColor(vec3 d,float disc){
  float y=max(d.y,0.),t=1.-exp(-y*3.4); vec3 c=mix(uHor,uTop,t); c=mix(c,vec3(dot(c,vec3(.3,.59,.11)))*vec3(1.02,1.01,.95),1.9*t*(1.-t));
  float s=max(dot(d,uSun),0.); float low=1.-smoothstep(.0,.35,uSun.y);
  c+=uSunC*(pow(s,7.)*.16*low+pow(s,60.)*.22+disc*smoothstep(.99972,.99985,s)*14.);
  vec2 q=d.xz/(d.y+.16); float cl=d.y>.02?smoothstep(.5,.86,fbm(q*vec2(.7,2.1)+3.)*.62+(vn(q*vec2(2.2,5.)+9.)*.65+vn(q*vec2(5.,11.)+2.)*.35)*.42):0.; 
  c=mix(c,mix(uHor*1.12+uSunC*(.06+.3*pow(s,3.)),uTop*1.7,.22),cl*.62*smoothstep(.02,.22,d.y));
  if(uStars>0.&&d.y>0.){ vec2 g=vec2(atan(d.z,d.x)*90.,d.y*130.); vec2 id=floor(g); float r=h21(id); vec2 o=fract(g)-.5-(.6*vec2(h21(id+3.),h21(id+8.))-.3); c+=vec3(.8,.85,1.)*step(.975,r)*smoothstep(.12,.0,length(o))*uStars*smoothstep(.03,.3,d.y)*1.3; }
  return c;
}`;
export const skyMat = () => new ShaderMaterial({
  side: BackSide, depthWrite: false, uniforms: { ...env, ...inert },
  vertexShader: 'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=vec4(p.xy,p.w*.99999,p.w);}',
  fragmentShader: `varying vec3 vD;${COMMON}${SKY}void main(){vec3 c=skyColor(normalize(vD),1.);gl_FragColor=vec4(mix(c,BP,uBpE),1.);}`,
});

export const waterMat = () => new ShaderMaterial({
  uniforms: { ...env, ...inert, tR: { value: null }, uRM: { value: new Matrix4() }, uHasR: { value: 0 } },
  vertexShader: 'varying vec3 vWp;varying vec4 vR;uniform mat4 uRM;void main(){vec4 w=modelMatrix*vec4(position,1.);vWp=w.xyz;vR=uRM*w;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader: `varying vec3 vWp;varying vec4 vR;uniform sampler2D tR;uniform float uHasR;${COMMON}${SKY}
    void main(){ vec3 rd=normalize(vWp-cameraPosition); vec2 w=vec2(vn(vWp.xz*vec2(2.2,5.)+uSun.xz)-.5,vn(vWp.xz*vec2(3.,6.5)+31.)-.5); vec3 n=normalize(vec3(w.x*.035,1.,w.y*.05)); vec3 r=reflect(rd,n);
      vec3 s=skyColor(normalize(vec3(r.x,max(r.y,.01),r.z)),0.); vec3 q=s; if(uHasR>.5) q=texture2D(tR,vR.xy/vR.w+w*vec2(.012,.035)).rgb;
      float f=.06+.94*pow(1.-max(-rd.y,0.),3.2); vec3 deep=vec3(.02,.075,.085)*(uDay*1.1+.06)+vec3(.05,.16,.15)*uGlow*.35; vec3 c=mix(deep,q,clamp(f+.02,0.,1.));
      gl_FragColor=vec4(finish(c,vWp,vec3(0,.5,0)),1.); }`,
});
