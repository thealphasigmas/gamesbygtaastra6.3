// Reference cars. SI dimensions (m), acceleration (s), simulated dry level
// road targets (km/h), torque (Nm) and mechanical hp rounded from kW.
// Nominal tyre radii, effective front/rear mean track, CdA, driveline loss,
// shift speeds and unsourced trim-specific weights are simulation estimates.
// AWD is the four-driven-wheel approximation for part-time 4x4 models.
// The speed per gear is an effective rollout curve for the game's automatic
// driver, not a published set of transmission ratios. See notes per model.
export const realCars = [
  // Toyota India dimensions, 150 kW and 500 Nm.
  // https://www.toyotabharat.com/documents/brochures/fortuner-mmc/combined-specsheet.pdf
  // https://www.autocarindia.com/car-reviews/2021-toyota-fortuner-facelift-review-test-drive-419963
  // https://www.cardekho.com/toyota/toyota-fortuner-specifications.htm
  {name:'Toyota Fortuner',type:'2.8 I4 diesel 4×4 AT',color:'#f2f2eb',motor:'Expedition SUV',
   mass:2180,hp:201,torque:500,drive:'AWD',width:1.855,length:4.795,height:1.835,
   radius:.388,wheelbase:2.745,track:1.55,rpm:4400,gears:6,drag:1.10,
   maxKmh:190,target100:11.2,gearKmh:[45,79,117,162,201,247],eff:.84,launchEff:.6395},
  // Standard wheelbase Phantom VIII. APAC brochure p.52, DIN mass.
  // https://www.rolls-roycemotorcars-apac.com/pdf/Phantom.pdf#page=52
  {name:'Rolls-Royce Phantom VIII',type:'6.75 V12 twin turbo AT',color:'#181a2c',motor:'Touring sedan',
   mass:2690,hp:563,torque:900,drive:'RWD',width:2.018,length:5.77,height:1.646,
   radius:.38,wheelbase:3.552,track:1.69,rpm:6000,gears:8,drag:.89,
   maxKmh:250,target100:5.3,gearKmh:[63,97,145,179,221,274,327,388],eff:.84,launchEff:.71},
  // Mercedes India standard 220 km/h trim, EU kerb mass, 430 kW V8.
  // Electrical boost is transient and is not added to the engine power.
  // https://static.oneweb.mercedes-benz.com/css-oom-assets/en-ab/pdf/mercedes-amg-g-class-owners-manual-supplement-march-2025-1.pdf#page=51
  // https://www.mercedes-benz.co.in/passengercars/models/suv/g-class/amg.html
  {name:'Mercedes-AMG G 63',type:'4.0 V8 twin turbo AT',color:'#41454a',motor:'Desert pickup',
   mass:2640,hp:577,torque:850,drive:'AWD',width:1.984,length:4.873,height:1.976,
   radius:.394,wheelbase:2.89,track:1.65,rpm:6500,gears:9,drag:1.46,
   maxKmh:220,target100:4.4,gearKmh:[54,87,123,163,197,238,276,335,395],eff:.84,launchEff:.781},
  // 2024 AX7L 4x4. The road test reports just over 11 s. 11.5 is an estimate.
  // The 155 km/h model target is a lower-confidence third-party figure.
  // https://auto.mahindra.com/on/demandware.static/-/Sites-amc-Library/default/dwe05c971f/thar-roxx/THAR-ROXX-Brochure-for-web.pdf#page=22
  // https://www.carandbike.com/reviews/2024-mahindra-thar-roxx-4x4-more-space-more-utility-more-features-3214225
  // https://www.bajajfinserv.in/mahindra-thar-roxx-top-speed
  {name:'Mahindra Thar Roxx',type:'2.2 I4 diesel 4×4 AT',color:'#982537',motor:'Expedition SUV',
   mass:2100,hp:172,torque:370,drive:'AWD',width:1.87,length:4.428,height:1.923,
   radius:.394,wheelbase:2.85,track:1.58,rpm:4400,gears:6,drag:1.39,
   maxKmh:155,target100:11.5,gearKmh:[42,76,113,157,196,239],eff:.81,launchEff:.746},
  // 2024 Indian Z12E, maximum manual trim kerb weight. Top speed estimated.
  // https://autos.maxabout.com/cars/maruti/swift/swift-petrol-lxi
  // https://www.marutisuzuki.com/arena/swift
  // https://www.shrutimotors.com/broucher/arena/swift#page=6
  // https://www.autocarindia.com/car-reviews-amp/maruti-swift-road-test-review-432976
  {name:'Maruti Suzuki Swift',type:'2024 1.2 I3 5MT',color:'#d91527',motor:'Urban compact',
   mass:920,hp:80,torque:111.7,drive:'FWD',width:1.735,length:3.86,height:1.52,
   radius:.311,wheelbase:2.45,track:1.52,rpm:6300,gears:5,drag:.63,
   maxKmh:165,target100:13,gearKmh:[49,89,131,173,209],eff:.83,launchEff:.7085},
  // Z8L diesel automatic in rear-drive trim. Published AT benchmark.
  // https://auto.mahindra.com/suv/scorpio-n-z8-l-diesel/SCNM098118082235.html
  // https://www.autocarindia.com/car-reviews/2022-mahindra-scorpio-n-review-sting-in-%20the-tale-424800
  // https://www.cardekho.com/overview/Mahindra_Scorpio_N_2022-2026/Mahindra_Scorpio_N_2022-2026_Z8L_6_Str_Diesel_AT.htm
  {name:'Mahindra Scorpio-N',type:'Z8L 2.2 I4 diesel AT',color:'#141a24',motor:'Expedition SUV',
   mass:2020,hp:172,torque:400,drive:'RWD',width:1.917,length:4.662,height:1.857,
   radius:.386,wheelbase:2.75,track:1.58,rpm:4400,gears:6,drag:1.18,
   maxKmh:165,target100:11.23,gearKmh:[42,75,111,155,195,238],eff:.81,launchEff:.7023},
  // V6. These nine cars use estimated game parameters. Targets below are
  // dry-road regression benchmarks for the simulation, not road-test data.
  {name:'Tata Nano',type:'624 cc twin • rear engine',color:'#ffc423',motor:'Urban compact',
   mass:650,hp:37,torque:51,drive:'RWD',width:1.495,length:3.164,height:1.652,
   radius:.268,wheelbase:2.23,track:1.325,rpm:5700,gears:4,drag:.75,
   maxKmh:105,target100:29,gearKmh:[30,56,86,116],eff:.85,launchEff:.59058},
  {name:'Maruti Suzuki Alto K10',type:'1.0 I3 hatchback',color:'#338bcd',motor:'Urban compact',
   mass:757,hp:66,torque:89,drive:'FWD',width:1.49,length:3.53,height:1.52,
   radius:.282,wheelbase:2.38,track:1.3,rpm:6300,gears:5,drag:.617,
   maxKmh:145,target100:13,gearKmh:[43,78,124,155,188],eff:.83,launchEff:.72663},
  {name:'Maruti Suzuki WagonR',type:'1.2 I4 tall hatch',color:'#bb1c32',motor:'Urban compact',
   mass:849,hp:89,torque:113,drive:'FWD',width:1.62,length:3.655,height:1.675,
   radius:.302,wheelbase:2.435,track:1.435,rpm:6450,gears:5,drag:.82,
   maxKmh:155,target100:12,gearKmh:[47,83,130,171,206],eff:.83,launchEff:.69916},
  {name:'Hyundai Creta',type:'1.5 turbo DCT',color:'#326365',motor:'Rally hatch',
   mass:1365,hp:158,torque:253,drive:'FWD',width:1.79,length:4.33,height:1.635,
   radius:.346,wheelbase:2.61,track:1.556,rpm:6400,gears:7,drag:.905,
   maxKmh:190,target100:9,gearKmh:[47,82,117,166,203,245,310],eff:.84,launchEff:.67521},
  {name:'Toyota Innova Crysta',type:'2.4 diesel MPV',color:'#ab9f92',motor:'Expedition SUV',
   mass:1905,hp:148,torque:343,drive:'RWD',width:1.83,length:4.735,height:1.795,
   radius:.336,wheelbase:2.75,track:1.54,rpm:4400,gears:5,drag:1.1,
   maxKmh:170,target100:13,gearKmh:[43,78,119,169,209],eff:.83,launchEff:.68387},
  {name:'Range Rover Autobiography',type:'4.4 twin turbo V8',color:'#112824',motor:'Touring sedan',
   mass:2550,hp:523,torque:750,drive:'AWD',width:2.047,length:5.052,height:1.87,
   radius:.414,wheelbase:2.997,track:1.702,rpm:6500,gears:8,drag:1.02,
   maxKmh:250,target100:5,gearKmh:[57,92,138,176,223,273,329,402],eff:.85,launchEff:.71641},
  {name:'Stretch Limousine',type:'Eight-seat V8',color:'#f5f4e9',motor:'Touring sedan',
   mass:3180,hp:403,torque:555,drive:'RWD',width:2.037,length:7.84,height:1.584,
   radius:.37,wheelbase:5.73,track:1.718,rpm:6100,gears:6,drag:1.07,
   maxKmh:188,target100:9,gearKmh:[61,102,153,201,278,314],eff:.78,launchEff:.69408},
  {name:'Open Dune Buggy',type:'Tubular frame • 2WD',color:'#ff6c13',motor:'Rally hatch',
   mass:729,hp:176,torque:204,drive:'RWD',width:1.92,length:3.77,height:1.59,
   radius:.388,wheelbase:2.534,track:1.581,rpm:7400,gears:5,drag:1.17,
   maxKmh:169,target100:5,gearKmh:[57,94,132,179,221],eff:.8,launchEff:.75273},
  {name:'4×4 Desert Buggy',type:'Long travel • turbo AWD',color:'#36ded1',motor:'Desert pickup',
   mass:1084,hp:286,torque:341,drive:'AWD',width:2.15,length:4.292,height:1.812,
   radius:.455,wheelbase:2.946,track:1.768,rpm:8100,gears:6,drag:1.31,
   maxKmh:185,target100:4,gearKmh:[49,85,122,159,207,253],eff:.82,launchEff:.75098},
  // Standard Cullinan. Published body, mass, engine and acceleration data:
  // https://rolls-roycemotorcars-apac.com/pdf/Cullinan.pdf#page=19
  // Effective gear rollouts, tyre radius, aero and suspension are estimates.
  {name:'Rolls-Royce Cullinan',type:'6.75 V12 twin turbo SUV',color:'#293e50',motor:'Touring sedan',
   mass:2660,hp:563,torque:850,drive:'AWD',width:2,length:5.341,height:1.835,
   radius:.406,wheelbase:3.295,track:1.675,rpm:5900,gears:8,drag:1.14,
   maxKmh:250,target100:5.2,gearKmh:[58,91,137,176,217,270,325,401],eff:.85,launchEff:.681}
]
