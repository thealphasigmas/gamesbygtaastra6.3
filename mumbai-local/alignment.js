// Derived heading table, milliradians, approximately every 40 m.
// © OpenStreetMap contributors (ODbL 1.0), www.openstreetmap.org/copyright
// via jincy-p-janardhanan.github.io/railways/mumbai_railways.geojson
// Selected Harbour ways with endpoint joins and 50 m smoothing. Simulated
// chainages, station tangent transitions, branches and structures are approximate.
// Two missing Harbour segments CSMT–Masjid–Sandhurst approximated
// using the adjacent Central Slow geometry.
const harbourDirections={"CSMT|Masjid":[273,298,358,432,503,561,606,639,658,673,680,681,678,666,641,598,539,469,393,315,240,175,131,111,104,105,105,100,89,78,73],"Masjid|Sandhurst Road":[-34,-53,-82,-82,-53,-6,57,123,182,231,267,283,289,296,309,311,288,246,211,215,285,416,498],"Sandhurst Road|Dockyard Road":[740,740,740,740,740,740,740,741,741,741,740,740,740,739,738,736,729,712,667,608,538,468,407,386],"Dockyard Road|Reay Road":[161,128,69,31,19,19,20,24,39,77,137,215,274,299,276,200,80,-65,-159,-202,-215,-217,-217,-217,-217,-217,-216,-216],"Reay Road|Cotton Green":[-217,-219,-222,-225,-227,-228,-228,-228,-229,-230,-230,-231,-232,-234,-241,-251,-254,-241,-202,-141,-64,25,109,216,337,466,576,669,705],"Cotton Green|Sewri":[726,773,839,888,909,916,919,917,912,906,903,902,902,901,898,889,876,862,855,853,853,853,853,852,851,844,827,806,781,748,705,642,582,517,471,451,440,432,427,424,423,422,420,418,417,416,415,415],"Sewri|Wadala Road":[336,325,297,264,235,212,187,154,113,70,30,-4,-29,-42,-47,-52,-58,-61,-58,-52,-46,-41,-31,-11,15,39,66,91,116,141,166,192,217,241,265,298,340,381,412,437,462,494,534,572,600,620,640,662,682,720,799,853],"Wadala Road|GTB Nagar":[662,659,649,627,592,553,503,454,413,369,327,292,252,210,170,119,68,27,-10,-42,-67,-90,-104,-110,-116,-125,-134,-143,-142,-132,-118,-109,-105,-103,-102,-101,-98,-93,-80,-57,-29,8,45,78,113,145,173,209,244,271,300,330,358,392,431,468,510,545,568,588,605,617,631,649,668,687,696,699,699],"GTB Nagar|Chunabhatti":[699,699,698,697,698,704,711,714,707,692,675,656,635,615,588,552,516,482,437,388,346,315,292,270,240,202,160,119,90,80,71,36,-21,-77,-116,-129,-128,-125,-124,-118,-101,-78,-66],"Chunabhatti|Kurla":[44,50,68,99,142,185,236,283,322,358,393,431,465,492,521,547,570,581,585,588,595,608,623,638,646,646,653,680,718,750,774,795,815,836,854,871,883,895,912,937,967,993,1008,1007,991,959,922,898,889],"Kurla|Tilak Nagar":[880,880,882,890,912,941,970,991,1005,1031,1090,1156,1243,1349,1481,1629,1726,1788,1811,1821,1825,1826,1827,1827,1827,1827,1827,1827,1826,1825,1824,1822,1821,1821,1821],"Tilak Nagar|Chembur":[1821,1821,1822,1824,1828,1832,1833,1830,1826,1823,1822,1822,1822,1822,1822,1822,1823,1824,1824,1825,1826,1827,1829,1830,1833,1840,1858,1890,1937,1991,2037,2066,2075],"Chembur|Govandi":[2018,2018,2018,2017,2016,2014,2011,2007,2004,2004,2004,2004,2004,2004,2004,2004,2004,2003,1999,1982,1956,1950,1982,2015,2031,2041,2061,2085,2094,2088,2092,2114,2139,2152,2155,2155,2154,2153,2153,2155,2160,2166,2170,2172,2172,2172,2172],"Govandi|Mankhurd":[2171,2171,2169,2164,2157,2152,2159,2171,2176,2174,2170,2167,2166,2166,2166,2166,2166,2166,2166,2165,2159,2149,2132,2114,2098,2084,2061,2028,2000,1974,1954,1940,1931,1925,1920,1915,1909,1905,1903,1896,1878,1835,1768,1684,1597,1522,1435,1363,1332],"Mankhurd|Vashi":[1132,1102,1019,936,876,881,947,1034,1121,1203,1254,1284,1294,1295,1289,1275,1254,1238,1226,1218,1211,1209,1208,1208,1208,1208,1208,1208,1208,1208,1208,1208,1208,1208,1208,1208,1209,1209,1209,1209,1209,1209,1209,1209,1210,1213,1219,1227,1237,1251,1259,1263,1263,1263,1264,1266,1269,1271,1272,1272,1272,1272,1273,1275,1276,1273,1270,1272,1281,1294,1306,1315,1322,1326,1327,1327,1327,1327,1327,1327,1327,1327,1327,1327,1327,1327,1327,1327,1327,1327,1327,1327,1327,1327,1327,1327,1327,1327,1327,1327,1327,1327,1327,1327,1327,1327,1327,1327,1327,1327,1327,1327,1327,1327,1327,1327,1327,1327,1327,1327,1327,1327,1327,1325,1324,1324,1328,1333,1340,1349,1368,1398,1438,1491,1542,1595,1634,1670,1719,1771,1828,1871,1913,1946,1976,2002,2013,2016,2017,2017,2016,2011,1995,1968,1918,1858,1783,1716,1650,1579,1515,1437,1363,1288,1237,1204,1182,1169,1154,1140,1114,1068,1004,946,935,969,1016,1066,1086],"Vashi|Sanpada":[1214,1225,1243,1265,1276,1275,1267,1264,1269,1285,1300,1318,1329,1333,1335,1336,1335,1335,1336,1336,1336,1336,1336,1336,1335,1333,1329,1322,1315,1308,1302,1299,1299,1305,1313,1321,1326,1329,1330,1330,1330,1330],"Sanpada|Juinagar":[1330,1331,1331,1334,1347,1382,1455,1553,1649,1763,1906,2033,2084,2143,2242,2344,2452,2560,2656,2747,2836,2922,3005,3068,3104,3117,3118,3123,3142,3185,3228,3233,3185,3132,3113,3110],"Juinagar|Nerul":[3110,3110,3112,3114,3109,3089,3060,3029,3004,2988,2982,2979,2979,2983,2994,3012,3038,3073,3105,3126,3138,3146,3151,3153,3152,3149,3144,3140,3137,3136,3133,3133,3135,3138,3142,3147,3155,3168,3184,3200,3212,3217,3219,3219,3219,3217,3215,3214,3214,3214,3216,3219,3222,3229,3242,3257,3265,3261,3243,3220,3203,3193,3189,3188],"Nerul|Seawoods Darave":[-3095,-3095,-3095,-3096,-3099,-3095,-3072,-3024,-2950,-2883,-2825,-2799,-2791,-2789,-2789,-2792,-2807,-2844,-2909,-3000,-3084,-3174,-3282,-3379,-3473,-3576,-3664,-3759,-3831,-3889,-3932,-3951,-3957,-3958,-3958],"Seawoods Darave|CBD Belapur":[2325,2325,2325,2323,2317,2303,2283,2272,2280,2298,2313,2322,2328,2329,2327,2325,2323,2320,2304,2261,2189,2107,2028,1950,1867,1776,1681,1606,1567,1552,1542,1529,1515,1501,1480,1458,1440,1431,1428,1427,1428,1430,1432,1431,1426,1419,1408,1383,1334,1262,1190,1151,1138,1142,1133,1098,1053,1020,1005,1000,999],"CBD Belapur|Kharghar":[998,997,990,973,949,928,914,906,905,918,952,1004,1062,1124,1192,1268,1355,1452,1547,1626,1684,1720,1740,1752,1763,1763,1739,1691,1635,1583,1532,1473,1408,1340,1264,1187,1121,1071,1052,1050,1056,1064,1071,1073,1074,1075,1080,1089,1099,1105,1105,1101,1096,1089,1079,1070,1066,1064,1064],"Kharghar|Mansarovar":[1064,1063,1057,1044,1027,1016,1017,1024,1036,1049,1062,1077,1099,1137,1189,1247,1308,1373,1444,1510,1584,1650,1712,1776,1844,1916,1986,2054,2118,2183,2243,2286,2323,2354,2377,2387,2389,2388,2388,2388,2388,2388,2388,2388,2388,2388,2387,2386,2385,2384,2384,2384,2384,2384,2384,2384,2384,2383,2377,2356,2330,2328,2355,2378,2385,2386,2386,2386,2386,2385,2385,2385,2385,2385],"Mansarovar|Khandeshwar":[2385,2385,2385,2385,2385,2385,2385,2385,2385,2385,2385,2385,2386,2386,2387,2387,2387,2387,2387,2387,2387,2386,2385,2378,2363,2335,2297,2253,2192,2129,2052,1983,1934,1886,1852,1830,1821,1820,1819,1819,1819,1819,1819,1817,1814,1811,1810,1811,1812,1812,1812],"Khandeshwar|Panvel":[1812,1812,1812,1811,1811,1810,1810,1809,1808,1808,1809,1813,1824,1839,1860,1889,1930,1975,2015,2042,2062,2072,2076,2078,2083,2091,2100,2105,2105,2101,2095,2091,2090,2089,2088,2088,2088,2088,2088,2089,2089,2089,2089,2089,2089,2091,2097,2116,2144,2188,2236,2280,2321,2363,2398,2415,2424,2431,2441,2449,2449,2444,2438,2434,2433,2432,2432,2429,2424,2420,2419,2412,2393,2380,2387,2407,2420,2415,2394,2375,2366,2365,2365,2365,2365,2365,2365,2365]};
function trackSection(a,b){
 let key=a+'|'+b, rev=b+'|'+a;
 if(harbourDirections[key])return harbourDirections[key];
 return harbourDirections[rev]?.slice().reverse().map(x=>x+Math.PI*1000)
}
let featureRail='',branchAtA=false,branchAtB=false;
function featureAt(d){
 let delta=stop==='Seawoods Darave'||stop==='Kharghar'||stop==='Sandhurst Road'?d:span-d;
 if(featureRail==='tunnel'&&Math.abs(delta-span*.64)<235)return 'tunnel';
 if(featureRail==='taloje'&&Math.abs(delta-span*.66)<112)return 'taloje';
 if(featureRail==='high'&&delta<(next()==='Masjid'||stop==='Masjid'?span*.69:span*.88))return 'high';
 return ''
}
function trackEnvironment(distance=travel){
 let f=featureAt(distance);
 return f==='tunnel'?f:f==='taloje'||f==='high'||onCreek(distance)?'bridge':''
}
// Pack repeated trackside objects directly into a single vertex buffer.
// No per-sleeper Three.js objects or draw calls.
function railBuffer(g){
 const cubes=[],unitPos=unit.attributes.position,unitNormal=unit.attributes.normal,indices=unit.index.array;
 const colors=new Map();
 function block(x,y,s,w,h,l,col){
  let c=colors.get(col);if(!c){c=new T.Color(col);colors.set(col,c)}
  const spec={x,y,s,w,h,l,c,z:0,shear:0};cubes.push(spec);return spec
 }
 function finish(){
  const count=cubes.length,nn=unitPos.count;
  let positions=new Float32Array(count*nn*3),normals=new Float32Array(positions.length),colors=new Float32Array(positions.length),idx=new Uint32Array(count*indices.length);
  let i=0,k=0;
  for(const {x,y,s,w,h,l,c,z,shear} of cubes){
    let cs=z?Math.cos(z):1,sn=z?Math.sin(z):0;
    for(let j=0;j<indices.length;j++)idx[k++]=i/3+indices[j];
    for(let j=0;j<nn;j++){
     let X=unitPos.getX(j)*w,Y=unitPos.getY(j)*h,Z=unitPos.getZ(j)*l;
     positions[i]=x+X*cs-Y*sn+Z*shear;positions[i+1]=y+X*sn+Y*cs;positions[i+2]=-s+Z;
     let nx=unitNormal.getX(j),ny=unitNormal.getY(j);
     normals[i]=nx*cs-ny*sn;normals[i+1]=nx*sn+ny*cs;normals[i+2]=unitNormal.getZ(j);
     colors[i++]=c.r;colors[i++]=c.g;colors[i++]=c.b
    }
  }
  const geo=new T.BufferGeometry();
  for(let [attr,val] of Object.entries({position:positions,normal:normals,color:colors}))geo.setAttribute(attr,new T.BufferAttribute(val,3));
  geo.setIndex(new T.BufferAttribute(idx,1));
  g.add(new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true})))
 }
 return {block,finish}
}
function belapurTube(block,s,j,d){
 const rib=(d+j)%12===0;
 // Twin-track bore, bevelled concrete vault, ribbed lining, cable trays.
 block(-2.5,8.65,s,12,.8,6.16,0x302e2f);
 for(let side of [-1,1]){
  let x=-2.5+side*9.1;
  block(x,1.72,s,.85,7,6.1,0x413e3a);
  block(x-side*1.58,6.8,s,.88,5,6.1,0x353334).z=side*.77;
  block(x-side*.86,-.61,s,1.12,.7,6.1,0x777168);
  for(let y of [.45,.8])block(x-side*.53,y,s,.16,.12,6.1,0x1c1c1e);
  if(rib){
   block(x-side*.48,1.82,j,.28,6.82,.38,0x656361);
   block(x-side*2,6.64,j,.26,4.85,.38,0x595553).z=side*.77;
   block(x-side*.54,3.32,s,.34,.18,2.22,0xffe2ab);
   block(x-side*.58,1.61,s,.15,.2,1.22,0xfe962e)
  }
 }
 if(rib)block(-2.5,8.09,j,11.8,.28,.35,0x605957);
 if(featureAt(d+s-6)!=='tunnel'||featureAt(d+s+6)!=='tunnel'){
  for(let sign of [-1,1]){
   block(-2.5+sign*10,2.42,s,1.5,8.3,6.3,0x928e7e);
   block(-2.5+sign*27,2.38,s,30,21,13,0x456248).z=sign*.52
  }
  block(-2.5,10.24,s,24,2.96,6.2,0x958f80);
  block(-2.5,14.48,s,42,5.5,6.2,0x485f41)
 }
}
function railViaduct(block,s,j,d,sea){
 block(-2.5,-2.4,s,11.92,1.97,6.16,sea?0x868078:0x584a43);
 for(let x of [-8.23,3.22]){
  block(x,-.85,s,.38,1.3,6.1,0x968e83);
  for(let y of [.24,.72])block(x,y,s,.085,.075,6.1,0xddd4b6);
  for(let i of [-2,1])block(x,.29,s+i,.07,1.28,.08,0x644e3f)
 }
 if(!((d+j)%24)){
  block(-2.5,-3.86,s,11.3,1.1,2.66,0x847b71);
  for(let x of [-6,1])block(x,-6.69,s,1.85,5.1,2.16,0x7d7668)
 }
 if(sea){
  for(let k=0;k<8;k++)block(31*Math.sin(j*7+k*28),-8.7,s-2+k*.68,6,.04,.12,0x99c8bd)
 }else{
  for(let x of [-18,-13]){
   block(x,-8.62,s,4.8,.33,6.2,0x756555);
   for(let q of [-.84,.84])block(x+q,-8.35,s,.15,.16,6.13,0xaca9a8);
   for(let k=0;k<6;k++)block(x,-8.46,j+k,2.8,.11,.2,0x4f4949)
  }
  for(let x of [-8.32,3.32]){
   block(x,-2.42,s,.15,.18,6.08,0xbe9479);
   block(x,-2.33,s,.16,2.2,.18,0xaf795d)
  }
 }
}
function branchRail(block,s,j,d){
 const dist=Math.min(branchAtA?d+s:Infinity,branchAtB?span-d-s:Infinity);
 if(dist< -115||dist>550)return;
 // Additional siding fans away from or merges into the neighbouring line.
 const u=clamp((dist-90)/340,0,1),v=u*u*(3-2*u);
 const x=-11.8+6.8*v,tilt=(dist===d+s?-1:1)*6.8*6*u*(1-u)/340;
 block(x,-1.39,s,3.96,.38,6.12,0x706a60).shear=tilt;
 for(let sign of [-1,1])block(x+sign*.84,-1.06,s,.128,.16,6.08,0xb0abaa).shear=tilt;
 for(let k=0;k<8;k++)block(x+(2.625-.75*k)*tilt,-1.17,j+.375+k*.75,2.55,.134,.23,0x635b50);
 block(x,4.66,s,.027,.03,6.08,0x463f3a).shear=tilt
}

