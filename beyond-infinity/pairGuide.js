import {routeBuddy} from './buddy.js'
import {stop,note,interact} from './roamLogic.js'
export function act(g){
 if(g.menu||g.pending>=0)return
 if(g.route){g.route=null;stop(g);return}
 if(g.driving){
 if(g.altitude){g.landing=!g.landing;note(g,g.landing?'Landing · Steer clear of rocks':'Holding altitude');return}
 stop(g);interact(g)
 if(g.driving)note(g,'Move to open ground to exit')
 return
 }
 if(!g.way||g.ready&(1<<g.role)){g.panel('garage');return}
 const [x,z]=g.way
 if(Math.hypot(g.x-x,g.z-z)<4){g.confirmPair();return}
 stop(g)
 g.route=routeBuddy(g,g,x,z,3.2)
 if(!g.route.length){g.route=null;note(g,'Path blocked · Move to open ground')}
}
