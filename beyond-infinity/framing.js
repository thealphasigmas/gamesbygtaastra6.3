export function frameView(cam,width,height){
 const w=Math.max(1,width),h=Math.max(1,height)
 const small=w<740
 cam.setViewOffset(w,h,small?0:-w*.04,h*(small?.135:.055),w,h)
}