// Distances are simulation metres. Align adjoining timetabled sections by bearing,
// keeping a platform-length tangent at each end of each playable leg.
let pathSamples=[],span=1000,tiles=new Map(),wet=false,hills=false,trackSeed=1;
function makePath(){
 const a=stop,b=next(),A=stationGeo[a],B=stationGeo[b],before=stationGeo[line().stops[stationIndex()-dir]],after=stationGeo[line().stops[stationIndex()+2*dir]];
 span=Math.round(segmentKm(a,b)*1000);
 const pair=[a,b].sort().join('|');
 featureRail=pair==='CBD Belapur|Seawoods Darave'?'tunnel':pair==='Kharghar|Mansarovar'?'taloje':pair==='Dockyard Road|Sandhurst Road'||pair==='Masjid|Sandhurst Road'?'high':'';
 const junction=/^(Panvel|Nerul|Vashi|Sanpada|CBD Belapur|Wadala Road|Kurla|CSMT|Seawoods Darave|Juinagar)$/;
 branchAtA=junction.test(a);branchAtB=junction.test(b);
 const measured=trackSection(a,b);
 const way=[A,...viaGeo(a,b),B].map(([lat,lon])=>new T.Vector3((lon-A[1])*105000,0,(A[0]-lat)*111100));
 const spline=new T.CatmullRomCurve3(way);spline.arcLengthDivisions=600;
 let n=Math.ceil(span/5),angles=[],unwrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
 let bearing=(x,y)=>Math.atan2((y[1]-x[1])*.946,y[0]-x[0]);
 for(let i=0;i<=n;i++){
 if(measured){
  const q=i/n*(measured.length-1),k=Math.min(measured.length-2,Math.floor(q));
  angles.push((measured[k]+(q-k)*(measured[k+1]-measured[k]))*.001);continue
 }
 const t=spline.getTangentAt(i/n);let angle=Math.atan2(t.x,-t.z);angles.push(i?angles[i-1]+unwrap(angle-angles[i-1]):angle)
 }
 let first=angles[0],last=angles[n];
 if(before&&!measured)first+=clamp(unwrap(bearing(before,A)-first)*.45,-.55,.55);
 if(after&&!measured)last+=clamp(unwrap(bearing(B,after)-last)*.45,-.55,.55);
 for(let i=0;i<=n;i++){
 let d=i*span/n,blend=x=>{let u=clamp((x-85)/Math.min(measured?100:420,span*.3),0,1);return u*u*(3-2*u)};
 angles[i]=T.MathUtils.lerp(first,angles[i],blend(d));angles[i]=T.MathUtils.lerp(last,angles[i],blend(span-d))
 }
 for(let j=0;j<4;j++){
 for(let i=1;i<=n;i++)angles[i]=angles[i-1]+clamp(angles[i]-angles[i-1],-.013,.013);
 for(let i=n-1;i>=0;i--)angles[i]=angles[i+1]+clamp(angles[i]-angles[i+1],-.013,.013)
 }
 let x=0,z=0;pathSamples=[];
 for(let i=0;i<=n;i++){
 let r=angles[0]-angles[i];
 if(i){let mid=(pathSamples[i-1].r+r)*.5;x-=Math.sin(mid)*span/n;z-=Math.cos(mid)*span/n}
 pathSamples.push({x,z,r})
 }
 wet=/Vashi.Mankhurd|Mankhurd.Vashi|Bhayandar.Naigaon|Naigaon.Bhayandar|Vaitarna|Airoli.Digha|Digha Gaon.Airoli|Thane.Digha|Digha Gaon.Thane|Targhar|Kharbav/.test(a+' '+b);
 hills=/Panvel|Kharghar|Belapur|Karjat|Neral|Kh[ao]poli|Kasara|Thansit|Badlapur|Uran|Asangaon|Vangani|Umbermali|Palghar|Virar|Dahanu/.test(a+b);
 trackSeed=Math.floor(1e5*(A[0]+B[1]));
 for(let g of tiles.values())dispose(g);tiles.clear();streamRail()
}
function atTrack(d){
 let n=pathSamples.length-1,t=clamp(d/span,0,1)*n,i=Math.min(n-1,Math.floor(t)),a=pathSamples[i],b=pathSamples[i+1],k=t-i,r=a.r+(b.r-a.r)*k,e=d<0?d:Math.max(0,d-span);
 return {x:a.x+(b.x-a.x)*k-Math.sin(r)*e,z:a.z+(b.z-a.z)*k-Math.cos(r)*e,r}
}
function trackPose(o,d,lateral=0,reverse=false){
 const {x,z,r}=atTrack(d);o.position.set(x+Math.cos(r)*lateral,0,z-Math.sin(r)*lateral);o.rotation.y=r+(reverse?Math.PI:0)
}
function streamRail(){
 let base=Math.floor((travel||walkMetres)/96);
 for(let [i,g] of tiles)if(i<base-3||i>base+4){dispose(g);tiles.delete(i)}
 for(let i=base-3;i<=base+4;i++)if(!tiles.has(i)){
 let d=i*96,g=new T.Group(),state=(i*7143)^trackSeed;
 const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 const bridge=wet&&!vashiLeg()&&d>90&&d+96<span-95&&Math.abs(d+48-span/2)<span*.37;
 const {block,finish}=railBuffer(g);
 for(let j=0;j<96;j+=6){
 let s=j+3;
 const creek=onCreek(d+s),env=featureAt(d+s);
 if(!bridge)edges4(block,d,s,j);
 if(env==='high'||env==='taloje')block(0,-9.07,s,464,.4,6.22,env==='high'?0x78756a:0x457f87);
 else
 if(creek)block(0,-10.94,s,507,.4,6.2,0x3c818e);
 else block(0,bridge?-2.18:-1.6,s,450,.4,6.2,bridge?0x5295a1:0x829258);
 block(-2.55,-1.365,s,11.7,.37,6.03,bridge?0x55595a:0x746f66);
 for(let x of [0,-5]){
 for(let side of [-1,1]){
 block(x+side*.84,-1.08,s,.115,.14,6.03,0x908580);
 block(x+side*.84,-1.002,s,.095,.023,6.03,0xd6d2c6)
 }
 for(let k=0;k<8;k++)block(x,-1.16,j+.375+k*.75,2.58,.123,.22,0x554f48);
 for(let y of [4.65,5.32])block(x,y,s,.022,.022,6.02,0x362e24)
 }
 if(env==='tunnel'){
 belapurTube(block,s,j,d);
 if(j%24===0)for(let x of [-5,0])block(x,6.41,s,.08,3.61,.09,0x626163)
 }else if(env==='taloje'||env==='high')railViaduct(block,s,j,d,env==='taloje');
 else if(!creek&&!bridge&&(branchAtA||branchAtB))branchRail(block,s,j,d);
 if(bridge){
 for(let x of [-8,2.7]){block(x,-.36,j,.13,1.7,.13,0xc5baa3);block(x,.46,s,.12,.13,6.1,0xe5d5be);block(x,-.63,s,.3,.86,6.05,0x80837f)}
 }
 if(!creek&&env!=='tunnel'&&!(j%24)){
 block(-8.4,2.99,j,.22,8.5,.24,0x53636a);block(-3.7,6.3,j,9.6,.2,.16,0x586365);
 for(let x of [0,-5]){block(x,5.49,j,.054,1.7,.05,0x4b4139);block(x,5.9,j,.14,.6,.14,0x34333f)}
 if(!((d+j)%192)&&d+j>80&&span-d-j>70){
 block(2.66,.46,j,.13,3.8,.13,0x373e40);block(2.66,2.56,j,.53,1.43,.25,0x17201d);
 for(let k=0;k<3;k++)block(2.66,2.12+k*.42,j-.14,.25,.24,.08,k===0?0x44ff85:0x382d22)
 }}
 if(creek){
  block(15.5,-.45,s,5.1,.85,6.2,0x9c9b90);
  for(let x of [13,18]){block(x,.36,s,.12,.78,6.2,0xa3aaa7);block(x,1.06,s,.09,.09,6.2,0xcac4aa);block(x,.66,j,.1,.94,.1,0x555e61)}
  if(!((j+d)%48))block(15.5,-5.66,s,1.74,10.52,2,0x7a817e);
  continue
 }
 if(d+s>63&&span-d-s>63){
 block(15.5,-.18,s,5.1,.315,6.14,0xb9af9b);block(23.5,-.2,s,11,.31,6.19,0x51555c);
 block(23.5,-.037,s,.14,.025,2.68,0xf2e8c6);
 for(let x of [13,18])block(x,.03,s,.21,.22,6.12,0xd3b968);
 block(13,.56,j,.09,1.12,.09,0x526065);block(13,1.08,s,.1,.08,6.16,0x526065);
 if(j%24===0){block(18,2.8,s,.12,5.7,.12,0x495867);block(19,5.61,s,2.2,.1,.12,0x455967);block(19.88,5.56,s,.84,.1,.42,0xffebc6)}
 }
 if(d+s<106||span-d-s<106||env==='taloje')continue;
 if(env==='tunnel'){
  if(j%24===0)block(-2.5,11,s,42,4,24.3,0x465d3f);
  continue
 }
 for(let side of [-1,1]){
 let x=side*(bridge?105:(side===1?32:env==='high'?25:17)+rand()*9);
 if(vashiLeg()&&Math.abs(d+s-creekStart()-936.25)<1550){
 for(let t=0;t<4;t++)block(side*(side>0?31:11)+side*rand()*45,.22,s,8,rand()*3+2,7,t%2?0x415f3a:0x557841);continue
 }
 if(!bridge){
 block(x,1,s,.42,5,.45,0x785644);
 for(let q=0;q<3;q++)block(x+rand()*3-1.5,3+rand()*3,s,3,3.5,4,[0x366947,0x799148,0x568042][q]).z=rand()
 }
 if(j%18===0&&rand()<(hills?.24:.87)){
 let h=7+rand()*46;x+=side*(11+rand()*25);
 block(x,h*.5-1,s,12,h,12,[0xd2ab86,0xebe0c9,0xbab4a8,0xe8c492][state%4]);
 for(let y=2;y<h-2;y+=3.2){block(x-side*6,y,s,.12,1.63,9,0x52626a);block(x,y,s-6,9,1.63,.13,0x536576)}
 }else if(hills&&j%24===0)block(side*(92+rand()*35),-13,s,55,50+rand()*30,48,0x627e66).z=.7
 }
 }
 if(vashiLeg())bridgeDetails(block,d,rand);
 finish();let geo=g.children[0].geometry,v=geo.attributes.position,norm=geo.attributes.normal,cache=new Map();
 for(let j=0;j<v.count;j++){
 let x=v.getX(j),s=-v.getZ(j),a=cache.get(s);
 if(!a){a=atTrack(d+s);a.cos=Math.cos(a.r);a.sin=Math.sin(a.r);cache.set(s,a)}
 let nx=norm.getX(j),nz=norm.getZ(j);
 norm.setXYZ(j,a.cos*nx+a.sin*nz,norm.getY(j),a.cos*nz-a.sin*nx);
 v.setXYZ(j,a.x+a.cos*x,v.getY(j),a.z-a.sin*x)
 }
 shadows(g,false);tiles.set(i,g);scene.add(g)
 }
}

