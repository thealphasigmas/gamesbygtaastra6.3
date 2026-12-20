// Approximate J2000 elements and mean longitude rates, rounded from
// https://ssd.jpl.nasa.gov/planets/approx_pos.html ; Pluto is illustrative.
const elements={
 1:[.387099,.205636,7.005,252.25,77.458,48.331,149472.674],
 2:[.723336,.006777,3.395,181.979,131.602,76.68,58517.815],
 3:[1,.016711,0,100.465,102.938,0,35999.372],
 5:[1.52371,.093394,1.85,-4.553,-23.944,49.56,19140.303],
 6:[5.202887,.048386,1.304,34.396,14.728,100.474,3034.746],
 7:[9.53668,.053862,2.486,49.954,92.599,113.662,1222.494],
 8:[19.1892,.047257,.773,313.238,170.954,74.017,428.482],
 9:[30.0699,.00859,1.77,-55.12,44.965,131.784,218.459],
 10:[39.48,.249,17.14,238.93,224.07,110.3,145.2]
}
const rad=Math.PI/180,{cos,sin,sqrt}=Math
export function solve(M,e){
 let E=M
 for(let i=0;i<6;i++)E-=(E-e*sin(E)-M)/(1-e*cos(E))
 return E
}
export function position(id,days,angle){
 const [a,e,I,L,W,O,n]=elements[id],i=I*rad,o=O*rad,w=(W-O)*rad
 const E=angle??solve((L-W+n*(days+9841.5)/36525)*rad,e)
 const x=a*(cos(E)-e),y=a*sqrt(1-e*e)*sin(E)
 const u=x*cos(w)-y*sin(w),v=x*sin(w)+y*cos(w)
 return [u*cos(o)-v*cos(i)*sin(o),v*sin(i),-u*sin(o)-v*cos(i)*cos(o)]
}
export function marsRange(days){
 const earth=position(3,days)
 return Math.hypot(...position(5,days).map((x,i)=>x-earth[i]))*149.59787
}
