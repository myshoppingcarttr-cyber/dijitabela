// visitkos Tasarim 3 — content data. Businesses are SAMPLE listings (fictional names, sample prices/reviews).
// Places, beaches, attractions, villages and traditions are real Kos facts.
const AREAS = {
  "Kos Town": [36.8935, 27.2880], "Lambi": [36.9045, 27.2765], "Psalidi": [36.8775, 27.3290], "Agios Fokas": [36.8640, 27.3520],
  "Therma": [36.8375, 27.3555], "Platani": [36.8800, 27.2690], "Zia": [36.8440, 27.2080], "Tigaki": [36.9040, 27.1370],
  "Marmari": [36.8860, 27.0950], "Mastichari": [36.8530, 27.0745], "Pyli": [36.8455, 27.1575], "Antimachia": [36.8075, 27.0960],
  "Kardamena": [36.7825, 27.1430], "Kefalos": [36.7440, 26.9600], "Kamari": [36.7445, 26.9870], "Kefalos Bay": [36.7510, 27.0300]
};

// type: restaurant | hotel | beach | attraction | activity | boat | nightlife | beachbar | shopping | rental
const P = [];
function add(o) { P.push(o); }

/* ---------------- RESTAURANTS (sample businesses) ---------------- */
add({ id: "agora-meze-house", type: "restaurant", name: "Agora Meze House", area: "Kos Town", ll: [36.8929, 27.2873], img: ["food_meze", "food_salad", "kos_agora", "food_octopus"], cuisine: ["Greek", "Meze"], price: 2, hours: "12:00-23:30", tier: "premium",
  short: "Small plates and Koan wine a minute from the Ancient Agora.", tags: ["Vegetarian options", "Terrace", "Kids welcome"],
  desc: "A meze house on the edge of the old town where you order a little of everything: fava with capers, grilled halloumi, courgette fritters and the island's own krasotyri, the red-wine cured cheese of Kos. Tables spill onto a quiet lane, so it works for a long, slow lunch between the Agora and the castle.",
  menu: [["Krasotyri plate", "Kos cheese cured in red wine, tomato, olives", 9], ["Fava Santorinis", "Yellow split pea, capers, red onion", 7], ["Kolokythokeftedes", "Courgette fritters, tzatziki", 8], ["Pitaridia with lamb", "Handmade Koan pasta, slow-cooked lamb", 16], ["Loukoumades", "Honey, cinnamon, walnuts", 6]] });
add({ id: "blue-anchor-seafood", type: "restaurant", name: "Blue Anchor Seafood", area: "Kos Town", ll: [36.8962, 27.2905], img: ["food_fish", "kos_harbour", "food_octopus", "food_salad"], cuisine: ["Seafood", "Greek"], price: 3, hours: "13:00-00:00", tier: "featured",
  short: "Catch of the day on the harbour front, grilled over charcoal.", tags: ["Sea view", "Fresh fish", "Reservations"],
  desc: "Right on Akti Koundourioti, looking at the yachts and the Neratzia castle walls. Fish is sold by the kilo from the morning catch, grilled simply with lemon and olive oil. Book a front-row table for sunset.",
  menu: [["Grilled octopus", "Charcoal, vinegar, oregano", 15], ["Fish of the day", "Per kg, grilled or baked", 58], ["Kalamarakia", "Crispy baby squid", 12], ["Shrimp saganaki", "Tomato, feta, ouzo", 16], ["Horiatiki", "Greek salad, local cheese", 9]] });
add({ id: "zia-sunset-terrace", type: "restaurant", name: "Zia Sunset Terrace", area: "Zia", ll: [36.8447, 27.2071], img: ["zia", "food_meze", "food_salad"], cuisine: ["Greek", "Grill"], price: 2, hours: "17:00-23:30", tier: "premium",
  short: "Mountain-village taverna built for the island's most famous sunset.", tags: ["Sunset view", "Family friendly", "Parking"],
  desc: "Zia sits 320 metres up the slopes of Mount Dikaios, and every evening its terraces fill with people watching the sun drop behind Kalymnos and Pserimos. Come an hour before sunset to get a railing table, order lamb kleftiko or a mixed grill, and stay for the lights of the north coast.",
  menu: [["Lamb kleftiko", "Slow-baked in paper, potatoes", 17], ["Mixed grill for two", "Souvlaki, bifteki, sausage, pita", 32], ["Dolmadakia", "Vine leaves, rice, herbs", 7], ["Village salad", "Capers, barley rusk", 8]] });
add({ id: "mastichari-fish-ouzo", type: "restaurant", name: "Mastichari Fish & Ouzo", area: "Mastichari", ll: [36.8538, 27.0757], img: ["mastichari", "food_fish", "food_octopus"], cuisine: ["Seafood"], price: 2, hours: "12:00-23:00", tier: "free",
  short: "Ouzeri by the little port where the Kalymnos boats leave.", tags: ["Sea view", "Fresh fish"],
  desc: "A no-fuss ouzeri beside Mastichari's harbour. Watch the small ferries to Kalymnos and Pserimos come and go while you share grilled sardines, octopus and a carafe of ouzo with ice.",
  menu: [["Sardines", "Grilled, lemon", 9], ["Octopus", "Charcoal grilled", 14], ["Taramosalata", "Fish roe dip", 6]] });
add({ id: "kefalos-bay-kitchen", type: "restaurant", name: "Kefalos Bay Kitchen", area: "Kamari", ll: [36.7447, 26.9882], img: ["kefalos", "food_fish", "food_salad"], cuisine: ["Mediterranean", "Seafood"], price: 3, hours: "12:00-23:30", tier: "featured",
  short: "Modern Mediterranean plates facing Kastri islet.", tags: ["Sea view", "Sunset view", "Wine list"],
  desc: "On the waterfront at Kamari, the harbour below Kefalos village, with Kastri islet and its little chapel straight ahead. The menu mixes island classics with lighter modern plates; the wine list leans on Dodecanese producers.",
  menu: [["Sea bream carpaccio", "Citrus, fennel", 14], ["Linguine with crab", "Cherry tomato, basil", 19], ["Grilled vegetables", "Feta mousse", 10]] });
add({ id: "tigaki-garden-grill", type: "restaurant", name: "Tigaki Garden Grill", area: "Tigaki", ll: [36.9038, 27.1395], img: ["food_souvlaki", "food_salad", "tigaki"], cuisine: ["Grill", "Greek"], price: 1, hours: "12:00-00:00", tier: "free",
  short: "Family grill house with a garden and a playground.", tags: ["Kids welcome", "Playground", "Takeaway"],
  desc: "Big portions, fair prices and a shady garden where children can run around. Souvlaki, gyros and grilled chicken, five minutes' walk from Tigaki beach.",
  menu: [["Pork souvlaki portion", "Fries, pita, tzatziki", 11], ["Chicken gyros wrap", "", 4], ["Kids menu", "Mini souvlaki, fries, juice", 7]] });