// Street links between the playable districts. The pavement is a game route.
let walkMetres=0;
function promenade(x,z,dt){
 const delta=-z*dt;
 if(p.x>12.9&&p.x<18.3&&p.z<=-62&&delta>0&&!walkMetres){
   walkMetres=-p.z;p.z=0;notice('Station Road  •  '+next())
 }
 if(!walkMetres)return false;
 walkMetres+=delta;
 p.x=clamp(p.x+x*dt,13.48,17.48);
 if(walkMetres<=62||walkMetres>=span-62){
   const forward=walkMetres>span/2;
   if(forward){walkMetres=0;stop=next();if(!next())dir=-dir;makePath();train.userData.setDest(destination());passing.userData.setDest(line().stops.at(dir>0?0:-1));if(window.railTrip?.[0]?.to===stop)window.railTrip.shift()}
   if(world.userData.station!==stop)environment(stop);else trackPose(world,0);
   p.z=forward?61.7:-61.7;walkMetres=0;loaded=false;notice(stop+'  •  '+marathi[stop])
 }else{
   if(span-walkMetres<Math.min(300,span*.45)&&!loaded){environment(next(),span);loaded=true}
   if(walkMetres<Math.min(300,span*.45)&&loaded){environment(stop);loaded=false}
   streamRail()
 }
 return true
}

