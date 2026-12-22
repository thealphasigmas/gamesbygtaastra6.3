// Seamless linear detail atlas. The channels are aggregate, weathering and dust.
// Separate seed keeps decoration independent of layout and obstacle placement.
import * as T from 'three'
let atlas
export function detail(){
 if(!atlas){
  const n=512, a=new Uint8Array(n*n*4),v=new Float32Array(n*n)
  let seed=143
  for(let i=0;i<v.length;i++)v[i]=(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
  function field(x,y,r){
   const i=x>>r,j=y>>r,m=(512>>r)-1
   let u=x/(1<<r)-i,w=y/(1<<r)-j
   u=u*u*(3-2*u);w=w*w*(3-2*w)
   const l=(i+1)&m,k=((j+1)&m)*512,b=j*512
   return (v[b+i]*(1-u)+v[b+l]*u)*(1-w)+(v[k+i]*(1-u)+v[k+l]*u)*w
  }
  for(let y=0,i=0;y<n;y++)for(let x=0;x<n;x++,i++){
   const patch=.48*field(x,y,6)+.27*field(x,y,4)+.17*field(x,y,3)+.08*field(x,y,1)
   a[4*i]=255*(v[i]*.67+.33*field(x,y,1))
   a[4*i+1]=patch*255
   a[4*i+2]=195*patch+60*field(x,y,2)
   a[4*i+3]=255
  }
  atlas=a
 }
 const t=new T.DataTexture(atlas,512,512)
 t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true
 return t
}
export function stone(m,type,map){
 m.map=map
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 siteP;\n'+s.vertexShader.replace('#include <project_vertex>',`
    vec4 sp=vec4(transformed,1.);
    #ifdef USE_INSTANCING
    sp=instanceMatrix*sp;
    #endif
    siteP=(modelMatrix*sp).xyz;
    #include <project_vertex>`)
  s.fragmentShader='varying vec3 siteP;\n'+s.fragmentShader.replace('#include <map_fragment>',`
   vec2 p=siteP.xz+siteP.y*vec2(.71,.91);
   vec3 grains=texture2D(map,p*.135).rgb;
   float stains=texture2D(map,p*.021).g;
   diffuseColor.rgb*=.52+.36*grains.r+.38*grains.g+.22*stains;
   ${type==='plaster'?`
    float base=smoothstep(.0,1.45,siteP.y+grains.g*.42);
    vec2 coord=vec2(siteP.x+siteP.z,siteP.y);
    float high=step(.3,coord.y)*step(coord.y,3.);
    if(high>.5){
     vec2 blocks=coord*vec2(1.9,4.7);
     blocks.x+=.5*mod(floor(blocks.y),2.);
     vec2 edge=abs(fract(blocks)-.5);
     float mortar=smoothstep(.453,.50,max(edge.x,edge.y));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.22,.187,.146),mortar*.34);
    }
    diffuseColor.rgb*=mix(vec3(.52,.42,.35),vec3(1.),base);
   `:type==='sand'?`
    float ripple=sin(dot(p,vec2(4.,22.))+7.*grains.g+stains*17.);
    vec2 dist=abs(mod(siteP.xz-vec2(360.,-800.)+40.,80.)-40.);
    float nearRoad=min(dist.x,dist.y);
    if(abs(siteP.x-360.)<133.&&abs(siteP.z+800.)<218.&&nearRoad>7.96){
     vec2 tile=fract(siteP.xz*vec2(1.7,1.24));
     vec2 joint=min(tile,1.-tile)/max(fwidth(tile),vec2(.001));
     float mortar=smoothstep(0.,.76,min(joint.x,joint.y));
     diffuseColor.rgb=mix(vec3(.148,.132,.114)*(.67+.36*grains.r+.34*stains)*(.63+.37*mortar),diffuseColor.rgb,smoothstep(10.,13.,nearRoad));
    }
    diffuseColor.rgb*=1.+.096*ripple*(1.-smoothstep(11.,49.,length(vViewPosition)));
    diffuseColor.rgb*=mix(vec3(.74,.68,.60),vec3(1.24,1.16,1.06),stains);
   `:`
    diffuseColor.rgb*=.82+.21*sin(siteP.y*.56+stains*9.)+.27*grains.g;
   `}
  `)
 }
 m.customProgramCacheKey=()=>type
 return m
}