add({ id: "kardamena-street-gyros", type: "restaurant", name: "Kardamena Street Gyros", area: "Kardamena", ll: [36.7829, 27.1418], img: ["food_souvlaki", "kardamena"], cuisine: ["Street food"], price: 1, hours: "11:00-04:00", tier: "free",
  short: "Late-night gyros for after the Kardamena bars.", tags: ["Open late", "Takeaway"],
  desc: "The place everyone ends up after a night out in Kardamena: pork and chicken gyros carved to order, thick fries and cold drinks until the early hours.",
  menu: [["Pork gyros pita", "Tomato, onion, tzatziki", 4], ["Gyros plate", "Fries, salad, pita", 11]] });
add({ id: "lambi-brunch-club", type: "restaurant", name: "Lambi Brunch Club", area: "Lambi", ll: [36.9050, 27.2790], img: ["food_breakfast", "lambi"], cuisine: ["Brunch & café"], price: 2, hours: "08:00-16:00", tier: "featured",
  short: "Greek-yoghurt bowls, strapatsada and proper coffee on Lambi beach.", tags: ["Breakfast", "Vegan options", "Wi-Fi"],
  desc: "Brunch on the seafront cycle path at Lambi. Greek yoghurt with Kos thyme honey, strapatsada (eggs scrambled with tomato and feta), sourdough toasts and freddo espresso served the way locals drink it.",
  menu: [["Strapatsada", "Eggs, tomato, feta, sourdough", 9], ["Yoghurt bowl", "Thyme honey, walnuts, fruit", 8], ["Freddo espresso", "", 3.5]] });
add({ id: "pyli-village-kafeneio", type: "restaurant", name: "Pyli Village Kafeneio", area: "Pyli", ll: [36.8460, 27.1590], img: ["pyli", "food_meze"], cuisine: ["Greek", "Meze"], price: 1, hours: "09:00-23:00", tier: "free",
  short: "Coffee, meze and backgammon on Pyli's plane-tree square.", tags: ["Traditional", "Vegetarian options"],
  desc: "A traditional kafeneio on the village square next to the old fountain. Greek coffee in the morning, small meze plates and tsipouro in the evening. A good stop on the way to the Old Pyli castle.",
  menu: [["Greek coffee", "", 2], ["Meze for two", "Cheese, sausage, olives, bread", 12]] });
add({ id: "nero-sushi-bar", type: "restaurant", name: "Nero Sushi & Bar", area: "Psalidi", ll: [36.8790, 27.3245], img: ["food_sushi", "psalidi"], cuisine: ["Asian"], price: 3, hours: "18:30-00:30", tier: "featured",
  short: "Aegean fish, Japanese technique, cocktails by the sea.", tags: ["Cocktails", "Sea view", "Reservations"],
  desc: "Local fish turned into nigiri and crudo, with a cocktail list built on Greek spirits like mastiha and tsipouro. On the Psalidi resort strip, ten minutes by bike from Kos Town.",
  menu: [["Aegean crudo", "Daily fish, citrus ponzu", 16], ["Nigiri set", "8 pieces", 22]] });
add({ id: "marmari-pizza-forno", type: "restaurant", name: "Marmari Pizza Forno", area: "Marmari", ll: [36.8865, 27.0975], img: ["food_pizza", "marmari"], cuisine: ["Italian"], price: 2, hours: "17:00-23:30", tier: "free",
  short: "Wood-fired pizza after a day of kitesurfing.", tags: ["Kids welcome", "Takeaway"],
  desc: "Wood-fired pizza and fresh pasta in Marmari, popular with the kite and windsurf crowd. Takeaway boxes to eat on the dunes at sunset.",
  menu: [["Margherita", "", 10], ["Pizza Kos", "Krasotyri, cherry tomato, oregano", 14]] });
add({ id: "asklepios-vegan-table", type: "restaurant", name: "Asklepios Vegan Table", area: "Kos Town", ll: [36.8918, 27.2860], img: ["food_salad", "food_breakfast"], cuisine: ["Vegetarian"], price: 2, hours: "10:00-22:00", tier: "free",
  short: "Plant-based versions of Greek classics, named after Kos's healing god.", tags: ["Vegan options", "Gluten-free options"],
  desc: "Greek home cooking is naturally rich in vegetables, and this little kitchen leans in: gemista, briam, fasolada and a vegan moussaka with lentils. Next to the shopping streets of the old town.",
  menu: [["Vegan moussaka", "Lentils, aubergine, cashew béchamel", 12], ["Briam", "Oven-baked summer vegetables", 9]] });

/* ---------------- HOTELS (sample businesses) ---------------- */
add({ id: "aegean-light-resort", type: "hotel", name: "Aegean Light Resort", area: "Psalidi", ll: [36.8760, 27.3335], img: ["hotel_pool", "psalidi", "hotel_room"], stay: "Resort", stars: 5, price: 4, from: 240, tier: "premium", short: "Beachfront resort with three pools and a kids' club.", tags: ["Beachfront", "Pool", "Kids club", "Spa"],
  desc: "A large beachfront resort on the Psalidi coast east of Kos Town, with sea-view rooms, three pools, a spa and a kids' club. The seafront bike path takes you into town in 15 minutes." });
add({ id: "old-town-boutique-rooms", type: "hotel", name: "Old Town Boutique Rooms", area: "Kos Town", ll: [36.8925, 27.2885], img: ["hotel_room", "kos_town"], stay: "Boutique", stars: 4, price: 3, from: 140, tier: "featured", short: "Eight design rooms between the Agora and the harbour.", tags: ["Adults only", "Rooftop", "Walk to sights"],
  desc: "A restored 1930s town house turned into eight rooms, steps from the Ancient Agora and the harbour. Breakfast is served on the roof terrace with a castle view." });
add({ id: "tigaki-family-suites", type: "hotel", name: "Tigaki Family Suites", area: "Tigaki", ll: [36.9025, 27.1345], img: ["hotel_pool", "tigaki"], stay: "Apartments", stars: 3, price: 2, from: 95, tier: "featured", short: "Two-bedroom suites 200 m from a shallow sandy beach.", tags: ["Family", "Pool", "Kitchenette"],
  desc: "Self-catering suites sized for families, a short walk from Tigaki's shallow, sandy beach. Pool with a children's section and a mini market next door." });
add({ id: "marmari-dunes-hotel", type: "hotel", name: "Marmari Dunes Beach Hotel", area: "Marmari", ll: [36.8880, 27.0905], img: ["marmari", "hotel_pool"], stay: "Resort", stars: 4, price: 3, from: 160, tier: "free", short: "On the dunes, next to the kitesurf spots.", tags: ["Beachfront", "All inclusive", "Watersports"],
  desc: "All-inclusive beach hotel on the sand dunes of Marmari, right where the north coast's steady wind attracts kite and windsurfers." });
