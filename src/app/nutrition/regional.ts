export interface RegionalDish {
  name: string;
  aliases: string;
  country: string;
  region: string;
  district: string;
  type: string;
  record?: string;
}
const dishes: RegionalDish[] = [];
function add(country: string, region: string, district: string, type: string, entries: string[]) {
  for (const entry of entries) {
    const [name, aliases = '', record] = entry.split('|');
    dishes.push({ name, aliases, country, region, district, type, record });
  }
}
const tamil = (district: string, type: string, entries: string[]) =>
  add('India', 'Tamil Nadu', district, type, entries);
tamil('All districts', 'Breakfast', [
  'Idli|இட்லி idly|2708346',
  'Plain dosa|தோசை dosai|2708347',
  'Ven pongal|வெண் பொங்கல்',
  'Rava upma|ரவா உப்புமா',
  'Adai|அடை',
  'Paniyaram|பணியாரம்',
  'Uthappam|ஊத்தப்பம்',
  'Idiyappam|இடியாப்பம்',
  'Appam|ஆப்பம்',
  'Ragi dosa|கேழ்வரகு தோசை',
]);
tamil('All districts', 'Lunch & dinner', [
  'Sambar|சாம்பார் sambhar|2707430',
  'Rasam|ரசம்',
  'Curd rice|தயிர் சாதம் thayir sadam',
  'Lemon rice|எலுமிச்சை சாதம்',
  'Tamarind rice|புளியோதரை puliyodarai',
  'Tomato rice|தக்காளி சாதம்',
  'Coconut rice|தேங்காய் சாதம்',
  'Poriyal|பொரியல்',
  'Kootu|கூட்டு',
  'Avial|அவியல்',
  'Vatha kuzhambu|வத்த குழம்பு',
  'Mor kuzhambu|மோர் குழம்பு',
  'Chicken biryani|கோழி பிரியாணி|2706538',
  'Parotta|பரோட்டா',
  'Kambu koozh|கம்பு கூழ்',
  'Ragi kali|கேழ்வரகு களி',
]);
tamil('All districts', 'Snacks & sweets', [
  'Medhu vadai|மெது வடை',
  'Masala vadai|மசாலா வடை',
  'Murukku|முறுக்கு',
  'Sundal|சுண்டல்',
  'Kozhukattai|கொழுக்கட்டை',
  'Sakkarai pongal|சர்க்கரை பொங்கல்',
  'Payasam|பாயசம்',
  'Kesari|கேசரி',
  'Adhirasam|அதிரசம்',
  'Seedai|சீடை',
  'Bajji|பஜ்ஜி',
  'Bonda|போண்டா',
]);
tamil('All districts', 'Drinks', [
  'Neer mor|நீர் மோர்',
  'Filter coffee|பில்டர் காபி',
  'Panagam|பானகம்',
  'Nannari sarbath|நன்னாரி சர்பத்',
]);
tamil('Madurai', 'Local specialties', [
  'Kari dosa|கறி தோசை',
  'Jigarthanda|ஜிகர்தண்டா',
  'Kothu parotta|கொத்து பரோட்டா',
  'Bun parotta|பன் பரோட்டா',
]);
tamil('Sivaganga', 'Local specialties', [
  'Chettinad pepper chicken|செட்டிநாடு மிளகு கோழி',
  'Karaikudi eral masala|காரைக்குடி இறால் மசாலா',
  'Vellai paniyaram|வெள்ளை பணியாரம்',
  'Kandharappam|கந்தரப்பம்',
]);
tamil('Dindigul', 'Local specialties', [
  'Dindigul biryani|திண்டுக்கல் பிரியாணி',
  'Palani panchamirtham|பழனி பஞ்சாமிர்தம்',
]);
tamil('Tirupattur', 'Local specialties', [
  'Ambur biryani|ஆம்பூர் பிரியாணி',
  'Vaniyambadi biryani|வாணியம்பாடி பிரியாணி',
]);
tamil('Tirunelveli', 'Local specialties', [
  'Tirunelveli halwa|திருநெல்வேலி அல்வா',
  'Sodhi kuzhambu|சொதி குழம்பு',
]);
tamil('Thoothukudi', 'Local specialties', [
  'Kovilpatti kadalai mittai|கோவில்பட்டி கடலை மிட்டாய்',
  'Thoothukudi macaroon|தூத்துக்குடி மக்ரூன்',
  'Kayalpatnam meen anam|மீன் ஆணம்',
]);
tamil('Thanjavur', 'Local specialties', [
  'Thavala adai|தவலை அடை',
  'Kumbakonam degree coffee|கும்பகோணம் டிகிரி காபி',
  'Paal kozhukattai|பால் கொழுக்கட்டை',
]);
tamil('Kanchipuram', 'Local specialties', ['Kanchipuram idli|காஞ்சிபுரம் இட்லி']);
tamil('Coimbatore', 'Local specialties', [
  'Arisi paruppu sadam|அரிசி பருப்பு சாதம்',
  'Kongu kola urundai|கோலா உருண்டை',
]);
tamil('Erode', 'Local specialties', ['Kongu arisi paruppu sadam|அரிசி பருப்பு சாதம்']);
tamil('Kanniyakumari', 'Local specialties', [
  'Nanjil fish curry|நாஞ்சில் மீன் குழம்பு',
  'Theeyal|தீயல்',
  'Mutta avial|முட்டை அவியல்',
]);
tamil('Ramanathapuram', 'Local specialties', [
  'Kilakarai maasi thuvayal|மாசி துவையல்',
  'Puliyanam|புளியானம்',
]);
tamil('Virudhunagar', 'Local specialties', [
  'Srivilliputhur palkova|ஸ்ரீவில்லிபுத்தூர் பால்கோவா',
  'Virudhunagar parotta|விருதுநகர் பரோட்டா',
]);
tamil('Chennai', 'Local specialties', [
  'Nethili fry|நெத்திலி வறுவல்',
  'Madras filter coffee|மெட்ராஸ் காபி',
]);
const indian: Record<string, string[]> = {
  Kerala: ['Puttu', 'Kadala curry', 'Appam and stew', 'Malabar biryani', 'Avial'],
  Karnataka: ['Bisi bele bath', 'Ragi mudde', 'Mysore pak', 'Neer dosa', 'Maddur vada'],
  'Andhra Pradesh': ['Pesarattu', 'Gongura pachadi', 'Pulihora', 'Andhra chicken curry'],
  Telangana: ['Hyderabadi biryani', 'Haleem', 'Sarva pindi'],
  Punjab: ['Sarson da saag', 'Makki di roti', 'Chole bhature', 'Lassi'],
  Gujarat: ['Dhokla', 'Thepla', 'Undhiyu', 'Khandvi'],
  Maharashtra: ['Vada pav', 'Misal pav', 'Puran poli', 'Poha'],
  Rajasthan: ['Dal baati churma', 'Gatte ki sabzi', 'Laal maas'],
  'West Bengal': ['Macher jhol', 'Sandesh', 'Rosogolla'],
  Odisha: ['Pakhala bhata', 'Dalma', 'Chhena poda'],
  Bihar: ['Litti chokha', 'Thekua'],
  'Uttar Pradesh': ['Awadhi biryani', 'Kachori', 'Nihari'],
  Goa: ['Goan fish curry', 'Vindaloo', 'Bebinca'],
  Assam: ['Masor tenga', 'Pitha', 'Khar'],
  'Himachal Pradesh': ['Dham', 'Siddu'],
  Uttarakhand: ['Kafuli', 'Aloo ke gutke'],
  'Madhya Pradesh': ['Bhutte ka kees', 'Dal bafla'],
  Chhattisgarh: ['Chila', 'Fara'],
  Jharkhand: ['Dhuska', 'Rugra'],
  Haryana: ['Bajra roti', 'Kadhi'],
  Sikkim: ['Momo', 'Thukpa'],
  Manipur: ['Eromba', 'Singju'],
  Meghalaya: ['Jadoh', 'Dohneiiong'],
  Mizoram: ['Bai', 'Sawhchiar'],
  Nagaland: ['Smoked pork with bamboo shoot'],
  Tripura: ['Mui borok', 'Chakhwi'],
  'Arunachal Pradesh': ['Thukpa', 'Zan'],
  'Jammu and Kashmir': ['Rogan josh', 'Yakhni'],
  Ladakh: ['Skyu', 'Thukpa'],
  Delhi: ['Chaat', 'Butter chicken'],
  Puducherry: ['Creole fish curry', 'Pondicherry dosa'],
};
for (const [region, entries] of Object.entries(indian))
  add('India', region, '', 'Local specialties', entries);
