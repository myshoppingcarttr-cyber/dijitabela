/* Visit Kos — demo content layer.
   Places, beaches, villages and sights are real. Businesses are SAMPLE listings created
   for this prototype (names, prices, ratings and hours are illustrative only). */
window.VK = (function(){
const AREAS = {
  "kos-town":{name:"Kos Town",lat:36.8930,lng:27.2880},
  "psalidi":{name:"Psalidi",lat:36.8805,lng:27.3150},
  "lambi":{name:"Lambi",lat:36.9040,lng:27.2810},
  "tigaki":{name:"Tigaki",lat:36.8745,lng:27.1540},
  "marmari":{name:"Marmari",lat:36.8690,lng:27.1160},
  "mastichari":{name:"Mastichari",lat:36.8505,lng:27.0790},
  "zia":{name:"Zia",lat:36.8520,lng:27.2000},
  "pyli":{name:"Pyli",lat:36.8360,lng:27.1600},
  "antimachia":{name:"Antimachia",lat:36.8030,lng:27.0980},
  "kardamena":{name:"Kardamena",lat:36.7840,lng:27.1430},
  "kefalos":{name:"Kefalos",lat:36.7450,lng:26.9600},
  "therma":{name:"Therma",lat:36.8430,lng:27.3510}
};

const P = [
/* ---------- restaurants (sample listings) ---------- */
{id:"thalassa-seafood",type:"restaurant",name:"Thalassa Seafood Taverna",area:"mastichari",lat:36.8512,lng:27.0772,img:"mastichari-harbour",gal:["fish-meal","mastichari","octopus","salad"],cuisine:"Seafood",price:3,rating:4.8,reviews:212,tier:"premium",hours:[[12,0,23,30]],blurb:"Catch of the day grilled over charcoal, twenty steps from the fishing boats of Mastichari harbour.",tags:["Sea view","Family friendly","Reservations"]},
{id:"platanos-courtyard",type:"restaurant",name:"Platanos Courtyard",area:"kos-town",lat:36.8921,lng:27.2876,img:"agora-taverna",gal:["agora-taverna","meze","moussaka","agora"],cuisine:"Greek taverna",price:2,rating:4.6,reviews:388,tier:"featured",hours:[[11,0,24,0]],blurb:"Slow-cooked island classics under the trees, a short walk from the Ancient Agora.",tags:["Outdoor seating","Vegetarian options","Live music Fri"]},
{id:"zia-sunset-terrace",type:"restaurant",name:"Zia Sunset Terrace",area:"zia",lat:36.8517,lng:27.2009,img:"zia-path",gal:["zia-sunset","zia-path","zia-village","moussaka"],cuisine:"Greek taverna",price:2,rating:4.7,reviews:541,tier:"featured",hours:[[13,0,23,0]],blurb:"Mountain-village cooking with the whole north coast below you. Book the front row for sunset.",tags:["Sunset view","Reservations","Local wine"]},
{id:"kefalos-fish-house",type:"restaurant",name:"Kefalos Bay Fish House",area:"kefalos",lat:36.7478,lng:26.9765,img:"kamari-boats",gal:["kamari-boats","kamari","fish-meal","octopus"],cuisine:"Seafood",price:3,rating:4.5,reviews:164,tier:null,hours:[[12,30,23,0]],blurb:"Fishermen's boats moor right in front. Ask what came in this morning.",tags:["Sea view","Fresh fish"]},
{id:"meraki-meze",type:"restaurant",name:"Meraki Meze Bar",area:"kos-town",lat:36.8936,lng:27.2862,img:"meze",gal:["meze","wine","salad","oldtown"],cuisine:"Meze",price:2,rating:4.6,reviews:297,tier:null,hours:[[18,0,25,0]],blurb:"Small plates, ouzo and tsipouro in a lane of the old town. Made for sharing.",tags:["Late night","Vegetarian options"]},
{id:"yiayias-kitchen",type:"restaurant",name:"Yiayia's Kitchen",area:"pyli",lat:36.8356,lng:27.1612,img:"moussaka",gal:["moussaka","salad","meze","zia-village"],cuisine:"Greek taverna",price:1,rating:4.9,reviews:143,tier:null,hours:[[12,0,22,0]],blurb:"Home cooking in Pyli: pitaridia, stuffed vegetables and the daily oven dish.",tags:["Family run","Budget"]},
{id:"souvlaki-corner",type:"restaurant",name:"Souvlaki Corner",area:"kos-town",lat:36.8915,lng:27.2895,img:"souvlaki",gal:["souvlaki","harbour","oldtown","meze"],cuisine:"Street food",price:1,rating:4.4,reviews:620,tier:null,hours:[[11,0,26,0]],blurb:"Pita gyros and souvlaki skewers until late. The after-beach, after-bar classic.",tags:["Takeaway","Late night","Budget"]},
{id:"ammos-beach",type:"restaurant",name:"Ammos Beach Restaurant",area:"kefalos",lat:36.7578,lng:27.0170,img:"paradise-restaurant",gal:["paradise-restaurant","paradise","paradise2","salad"],cuisine:"Mediterranean",price:3,rating:4.3,reviews:188,tier:"featured",hours:[[10,0,19,0]],blurb:"Lunch with your feet in the sand above Paradise Beach.",tags:["Beachfront","Sunbeds"]},
{id:"elia-fine-dining",type:"restaurant",name:"Elia Fine Dining",area:"psalidi",lat:36.8812,lng:27.3122,img:"octopus",gal:["octopus","psalidi","wine","meze"],cuisine:"Fine dining",price:4,rating:4.8,reviews:96,tier:"premium",hours:[[19,0,23,30]],blurb:"A seven-course tasting menu built on Dodecanese producers, by the sea in Psalidi.",tags:["Tasting menu","Wine pairing","Reservations"]},
{id:"kardamena-grill",type:"restaurant",name:"Kardamena Harbour Grill",area:"kardamena",lat:36.7832,lng:27.1440,img:"kardamena-port",gal:["kardamena-port","kardamena","souvlaki","fish-meal"],cuisine:"Seafood",price:2,rating:4.4,reviews:231,tier:null,hours:[[12,0,24,0]],blurb:"Grilled octopus, calamari and cold beer on the harbour front.",tags:["Sea view","Groups"]},
{id:"tigaki-garden-cafe",type:"restaurant",name:"Tigaki Garden Café",area:"tigaki",lat:36.8738,lng:27.1555,img:"salad",gal:["salad","tigaki","tigaki-view","meze"],cuisine:"Café & brunch",price:1,rating:4.5,reviews:174,tier:null,hours:[[8,0,16,0]],blurb:"Greek yoghurt bowls, koulouri and freddo espresso before the beach.",tags:["Breakfast","Vegan options","Kids menu"]},
{id:"oinos-wine-kitchen",type:"restaurant",name:"Oinos Wine Bar & Kitchen",area:"kos-town",lat:36.8941,lng:27.2905,img:"wine",gal:["wine","meze","harbour2","oldtown2"],cuisine:"Mediterranean",price:3,rating:4.7,reviews:132,tier:null,hours:[[17,0,25,0]],blurb:"Forty Greek labels by the glass, cheese from the island and a short, honest menu.",tags:["Wine list","Date night"]},

/* ---------- hotels (sample listings) ---------- */
{id:"aegean-light-suites",type:"hotel",name:"Aegean Light Suites",area:"kos-town",lat:36.8952,lng:27.2925,img:"harbour",gal:["harbour","neratzia","oldtown","harbour2"],stay:"Boutique",price:3,rating:4.8,reviews:301,tier:"premium",blurb:"Twelve suites above the harbour, a five-minute walk to Neratzia Castle.",tags:["Adults friendly","Breakfast included","City centre"]},
{id:"psalidi-shore",type:"hotel",name:"Psalidi Shore Resort",area:"psalidi",lat:36.8798,lng:27.3190,img:"psalidi",gal:["psalidi","therma","octopus","harbour2"],stay:"Resort",price:4,rating:4.6,reviews:842,tier:"featured",blurb:"Beachfront resort with spa, three pools and the bike path into town.",tags:["Spa","Beachfront","Pools"]},
{id:"kardamena-bay",type:"hotel",name:"Kardamena Bay Hotel",area:"kardamena",lat:36.7860,lng:27.1395,img:"hotel-kardamena",gal:["hotel-kardamena","kardamena","kardamena-dawn","kardamena-port"],stay:"Family",price:2,rating:4.3,reviews:516,tier:null,blurb:"Family rooms, kids' club and the long sandy beach of Kardamena on the doorstep.",tags:["Kids club","Pool","Beach 200 m"]},
{id:"zia-stone-houses",type:"hotel",name:"Zia Stone Houses",area:"zia",lat:36.8530,lng:27.2015,img:"zia-village",gal:["zia-village","zia-sunset2","zia-path","zia-sunset3"],stay:"Villa",price:3,rating:4.9,reviews:88,tier:"featured",blurb:"Restored stone houses on the slopes of Mount Dikeos. Silence, stars and sunsets.",tags:["Mountain view","Private terrace"]},
{id:"mastichari-blue",type:"hotel",name:"Mastichari Blue Studios",area:"mastichari",lat:36.8500,lng:27.0810,img:"mastichari-village",gal:["mastichari-village","mastichari","mastichari-harbour","pserimos"],stay:"Apartments",price:1,rating:4.5,reviews:203,tier:null,blurb:"Simple, spotless studios run by a local family, three minutes from the beach.",tags:["Kitchenette","Budget","Near ferry"]},
{id:"kefalos-cliff",type:"hotel",name:"Kefalos Cliff Retreat",area:"kefalos",lat:36.7445,lng:26.9705,img:"kefalos-view",gal:["kefalos-view","kastri","kefalos","stefanos-ruins"],stay:"Adults only",price:4,rating:4.9,reviews:145,tier:"premium",blurb:"Infinity pool above Kefalos Bay and the islet of Kastri. Adults only.",tags:["Adults only","Infinity pool","Sunset"]},
{id:"tigaki-dunes",type:"hotel",name:"Tigaki Dunes Family Resort",area:"tigaki",lat:36.8760,lng:27.1450,img:"tigaki-view",gal:["tigaki-view","tigaki","tigaki2","salad"],stay:"All-inclusive",price:3,rating:4.4,reviews:1120,tier:null,blurb:"All-inclusive on the shallow, sandy shore of Tigaki. Easy days with children.",tags:["All-inclusive","Kids club","Beachfront"]},
{id:"marmari-wind-lodge",type:"hotel",name:"Marmari Wind Lodge",area:"marmari",lat:36.8700,lng:27.1130,img:"marmari",gal:["marmari","marmari-sunset","tigaki","tigaki-view"],stay:"Boutique",price:2,rating:4.6,reviews:157,tier:null,blurb:"A base for windsurfers and kiters, with a board room and a long breakfast.",tags:["Watersports","Bike rental"]},
{id:"old-town-guesthouse",type:"hotel",name:"Old Town Guesthouse",area:"kos-town",lat:36.8925,lng:27.2870,img:"oldtown",gal:["oldtown","oldtown2","agora","townhall"],stay:"Guesthouse",price:1,rating:4.4,reviews:274,tier:null,blurb:"Six rooms in a 1930s house in the old town. Walk everywhere.",tags:["City centre","Budget"]},
{id:"lambi-seafront",type:"hotel",name:"Lambi Seafront Apartments",area:"lambi",lat:36.9045,lng:27.2830,img:"lambi2",gal:["lambi2","lambi","harbour","harbour2"],stay:"Apartments",price:2,rating:4.5,reviews:190,tier:null,blurb:"Sea-facing apartments on the Lambi promenade, 20 minutes' walk to town.",tags:["Sea view","Kitchen","Bike path"]},

/* ---------- beaches (real) ---------- */
{id:"paradise-beach",type:"beach",name:"Paradise Beach",area:"kefalos",lat:36.7569,lng:27.0164,img:"paradise",gal:["paradise","paradise2","paradise-pano","paradise-restaurant"],sand:"Fine sand",vibe:"Organised",blurb:"Fine golden sand in the curve of Kefalos Bay, also called Bubble Beach for the gas bubbles that rise through the shallows.",am:{sunbeds:1,food:1,water:1,shallow:1,parking:1,wild:0}},
{id:"agios-stefanos",type:"beach",name:"Agios Stefanos",area:"kefalos",lat:36.7556,lng:26.9900,img:"kastri",gal:["kastri","stefanos-ruins","stefanos-basilica","kefalos-view"],sand:"Sand",vibe:"Organised",blurb:"Early-Christian basilica ruins on the shore and the chapel islet of Kastri a short swim away. The postcard of Kos.",am:{sunbeds:1,food:1,water:1,shallow:0,parking:1,wild:0}},
{id:"tigaki-beach",type:"beach",name:"Tigaki",area:"tigaki",lat:36.8760,lng:27.1520,img:"tigaki",gal:["tigaki","tigaki-view","tigaki2","salad"],sand:"Sand",vibe:"Family",blurb:"Kilometres of soft sand and calm, shallow water on the north coast, with the Alikes salt lake behind the dunes.",am:{sunbeds:1,food:1,water:1,shallow:1,parking:1,wild:0}},
{id:"marmari-beach",type:"beach",name:"Marmari",area:"marmari",lat:36.8725,lng:27.1180,img:"marmari-sunset",gal:["marmari-sunset","marmari","tigaki-view","tigaki2"],sand:"Sand & dunes",vibe:"Watersports",blurb:"The afternoon meltemi makes Marmari the island's windsurf and kitesurf beach. Dunes, space and big sunsets.",am:{sunbeds:1,food:1,water:1,shallow:1,parking:1,wild:0}},
{id:"mastichari-beach",type:"beach",name:"Mastichari",area:"mastichari",lat:36.8520,lng:27.0740,img:"mastichari",gal:["mastichari","mastichari-village","mastichari-harbour","pserimos"],sand:"Sand",vibe:"Family",blurb:"A relaxed fishing village with a long sandy beach and boats to Kalymnos and Pserimos from the harbour.",am:{sunbeds:1,food:1,water:1,shallow:1,parking:1,wild:0}},
{id:"therma-beach",type:"beach",name:"Embros Therme",area:"therma",lat:36.8430,lng:27.3510,img:"therma",gal:["therma","therma2","therma-rocks","psalidi"],sand:"Pebble",vibe:"Natural",blurb:"Thermal water flows out of the rocks into a stone-ringed pool at the sea's edge. Go early or late to have it to yourself.",am:{sunbeds:1,food:1,water:0,shallow:0,parking:1,wild:1}},
{id:"lambi-beach",type:"beach",name:"Lambi",area:"lambi",lat:36.9055,lng:27.2800,img:"lambi",gal:["lambi","lambi2","harbour","tigaki-view"],sand:"Sand & pebble",vibe:"Town beach",blurb:"The closest long beach to Kos Town, reached by the seafront cycle path.",am:{sunbeds:1,food:1,water:1,shallow:0,parking:1,wild:0}},
{id:"kardamena-beach",type:"beach",name:"Kardamena",area:"kardamena",lat:36.7820,lng:27.1480,img:"kardamena",gal:["kardamena","kardamena-dawn","kardamena-port","beachbar"],sand:"Sand",vibe:"Lively",blurb:"A long south-coast beach in front of the island's liveliest resort, busy by day and by night.",am:{sunbeds:1,food:1,water:1,shallow:1,parking:1,wild:0}},
{id:"kamari-beach",type:"beach",name:"Kamari",area:"kefalos",lat:36.7460,lng:26.9780,img:"kamari",gal:["kamari","kamari-boats","kefalos-view","kastri"],sand:"Sand & pebble",vibe:"Quiet",blurb:"The small harbour beach below Kefalos village, with tavernas a few steps from the water.",am:{sunbeds:1,food:1,water:0,shallow:1,parking:1,wild:0}},
{id:"kefalos-west",type:"beach",name:"Kefalos West Coast",area:"kefalos",lat:36.7190,lng:26.9230,img:"kefalos",gal:["kefalos","kefalos2","kefalos-view","zia-sunset"],sand:"Sand & pebble",vibe:"Wild",blurb:"The windward side of the Kefalos peninsula: open sea, few people, and the island's best sunsets.",am:{sunbeds:0,food:0,water:0,shallow:0,parking:1,wild:1}},

/* ---------- attractions (real) ---------- */
{id:"asklepieion",type:"attraction",name:"Asklepieion",area:"kos-town",lat:36.8755,lng:27.2575,img:"asklepieion",gal:["asklepieion","asklepieion2","odeon","hippocrates-tree"],cat:"History",blurb:"The terraced healing sanctuary linked to Hippocrates, with views to the Turkish coast. Check opening hours before you go.",dur:"2 h"},
{id:"neratzia-castle",type:"attraction",name:"Neratzia Castle",area:"kos-town",lat:36.8936,lng:27.2900,img:"neratzia",gal:["neratzia","harbour","harbour2","oldtown"],cat:"History",blurb:"The Knights of St John fortress guarding the harbour entrance, reached by a bridge over the old moat.",dur:"1 h"},
{id:"ancient-agora",type:"attraction",name:"Ancient Agora",area:"kos-town",lat:36.8925,lng:27.2870,img:"agora",gal:["agora","odeon","oldtown","townhall"],cat:"History",blurb:"Open-air ruins of the ancient market in the centre of town, free to wander.",dur:"45 min"},
{id:"roman-odeon",type:"attraction",name:"Roman Odeon",area:"kos-town",lat:36.8889,lng:27.2849,img:"odeon",gal:["odeon","agora","asklepieion2","oldtown2"],cat:"History",blurb:"A small, beautifully restored Roman theatre still used for summer performances.",dur:"30 min"},
{id:"hippocrates-tree",type:"attraction",name:"Hippocrates' Plane Tree",area:"kos-town",lat:36.8932,lng:27.2891,img:"hippocrates-tree",gal:["hippocrates-tree","neratzia","harbour","oldtown"],cat:"Landmark",blurb:"Tradition says Hippocrates taught under a plane tree here. Its descendant still shades the square.",dur:"15 min"},
{id:"antimachia-castle",type:"attraction",name:"Antimachia Castle",area:"antimachia",lat:36.7895,lng:27.1105,img:"antimachia-castle",gal:["antimachia-castle","windmill","kardamena","airport"],cat:"History",blurb:"Medieval walls on a lonely plateau above Kardamena, with two chapels inside.",dur:"1 h"},
{id:"antimachia-windmill",type:"attraction",name:"Antimachia Windmill",area:"antimachia",lat:36.8045,lng:27.0985,img:"windmill",gal:["windmill","antimachia-castle","kardamena","mastichari"],cat:"Landmark",blurb:"A restored traditional windmill in the island's central village.",dur:"20 min"},
{id:"plaka-forest",type:"attraction",name:"Plaka Forest",area:"antimachia",lat:36.7880,lng:27.0660,img:"peacocks",gal:["peacocks","kefalos","windmill","antimachia-castle"],cat:"Nature",blurb:"A pine wood near the airport where free-roaming peacocks wander between the picnic tables.",dur:"1 h"},
{id:"zia-village",type:"attraction",name:"Zia Village",area:"zia",lat:36.8520,lng:27.2000,img:"zia-sunset",gal:["zia-sunset","zia-village","zia-path","zia-sunset2"],cat:"Villages",blurb:"The highest village on the island, famous for sunsets over the Aegean and the hiking path to Mount Dikeos.",dur:"Half day"},
{id:"stefanos-basilica",type:"attraction",name:"Basilica of Agios Stefanos",area:"kefalos",lat:36.7560,lng:26.9895,img:"stefanos-basilica",gal:["stefanos-basilica","stefanos-ruins","kastri","kefalos-view"],cat:"History",blurb:"Fifth-century basilica ruins with mosaic floors, right on the beach.",dur:"30 min"},

/* ---------- activities & boat tours (sample operators, real routes) ---------- */
{id:"three-islands-cruise",type:"boat",name:"Three Islands Cruise: Kalymnos, Pserimos & Plati",area:"kos-town",lat:36.8950,lng:27.2915,img:"boat-flag",gal:["boat-flag","pserimos","kalymnos","boat"],dur:"Full day",from:40,rating:4.7,reviews:410,tier:"featured",blurb:"Swim stops in turquoise coves, lunch on Pserimos and an hour in Pothia, Kalymnos.",tags:["Lunch included","Swim stops"]},
{id:"nisyros-volcano",type:"boat",name:"Nisyros Volcano Day Trip",area:"kardamena",lat:36.7825,lng:27.1450,img:"nisyros",gal:["nisyros","boat-gyali","kardamena-port","boat"],dur:"Full day",from:45,rating:4.8,reviews:356,tier:null,blurb:"Cross to Nisyros, walk down into the steaming Stefanos crater and lunch in Mandraki.",tags:["Guided","Walking"]},
{id:"bodrum-day-trip",type:"boat",name:"Bodrum Day Trip by Ferry",area:"kos-town",lat:36.8960,lng:27.2930,img:"bodrum",gal:["bodrum","ferry","harbour","port"],dur:"Full day",from:35,rating:4.5,reviews:205,tier:null,blurb:"A short crossing to Bodrum: the castle, the bazaar and the marina. Passport required.",tags:["Passport needed","Free time"]},
{id:"sunset-sailing",type:"boat",name:"Sunset Sailing from Kos Marina",area:"kos-town",lat:36.8890,lng:27.3010,img:"boat",gal:["boat","boat-gyali","zia-sunset3","marmari-sunset"],dur:"3 h",from:65,rating:4.9,reviews:98,tier:"premium",blurb:"Small-group sailing along the east coast with a swim stop and wine as the sun goes down.",tags:["Max 10 guests","Drinks included"]},
{id:"kefalos-boat",type:"boat",name:"Kefalos Bay Boat & Snorkel",area:"kefalos",lat:36.7470,lng:26.9785,img:"kamari-boats",gal:["kamari-boats","kastri","paradise","kefalos-view"],dur:"Half day",from:30,rating:4.6,reviews:132,tier:null,blurb:"From Kamari harbour to the coves of Kefalos Bay, with snorkels and a stop at Kastri.",tags:["Snorkel gear","Family"]},
{id:"marmari-windsurf",type:"activity",name:"Windsurf & Kite Lessons, Marmari",area:"marmari",lat:36.8720,lng:27.1170,img:"marmari",gal:["marmari","marmari-sunset","tigaki","tigaki-view"],dur:"2 h",from:55,rating:4.8,reviews:176,tier:null,blurb:"Beginner to advanced lessons in the steady afternoon meltemi.",tags:["Lessons","Equipment"]},
{id:"kos-cycling",type:"activity",name:"Kos Town by Bike",area:"kos-town",lat:36.8920,lng:27.2880,img:"harbour2",gal:["harbour2","oldtown","lambi","psalidi"],dur:"3 h",from:25,rating:4.7,reviews:221,tier:null,blurb:"Kos is one of the most bike-friendly islands in Greece. A guided loop through town, Lambi and Psalidi.",tags:["Guided","Easy"]},
{id:"dikeos-hike",type:"activity",name:"Mount Dikeos Sunrise Hike",area:"zia",lat:36.8330,lng:27.2230,img:"zia-sunset2",gal:["zia-sunset2","zia-village","zia-path","zia-sunset"],dur:"5 h",from:35,rating:4.9,reviews:64,tier:null,blurb:"Start in Zia in the dark, reach the chapel on the summit (846 m) for sunrise over the Dodecanese.",tags:["Guided","Moderate"]},
{id:"jeep-safari",type:"activity",name:"Island Jeep Safari",area:"kos-town",lat:36.8910,lng:27.2860,img:"kefalos2",gal:["kefalos2","antimachia-castle","zia-village","kefalos"],dur:"Full day",from:59,rating:4.5,reviews:143,tier:null,blurb:"Dirt tracks to Kefalos' west coast, Antimachia Castle and the mountain villages.",tags:["Lunch","Off-road"]},
{id:"therma-sunrise",type:"activity",name:"Hot Springs at Sunrise",area:"therma",lat:36.8430,lng:27.3510,img:"therma2",gal:["therma2","therma","therma-rocks","psalidi"],dur:"2 h",from:20,rating:4.6,reviews:57,tier:null,blurb:"Transfer before dawn to Embros Therme, coffee and a soak before the crowds.",tags:["Transfer","Early start"]},

/* ---------- nightlife & beach bars (sample) ---------- */
{id:"bar-street",type:"nightlife",name:"Bar Street, Kos Town",area:"kos-town",lat:36.8945,lng:27.2885,img:"oldtown2",gal:["oldtown2","harbour","neratzia","townhall"],cat:"Bar district",price:2,rating:4.2,reviews:0,tier:null,blurb:"The cluster of bars in the old town where Kos nightlife starts after midnight.",tags:["Late night"]},
{id:"blue-lagoon-club",type:"nightlife",name:"Blue Lagoon Beach Club",area:"kardamena",lat:36.7815,lng:27.1495,img:"beachbar",gal:["beachbar","kardamena","kardamena-dawn","kardamena-port"],cat:"Beach club",price:3,rating:4.4,reviews:265,tier:"featured",blurb:"Day beds by day, DJs by night on Kardamena beach.",tags:["DJ","Day beds"]},
{id:"aster-rooftop",type:"nightlife",name:"Aster Rooftop Bar",area:"kos-town",lat:36.8950,lng:27.2900,img:"harbour",gal:["harbour","neratzia","harbour2","wine"],cat:"Cocktail bar",price:3,rating:4.6,reviews:142,tier:null,blurb:"Cocktails above the harbour with the castle lit up below.",tags:["Cocktails","View"]},
{id:"marmari-sunset-bar",type:"nightlife",name:"Meltemi Sunset Bar",area:"marmari",lat:36.8715,lng:27.1190,img:"marmari-sunset",gal:["marmari-sunset","marmari","beachbar","tigaki-view"],cat:"Beach bar",price:2,rating:4.5,reviews:118,tier:null,blurb:"Barefoot bar on the dunes. Arrive an hour before sunset.",tags:["Sunset","Chill"]},

/* ---------- rentals (sample) ---------- */
{id:"island-wheels",type:"rental",name:"Island Wheels Car Rental",area:"kos-town",lat:36.8905,lng:27.2850,img:"airport",gal:["airport","harbour","kefalos2","zia-village"],cat:"Car rental",from:28,rating:4.6,reviews:390,tier:"featured",blurb:"Free delivery to the airport, port and hotels. Full insurance options.",tags:["Airport delivery","Full insurance"]},
{id:"moto-kos",type:"rental",name:"Moto Kos Scooter Rental",area:"tigaki",lat:36.8742,lng:27.1560,img:"scooter",gal:["scooter","tigaki","tigaki-view","marmari"],cat:"Scooter & quad",from:15,rating:4.5,reviews:205,tier:null,blurb:"Scooters and quads by the day or week. Helmets included.",tags:["Helmets","Weekly deals"]},
{id:"pedal-kos",type:"rental",name:"Pedal Kos Bike Hire",area:"kos-town",lat:36.8918,lng:27.2900,img:"harbour2",gal:["harbour2","lambi","psalidi","harbour"],cat:"Bike & e-bike",from:8,rating:4.8,reviews:177,tier:null,blurb:"City bikes, e-bikes and child seats, steps from the harbour.",tags:["E-bikes","Child seats"]}
];

const EVENTS = [
{id:"e-lights",t:"Christmas Lights in Eleftherias Square",d:"2026-12-01",e:"2027-01-06",cat:"tradition",where:"Kos Town",blurb:"The town centre lights up for the festive season.",tk:false},
{id:"e-market-dec",t:"Saturday Producers' Market",d:"2026-12-12",cat:"food",where:"Kos Town",blurb:"Honey, cheese, olive oil and wine from island producers.",tk:false,rep:"sat"},
{id:"e-carols",t:"Kalanta: Christmas Carols",d:"2026-12-24",cat:"tradition",where:"All villages",blurb:"Children sing the kalanta door to door on Christmas Eve.",tk:false},
{id:"e-nye",t:"New Year's Eve at the Harbour",d:"2026-12-31",cat:"music",where:"Kos Harbour",blurb:"Live music and fireworks over Neratzia Castle.",tk:false},
{id:"e-epiphany",t:"Epiphany: Blessing of the Waters",d:"2027-01-06",cat:"tradition",where:"Kos Harbour",blurb:"The cross is thrown into the sea and swimmers dive to retrieve it.",tk:false},
{id:"e-clean-monday",t:"Clean Monday Kite Flying",d:"2027-03-15",cat:"tradition",where:"Island-wide",blurb:"Picnics, lagana bread and kites on the first day of Lent.",tk:false},
{id:"e-independence",t:"Independence Day Parade",d:"2027-03-25",cat:"tradition",where:"Kos Town",blurb:"School and civic parade along the seafront.",tk:false},
{id:"e-run",t:"Kos Island Spring Run",d:"2027-04-18",cat:"sport",where:"Kos Town – Psalidi",blurb:"5 km and 10 km routes along the seafront cycle path.",tk:true},
{id:"e-easter",t:"Orthodox Easter Weekend",d:"2027-05-01",e:"2027-05-02",cat:"tradition",where:"Island-wide",blurb:"Midnight Resurrection service, then lamb on the spit on Sunday.",tk:false},
{id:"e-wine",t:"Zia Wine & Mountain Food Night",d:"2027-06-12",cat:"food",where:"Zia",blurb:"Local winemakers and village cooks under the plane trees.",tk:true},
{id:"e-klidonas",t:"St John's Eve Bonfires (Klidonas)",d:"2027-06-23",cat:"tradition",where:"Villages",blurb:"May wreaths are burned and the brave jump the flames.",tk:false},
{id:"e-jazz",t:"Sunset Jazz at Neratzia",d:"2027-07-10",cat:"music",where:"Neratzia Castle",blurb:"An open-air jazz evening inside the castle walls.",tk:true},
{id:"e-hippocratia",t:"Hippocratia Festival",d:"2027-07-20",e:"2027-08-31",cat:"culture",where:"Kos Town venues",blurb:"The island's summer festival of theatre, music and exhibitions.",tk:true},
{id:"e-windsurf",t:"Marmari Windsurf Open",d:"2027-08-07",e:"2027-08-08",cat:"sport",where:"Marmari",blurb:"Slalom and freestyle heats in the meltemi.",tk:true},
{id:"e-panagia",t:"Assumption Day Panigiri",d:"2027-08-15",cat:"tradition",where:"Villages",blurb:"Church feast followed by music, dancing and food late into the night.",tk:false},
{id:"e-harvest",t:"Grape Harvest Weekend",d:"2027-09-11",e:"2027-09-12",cat:"food",where:"Wineries, Kos",blurb:"Stomp grapes and taste new wine at island wineries.",tk:true}
];

const POSTS = [
{id:"hippocrates-trail",t:"The Hippocrates trail: from a plane tree to a sanctuary",k:"History",img:"asklepieion",min:7,by:"Editorial team",date:"28 Nov 2026",ex:"Half a day, four kilometres and 2,400 years: follow the father of medicine across Kos Town."},
{id:"zia-slow-day",t:"A slow day in Zia, the village that watches the sun go down",k:"Villages",img:"zia-sunset3",min:5,by:"Editorial team",date:"21 Nov 2026",ex:"Arrive for lunch, walk the mountain path, and stay for the light."},
{id:"what-to-eat",t:"What to eat in Kos: krasotyri, pitaridia and the art of meze",k:"Food",img:"meze",min:6,by:"Editorial team",date:"14 Nov 2026",ex:"The island's cheeses, pastas and small plates, and where to try them."},
{id:"beaches-beyond",t:"Where locals swim: beaches beyond the sunbeds",k:"Beaches",img:"kefalos",min:6,by:"Editorial team",date:"7 Nov 2026",ex:"The wind decides. A local's guide to choosing the right coast each day."},
{id:"kos-by-bike",t:"Kos by bike: the flattest way to see a Greek island",k:"Active",img:"harbour2",min:4,by:"Editorial team",date:"31 Oct 2026",ex:"Cycle paths, e-bikes and three routes for every level."},
{id:"island-hopping",t:"Island hopping from Kos: Kalymnos, Nisyros and beyond",k:"Day trips",img:"nisyros",min:8,by:"Editorial team",date:"24 Oct 2026",ex:"Volcanoes, sponge divers and a castle across the strait, all within a day."}
];

const ITIN = {
"1":{title:"One perfect day",sub:"Kos Town and the north coast",stops:[
 {tm:"08:30",t:"Coffee by the harbour",id:"neratzia-castle",p:"Freddo espresso facing the castle, then walk the bridge into Neratzia."},
 {tm:"10:00",t:"Ancient Agora & Plane Tree",id:"ancient-agora",p:"Wander the open ruins and stand under Hippocrates' tree."},
 {tm:"11:30",t:"Cycle to the Asklepieion",id:"asklepieion",p:"Four kilometres uphill on a rented e-bike. Views to Turkey from the top terrace."},
 {tm:"14:00",t:"Lunch & swim in Tigaki",id:"tigaki-beach",p:"Shallow water, soft sand and a late lunch at a beach taverna."},
 {tm:"19:30",t:"Sunset in Zia",id:"zia-village",p:"Drive up the mountain for the island's most famous sunset and dinner on a terrace."}]},
"3":{title:"Three days, three coasts",sub:"Town, mountains and the south",days:[
 {d:"Day one · Kos Town",stops:[{tm:"Morning",t:"Neratzia Castle & Agora",id:"neratzia-castle",p:"History before the heat."},{tm:"Afternoon",t:"Lambi beach by bike",id:"lambi-beach",p:"Seafront cycle path, swim, cold frappé."},{tm:"Evening",t:"Meze in the old town",id:"meraki-meze",p:"Small plates and ouzo."}]},
 {d:"Day two · Mountains & north",stops:[{tm:"Morning",t:"Asklepieion",id:"asklepieion",p:"Arrive at opening time."},{tm:"Afternoon",t:"Marmari dunes",id:"marmari-beach",p:"Try a windsurf lesson."},{tm:"Evening",t:"Zia sunset",id:"zia-village",p:"Dinner with a view."}]},
 {d:"Day three · The south",stops:[{tm:"Morning",t:"Agios Stefanos & Kastri",id:"agios-stefanos",p:"Swim to the chapel islet."},{tm:"Afternoon",t:"Paradise Beach",id:"paradise-beach",p:"Find the bubbles in the shallows."},{tm:"Evening",t:"Fish in Kamari",id:"kefalos-fish-house",p:"Dinner by the fishing boats."}]}]},
"7":{title:"A week on Kos",sub:"Slow travel with two island days",days:[
 {d:"Day 1 · Arrive & settle in Kos Town",stops:[{tm:"Evening",t:"Harbour walk",id:"neratzia-castle",p:"Castle walls lit up at night."}]},
 {d:"Day 2 · History & bikes",stops:[{tm:"All day",t:"Agora, Odeon, Asklepieion",id:"asklepieion",p:"The Hippocrates trail by bike."}]},
 {d:"Day 3 · North coast beaches",stops:[{tm:"All day",t:"Tigaki & Marmari",id:"tigaki-beach",p:"Sand, salt lake and a sunset bar."}]},
 {d:"Day 4 · Island hop",stops:[{tm:"All day",t:"Kalymnos, Pserimos & Plati",id:"three-islands-cruise",p:"Swim stops and lunch on Pserimos."}]},
 {d:"Day 5 · Mountain villages",stops:[{tm:"All day",t:"Zia, Pyli & Mount Dikeos",id:"zia-village",p:"Hike, village lunch, sunset."}]},
 {d:"Day 6 · The volcano",stops:[{tm:"All day",t:"Nisyros day trip",id:"nisyros-volcano",p:"Walk inside a crater."}]},
 {d:"Day 7 · Kefalos & Paradise",stops:[{tm:"All day",t:"Agios Stefanos, Paradise Beach",id:"paradise-beach",p:"The south coast at its best."}]}]}
};

const TYPES = {
 restaurant:{label:"Restaurant",plural:"Restaurants",color:"#B8235F",page:"restaurants.html",letter:"R"},
 hotel:{label:"Hotel",plural:"Hotels",color:"#0B4A72",page:"hotels.html",letter:"H"},
 beach:{label:"Beach",plural:"Beaches",color:"#17749A",page:"beaches.html",letter:"B"},
 attraction:{label:"Sight",plural:"Sights",color:"#6E7448",page:"things-to-do.html#sights",letter:"S"},
 boat:{label:"Boat tour",plural:"Boat tours",color:"#2E6E8E",page:"things-to-do.html#boat-tours",letter:"T"},
 activity:{label:"Activity",plural:"Activities",color:"#A86A1F",page:"things-to-do.html",letter:"A"},
 nightlife:{label:"Nightlife",plural:"Nightlife",color:"#5B2A6E",page:"things-to-do.html#nightlife",letter:"N"},
 rental:{label:"Rental",plural:"Rentals",color:"#3A4A5C",page:"getting-around.html#rentals",letter:"C"}
};

function byId(id){return P.find(p=>p.id===id)}
function of(type){return P.filter(p=>p.type===type)}
return {AREAS,P,EVENTS,POSTS,ITIN,TYPES,byId,of};
})();
