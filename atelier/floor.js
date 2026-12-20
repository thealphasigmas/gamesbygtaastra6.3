import * as T from 'three'
import {build} from './home'
import {release} from './viewer'
export async function floor(config,width,done){
 const session=await navigator.xr.requestSession('immersive-ar',{requiredFeatures:['hit-test']})
 let renderer,scene,source
 session.addEventListener('end',()=>{source?.cancel();renderer?.setAnimationLoop(null);release(scene);renderer?.dispose();done()},{once:true})
 try{
 renderer=new T.WebGLRenderer({alpha:true,antialias:true})
 renderer.xr.enabled=true;renderer.xr.setReferenceSpaceType('local');await renderer.xr.setSession(session)
 scene=new T.Scene()
 const camera=new T.PerspectiveCamera(),model=build(T,'sofa',config),group=new T.Group()
 const bounds=new T.Box3().setFromObject(model,true),center=bounds.getCenter(new T.Vector3())
 model.position.sub(new T.Vector3(center.x,bounds.min.y,center.z));group.add(model);group.scale.setScalar(width/100/(bounds.max.x-bounds.min.x));group.visible=false
 const light=new T.DirectionalLight(0xfff0da,2);light.position.set(-2,4,3)
 const target=new T.Mesh(new T.RingGeometry(.1,.115,48).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide}))
 target.visible=false;scene.add(target,group,light,new T.HemisphereLight(0xffffff,0xd0baa2,1.7))
 source=await session.requestHitTestSource({space:await session.requestReferenceSpace('viewer')})
 session.addEventListener('select',()=>{if(!target.visible)return;group.position.copy(target.position);group.visible=true;const eye=renderer.xr.getCamera().position;group.rotation.y=Math.atan2(eye.x-group.position.x,eye.z-group.position.z)})
 renderer.setAnimationLoop((time,frame)=>{
 if(!frame)return
 const hit=frame.getHitTestResults(source)[0]?.getPose(renderer.xr.getReferenceSpace())
 target.visible=!!hit&&hit.transform.matrix[5]>.85
 if(target.visible)target.position.setFromMatrixPosition(new T.Matrix4().fromArray(hit.transform.matrix))
 renderer.render(scene,camera)
 })
 }catch(e){await session.end();throw e}
}