add({ id: "mastichari-blue-studios", type: "hotel", name: "Mastichari Blue Studios", area: "Mastichari", ll: [36.8523, 27.0730], img: ["mastichari", "hotel_room"], stay: "Apartments", stars: 2, price: 1, from: 60, tier: "free", short: "Simple, spotless studios by the harbour.", tags: ["Budget", "Sea view"],
  desc: "Family-run studios in Mastichari village, a few steps from the beach and the boats to Kalymnos and Pserimos." });
add({ id: "kardamena-bay-hotel", type: "hotel", name: "Kardamena Bay Hotel", area: "Kardamena", ll: [36.7840, 27.1465], img: ["kardamena", "hotel_pool"], stay: "Hotel", stars: 3, price: 2, from: 85, tier: "free", short: "Pool hotel on the quieter east end of Kardamena.", tags: ["Pool", "Near nightlife"],
  desc: "A friendly mid-size hotel on the eastern end of Kardamena's beach: close enough to walk to the bars, far enough to sleep." });
add({ id: "kefalos-cliff-villas", type: "hotel", name: "Kefalos Cliff Villas", area: "Kefalos", ll: [36.7470, 26.9640], img: ["kefalos", "hotel_pool"], stay: "Villas", stars: 5, price: 4, from: 320, tier: "premium", short: "Private-pool villas above Kefalos Bay.", tags: ["Private pool", "Sunset view", "Adults friendly"],
  desc: "Four stone villas on the hillside below Kefalos village, each with a private pool looking over Kefalos Bay and Kastri islet." });
add({ id: "zia-stone-houses", type: "hotel", name: "Zia Stone Houses", area: "Zia", ll: [36.8430, 27.2090], img: ["zia", "hotel_room"], stay: "Boutique", stars: 3, price: 2, from: 110, tier: "free", short: "Restored village houses on Mount Dikaios.", tags: ["Mountain view", "Hiking"],
  desc: "Traditional stone houses in Zia, ideal for walkers planning the climb to the summit of Mount Dikaios (846 m)." });
add({ id: "lambi-seaside-apartments", type: "hotel", name: "Lambi Seaside Apartments", area: "Lambi", ll: [36.9058, 27.2745], img: ["lambi", "hotel_room"], stay: "Apartments", stars: 3, price: 2, from: 90, tier: "free", short: "Apartments on the cycle path, 2 km from town.", tags: ["Bikes included", "Beachfront"],
  desc: "Simple apartments across the road from Lambi beach, with free bikes to ride the flat seafront path into Kos Town." });
add({ id: "agios-fokas-spa-retreat", type: "hotel", name: "Agios Fokas Spa Retreat", area: "Agios Fokas", ll: [36.8625, 27.3505], img: ["hotel_pool", "therma"], stay: "Resort", stars: 5, price: 4, from: 210, tier: "featured", short: "Adults-only spa retreat near the Therma hot springs.", tags: ["Adults only", "Spa", "Beachfront"],
  desc: "Adults-only spa hotel on the quiet Agios Fokas coast, a short drive from the natural hot springs at Therma." });

/* ---------------- BEACHES (real) ---------------- */
const B = (o) => add(Object.assign({ type: "beach" }, o));
B({ id: "paradise-beach", name: "Paradise Beach (Bubble Beach)", area: "Kefalos Bay", ll: [36.7505, 27.0395], img: ["paradise", "kefalos"], sand: "Golden sand", wind: "Sheltered", kids: true, organised: true, tier: "", short: "Fine sand and gas bubbles rising through the shallows.",
  tags: ["Organised", "Watersports", "Shallow water"], desc: "The most famous beach on Kefalos Bay on the south coast. Volcanic gas escapes through the seabed at one end, so you swim through tiny bubbles, which is why locals call it Bubble Beach. Sunbeds, beach bars and watersports; get there before 11:00 in August.", facts: ["South coast: sheltered from the summer meltemi", "Sunbeds and umbrellas", "Parking above the beach", "Steep path down; not ideal for pushchairs"] });
B({ id: "tigaki-beach", name: "Tigaki Beach", area: "Tigaki", ll: [36.9070, 27.1335], img: ["tigaki", "tigaki2"], sand: "Fine sand", wind: "Windy in meltemi", kids: true, organised: true, short: "Long, shallow, sandy, with dunes and a salt lake behind.",
  tags: ["Shallow water", "Family", "Dunes"], desc: "Kilometres of fine sand on the north coast, with water that stays shallow far out, which makes it a favourite for families. The Alykes salt lake behind the dunes attracts flamingos in winter and spring. Exposed to the northerly meltemi on summer afternoons.", facts: ["North coast: wavier on windy afternoons", "Shallow for 30+ metres", "Salt lake and dunes", "Bike path from Kos Town"] });
B({ id: "marmari-beach", name: "Marmari Beach", area: "Marmari", ll: [36.8890, 27.0890], img: ["marmari", "marmari2"], sand: "Sand and dunes", wind: "Windy in meltemi", kids: true, organised: true, short: "Dunes, steady wind and the island's kitesurf scene.",
  tags: ["Kitesurf", "Windsurf", "Dunes"], desc: "Wide beach backed by sand dunes and tamarisk trees. The steady northerly wind makes it one of the best kitesurf and windsurf spots in the Dodecanese; on calm mornings it is a gentle swim.", facts: ["Kitesurf and windsurf schools", "Sunset over Pserimos", "Quiet stretches to the west"] });
B({ id: "mastichari-beach", name: "Mastichari Beach", area: "Mastichari", ll: [36.8545, 27.0700], img: ["mastichari", "mastichari2"], sand: "Fine sand", wind: "Windy in meltemi", kids: true, organised: true, short: "Village beach next to the port for Kalymnos and Pserimos.",
  tags: ["Village", "Tavernas", "Boat trips"], desc: "A sandy beach running west from Mastichari's small port, with tavernas on the sand and boats leaving for Kalymnos and Pserimos. Relaxed, unpretentious and good for a full day.", facts: ["Port with daily boats", "Tavernas on the sand", "Lifeguard in high season"] });
B({ id: "kardamena-beach", name: "Kardamena Beach", area: "Kardamena", ll: [36.7815, 27.1395], img: ["kardamena"], sand: "Sand and fine pebble", wind: "Sheltered", kids: true, organised: true, short: "Busy resort beach on the sheltered south coast.",
  tags: ["Organised", "Nightlife nearby", "Boat trips"], desc: "The long beach in front of Kardamena, the island's livelier resort. Calm water on the south coast, plenty of sunbeds and daily boats to Nisyros from the harbour.", facts: ["Boats to Nisyros volcano", "Bars and clubs nearby"] });
