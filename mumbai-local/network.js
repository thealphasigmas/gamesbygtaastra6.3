// Mumbai suburban EMU corridors. A route combines multiple real services for free play.
// Station order cross-checked against WR and CR suburban schedules and the Uran branch.
// https://wr.indianrailways.gov.in/offerings/custom/Mumbai%20Suburban/preview/523
// https://cr.indianrailways.gov.in/offerings/schemes-and-services/preview/1122
// https://indiarailinfo.com/train/pdf/91279
const marathi = {};
const routes = (() => {
  function section(text) {
    return text.trim().split('\n').map(row=>{
      const [name,local]=row.trim().split('|');
      marathi[name]=local;
      return name;
    });
  }
  const western=section(`
Churchgate|चर्चगेट
Marine Lines|मरीन लाइन्स
Charni Road|चर्नी रोड
Grant Road|ग्रँट रोड
Mumbai Central|मुंबई सेंट्रल
Mahalaxmi|महालक्ष्मी
Lower Parel|लोअर परळ
Prabhadevi|प्रभादेवी
Dadar|दादर
Matunga Road|माटुंगा रोड
Mahim|माहीम
Bandra|वांद्रे
Khar Road|खार रोड
Santacruz|सांताक्रूझ
Vile Parle|विले पार्ले
Andheri|अंधेरी
Jogeshwari|जोगेश्वरी
Ram Mandir|राम मंदिर
Goregaon|गोरेगाव
Malad|मालाड
Kandivali|कांदिवली
Borivali|बोरिवली
Dahisar|दहिसर
Mira Road|मीरा रोड
Bhayandar|भाईंदर
Naigaon|नायगाव
Vasai Road|वसई रोड
Nalasopara|नालासोपारा
Virar|विरार
Vaitarna|वैतरणा
Saphale|सफाळे
Kelve Road|केळवे रोड
Palghar|पालघर
Umroli|उमरोळी
Boisar|बोईसर
Vangaon|वाणगाव
Dahanu Road|डहाणू रोड`);
  const central=section(`
CSMT|छत्रपती शिवाजी महाराज टर्मिनस
Masjid|मशीद
Sandhurst Road|सँडहर्स्ट रोड
Byculla|भायखळा
Chinchpokli|चिंचपोकळी
Currey Road|करी रोड
Parel|परळ
Dadar|दादर
Matunga|माटुंगा
Sion|शीव
Kurla|कुर्ला
Vidyavihar|विद्याविहार
Ghatkopar|घाटकोपर
Vikhroli|विक्रोळी
Kanjurmarg|कांजूरमार्ग
Bhandup|भांडुप
Nahur|नाहूर
Mulund|मुलुंड
Thane|ठाणे
Kalwa|कळवा
Mumbra|मुंब्रा
Diva|दिवा
Kopar|कोपर
Dombivli|डोंबिवली
Thakurli|ठाकुर्ली
Kalyan|कल्याण`);
  const kasara=section(`
Shahad|शहाड
Ambivli|आंबिवली
Titwala|टिटवाळा
Khadavli|खडवली
Vasind|वासिंद
Asangaon|आसनगाव
Atgaon|आटगाव
Thansit|तानशेत
Khardi|खर्डी
Umbermali|उंबरमाळी
Kasara|कसारा`);
  const khopoli=section(`
Vithalwadi|विठ्ठलवाडी
Ulhasnagar|उल्हासनगर
Ambernath|अंबरनाथ
Badlapur|बदलापूर
Vangani|वांगणी
Shelu|शेलू
Neral|नेरळ
Bhivpuri Road|भिवपुरी रोड
Karjat|कर्जत
Palasdhari|पळसधरी
Kelavli|केळवली
Dolavli|डोलवली
Lowjee|लोवजी
Khopoli|खोपोली`);
  const harbour=central.slice(0,3).concat(section(`
Dockyard Road|डॉकयार्ड रोड
Reay Road|रे रोड
Cotton Green|कॉटन ग्रीन
Sewri|शिवडी
Wadala Road|वडाळा रोड`));
  const panvel=section(`
GTB Nagar|गुरु तेग बहादूर नगर
Chunabhatti|चुनाभट्टी
Kurla|कुर्ला
Tilak Nagar|टिळक नगर
Chembur|चेंबूर
Govandi|गोवंडी
Mankhurd|मानखुर्द
Vashi|वाशी
Sanpada|सानपाडा
Juinagar|जुईनगर
Nerul|नेरूळ
Seawoods Darave|सीवूड्स दारावे
CBD Belapur|सीबीडी बेलापूर
Kharghar|खारघर
Mansarovar|मानसरोवर
Khandeshwar|खांदेश्वर
Panvel|पनवेल`);
  const goregaon=section(`King's Circle|किंग्ज सर्कल`).concat(western.slice(western.indexOf('Mahim'),western.indexOf('Goregaon')+1));
  const trans=section(`
Thane|ठाणे
Digha Gaon|दिघा गाव
Airoli|ऐरोली
Rabale|रबाळे
Ghansoli|घणसोली
Kopar Khairane|कोपरखैरणे
Turbhe|तुर्भे`);
  const uran=section(`
Targhar|तरघर
Bamandongri|बामणडोंगरी
Kharkopar|खारकोपर
Gavhan|गव्हाण
Shematikhar|शेमटीखार
Nhava Sheva|न्हावा शेवा
Dronagiri|द्रोणागिरी
Uran|उरण`);
  // Simulation joins the Vasai Road–Diva and Diva–Panvel shuttles at Diva.
  const memu=section(`
Vasai Road|वसई रोड
Juchandra|जूचंद्र
Kaman Road|कामण रोड
Kharbav|खारबाव
Bhiwandi Road|भिवंडी रोड
Kopar|कोपर
Diva|दिवा
Dativali|दातिवली
Nilaje|निळजे
Taloja Panchanand|तळोजा पंचानंद
Navade Road|नावडे रोड
Kalamboli|कळंबोली
Panvel|पनवेल`);
  const line=(name,color,stops)=>({name,color,stops});
  return [
    line('Western','#f4495e',western),
    line('Central • Kasara','#36bfff',central.concat(kasara)),
    line('Central • Khopoli','#36bfff',central.concat(khopoli)),
    line('Harbour • Panvel','#2ad198',harbour.concat(panvel)),
    line('Harbour • Goregaon','#2ad198',harbour.concat(goregaon)),
    line('Trans-Harbour • Panvel','#ffaf36',trans.concat(panvel.slice(panvel.indexOf('Juinagar')))),
    line('Trans-Harbour • Vashi','#ffaf36',trans.concat('Sanpada','Vashi')),
    line('Uran • Nerul','#c99aff',['Nerul','Seawoods Darave',...uran]),
    line('Uran • Belapur','#c99aff',['CBD Belapur',...uran]),
    line('MEMU • via Diva','#f892bc',memu)
  ];
})();