// One street frontage batch per material. All ornaments share existing building footprints.
export function market(x,s,b,d,h,item,low){
 const box=(...a)=>item('facade',...a)
 const accent=[0x147475,0x9f3720,0xdb902d,0x2c535d,0x41623e][(x/80+Math.floor(s/80)*3)%5]
 for(const side of [-1,1]){
  const z=s+side*d/2,fx=x+side*b/2
  if(!low){
   for(const u of [-1,1]){
    const q=s+u*d*.225
    box(fx+side*.36,3.95,q,.55,.63,1.05,0xc3bdb0)
    box(fx+side*.65,3.96,q,.052,.46,.48,0x434846)
    for(let j=0;j<5;j++)box(fx+side*.684,3.78+j*.09,q,.046,.024,.5,0x92988e)
    box(fx+side*.095,2.02,q-.58,.074,4.02,.076,0x77664d)
   }
   for(let k=-2;k<=2;k++){
    const q=s+k*.158*d
    if(k===0)continue
    box(fx+side*.91,.245,q,1.14,.48,d*.133,0x80543c)
    for(let i=0;i<9;i++)item('leaf',fx+side*(.97+.2*Math.sin(i*4)),.57+.09*Math.cos(i*5),q+d*.014*(i-4),.87,.68+.16*Math.sin(i*k),.83,i%3?0x556630:0x344c30,0,i,i*.6)
   }
  }
  for(let j=1;j<h;j+=3.2){
   box(x,j+2.04,z+side*.29,b+.42,.23,.72,0xeadec2)
   box(fx+side*.31,j+2.04,s,.72,.23,d+.42,0xeadec2)
   for(let k=-2;k<=2;k++){
    const a=x+k*b*.16,c=s+k*d*.16
    box(a,j+.12,z+side*.12,b*.11,.15,.35,0x967c65)
    box(fx+side*.12,j+.12,c,.35,.15,d*.12,0x967c65)
    if(low)continue
    box(a,j+1,z+side*.08,.085,1.65,.08,0xdac9ae)
    box(fx+side*.08,j+1,c,.08,1.65,.085,0xdac9ae)
    if(j>1&&k%2===0){
     box(a,j,z+side*.42,b*.13,.22,1,0xc0a791)
     for(let r=0;r<3;r++)box(a,j+.24+r*.27,z+side*.91,b*.13,.074,.08,0x342f2c)
     for(let r of [-1,0,1])box(a+r*b*.061,j+.42,z+side*.91,.08,.78,.08,0x343337)
    }
   }
  }
  for(let k=-2;k<=2;k++){
   const a=x+k*b*.16
   box(a,1.37,z+side*.11,b*.14,2.76,.22,k===0?0x152632:0x514940)
   box(a,2.93,z+side*.59,b*.15,.18,1.43,accent,-side*.19)
   box(a,2.72,z+side*1.25,b*.15,.32,.11,k%2?0xe7cc96:accent)
   box(a-b*.072,1.35,z+side*.31,.25,2.74,.72,0xc2ac85)
   if(!low&&k)for(let r=0;r<7;r++)box(a,.26+r*.34,z+side*.24,b*.133,.056,.05,0x847568)
  }
  box(x, .086,z+side*1.14,b+.8,.18,2.48,0xa6937c)
  box(fx+side*1.17,.08,s,2.52,.18,d+.68,0xbca58a)
  box(x,h+.45,z,b+.5,.51,.25,0xceb699)
  box(fx,h+.45,s,.25,.51,d,0xceb699)
  box(fx+side*.2,h*.5,s+d*.46,.18,h,.18,0x755642)
  if(!low){
   const cx=fx+side*1.05,cs=s+d*.42
   item('tube',cx,(h+5)*.5,cs,.38,h+5,.4,0x845637)
   for(let j=0;j<12;j++)item('palm',cx,h+4.95,cs,1.58,3.6,4.1+Math.sin(j*3),j%3?0x405325:0x78843c,.39*Math.sin(j*1.2),.18,j*2.4)
  }
 }
}

// Curved palm sprays, sharing one small mesh across the market.
export function palm(){
 const a=[]
 const at=(u,x=0)=>[x,1.4*u-1.9*u*u-.63*Math.abs(x),u]
 for(let j=0;j<12;j++){
  const u=j/12,v=u+.085,width=.48*Math.sin(.24+2.81*u)
  for(const side of [-1,1]){
   const tip=side*width*(.81+.14*Math.sin(j*22))
   a.push(...at(u),...at(v),...at(v+.09,tip*.62),...at(u),...at(v+.09,tip*.62),...at(u+.11,tip))
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.computeVertexNormals()
 return g
}