add('India', 'Across India', '', 'Lunch & dinner', [
  'Naan||2707613',
  'Paneer||2705740',
  'Meat biryani||2706490',
  'Barfi||2705700',
]);
const world: Record<string, string[]> = {
  Italy: ['Pizza||2708615', 'Pasta carbonara', 'Risotto', 'Tiramisu'],
  France: ['Croissant||2707678', 'Ratatouille', 'Quiche', 'Crêpes'],
  Mexico: ['Beef taco||2708515', 'Enchilada', 'Tamales', 'Guacamole'],
  Spain: ['Seafood paella||2706711', 'Tortilla española', 'Gazpacho'],
  Vietnam: ['Pho with meat||2707124', 'Banh mi', 'Spring rolls'],
  Ethiopia: ['Injera||2707796', 'Doro wat'],
  Morocco: ['Couscous||2708441', 'Tagine'],
  Lebanon: ['Hummus||2707402', 'Falafel||2707408', 'Tabbouleh'],
  Japan: ['Sushi', 'Ramen', 'Tempura', 'Onigiri'],
  China: ['Dumplings', 'Fried rice', 'Mapo tofu', 'Peking duck'],
  'South Korea': ['Kimchi', 'Bibimbap', 'Tteokbokki'],
  Thailand: ['Pad thai', 'Tom yum', 'Green curry'],
  'Sri Lanka': ['Kottu roti', 'Hoppers', 'Rice and curry'],
  Indonesia: ['Nasi goreng', 'Satay', 'Rendang'],
  Malaysia: ['Nasi lemak', 'Laksa', 'Roti canai'],
  Singapore: ['Hainanese chicken rice', 'Chilli crab'],
  Philippines: ['Adobo', 'Sinigang'],
  'United States': ['Hamburger', 'Apple pie', 'Pancakes'],
  'United Kingdom': ['Fish and chips', 'Shepherd’s pie'],
  Germany: ['Pretzel', 'Schnitzel'],
  Greece: ['Moussaka', 'Greek salad'],
  Turkey: ['Kebab', 'Baklava'],
  Egypt: ['Koshari', 'Ful medames'],
  Brazil: ['Feijoada', 'Pão de queijo'],
  Argentina: ['Empanadas', 'Asado'],
  Peru: ['Ceviche', 'Lomo saltado'],
  Nigeria: ['Jollof rice', 'Egusi soup'],
  Australia: ['Meat pie', 'Lamington'],
  Nepal: ['Dal bhat', 'Momo'],
  Bangladesh: ['Hilsa curry', 'Bhuna khichuri'],
  Pakistan: ['Nihari', 'Sindhi biryani'],
  Iran: ['Ghormeh sabzi', 'Chelow kebab'],
  'Saudi Arabia': ['Kabsa', 'Mandi'],
};
for (const [country, entries] of Object.entries(world))
  add(country, '', '', 'Local specialties', entries);