// Keep each rigid coach on its own rail tangent, including the two end cabs.
// A small set of long merged buffers is partitioned once at carriage seams.
function articulate(root){
 const groups=Array.from({length:5},()=>new T.Group()),links=[];
 const car=z=>clamp(Math.round(z/20)+2,0,4);
 for(let o of [...root.children]){
  if(!o.isMesh)continue;
  const geo=o.geometry;
  geo.computeBoundingBox();
  if(geo.boundingBox.max.z-geo.boundingBox.min.z<23||!geo.index){
   groups[car(o.position.z)].add(o);continue
  }
  root.remove(o);
  const sets=groups.map(()=>[]),idx=geo.index.array,pos=geo.attributes.position;
  for(let k=0;k<idx.length;k+=3){
   let j=car((pos.getZ(idx[k])+pos.getZ(idx[k+1])+pos.getZ(idx[k+2]))/3);
   sets[j].push(idx[k],idx[k+1],idx[k+2])
  }
  sets.forEach((items,i)=>{
    if(!items.length)return;
    const unique=[...new Set(items)],map=new Map(unique.map((v,k)=>[v,k])),piece=new T.BufferGeometry();
    piece.setIndex(items.map(j=>map.get(j)));
    for(let [name,a] of Object.entries(geo.attributes)){
     let size=a.itemSize,values=new Float32Array(unique.length*size);
     for(let k=0;k<unique.length;k++)for(let j=0;j<size;j++)values[k*size+j]=a.array[unique[k]*size+j];
     piece.setAttribute(name,new T.BufferAttribute(values,size))
    }
    let clone=o.clone();clone.geometry=piece;groups[i].add(clone);links.push([o,clone])
  })
 }
 root.add(...groups);
 let open=root.userData.doors;
 root.userData.doors=f=>{open(f);for(let [a,b] of links){b.position.copy(a.position);b.visible=a.visible}};
 root.userData.doors(1);
 root.userData.bend=(d,anchor,reverse=false)=>{
   const c=Math.cos(anchor.rotation.y),s=Math.sin(anchor.rotation.y);
   for(let i=0;i<5;i++){
    const z=(i-2)*20,o=groups[i],pt=atTrack(d+(reverse?z:-z)),offset=reverse?-5:0;
    const dx=pt.x+offset*Math.cos(pt.r)-anchor.position.x,dz=pt.z-offset*Math.sin(pt.r)-anchor.position.z;
    let r=pt.r+(reverse?Math.PI:0)-anchor.rotation.y;
    o.rotation.y=r;o.position.set(c*dx-s*dz-z*Math.sin(r),0,s*dx+c*dz-z*Math.cos(r))
   }
 }
 root.userData.cars=groups
}