B({ id: "agios-stefanos-beach", name: "Agios Stefanos & Kastri", area: "Kefalos Bay", ll: [36.7425, 27.0115], img: ["agios_stefanos", "agios_stefanos2"], sand: "Sand", wind: "Sheltered", kids: true, organised: true, short: "Early Christian basilica ruins and a swim to Kastri islet.",
  tags: ["Ruins", "Snorkelling", "Photo spot"], desc: "One of the most photographed views of Kos: the columns of two 5th-century basilicas above the beach, and the small chapel on Kastri islet just offshore. Strong swimmers can reach the islet; others take a pedal boat.", facts: ["5th-century basilica remains", "Snorkelling around Kastri", "Sunbeds near the hotel"] });
B({ id: "camel-beach", name: "Camel Beach", area: "Kefalos Bay", ll: [36.7455, 27.0255], img: ["camel"], sand: "Sand and rocks", wind: "Sheltered", kids: false, organised: true, short: "Small cove with clear water and a cliffside taverna.",
  tags: ["Snorkelling", "Small cove"], desc: "A small, pretty cove reached by a steep road. The rocks either side make it one of the best snorkelling spots on Kefalos Bay.", facts: ["Steep access road", "Limited sunbeds", "Clear water"] });
B({ id: "agios-theologos-beach", name: "Agios Theologos", area: "Kefalos", ll: [36.7125, 26.9375], img: ["theologos"], sand: "Sand and pebble", wind: "Exposed / waves", kids: false, organised: false, short: "Wild west-coast beach for sunset and waves.",
  tags: ["Sunset", "Wild", "Surf"], desc: "On the far south-west tip, beyond Kefalos. Waves, no crowds and one of the best sunsets on the island. Swim with care: no lifeguard, and currents on windy days.", facts: ["No lifeguard", "Taverna above the beach", "Sunset spot"] });
B({ id: "therma-beach", name: "Therma Hot Springs", area: "Therma", ll: [36.8378, 27.3560], img: ["therma"], sand: "Pebble", wind: "Sheltered", kids: false, organised: false, short: "Natural hot spring flowing into a rock pool in the sea.",
  tags: ["Hot springs", "Unique", "Off-season favourite"], desc: "At Embros Thermes, hot sulphurous water from the mountain runs into a circle of rocks at the water's edge, mixing with the sea to bath temperature. Wonderful at sunrise or out of season; bring water shoes.", facts: ["Natural hot water pool", "Steep path from the car park", "Best early morning"] });
B({ id: "lambi-beach", name: "Lambi Beach", area: "Lambi", ll: [36.9060, 27.2760], img: ["lambi"], sand: "Sand and pebble", wind: "Windy in meltemi", kids: true, organised: true, short: "The town beach, on the flat cycle path.",
  tags: ["Bike path", "Cafés", "Easy access"], desc: "The closest long beach to Kos Town, running north-west from the marina. Cafés, sunbeds and the island's flat seafront bike path make it easy for a quick swim.", facts: ["2 km from the harbour", "Bike path", "Beach bars"] });
B({ id: "psalidi-beach", name: "Psalidi Beach", area: "Psalidi", ll: [36.8770, 27.3270], img: ["psalidi"], sand: "Pebble", wind: "Moderate", kids: true, organised: true, short: "Clear water in front of the resort strip east of town.",
  tags: ["Clear water", "Bike path"], desc: "A long pebble beach east of Kos Town with very clear water, in front of many of the larger resorts.", facts: ["Clear water", "Resort strip"] });
B({ id: "limnionas-beach", name: "Limnionas", area: "Kefalos", ll: [36.7640, 26.9655], img: ["kefalos"], sand: "Sand", wind: "Moderate", kids: true, organised: false, short: "Tiny fishing harbour with two small sandy coves.",
  tags: ["Fish taverna", "Quiet"], desc: "A tiny fishing harbour on the north side of the Kefalos peninsula, with two small coves and a fish taverna. Peaceful and very local.", facts: ["Fish taverna", "Few facilities"] });

/* ---------------- ATTRACTIONS (real) ---------------- */
const A = (o) => add(Object.assign({ type: "attraction" }, o));
A({ id: "asklepieion", name: "Asklepieion of Kos", area: "Platani", ll: [36.8755, 27.2570], img: ["asklepieion", "asklepieion2"], short: "The healing sanctuary where Hippocrates' medicine was practised.", tags: ["Ancient site", "UNESCO tentative", "Views"],
  desc: "A sanctuary to Asklepios, god of medicine, built on three terraces on a hillside 4 km south-west of Kos Town from the 4th century BC. It was a place of healing linked to the school of Hippocrates, the island's most famous son. Climb to the top terrace for a view across to the Turkish coast. Go early: there is little shade.", facts: ["4 km from Kos Town; bike or bus", "Little shade, bring water", "Combine with Platani village lunch"] });
A({ id: "neratzia-castle", name: "Neratzia Castle", area: "Kos Town", ll: [36.8947, 27.2903], img: ["neratzia", "kos_harbour"], short: "Knights of St John fortress guarding the harbour.", tags: ["Castle", "Medieval"],
  desc: "The Castle of the Knights, built by the Knights of St John in the 14th and 15th centuries with stones reused from ancient buildings. It is joined to the town by a bridge over what was once a moat, today the palm-lined Finikon avenue.", facts: ["Next to the harbour", "Bridge from the Plane Tree square"] });
A({ id: "hippocrates-plane-tree", name: "Plane Tree of Hippocrates", area: "Kos Town", ll: [36.8944, 27.2893], img: ["planetree"], short: "Where, tradition says, Hippocrates taught his students.", tags: ["Free", "Landmark"],
  desc: "A vast old plane tree, its branches propped up on supports, in the square in front of the castle. Tradition says Hippocrates taught beneath its ancestor; the present tree is around 500 years old. Next to it stands the Ottoman Gazi Hassan Pasha mosque and an old fountain.", facts: ["Free, any time", "Next to Neratzia Castle"] });
A({ id: "ancient-agora", name: "Ancient Agora", area: "Kos Town", ll: [36.8930, 27.2880], img: ["kos_agora", "kos_agora2"], short: "The ancient market and harbour quarter, open to wander.", tags: ["Ancient site", "Free to view"],
  desc: "A large excavated area in the heart of town revealed after the 1933 earthquake: columns of the Stoa, a temple of Aphrodite and the remains of the ancient market, with the minaret of the Defterdar mosque rising above it.", facts: ["Heart of the old town", "Evening light is beautiful"] });