export const regionalDishes = dishes;
export const tamilDistricts = [
  'Ariyalur',
  'Chengalpattu',
  'Chennai',
  'Coimbatore',
  'Cuddalore',
  'Dharmapuri',
  'Dindigul',
  'Erode',
  'Kallakurichi',
  'Kanchipuram',
  'Kanniyakumari',
  'Karur',
  'Krishnagiri',
  'Madurai',
  'Mayiladuthurai',
  'Nagapattinam',
  'Namakkal',
  'Nilgiris',
  'Perambalur',
  'Pudukkottai',
  'Ramanathapuram',
  'Ranipet',
  'Salem',
  'Sivaganga',
  'Tenkasi',
  'Thanjavur',
  'Theni',
  'Thoothukudi',
  'Tiruchirappalli',
  'Tirunelveli',
  'Tirupattur',
  'Tiruppur',
  'Tiruvallur',
  'Tiruvannamalai',
  'Tiruvarur',
  'Vellore',
  'Viluppuram',
  'Virudhunagar',
];
tamil('Salem', 'Local specialties', [
  'Salem mango|சேலம் மாம்பழம்',
  'Thattu vadai set|தட்டு வடை செட்',
]);
tamil('Nilgiris', 'Local specialties', ['Ooty varkey|ஊட்டி வர்க்கி', 'Nilgiri tea|நீலகிரி தேநீர்']);
tamil('Nagapattinam', 'Local specialties', ['Nagore fish curry|நாகூர் மீன் குழம்பு']);
tamil('Tiruchirappalli', 'Local specialties', ['Manapparai murukku|மணப்பாறை முறுக்கு']);
tamil('Cuddalore', 'Local specialties', ['Panruti jackfruit|பண்ருட்டி பலாப்பழம்']);
tamil('Tenkasi', 'Local specialties', ['Courtallam border parotta|குற்றாலம் பார்டர் பரோட்டா']);