// Vashi rail viaduct. Design length 35 x 53.5 m (IGS annual lecture 1994).
function vashiLeg(){return (stop==='Mankhurd'&&next()==='Vashi')||(stop==='Vashi'&&next()==='Mankhurd')}
function creekStart(){return span*(stop==='Vashi'?.438:.562)-936.25}
function onCreek(d){return vashiLeg()&&d>=creekStart()&&d<creekStart()+1872.5}
function bridgeDetails(block,d,rand){
 const side=stop==='Vashi'?1:-1,road=side*66,concrete=0xb7b4a5,beam=0x6a7377,start=creekStart();
 for(let n=0;n<=35;n++){
  const pos=start+n*53.5-d;
  if(pos<0||pos>=96)continue;
  for(let x of [-5,0]){
   block(x,-6.65,pos,2.65,8.5,2.84,0x787b74);block(x,-3.33,pos,4.9,1.04,3.54,concrete);
   block(x,-9.7,pos,4.86,1.77,4.76,0x465c59)
  }
  for(let x of [road,road+side*19]){
   block(x,-4.54,pos,5.2,12.93,3.1,0x7d8382);block(x,1.04,pos,14,1.73,4.26,0x9a9993)
  }
  for(let x of [-8.65,3.5])block(x,2.66,pos,.22,8.95,.2,beam);
  block(-2.58,6.94,pos,12.66,.18,.21,beam);
  block(-2.58,6.32,pos,12.66,.17,.21,beam);
  for(let i=0;i<15;i++)block(-8.38+i*.84,6.62,pos,.99,.08,.09,beam).z=i%2?.63:-.63;
  for(let x of [-5,0])block(x,5.4,pos,.095,1.61,.1,0x333735)
 }
 for(let j=0;j<96;j+=6){
  let s=j+3,ds=d+s;
  if(!onCreek(ds))continue;
  for(let x of [-5,0]){
   block(x,-2.13,s,3.52,1.36,6.06,beam);block(x,-1.52,s,5,.34,6.08,concrete);
   for(let a of [-1,1])block(x+a*1.22,-1.018,s,.114,.11,6.06,0x694b36)
  }
  for(let x of [-8.26,3.04]){
   block(x,-.95,s,1.5,.22,6.1,concrete);
   for(let h of [.32,-.16,-.6])block(x,h,s,.072,.064,6.1,0xe3cf94);
   for(let a of [-2,0,2])block(x,-.32,s+a,.083,1.39,.081,0x506268)
  }
  for(let x of [road,road+side*19]){
   block(x,2.04,s,15.4,1.85,6.3,concrete);
   block(x,3,s,15,.15,6.3,0x52575a);
   for(let a of [-7.4,7.4])block(x+a,3.47,s,.33,.94,6.3,0xa8a7a0)
   if(j%24===0){block(x,6.33,s,.14,7.7,.16,beam);block(x,10.2,s,4.6,.15,.17,beam)}
   if(rand()<.39){let w=x+(rand()>.5?3:-3);
    block(w,3.73,s,1.91,.93,3.86,[0x963737,0xe6ddc6,0xa9c1c8,0xefae37][Math.floor(rand()*4)]);
    block(w,4.38,s,1.73,.6,2.34,0x415c6e)
   }
  }
  for(let i=0;i<25;i++){
   let x=(rand()-.5)*375;
   block(x,-10.66+rand()*.04,s+rand()*5-2.5,2+rand()*8,.028,.09+rand()*.26,i%3?0x6d9fa6:0xa0b7b5)
  }
  if(j%12===0)for(let side of [-1,1]){
   const h=10+rand()*41;
   block(side*(150+rand()*36),h/2-11,s,10,h,11,0x85949c)
  }
 }
}

