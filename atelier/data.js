export const products=[
['watch','Watches','Meridian 01','Automatic · Édition Royale','Strap colour|Dial colour|Case material|Hour markers|Strap type','Baton|Arabic|Roman','Cognac|Forest|Gold',148000,'Rolex','rolex.com'],
['pc','Gaming PC','Phase X','Performance tower','Chassis|RGB lighting|Graphics card|Cooling|GPU fans','Air|AIO|Custom loop','Carbon|Aqua|Steel',135000,'NZXT','nzxt.com'],
['shades','Sunglasses','Capri','Sun collection','Frame|Lenses|Temples|Silhouette','Aviator|Round|Square','Gold|Forest|Black',10990,'Ray-Ban','ray-ban.com'],
['scent','Perfume','Sillage','Eau de parfum','Glass|Fragrance tint|Cap|Bottle','Fluted|Faceted|Oval','Sand|Cognac|Gold',12500,'Dior','dior.com'],
['ring','Jewellery','Étoile','Fine jewellery','Band metal|Gemstone|Setting metal|Silhouette','Solitaire|Halo|Trilogy','Rose|Ice|Gold',82000,'Tiffany & Co.','tiffany.com'],
['desk','Gaming desks','NEXUS // 01','Battlestation','Surface|RGB lighting|Chassis|Displays','Single|Dual|Triple','Carbon|Violet|Steel',65000,'Secretlab','secretlab.co'],
['keyboard','Keyboards','K–Series','Mechanical keyboard','Case|Accent keys|Keycaps|Layout','65%|75%|Full size','Steel|Orange|Ivory',12500,'Keychron','keychron.com'],
['sofa','Furniture','Linea','Modular sofa','Upholstery|Cushions|Legs|Seating','2 seats|3 seats|4 seats','Olive|Sand|Walnut',69000,'B&B Italia','bebitalia.com'],
['kitchen','Kitchens','Forma','Modular kitchen','Cabinetry|Worktop|Hardware|Floor plan','Linear|L-shape|Island','Walnut|Ivory|Steel',285000,'IKEA','ikea.com'],
['case','Phone cases','Loop Pop','Phone case','Shell|Inlay|Rim|Pattern','Orbit|Racing|Quilted','Lilac|Lime|Violet',1999,'CASETiFY','casetify.com'],
['shoe','Sneakers','Stride 01','Custom sneakers','Upper|Overlays|Sole|Collar','Low|Mid|High','Ivory|Orange|Sand',9990,'Nike By You','nike.com/nike-by-you']
].map(([id,tab,name,type,labels,styles,defaults,base,brand,url])=>({id,tab,name,type,labels:labels.split('|'),styles:styles.split('|'),defaults:defaults.split('|'),base,brand,url}))
export const colors={Vermilion:'b5221e',Pearl:'e9e5db',Blush:'ddac9d',Amber:'ca7625',Mist:'abbfc2',Clay:'bf7a54',Cognac:'884227',Forest:'123e35',Gold:'d8af6c',Rose:'e3a58c',Ice:'d2ecff',Carbon:'242427',Violet:'884dff',Steel:'a9adb1',Orange:'f55d22',Ivory:'f3ede1',Olive:'686b46',Sand:'d2b997',Walnut:'674333',Lilac:'c99afa',Lime:'dafa4a',Black:'161617',Ocean:'214675',Ruby:'932f42',Platinum:'dadbd8',Emerald:'008568',Pink:'ff72a3',Aqua:'00ced5',Stone:'a6a096'}
export function options(p,i){
 let label=p.labels[i]
 if(i===3)return p.styles
 if(i===4)return ({pc:['Single','Dual','Triple']})[p.id]||['Leather','Rubber','Metal']
 const sets={
 pc:['Carbon Ivory Steel Lilac Black Ocean','Aqua Violet Pink Lime Orange Ruby','Steel Black Ivory Gold Carbon Lilac'],
 shades:['Gold Steel Black Rose Cognac Ivory','Forest Ocean Carbon Ruby Walnut Black','Black Gold Walnut Cognac Steel Ivory'],
 scent:['Sand Blush Ice Mist Lilac Ivory','Cognac Amber Ruby Rose Olive Ocean','Gold Rose Black Steel Ivory Walnut']}
 if(sets[p.id])return sets[p.id][i].split(' ')
 let list=/metal|material|Hardware/.test(label)?'Steel Gold Rose Platinum Black':label==='Gemstone'?'Ice Ruby Emerald Ocean Pink':/RGB|keys|Inlay|Overlays/.test(label)?'Orange Aqua Lime Violet Pink Black':p.id==='case'?'Lilac Lime Pink Aqua Ivory Black':/kitchen|sofa/.test(p.id)?'Walnut Ivory Olive Sand Stone Black':p.id==='watch'?(i?'Forest Ocean Ivory Black Ruby':'Cognac Black Forest Ocean Sand Steel'):'Carbon Ivory Steel Forest Ruby Ocean'
 return [...new Set([p.defaults[i],...list.split(' ')])].slice(0,6)}