A({ id: "roman-odeon", name: "Roman Odeon", area: "Kos Town", ll: [36.8905, 27.2845], img: ["odeon", "odeon2"], short: "Restored Roman theatre, still used for summer performances.", tags: ["Ancient site", "Free"],
  desc: "A small Roman theatre with marble seats, restored and used for performances during the summer Hippocratia festival. Across the road is the Western Excavation site with mosaics and a colonnaded street.", facts: ["Hippocratia festival venue", "Near Casa Romana"] });
A({ id: "casa-romana", name: "Casa Romana", area: "Kos Town", ll: [36.8898, 27.2873], img: ["casaromana"], short: "A restored Roman mansion with mosaics and courtyards.", tags: ["Museum", "Family"],
  desc: "A 2nd-century Roman house reconstructed by Italian archaeologists, with three courtyards and well-preserved floor mosaics. Gives a real sense of how wealthy Koans lived.", facts: ["Covered, good in the heat", "30–45 minutes"] });
A({ id: "antimachia-castle", name: "Antimachia Castle", area: "Antimachia", ll: [36.7930, 27.1030], img: ["antimachia"], short: "Huge Knights' fortress on the central plateau.", tags: ["Castle", "Free", "Views"],
  desc: "A large 14th-century fortress built by the Knights of St John on a plateau above Kardamena, with long walls, two small chapels inside and views to Nisyros. Free to enter and rarely busy.", facts: ["Free", "10 min from the airport", "Combine with Antimachia windmill"] });
A({ id: "old-pyli-castle", name: "Old Pyli Castle", area: "Pyli", ll: [36.8335, 27.1785], img: ["pyli"], short: "Byzantine castle ruins above an abandoned village.", tags: ["Hiking", "Ruins", "Views"],
  desc: "A Byzantine castle perched on a rocky peak of Mount Dikaios, above the ruins of the abandoned old village of Pyli and its frescoed chapels. A short, steep walk from the road with sweeping views of the north coast.", facts: ["20-min uphill walk", "Wear proper shoes"] });
A({ id: "zia-village", name: "Zia Village & Mount Dikaios", area: "Zia", ll: [36.8440, 27.2080], img: ["zia", "zia2"], short: "Mountain village famous for its sunset over the islands.", tags: ["Sunset", "Village", "Hiking"],
  desc: "The most visited mountain village on Kos, with craft shops, tavernas and terraces looking over the north coast towards Kalymnos and Pserimos. Walkers can climb to the summit of Mount Dikaios (846 m) from here.", facts: ["Sunset terraces", "Summit hike 2–3 h return"] });
A({ id: "alykes-salt-lake", name: "Alykes Salt Lake", area: "Tigaki", ll: [36.9005, 27.1215], img: ["saltlake"], short: "Wetland behind Tigaki where flamingos winter.", tags: ["Nature", "Birdwatching", "Free"],
  desc: "A protected salt-marsh wetland behind the dunes west of Tigaki. Greater flamingos and other migrating birds stop here between autumn and spring; in summer it is a quiet place for a walk or bike ride.", facts: ["Flamingos Nov–Apr", "Flat bike route"] });
A({ id: "plaka-forest", name: "Plaka Forest", area: "Antimachia", ll: [36.7850, 27.0600], img: ["plaka"], short: "Pine forest with free-roaming peacocks.", tags: ["Family", "Nature", "Free"],
  desc: "A shady pine forest near the airport where peacocks, ducks and goats wander between the picnic tables. A favourite stop with children on the way to the south-west beaches.", facts: ["Picnic tables", "Bring water for the animals? Please don't feed bread"] });
A({ id: "archaeological-museum", name: "Archaeological Museum of Kos", area: "Kos Town", ll: [36.8937, 27.2872], img: ["museum"], short: "Statues and mosaics from Kos, including the Hippocrates statue.", tags: ["Museum", "Indoor"],
  desc: "An Italian-era building on Eleftherias Square displaying Hellenistic and Roman sculpture from the island, including a famous statue thought to represent Hippocrates and a mosaic of Asklepios arriving on Kos.", facts: ["On Eleftherias Square", "Good in the midday heat"] });

/* ---------------- ACTIVITIES & BOAT TOURS (sample operators, real routes) ---------------- */
add({ id: "marmari-kite-school", type: "activity", name: "Marmari Kite School", area: "Marmari", ll: [36.8895, 27.0870], img: ["kite", "marmari"], act: "Watersports", price: 3, from: 95, dur: "2 h lesson", tier: "featured", short: "IKO lessons on one of the Aegean's most reliable wind spots.", tags: ["Beginner friendly", "Equipment included"],
  desc: "Taster lessons and full courses on Marmari beach, where the summer meltemi blows steady and side-on. Radio helmets and all equipment included." });
add({ id: "kos-dive-centre", type: "activity", name: "Kos Dive Centre", area: "Kos Town", ll: [36.8970, 27.2860], img: ["dive"], act: "Diving", price: 3, from: 70, dur: "Half day", tier: "free", short: "Try-dives and wreck dives off the east coast.", tags: ["PADI", "Beginner friendly"],
  desc: "Discover-scuba sessions for beginners and guided dives for certified divers around reefs and rocky walls off the east coast." });
add({ id: "kos-bike-tours", type: "activity", name: "Kos Bike Tours", area: "Kos Town", ll: [36.8935, 27.2900], img: ["bike", "kos_town"], act: "Cycling", price: 1, from: 30, dur: "3 h", tier: "free", short: "Guided e-bike loop: town, Asklepieion, Platani.", tags: ["E-bikes", "Family"],
  desc: "Kos Town is one of the most bike-friendly places in Greece, with long flat cycle lanes. This guided e-bike tour links the harbour, the Asklepieion and lunch in Platani." });
add({ id: "dikaios-sunrise-hike", type: "activity", name: "Mount Dikaios Sunrise Hike", area: "Zia", ll: [36.8360, 27.2120], img: ["zia2"], act: "Hiking", price: 2, from: 45, dur: "4 h", tier: "free", short: "Guided pre-dawn climb to the 846 m summit chapel.", tags: ["Small group", "Fit walkers"],
  desc: "Start in Zia in the dark and reach the summit chapel of Christos for sunrise over the Turkish coast. Breakfast in the village afterwards." });
add({ id: "zia-cooking-class", type: "activity", name: "Zia Village Cooking Class", area: "Zia", ll: [36.8452, 27.2060], img: ["food_meze", "zia"], act: "Food & wine", price: 2, from: 65, dur: "3 h", tier: "featured", short: "Cook pitaridia and meze with a village family.", tags: ["Family", "Vegetarian friendly"],
  desc: "Learn Koan pitaridia pasta, tzatziki and stuffed vine leaves in a village kitchen, then eat together on the terrace at sunset." });
