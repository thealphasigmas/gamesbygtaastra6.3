// Local orthographic shadow stamp for the software renderer.
const mask=new Uint8Array(512*512)
let xy=new Float32Array(0)
export function stamp(meshes,sun){
 const plane=meshes.find(o=>o.userData.lunar||o.userData.contact)
 if(!plane||sun.y<.035)return
 const cx=plane.userData.cx||0,cz=plane.userData.cz||0,base=plane.userData.base??plane.matrixWorld.elements[13]
 const sx=sun.x/sun.y,sz=sun.z/sun.y
 mask.fill(0)
 for(let o of meshes){
 if(o===plane||o.material.isMeshBasicMaterial)continue
 const m=o.matrixWorld.elements,p=o.geometry.attributes.position,index=o.geometry.index?.array
 if(Math.abs(m[12]-cx)>18||Math.abs(m[14]-cz)>18||m[13]-base>5)continue
 if(xy.length<p.count*2)xy=new Float32Array(p.count*2)
 for(let j=0;j<p.count;j++){
 let x=p.getX(j),y=p.getY(j),z=p.getZ(j),h=Math.max(0,m[1]*x+m[5]*y+m[9]*z+m[13]-base)
 xy[2*j]=256+32*(m[0]*x+m[4]*y+m[8]*z+m[12]-cx-h*sx)
 xy[2*j+1]=256+32*(m[2]*x+m[6]*y+m[10]*z+m[14]-cz-h*sz)
 }
 for(let j=0;j<(index?.length||p.count);j+=3){
 let a=2*(index?index[j]:j),b=2*(index?index[j+1]:j+1),c=2*(index?index[j+2]:j+2)
 if(xy[a+1]>xy[b+1]){let t=a;a=b;b=t}
 if(xy[b+1]>xy[c+1]){let t=b;b=c;c=t}
 if(xy[a+1]>xy[b+1]){let t=a;a=b;b=t}
 const top=xy[a+1],mid=xy[b+1],end=xy[c+1]
 for(let y=Math.max(0,Math.ceil(top));y<end&&y<512;y++){
 const l=xy[a]+(xy[c]-xy[a])*(y-top)/(end-top)
 const r=y<mid?xy[a]+(xy[b]-xy[a])*(y-top)/(mid-top):xy[b]+(xy[c]-xy[b])*(y-mid)/(end-mid)
 for(let x=Math.max(0,Math.ceil(Math.min(l,r)));x<=Math.max(l,r)&&x<512;x++)mask[y*512+x]=1
 }
 }
 }
 return (x,z)=>Math.abs(x)<8&&Math.abs(z)<8&&mask[((256+z*32)|0)*512+((256+x*32)|0)]
}
