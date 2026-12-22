import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Cut only outboard of the cabin. The rising inboard boundary follows the
// tumblehome so the window can travel without the roof or the windscreen.
export function sides(car,spec,index,cut){
  const {a,b,arch,step,rz,waist,sport,muscle,pickup,open,roofWidth,width,flank,shoulder,base}=car.model;
  const {height:H,radius:R}=spec;
  const buggy=index===45||index===46, limo=index===44, luxury=limo||index===47||index===33||index===43;
  const four=!sport&&!muscle&&!pickup&&!open&&![8,16,18,25,26,28].includes(index);
  const pillar=T.MathUtils.lerp(rz[1],rz[2],sport||open?.92:muscle?.68:.46);
  const start=Math.max(rz[0]+.153,-b+arch+.066);
  const split=Math.min(pillar,b-arch-.063);
  const bottom=step+.114, belt=waist*H, top=buggy?belt-.1:open?belt+.033:H-.093;
  const tilt=Math.max(0,(.77-roofWidth+.026)*a/(top-bottom));
  const lowerX=.769*a;
  const upholstery=new T.MeshStandardMaterial({name:'Door lining',vertexColors:true,roughness:.54,metalness:.16,side:T.DoubleSide});
  const trim=luxury?0x34271f:index===42?0x403938:0x1b2028, black=0x080b11, metal=0xadb6c3;
  const inset=({33:0x955d37,38:0xb4a494,39:0x656669,40:0x525a65,41:0x465053,
    42:0x9b7a5e,43:0xcea780,44:0xc9ac89,45:0x733e29,46:0x297c81,47:0xb47a53})[index]||0x3e4855;
  car.sidePanels=[];
  for(const side of [-1,1]){
    for(let row=0;row<(four?2:1);row++){
      const id=(row?'r':'f')+(side<0?'l':'r');
      const front=row?(limo?1.2:split+.028):start;
      const rear=row?Math.min(rz[3]-.12,b-.093):limo?-.30:split-.014;
      const reverse=row&&(index===33||index===47); // coach doors
      const pivotZ=reverse?Math.min(rear,b-arch+.12):front;
      const origin=[side*(width(pivotZ)*.948),bottom+.18,pivotZ];
      const angle=side*(reverse?-1.21:row?1.08:sport?1.12:1.2);
      const planes=[
        [0,0,1,-front],[0,0,-1,rear],[0,1,0,-bottom],[0,-1,0,top],
        [side,0,0,-Math.min(lowerX,(roofWidth-.04)*a)],
        [side,tilt,0,-lowerX-tilt*bottom]
      ];
      // Bound the glass between the slopes of the fixed A and C pillars.
      const lead=(rz[1]-rz[0])/(H-.054-base(rz[0]));
      const trail=(rz[3]-rz[2])/(H-.054-base(rz[3]));
      planes.push([0,-lead,1,-rz[0]-.047+lead*base(rz[0])],
                  [0,-trail,-1,rz[3]-.062+trail*base(rz[3])]);
      const arc=b-arch-.056;
      if(row)planes.push([0,.48,-1,arc-.48*R]);
      const endAt=y=>row?Math.min(rear,arc+.48*(y-R)):rear;
      const pivot=cut({id,planes,origin,axis:'y',angle});
      if(!pivot)continue;
      car.sidePanels.push({id,origin,angle,front,rear,bottom,top});
      // A carrier in shell coordinates keeps detachable mirror mounts in
      // the same coordinate system as the bumper and other damage parts.
      if(!row){
        const mirror=car.parts.find(p=>p.name===(side<0?'Left mirror':'Right mirror'));
        if(mirror){
          const mount=new T.Group();
          mount.position.set(...origin).negate();
          pivot.add(mount);
          mount.add(mirror);
        }
      }
      const chunks=[];
      function add(g,tint,x=0,y=0,z=0){
        if(g.index)g=g.toNonIndexed();
        g.translate(x-origin[0],y-origin[1],z-origin[2]);
        g.deleteAttribute('uv');
        const color=new T.Color(tint), rgb=new Float32Array(g.attributes.position.count*3);
        for(let k=0;k<rgb.length;k+=3)color.toArray(rgb,k);
        g.setAttribute('color',new T.BufferAttribute(rgb,3));
        chunks.push(g);
      }
      function block(tint,x,y,z,w,h,l,r=.009){
        if(l<=0)return;
        add(new RoundedBoxGeometry(w,h,l,1,r),tint,side*x,y,z);
      }
      function bar(tint,A,B,r){
        const u=new T.Vector3(...A),v=new T.Vector3(...B);
        const axis=v.clone().sub(u);
        const g=new T.CylinderGeometry(r,r,axis.length(),6);
        g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize()));
        add(g,tint,...u.lerp(v,.5).toArray());
      }
      // Rear cushions are fixed to the body, independently of either door.
      if(row&&side<0&&index!==13){
        const bench=new T.Group();
        bench.name='Rear seats';
        bench.position.set(...origin);
        const centerZ=Math.min(b-.397,rz[3]-.485), span=a*.565;
        const seatY=step+.25, height=belt-seatY+.098;
        const seat=(tint,x,y,z,w,h,l,r,angle=0)=>{
          const g=new RoundedBoxGeometry(w,h,l,1,r);
          g.rotateX(angle);add(g,tint,x,y,z);
        };
        seat(black,0,seatY-.069,centerZ,span*2.16,.204,.49,.045);
        seat(trim,0,seatY+.004,centerZ,span*2.14,.151,.489,.065);
        seat(trim,0,seatY+height*.5,centerZ+.215,span*2.12,height,.161,.052,.145);
        for(const k of [-1,1]){
          const x=k*span*.576;
          seat(inset,x,seatY+.036,centerZ-.021,span*.658,.093,.394,.04);
          seat(inset,x,seatY+height*.52,centerZ+.145,span*.658,height*.802,.073,.03,.145);
          seat(trim,x,seatY+height+.072,centerZ+.262,.254,.178,.136,.052,.135);
          seat(0xdb352b,k*.107,seatY+.096,centerZ+.061,.039,.049,.044,.007);
        }
        if(luxury){
          // Contrast topstitching, twin seat-belt anchors and centre armrest.
          for(const k of [-1,1]){
            const sx=k*span*.576;
            for(let i=-2;i<=2;i++){
              const x=sx+i*span*.10;
              bar(trim,[x,seatY+height*.22,centerZ+.060],[x,seatY+height*.80,centerZ+.060+.58*height*.145],.0026);
            }
            seat(metal,k*span*.902,seatY+height*.85,centerZ+.197,.042,.054,.059,.006);
          }
          seat(trim,0,seatY+.128,centerZ-.041,.182,.132,.44,.027);
          seat(inset,0,seatY+.192,centerZ+.008,.184,.033,.326,.012);
        }
        if(limo){
          // Rear-facing extra bench behind the driver. The stretch section
          // retains a fixed floor and side ledges between the two apertures.
          const opposite=.91;
          seat(trim,0,seatY-.013,opposite,span*2.15,.165,.543,.047);
          seat(trim,0,seatY+.5*height,opposite-.212,span*2.12,height,.165,.05,-.125);
          for(const k of [-1,1]){
            const x=k*span*.58;
            seat(inset,x,seatY+.047,opposite+.036,.392,.076,.402,.032);
            seat(inset,x,seatY+.50*height,opposite-.141,.39,height*.81,.062,.022,-.125);
            seat(trim,x,seatY+height+.074,opposite-.258,.25,.163,.13,.046);
            seat(trim,k*a*.749,step+.41,.45,.135,.54,1.478,.04);
            seat(0x795036,k*a*.74,step+.686,.45,.158,.041,1.474,.014);
            seat(metal,k*a*.664,step+.648,.45,.01,.013,1.452,.004);
            for(const z of [.429,.557]){
              add(new T.CylinderGeometry(.052,.048,.014,12),metal,k*a*.737,step+.709,z);
              add(new T.CylinderGeometry(.045,.045,.014,12),black,k*a*.737,step+.713,z);
            }
          }
        }
        const fixed=new T.Mesh(mergeGeometries(chunks),upholstery);
        fixed.castShadow=fixed.receiveShadow=true;
        bench.add(fixed);car.root.add(bench);
        chunks.length=0;
      }
      // Padded card with a swept trailing edge and closed jamb returns.
      const x=.788*a,lo=bottom+.009,hi=buggy?top-.015:belt-.026;
      const back=y=>endAt(y)-.008;
      const verts=[];
      const quad=(a,b,c,d)=>verts.push(...a,...b,...c,...a,...c,...d);
      const rows=[];
      for(let j=0;j<=6;j++){
        const y=T.MathUtils.lerp(lo,hi,j/6);
        const z1=front+.007,z2=back(y);
        rows.push([[side*x,y,z1],[side*x,y,z2],flank(side,z2,y),flank(side,z1,y)]);
      }
      for(let j=1;j<rows.length;j++){
        const P=rows[j-1],Q=rows[j];
        for(const k of [0,1,3]){
          const w=(k+1)%4;
          quad(P[k],P[w],Q[w],Q[k]);
        }
        if(row)bar(black,P[2],Q[2],.005);
      }
      quad(...rows[0]);quad(...rows.at(-1));
      const liner=new T.BufferGeometry();
      liner.setAttribute('position',new T.Float32BufferAttribute(verts,3));
      liner.computeVertexNormals();add(liner,trim);
      const mid=T.MathUtils.lerp(lo,hi,buggy?.45:.51), len=back(mid)-front, z=front+len*.5;
      block(inset,x-.008,mid+.054,z,.027,.154,len*.84,.012);
      block(metal,x-.024,mid+.109,z,.009,.012,len*.77,.004);
      block(trim,x-.039,mid-.031,z,.093,.071,len*.76,.028);
      block(black,x-.089,mid-.001,z-.119*len,.046,.014,len*.202,.005);
      block(black,x-.028,mid+.056,z-.177*len,.029,.057,.172,.015);
      block(metal,x-.046,mid+.064,z-.177*len,.016,.021,.137);
      block(black,x-.018,lo+.071,front+(back(lo)-front)*.57,.041,.094,(back(lo)-front)*.55,.018);
      const rad=Math.min(.078,len*.111);
      add(new T.CylinderGeometry(rad,rad,.024,20).rotateZ(Math.PI/2),black,side*(x-.015),lo+.105,front+len*.153);
      if(!buggy){
        // Speaker grille, switch panel and opener remain fixed to the card.
        const xt=side*(x-.029);
        add(new T.TorusGeometry(rad*.8,.0024,4,16).rotateY(Math.PI/2),luxury?metal:inset,xt,lo+.105,front+len*.153);
        const n=row?1:side===(index>=32?1:-1)?4:1;
        for(let j=0;j<n;j++){
          const xj=x-.089+.019*(j%2),zj=z-.132*len+.034*Math.floor(j/2);
          block(metal,xj,mid+.008,zj,.014,.008,.024,.002);
        }
        if(luxury)block(0x9a6534,x-.027,mid+.083,z+.116*len,.015,.032,len*.411,.006);
      }
      block(0xe03220,x-.019,lo+.056,back(lo)-.045,.019,.028,.064);
      // A real latch on the edge opposite the hinges.
      block(metal,(x+.91*a)/2,mid,reverse?front+.004:back(mid),.043,.065,.014);
      const geo=mergeGeometries(chunks);
      const card=new T.Mesh(geo,upholstery);
      card.name='Interior '+id;
      card.castShadow=true;card.receiveShadow=true;pivot.add(card);
    }
  }
}