add({ id: "kos-jeep-safari", type: "activity", name: "Kos Jeep Safari", area: "Kardamena", ll: [36.7900, 27.1300], img: ["antimachia", "theologos"], act: "Tours", price: 2, from: 55, dur: "Full day", tier: "free", short: "Off-road day: castles, villages and the wild west coast.", tags: ["Pick-up included", "Lunch included"],
  desc: "A 4x4 day across the island: Antimachia castle, Plaka forest's peacocks, dirt tracks to Agios Theologos and a taverna lunch in Kefalos." });

add({ id: "three-islands-cruise", type: "boat", name: "Three Islands Cruise", area: "Kos Town", ll: [36.8965, 27.2915], img: ["kalymnos", "pserimos"], act: "Boat tours", price: 2, from: 45, dur: "09:30–17:30", tier: "premium", short: "Kalymnos, Pserimos and Plati in one day, with swim stops.", tags: ["Lunch on board", "Swim stops"],
  desc: "The classic Kos day out: sail from the harbour to Pothia on Kalymnos, the sponge divers' island, then swim at Pserimos's sandy bay and in the turquoise water of tiny Plati." });
add({ id: "nisyros-volcano-trip", type: "boat", name: "Nisyros Volcano Day Trip", area: "Kardamena", ll: [36.7808, 27.1442], img: ["nisyros", "nisyros2"], act: "Boat tours", price: 2, from: 50, dur: "09:00–17:00", tier: "featured", short: "Walk into the Stefanos crater of a dormant volcano.", tags: ["Bus included", "Village visit"],
  desc: "Cross from Kardamena to Nisyros, ride up to the caldera and walk down into the steaming Stefanos crater, then visit Mandraki's flower-filled lanes." });
add({ id: "bodrum-day-trip", type: "boat", name: "Bodrum Day Trip", area: "Kos Town", ll: [36.8975, 27.2935], img: ["bodrum"], act: "Boat tours", price: 2, from: 40, dur: "Full day", tier: "free", short: "Ferry to Bodrum: castle, bazaar, marina.", tags: ["Passport needed", "Ferry"],
  desc: "A short crossing to Bodrum in Turkey for its Castle of St Peter, bazaar and marina. Bring your passport; check visa rules for your nationality before booking." });
add({ id: "kos-sunset-cruise", type: "boat", name: "Kos Sunset Sailing", area: "Kos Town", ll: [36.8985, 27.2895], img: ["sailing", "marmari"], act: "Boat tours", price: 3, from: 75, dur: "17:30–21:00", tier: "free", short: "Small-group sailing yacht, swim stop and sunset drinks.", tags: ["Max 12 guests", "Drinks included"],
  desc: "Sail along the north coast on a 14-metre yacht, swim in a quiet bay and toast the sunset with local wine." });
add({ id: "kastri-snorkel-rib", type: "boat", name: "Kefalos RIB & Snorkel", area: "Kamari", ll: [36.7440, 26.9895], img: ["agios_stefanos2", "camel"], act: "Boat tours", price: 2, from: 55, dur: "3 h", tier: "free", short: "Fast boat to sea caves and snorkel spots around Kastri.", tags: ["Snorkel gear", "Small group"],
  desc: "A rigid inflatable from Kamari harbour to the coves and caves of the Kefalos peninsula, with snorkelling around Kastri islet." });

/* ---------------- NIGHTLIFE / BEACH BARS ---------------- */
add({ id: "kos-bar-street", type: "nightlife", name: "Bar Street, Kos Town", area: "Kos Town", ll: [36.8950, 27.2860], img: ["kos_town"], act: "Bar area", price: 2, short: "The old town's lane of bars, busy till late in summer.", tags: ["Real place", "Late night"], desc: "The cluster of bars on and around Nafklirou and Diakou streets in the old town, known simply as Bar Street. Quiet in the early evening, packed after midnight in July and August." });
add({ id: "kardamena-strip", type: "nightlife", name: "Kardamena Nightlife Strip", area: "Kardamena", ll: [36.7835, 27.1420], img: ["kardamena"], act: "Bar area", price: 2, short: "The island's party resort, with clubs and beach parties.", tags: ["Real place", "Clubs"], desc: "Kardamena is the island's party resort: a strip of bars, clubs and late-night beach parties in high season." });
add({ id: "harbour-lights-cocktails", type: "nightlife", name: "Harbour Lights Cocktail Bar", area: "Kos Town", ll: [36.8958, 27.2920], img: ["cocktail", "kos_harbour"], act: "Cocktail bar", price: 3, tier: "featured", short: "Signature cocktails with mastiha and castle views.", tags: ["Cocktails", "Sea view"], desc: "Rooftop cocktail bar above the harbour, with drinks built on Greek spirits and a view of the lit-up castle walls." });
add({ id: "solaris-beach-club", type: "beachbar", name: "Solaris Beach Club", area: "Kardamena", ll: [36.7795, 27.1340], img: ["beachclub"], act: "Beach club", price: 3, tier: "premium", short: "Day beds, DJ sets and sunset parties on the south coast.", tags: ["Day beds", "DJ", "Food"], desc: "Day beds and cabanas by day, sunset DJ sets in the evening, on the sheltered beach west of Kardamena." });
add({ id: "lambi-sunset-bar", type: "beachbar", name: "Lambi Sunset Bar", area: "Lambi", ll: [36.9070, 27.2720], img: ["lambi", "cocktail"], act: "Beach bar", price: 2, tier: "free", short: "Bean bags on the sand and sunset over Kalymnos.", tags: ["Sunset", "Relaxed"], desc: "A laid-back bar with bean bags on the sand, freddo coffees by day and cocktails as the sun sets over Kalymnos." });
add({ id: "marmari-kite-bar", type: "beachbar", name: "Marmari Kite Bar", area: "Marmari", ll: [36.8898, 27.0860], img: ["kite"], act: "Beach bar", price: 1, tier: "free", short: "Smoothies and cold beer watching the kiters.", tags: ["Watersports", "Casual"], desc: "The meeting point of the Marmari kite scene: smoothies, burgers and cold beer while you watch the kites." });

/* ---------------- SHOPPING ---------------- */
add({ id: "kos-municipal-market", type: "shopping", name: "Kos Municipal Market", area: "Kos Town", ll: [36.8933, 27.2870], img: ["market"], act: "Market", price: 1, short: "Covered market on Eleftherias Square: honey, herbs, spices.", tags: ["Real place", "Local products"], desc: "The covered market hall on Eleftherias Square, with stalls selling Kos thyme honey, herbs, spices, olive oil, sweets and souvenirs." });
add({ id: "old-town-shopping-lanes", type: "shopping", name: "Old Town Shopping Lanes", area: "Kos Town", ll: [36.8922, 27.2862], img: ["kos_town"], act: "Shopping street", price: 2, short: "Pedestrian lanes of boutiques, sandals and jewellery.", tags: ["Real place", "Pedestrian"], desc: "The pedestrian streets around Ifestou Street in the old town, lined with boutiques, leather sandals, jewellery and souvenir shops." });
add({ id: "kos-honey-thyme", type: "shopping", name: "Kos Honey & Thyme", area: "Zia", ll: [36.8445, 27.2085], img: ["honey"], act: "Local products", price: 1, tier: "featured", short: "Thyme honey, herbs and wine from the island's farms.", tags: ["Tasting", "Gift boxes"], desc: "A small shop in Zia selling thyme honey from Mount Dikaios, dried herbs, krasotyri cheese and local wine, with free tastings." });