// Batched details unique to each stretch of the corridor.
function edges4(block,d,s,j){
 const km=d+s,seed=Math.abs(Math.sin((km+trackSeed)*12.03)*7311)%1;
 if(km<95||km>span-95||featureAt(km)||onCreek(km))return;
 const cityCore=ri===3&&Math.max(stationIndex(),stationIndex()+dir)<=14;
 const settlement=cityCore&&/Govandi|Chembur|Mankhurd|Kurla|Chunabhatti|GTB Nagar|Wadala Road|Sewri|Reay Road|Cotton Green/.test(stop+' '+next());
 const yard=ri===3&&/Sanpada|Juinagar|Panvel|Kurla|Nerul/.test(stop+' '+next());
 for(let x of [-7.16,2.26]){
  block(x,-1.158,s,.54,.066,6.05,seed>.6?0x796859:0x605952);
  block(x,-1.23,s,.56,.21,6.08,0x695c56)
 }
 if(yard&&!vashiLeg()){
  block(-16.3,-1.31,s,3.66,.3,6.1,0x665e58);
  for(let x of [-17.14,-15.46])block(x,-1.08,s,.127,.148,6.1,0xb1a493);
  if(j%24===0)block(-18.6,1.84,s,.15,6.74,.18,0x606364)
 }
 const lineX=cityCore?6.7:8.8;
 block(lineX,-.56,s,.29,1.83,6.08,seed>.6?0xa69b86:0xb7ad9e);
 block(lineX,.37,s,.4,.124,6.08,0xe2d7c6);block(lineX,.02,j,.44,1.32,.37,0x978978);
 if(j%18===0){
  block(4.32,-.5,s,.36,1.62,.36,0xf0e9cd);block(4.32,.25,s,.39,.2,.39,0x222c32)
 }
 if(settlement){
  const x=9.85,h=2.46+(seed>.61?2.57:0),col=[0xd59977,0xa6c4c7,0x9fa99b,0xd9cab1,0xe2ba72][Math.floor(seed*5)];
  block(x,h*.5-1.13,s,5.25,h,5.89,col);
  block(x,h-1.08,s,5.63,.19,6.05,seed>.37?0x36739b:0x8e5744);
  block(7.19,h-2.08,s,.1,.93,1.54,0x34414a);block(7.13,h-1.55,s,.43,.1,1.87,0xf3d8ac);
  if(seed>.42)block(x,h-.43,s,1.1,1.2,1.17,0x303b41);
  if(j%12===0)for(let k=0;k<4;k++)block(7.12,h-2.13,s-2.1+k*.51,.052,.62,.39,[0xecca65,0xe66a59,0x497793,0xf2eadd][k])
 }else{
  for(let k=0;k<3;k++){
   const x=4.1+seed*2.5,sz=.32+((k*.37+seed)%1)*.89;
   block(x,-1.24+sz*.27,s+k-1,sz*1.31,sz,1.28,[0x556834,0x798345,0x9a9954][k]).z=seed*.45
  }
 }
 if(km>255&&km<span-250&&(d+j)%576===0){
  block(0,7.65,s,103,1.13,10,0x978f85);block(0,8.28,s,103,.28,10.5,0x5a5a5d);
  for(let x of [-23,10.9,31]){block(x,3,s,2.2,8.45,3.3,0x918b84);block(x,6.4,s,3.7,1.4,8.2,0xb0a28c)}
  for(let u of [-4.85,4.85])block(0,8.85,s+u,103,.92,.37,0xc8bcb0)
 }
}
const streetCars4=[];
function traffic4(){
 if(!ride&&!walkMetres){for(const car of streetCars4)car.visible=false;return}
 if(!streetCars4.length)for(let i=0;i<14;i++){
 const g=new T.Group,bus=i%7===0,w=bus?2.38:1.66,h=bus?2.84:1.44,l=bus?9.2:3.78,col=bus?0xc62a26:[0x263138,0xdfe4ed,0xe9ddd6,0x386896][i%4];
 box(g,0,h*.35,0,w,h*.51,l,col);box(g,0,h*.725,0,w*.92,h*.41,l*(bus?.965:.61),0x31414e);
 box(g,0,h*.96,0,w*.94,.15,l*(bus?1:.62),!bus&&i%4===0?0xffbf2d:col);
 if(bus)for(let k=-4;k<=4;k++)box(g,0,2,k,2.3,1,.1,col);
 for(let a of [-1,1]){
 for(let b of [-1,1])box(g,a*w*.464,.23,l*.32*b,.18,.52,.62,0x26272d);
 box(g,a*w*.33,h*.39,-l*.5,.34,.17,.05,0xffffcc);box(g,a*w*.33,h*.39,l*.5,.33,.17,.05,0xe3492b)}
 batch(g);scene.add(g);streetCars4.push(g)
 }
 for(let i=0;i<streetCars4.length;i++){
 let car=streetCars4[i],dir4=i%2?1:-1,offset=travel+walkMetres;
 let d=offset+((i*67+time4*dir4*10-offset)%460+460)%460-230;
 car.visible=Math.abs(d-offset)<(eco?121:200)&&d>82&&d<span-82&&!featureAt(d)&&!onCreek(d);
 if(car.visible)trackPose(car,d,23.5+dir4*2.16,dir4<0)
 }
}
