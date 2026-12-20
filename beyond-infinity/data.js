import {chapters} from './flight.js'
export const bodies=[
['Sun','Star','1,392,700','—',25,'A yellow dwarf whose gravity holds the solar system together. Its visible surface is a sea of moving plasma.'],
['Mercury','Rocky planet','4,879','88 days',58.6,'The smallest planet has a heavily cratered surface. In two trips around the Sun, it turns three times on its axis.'],
['Venus','Rocky planet','12,104','225 days',-243,'Sulfuric acid clouds conceal a volcanic landscape. A dense carbon dioxide atmosphere traps heat at the surface.'],
['Earth','Terrestrial planet','12,742','365.25 days',1,'Liquid oceans cover about 71% of Earth. Watch the boundary between day and night to see city lights emerge beneath the cloud layer.'],
['Moon','Natural satellite','3,475','27.3 days',27.3,'The dark plains are ancient lava flows. Tidal locking keeps the same hemisphere facing Earth as the Moon orbits.'],
['Mars','Rocky planet','6,779','687 days',1.026,'Iron oxides color the dusty surface. Look for Valles Marineris, an enormous canyon system near the equator.'],
['Jupiter','Gas giant','139,820','11.86 years',.414,'Bands of fast winds circle the largest planet. Its Great Red Spot is a vast storm that has persisted for centuries.'],
['Saturn','Gas giant','116,460','29.45 years',.445,'Countless pieces of water ice form thin rings around Saturn. Drag the scene to view the rings edge-on.'],
['Uranus','Ice giant','50,724','84 years',-.718,'Uranus spins almost on its side. Each pole experiences about 42 years of continuous sunlight followed by darkness.'],
['Neptune','Ice giant','49,244','164.8 years',.67,'The most distant major planet has an atmosphere of hydrogen, helium and methane, with winds faster than sound on Earth.'],
['Pluto','Dwarf planet','2,377','248 years',-6.39,'Pluto follows a tilted orbit in the Kuiper Belt. Its surface contains mountains of water ice and broad plains of nitrogen ice.']]
export const maps='sun mercury venus_atmosphere earth_daymap moon mars jupiter saturn uranus neptune pluto'.split(' ')
export const galaxies=[['Milky Way','Our home galaxy',4],['Andromeda','2.5 million light-years',2],['Whirlpool','23 million light-years',2],['Triangulum','2.7 million light-years',5]]
export const missions=[
['Curiosity','NASA · 2012',chapters.map(c=>c[0]).join('|'),Array(10).fill('m5').join(' ')],
['Apollo 11','NASA · 1969','Saturn V liftoff|Earth parking orbit|Translunar injection|Lunar orbit|Eagle descends|Tranquility Base|Lunar ascent|Docking with Columbia|Trans-Earth coast|Atmospheric entry|Pacific splashdown','r3 c3 c34 c4 l4 s4 a4 c4 c43 p3 w3'],
['Chandrayaan-3','ISRO · 2023','LVM3 liftoff|Earth orbit raising|Translunar injection|Lunar orbit|Vikram separates|Powered descent|Touchdown|Pragyan rolls out|Propulsion module returns to Earth orbit','r3 i3 i34 i4 l4 l4 s4 v4 i43'],
['Voyager 1','NASA · 1977','Titan IIIE launch|Earth departure|Jupiter encounter|Saturn encounter|Pale Blue Dot look back|Interstellar space','r3 d3 d6 d7 d0 d0'],
['Voyager 2','NASA · 1977','Titan IIIE launch|Earth departure|Jupiter encounter|Saturn encounter|Uranus encounter|Neptune encounter|Interstellar space','r3 d3 d6 d7 d8 d9 d0'],
['Mangalyaan','ISRO · 2013','PSLV liftoff|Earth orbit raising|Trans-Mars injection|Mars approach|Mars orbit insertion|Mapping Mars','r3 i3 i35 i5 i5 i5'],
['Aditya-L1','ISRO · 2023','PSLV liftoff|Earth orbit raising|Transfer towards L1|Halo orbit near L1|Solar observations','r3 i3 i30 i0 i0'],
['Apollo 13','NASA · 1970','Saturn V liftoff|Earth orbit|Translunar flight|Oxygen tank failure|Lunar flyby|Return coast|Re-entry|Pacific splashdown','r3 c3 c34 c34 c4 c43 p3 w3'],
['Chandrayaan-2','ISRO · 2019','GSLV Mk III liftoff|Earth orbit raising|Translunar injection|Lunar orbit|Vikram separates|Landing attempt and loss of contact|Orbiter science','r3 i3 i34 i4 l4 l4 i4'],
['Chandrayaan-1','ISRO · 2008','PSLV liftoff|Earth orbit raising|Translunar injection|Lunar orbit|Moon Impact Probe release|Surface mapping','r3 i3 i34 i4 i4 i4'],
['Juno','NASA · 2011','Atlas V liftoff|Earth departure|Earth gravity assist|Jupiter approach|Polar orbit','r3 i3 i3 i36 i6']
].map(([name,agency,steps,codes])=>({name,agency,steps:steps.split('|'),codes:codes.split(' ')}))
export const walk=[
['Eagle at rest','The crew checks the cabin, prepares the pressure suits and depressurizes Eagle.'],
['First descent','Armstrong backs through the hatch and descends the ladder. The next step takes him from the footpad to the soil.'],
['First steps','Armstrong tests his footing, photographs the landing area and collects a contingency sample.'],
['Second descent','About 19 minutes later, Aldrin comes down the ladder and joins Armstrong.'],
['Camera and solar wind','Armstrong relocates the television camera. Aldrin deploys a foil collector to catch solar wind particles.'],
['Raising the flag','The crew sets the staff and extends the support bar. The flag holds its shape in the lunar vacuum.'],
['Surface experiments','The crew deploys a passive seismometer and laser reflector and documents the site.'],
['Rock collection','The astronauts gather and photograph rocks and soil and recover the solar wind foil.'],
['Return to Eagle','Aldrin climbs aboard first. Armstrong follows after transferring the samples. The descent stage stays on the Moon.']]
const apollo=missions[1]
apollo.steps.splice(5,1,...walk.map(a=>a[0]));apollo.codes.splice(5,1,...walk.map(()=> 'E'))
const curiosity=missions[0]
curiosity.steps.unshift('Atlas V liftoff','Centaur parking coast','Earth departure','Interplanetary cruise','Cruise stage separation')
curiosity.codes.unshift('B','x3','x35','T','U')
for(const m of missions){
 const ap=m.name.startsWith('Apollo'),ps=m.steps[0].includes('PSLV'),atlas=m.steps[0].includes('Atlas'),voy=m.name.includes('Voyager')
 m.boosters=ap?0:atlas?(m===curiosity?4:5):ps?6:2
 m.parts=ap?['S-IC separation','S-II separation']:ps?['Strap-on release','PS1 separation','PS2 separation','PS3 separation']:atlas?['Solid booster release','Atlas core separation']:voy?['Solid motor release','Titan first stage separation','Titan second stage separation']:['S200 booster release','L110 core separation']
 m.steps.splice(1,0,...m.parts);m.codes.splice(1,0,...m.parts.map(()=>'B'))
 m.orbit=1+m.parts.length
 if(m.name==='Mangalyaan'){m.steps.splice(m.orbit+2,0,'Interplanetary cruise');m.codes.splice(m.orbit+2,0,'T')}
 if(voy||m.name==='Juno'){m.steps.splice(m.orbit,0,'Parking coast');m.codes.splice(m.orbit,0,'O')}
 m.codes[m.orbit]='O';m.codes[m.orbit+1]='X'
 if(ap||m.name.startsWith('Chandrayaan')){
 m.steps.splice(m.orbit+2,0,'Coast to the Moon');m.codes.splice(m.orbit+2,0,'L')
 m.codes=m.codes.map(c=>c==='i43'||c==='c43'?'R':c)
 }

}
export const arrival=curiosity.codes.indexOf('m5')
export function notes(m,index,p){
 const c=m.codes[index],ap=m.name.startsWith('Apollo'),raise=m.agency.startsWith('ISRO')
 if(m===curiosity&&index===0)return 'Atlas V lifts Curiosity above Earth with its core engine and four solid boosters.'
 if(c==='B')return 'The spent stage falls behind as the upper vehicle continues toward orbit.'
 if(c==='O')return raise?'Successive burns near Earth raise the far side of the orbit. Revolutions are time-compressed.':ap?'The third stage and crew circle Earth while mission control checks the spacecraft.':'The upper stage coasts in a parking orbit before restarting. The arc shows a compressed flight path.'
 if(c==='X')return 'The upper stage or spacecraft fires along its path to increase orbital energy. Earth’s gravity weakens with distance.'
 if(c==='T'){let days=m===curiosity?254:300;return 'Day '+Math.round(days*p)+' of ~'+days+' · Solar orbit view. '+(m===curiosity?'About 567 million km flown from launch to landing.':'The orbiter follows a long arc around the Sun to intercept Mars.')}
 if(c==='U')return 'The cruise stage separates before atmospheric entry. The heat shield turns into the flow.'
 if(c==='E')return walk[index-m.codes.indexOf('E')][1]
 if(m===missions[2]&&['s4','v4'].includes(c))return m.steps[index]==='Touchdown'?'Vikram settles on four footpads. Its descent engines shut down.':'Pragyan rolls down the ramp on six wheels to survey the south polar region.'
 if(c==='L')return 'A multi-day coast carries the spacecraft away from Earth. Lunar gravity bends its approach. Sizes and distances are compressed.'
 if(c==='R')return 'The craft leaves lunar orbit on a multi-day return arc. Distances and time are compressed.'
 return ''
}