/* ---------------- RENTALS ---------------- */
add({ id: "kos-wheels", type: "rental", name: "Kos Wheels Car Rental", area: "Kos Town", ll: [36.8910, 27.2905], img: ["car"], act: "Car rental", price: 2, from: 35, tier: "premium", short: "Small cars to 7-seaters, airport delivery.", tags: ["Airport delivery", "Full insurance"], desc: "Local car rental with free delivery to the airport and hotels, full insurance options and child seats." });
add({ id: "moto-kos-scooters", type: "rental", name: "Moto Kos Scooters", area: "Kos Town", ll: [36.8940, 27.2925], img: ["scooter"], act: "Scooter rental", price: 1, from: 20, tier: "free", short: "50–125cc scooters and quads.", tags: ["Helmets included"], desc: "Scooters and quads by the day or week. Helmets included; a valid licence for the category is required." });
add({ id: "e-bike-kos", type: "rental", name: "E-Bike Kos", area: "Lambi", ll: [36.9040, 27.2800], img: ["bike"], act: "Bike rental", price: 1, from: 18, tier: "featured", short: "E-bikes and city bikes on the seafront path.", tags: ["Child seats", "Delivery"], desc: "City bikes and e-bikes delivered to your hotel; the flat seafront path runs from Lambi to Psalidi." });

/* ---------------- EVENTS ---------------- */
// kind: "tradition" = real annual tradition (date indicative where it moves); "sample" = sample listing to show the module
const EVENTS = [
  { id: "christmas-square", d: "2026-12-12", e: "2027-01-06", t: "Christmas in Eleftherias Square", area: "Kos Town", cat: "Festival", img: "kos_town", kind: "sample", desc: "Lights, a Christmas village and children's activities around the market square.", tk: false },
  { id: "new-year-harbour", d: "2026-12-31", t: "New Year's Eve at the Harbour", area: "Kos Town", cat: "Music", img: "kos_harbour", kind: "sample", desc: "Live music and the countdown by the castle walls.", tk: false },
  { id: "theofania", d: "2027-01-06", t: "Theofania: Blessing of the Waters", area: "Kos Town", cat: "Tradition", img: "kos_harbour", kind: "tradition", desc: "On Epiphany the priest throws a cross into the harbour and young swimmers race to retrieve it.", tk: false },
  { id: "clean-monday", d: "2027-03-15", t: "Clean Monday: kites & picnic", area: "All island", cat: "Tradition", img: "tigaki", kind: "tradition", desc: "The first day of Lent: kite flying, picnics and lagana bread on beaches and hillsides.", tk: false },
  { id: "independence-day", d: "2027-03-25", t: "Independence Day Parade", area: "Kos Town", cat: "Tradition", img: "kos_town", kind: "tradition", desc: "School and military parade along the seafront for Greece's national day.", tk: false },
  { id: "good-friday", d: "2027-04-30", t: "Good Friday Epitaphios processions", area: "All island", cat: "Tradition", img: "kos_town", kind: "tradition", desc: "Candle-lit processions of the flower-decorated Epitaphios through every village.", tk: false },
  { id: "easter", d: "2027-05-02", t: "Orthodox Easter (Pascha)", area: "All island", cat: "Tradition", img: "zia", kind: "tradition", desc: "Midnight resurrection service, fireworks, and lamb on the spit on Sunday.", tk: false },
  { id: "kos-open-water", d: "2027-06-06", t: "Kos Open-Water Swim (sample)", area: "Lambi", cat: "Sport", img: "lambi", kind: "sample", desc: "1 km and 3 km sea swims along Lambi beach. Sample listing showing paid registration.", tk: true, price: 25 },
  { id: "klidonas", d: "2027-06-24", t: "Klidonas bonfires (Agios Ioannis)", area: "Villages", cat: "Tradition", img: "pyli", kind: "tradition", desc: "Midsummer feast of St John: May wreaths burned and young people jump over the bonfires.", tk: false },
  { id: "zia-sunset-sessions", d: "2027-07-03", t: "Zia Sunset Sessions (sample)", area: "Zia", cat: "Music", img: "zia", kind: "sample", desc: "Acoustic concert on a village terrace as the sun sets. Sample ticketed event.", tk: true, price: 18 },
  { id: "hippocratia", d: "2027-07-15", e: "2027-08-31", t: "Hippocratia Festival", area: "Kos Town", cat: "Festival", img: "odeon", kind: "tradition", desc: "The island's summer arts festival: concerts, theatre and dance at the Roman Odeon, the castle and squares. Programme announced each spring; dates indicative.", tk: true, price: 15 },
  { id: "kardamena-beach-party", d: "2027-07-24", t: "Kardamena Full Moon Party (sample)", area: "Kardamena", cat: "Music", img: "beachclub", kind: "sample", desc: "DJ sets on the beach under the full moon. Sample listing.", tk: true, price: 20 },
  { id: "panagia-kefalos", d: "2027-08-15", t: "Feast of the Assumption (Panagia)", area: "Kefalos & Antimachia", cat: "Tradition", img: "kefalos", kind: "tradition", desc: "The biggest summer panigyri: church service, then music, dancing and food late into the night.", tk: false },
  { id: "wine-harvest", d: "2027-09-11", t: "Grape Harvest Evening (sample)", area: "Pyli", cat: "Food", img: "food_meze", kind: "sample", desc: "Winery open evening with tastings and meze. Sample listing.", tk: true, price: 30 },
  { id: "ochi-day", d: "2027-10-28", t: "Ochi Day Parade", area: "Kos Town", cat: "Tradition", img: "kos_town", kind: "tradition", desc: "National holiday marking Greece's 'No' of 1940, with parades in town.", tk: false }
];

