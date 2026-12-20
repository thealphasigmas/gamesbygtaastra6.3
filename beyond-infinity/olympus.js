// Olympus Mons is a field-scale interpretation, not a measured elevation map.
// The nominal scarp diameter is 192 game metres for 600 km. A 63 m rim gives
// roughly 7.86x vertical exaggeration against a 25 km reference height.
const {sin,cos,sqrt,min,max,abs,atan2,exp}=Math
const ramp=x=>{const t=min(1,max(0,x));return t*t*(3-2*t)}
const bell=x=>exp(-x*x)
const originX=106,originZ=-211,extent=115,side=extent*2+1
// Shared by the terrain, rover suspension, camera, dust and survey chart.
// Static integer samples amortise the cost of the detailed shield relief.
const relief=new Float64Array(side*side).fill(NaN)
const tone=new Float32Array(relief.length)
const index=(u,v)=>(v+extent)*side+u+extent

// Successive, partly intersecting collapses. dx, dz, semi-axes and floor
// heights are in a tilted coordinate frame along the summit's long axis.
const pits=[
 [-2,1.1,9.1,8.3,20.1],
 [5.6,-1.9,7.1,6.7,21.9],
 [-8.1,-2.2,5.9,5.2,22.2],
 [2.9,5.6,5,5.3,21.2],
 [-3,-6.2,5.8,4.1,23.1],
 [-2.5,1.5,5.2,4.6,18.2]
]
function sample(u,v,i){
 const r=sqrt(u*u+v*v),a=atan2(v,u)
 const w=sin(u*.217+cos(v*.13))+.64*cos(v*.41+sin(u*.16))+.38*sin(u*.55-v*.49)
 const outline=1+.037*sin(3*a+.8)+.031*cos(4*a-.57)+.021*cos(7*a+.2)+.012*sin(12*a)
 const radius=r/(1+(outline-1)*ramp((r-9)/77))
 const d=radius+.62*w-96
 // A faulted basal escarpment, locally buried by younger lobes. Leave two
 // shallow approaches, including the lava-tube track and the route from base.
 const entry=bell((a-1.57)/.205)+bell((a-2.242)/.224)
 const cut=max(0,1-entry)
 const fault=(.72*ramp((2.7-d)/6)+.28*ramp((6.7-d)/3.8))
 const apron=.66*ramp((13-d)/23)+.34*ramp((4-d)/24)
 const ridge=5.35*((1-cut)*apron+cut*fault)
 const flank=radius/103
 const shield=20.57*max(0,1-flank**1.6)**1.29
 const mantle=ramp((radius-12)/24)*ramp((106-radius)/20)
 // Long low levees, overlapping thin sheets and shallow arcuate terraces.
 // Suppress high-frequency angular detail near the axis to prevent spikes.
 const channel=sin(14*a+.079*r+.68*sin(5*a+.1*r)+.13*w)
 const lobes=cos(29*a-.105*r+channel*.61)
 const levees=.26*channel+.14*lobes+.22*bell((lobes+.4)*3.8)
 const steps=.21*sin(.49*radius+.44*w+2*cos(a*4))*(.65+.35*channel)
 const margin=ramp((radius-55)/29)*ramp((113-r)/12)
 const block=.46*sin(24*a+sin(9*a))+.39*cos(17*a-.082*r)+.16*w
 let y=ridge+shield+mantle*(levees+steps+.073*w)+margin*block
 let darkness=.11*mantle+.16*bell((d+.6)/3.4)*cut
 darkness+=mantle*(.08*channel+.046*lobes+.032*w)
 // Cut each basin through older floor deposits. In an overlap the deeper
 // floor wins, preventing isolated peaks inside the summit complex.
 if(r<24){
  const x=.846*u+.533*v,z=-.533*u+.846*v
  let lip=0,inside=0,wall=0,floor=y
  for(const [dx,dz,rx,rz,h] of pits){
   const m=(x-dx)/rx,n=(z-dz)/rz
   const edge=(sqrt(m*m+n*n)-1)*min(rx,rz)+.16*w
   const weight=.64*ramp((.99-edge)/2.18)+.36*ramp((-.44-edge)/1.7)
   const bed=h+.071*w+.035*sin(2.13*u-v)
   floor=min(floor,y+(bed-y)*weight)
   lip=max(lip,.92*bell((edge-1.07)/1.08))
   wall=max(wall,bell((edge+.4)/1.1))
   inside=max(inside,weight)
  }
  y=floor+lip*(1-inside)
  darkness+=.22*inside+.236*wall-.103*lip*(1-inside)
 }
 const blend=ramp((extent-r)/11)
 if(i>=0)tone[i]=1-blend*min(.62,max(-.1,darkness))
 return 2.4*max(0,y)*blend
}
export function olympus(x,z){
 const u=x-originX,v=z-originZ
 if(abs(u)>=extent||abs(v)>=extent||u*u+v*v>=extent*extent)return 0
 if(!Number.isInteger(u)||!Number.isInteger(v))return sample(u,v,-1)
 const i=index(u,v)
 if(Number.isNaN(relief[i]))relief[i]=sample(u,v,i)
 return relief[i]
}
// Darker basalt exposed at scarps and caldera floors. Keep the surrounding
// aeolian material unchanged outside the edifice.
export function tintShield(attribute,i,x,z){
 const u=x-originX,v=z-originZ
 const value=abs(u)<extent&&abs(v)<extent?tone[index(u,v)]||1:1
 attribute.setXYZ(i,value,.88*value+.12,.7*value+.3)
}