/* ---------------- ITINERARIES ---------------- */
const ITIN = {
  "1-day": { title: "One perfect day in Kos", sub: "Kos Town, ancient sites, a swim and the Zia sunset", days: [
    { name: "Day 1 · Kos Town & Zia", stops: [
      ["08:30", "asklepieion", "Beat the heat at the Asklepieion", "Arrive at opening, climb the three terraces and look across to Turkey.", "15 min by bike"],
      ["10:30", "ancient-agora", "Ancient Agora & old town", "Wander the columns of the Stoa and the lanes around Ifestou Street.", "5 min walk"],
      ["11:30", "hippocrates-plane-tree", "Plane Tree of Hippocrates", "Coffee in the square, then into the castle.", "2 min walk"],
      ["12:00", "neratzia-castle", "Neratzia Castle", "Walk the Knights' walls above the harbour.", "5 min walk"],
      ["13:30", "agora-meze-house", "Long meze lunch", "Order krasotyri and pitaridia, the island's own dishes.", "10 min by bike"],
      ["15:30", "lambi-beach", "Swim at Lambi", "Ride the flat seafront bike path to the town beach.", "25 min drive"],
      ["19:30", "zia-sunset-terrace", "Sunset dinner in Zia", "Get there an hour before sunset for a railing table.", ""] ] } ] },
  "3-days": { title: "Three days, the whole island", sub: "Town, the north coast villages and the south beaches", days: [
    { name: "Day 1 · Kos Town", stops: [
      ["09:00", "asklepieion", "Asklepieion", "The healing sanctuary of Hippocrates.", "15 min"],
      ["11:00", "casa-romana", "Casa Romana & Roman Odeon", "Mosaics, courtyards and the restored theatre.", "5 min walk"],
      ["13:00", "agora-meze-house", "Lunch in the old town", "Meze by the Ancient Agora.", "5 min walk"],
      ["17:00", "neratzia-castle", "Castle & harbour walk", "Sunset over the yachts, dinner on the harbour.", ""] ] },
    { name: "Day 2 · North coast & mountains", stops: [
      ["09:30", "alykes-salt-lake", "Alykes Salt Lake", "Flamingos in winter, quiet walks in summer.", "5 min"],
      ["10:30", "tigaki-beach", "Swim at Tigaki", "Shallow, sandy, best before the afternoon wind.", "15 min"],
      ["15:00", "old-pyli-castle", "Old Pyli Castle", "Short, steep climb to Byzantine ruins.", "15 min"],
      ["18:30", "zia-village", "Zia sunset", "The island's classic sunset, then dinner.", ""] ] },
    { name: "Day 3 · The sheltered south", stops: [
      ["09:30", "antimachia-castle", "Antimachia Castle", "Huge, free and almost empty in the morning.", "15 min"],
      ["11:00", "paradise-beach", "Paradise Beach", "Swim through the volcanic bubbles.", "5 min"],
      ["16:00", "agios-stefanos-beach", "Agios Stefanos", "Basilica ruins and a swim to Kastri.", "10 min"],
      ["19:30", "kefalos-bay-kitchen", "Dinner in Kamari", "Fish and Dodecanese wine facing Kastri.", ""] ] } ] },
  "7-days": { title: "A week in Kos with island hopping", sub: "Everything in the 3-day plan, plus volcano, three islands and hot springs", days: [
    { name: "Day 1 · Kos Town", stops: [["09:00", "asklepieion", "Asklepieion", "Start with the island's greatest ancient site.", "15 min"], ["12:00", "ancient-agora", "Old town & Agora", "Lunch in the lanes.", "5 min"], ["18:00", "neratzia-castle", "Harbour evening", "Castle walls and harbour dinner.", ""]] },
    { name: "Day 2 · Three islands by boat", stops: [["09:30", "three-islands-cruise", "Kalymnos, Pserimos, Plati", "Full day at sea with swim stops.", ""]] },
    { name: "Day 3 · North coast", stops: [["10:00", "tigaki-beach", "Tigaki", "Beach morning.", "10 min"], ["15:00", "old-pyli-castle", "Old Pyli", "Castle walk.", "15 min"], ["18:30", "zia-village", "Zia sunset", "Dinner with a view.", ""]] },
    { name: "Day 4 · Nisyros volcano", stops: [["09:00", "nisyros-volcano-trip", "Into the crater", "Boat from Kardamena, walk into Stefanos crater.", ""]] },
    { name: "Day 5 · South beaches", stops: [["09:30", "antimachia-castle", "Antimachia Castle", "Morning visit.", "15 min"], ["11:00", "paradise-beach", "Paradise Beach", "Bubbles and sand.", "10 min"], ["17:00", "agios-stefanos-beach", "Agios Stefanos", "Late swim and photos.", ""]] },
    { name: "Day 6 · Wild west", stops: [["10:00", "plaka-forest", "Plaka Forest", "Peacocks in the pines.", "25 min"], ["12:00", "agios-theologos-beach", "Agios Theologos", "Waves and a long lunch.", ""]] },
    { name: "Day 7 · Hot springs & slow day", stops: [["07:30", "therma-beach", "Therma at sunrise", "Hot spring pool in the sea before the crowds.", "15 min"], ["11:00", "psalidi-beach", "Psalidi", "Clear water, lazy afternoon.", "10 min"], ["20:00", "blue-anchor-seafood", "Farewell dinner", "Grilled fish on the harbour.", ""]] } ] }
};

/* ---------------- BLOG ---------------- */
const POSTS = [
  { id: "kos-beaches-by-wind", t: "Kos beaches by wind: how to pick the right beach every day", cat: "Beaches", img: "paradise", min: 8, d: "2026-11-28", ex: "The one thing locals check before choosing a beach is the wind. Here is how the meltemi works and where to swim on each kind of day.", flagship: true },
  { id: "kos-town-24-hours", t: "24 hours in Kos Town: an hour-by-hour plan", cat: "Itineraries", img: "kos_harbour", min: 5, d: "2026-11-20", ex: "Ancient sites before the heat, a long meze lunch, a bike ride to the beach and dinner on the harbour." },
  { id: "nisyros-volcano-day-trip", t: "Is the Nisyros volcano day trip worth it?", cat: "Day trips", img: "nisyros", min: 4, d: "2026-11-12", ex: "What the day looks like, what to bring, and why you should walk down into the crater." },
  { id: "kos-with-kids", t: "Kos with kids: 10 easy wins for families", cat: "Family", img: "tigaki", min: 5, d: "2026-11-05", ex: "Shallow beaches, peacocks in the forest, flat bike paths and early dinners: Kos is made for families." },
  { id: "getting-around-kos", t: "Getting around Kos: bus, bike, car or scooter?", cat: "Practical", img: "bike", min: 4, d: "2026-10-29", ex: "The island is 45 km long. Here is what each way of getting around costs you in time and money." },
  { id: "what-to-eat-in-kos", t: "Eat like a Koan: 8 local dishes to look for", cat: "Food", img: "food_meze", min: 4, d: "2026-10-21", ex: "Wine-cured krasotyri, handmade pitaridia, lakani in a clay pot and a cinnamon drink called kanelada." }
];

module.exports = { AREAS, P, EVENTS, ITIN, POSTS };
