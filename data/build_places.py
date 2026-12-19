#!/usr/bin/env python3
"""Builds places.js from videos.txt and the PLACES table below.

Edit the table (one row per pin), then run:  python3 data/build_places.py
Columns: name, town, state, lat, lng, hours, tags, website ('' if none), blurb, video ids
"""
import json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
SHORTS = {  # YouTube Shorts are not on the Videos tab, so they are listed here
    'VvpmreKFgsg': 'Mall of America Photo Scavenger Hunt',
    'W4mZ-O7cWyk': 'The most high tech Escape room in Wisconsin Dells Escape - Escapology',
    'baIT8nfEF84': 'Wisconsin Dells at Night An Enchanting Laser Light Story!',
}
EXTRA = {  # found on YouTube but not on the Videos tab
    'k5glF_Z0X0c': 'Wisconsin Ford museum preview',
    'Iy8hZ2HdoQA': 'Amazing art in Wisconsin: Eau Claire Sculpture Tour',
}

P = [
 # ---------------- Wisconsin Dells area ----------------
 ('Wisconsin Dells', 'Wisconsin Dells', 'Wisconsin', 43.6275, -89.771, 8, 'outdoors water family quirky indoor food free', 'https://www.wisdells.com',
  'Our most-filmed spot: waterparks, hidden hikes, boat tours, food, candy and new attractions every year.',
  'ys5qyt0bdUY 9dtPSLLRBmc BZ6b_qtxxpY E2yNv4XNLRc 14ot5jAhIKk snMubd6cuq0 7g26zxa8Qic z7Wtky2yDPY BiwQ_iRTelo eso-6Rt5apw g6oOMrWx1Nw ad-PbXg2rVE 6uO32yPqUkM NPDVvqsEKtk qK06Y3qu600 SaDoZZ6tucg W4mZ-O7cWyk baIT8nfEF84'),
 ('Kalahari Resort', 'Wisconsin Dells', 'Wisconsin', 43.6058, -89.7905, 6, 'water family indoor food quirky splurge', 'https://www.kalahariresorts.com/wisconsin/',
  'Indoor waterpark, new Aquadome slides, Tom Foolery and the food.',
  'OtZczEnRW-c BYT87QOa7vo t-oKlaMuyXM d0jBm9hX4mQ 3xdkQf2RP0g'),
 ('Wilderness Resort', 'Wisconsin Dells', 'Wisconsin', 43.6005, -89.8068, 6, 'water family indoor splurge', 'https://www.wildernessresort.com',
  'The full guide and what changed in the latest updates.', 'a_hqX5pjqHw 3DYA5-2PP7o'),
 ("Noah's Ark Waterpark", 'Wisconsin Dells', 'Wisconsin', 43.6165, -89.7855, 6, 'water family quirky splurge', 'https://www.noahsarkwaterpark.com/',
  'Neon Nights, the after-dark glow party at America\'s largest outdoor waterpark.', 'HI_9t9HbgjI'),
 ('Mt. Olympus Water and Theme Park', 'Wisconsin Dells', 'Wisconsin', 43.5963, -89.7907, 6, 'water family quirky splurge', 'https://www.mtolympuspark.com/',
  'The tallest waterslide in America, plus our tips, tricks and whether the deal is too good to be true.', '6TY4mxSGHbU M7mJURg_SDY'),
 ('Dells resorts and unique stays', 'Wisconsin Dells', 'Wisconsin', 43.635, -89.76, 4, 'quirky family indoor splurge', '',
  'Treehouses, a fantasy-style resort, Chula Vista and a hotel unlike anything else.', 'yYkWIErGMBM V7dJCtlQkE0 3QbXoQh2VUU p-y15W_-1DQ'),
 ('Dells attractions after dark and indoors', 'Wisconsin Dells', 'Wisconsin', 43.612, -89.775, 4, 'quirky family indoor', '',
  'Wizard Quest, Aquavia Lumina, Tommy Bartlett Exploratory, Nights of Lights and Timbavati wildlife park.',
  'WyZq7SKu7lw NjRaVUkm7tE -8cD1t43Zcw ruR_ef6y7_A rqoTbI2yZvY wqDpyL2SCXg'),
 ('Dells supper clubs and Dawn Manor', 'Lake Delton', 'Wisconsin', 43.585, -89.80, 3, 'food history', '',
  "Classic supper clubs like Ishnala and Del-Bar, the new waterfront Daylene's, and a restored historic restaurant.", 'a2PgjB7Vm8s cj3SI4G-Qlg 8dAQJ6lWAsw'),
 ('Pewits Nest and Mid-Continent Railroad', 'Baraboo area', 'Wisconsin', 43.43, -89.80, 4, 'outdoors history family', '',
  'A hidden gorge and a vintage steam railroad near the Dells.', 'VeP2DyAmhbc'),
 ('Seth Peterson Cottage', 'Lake Delton', 'Wisconsin', 43.567, -89.85, 2, 'history art', 'https://www.sethpeterson.org',
  'A tiny Frank Lloyd Wright cottage you can tour, and even rent.', 'qfZH05UdVWw'),
 ('Circus World and Baraboo', 'Baraboo', 'Wisconsin', 43.4711, -89.7443, 4, 'history family smalltown', 'https://circusworldbaraboo.org',
  'The Ringling circus legacy and the small-town shops around it.', '2WwWRQ_JC8k ENqeEqZJwuw xxw6VNXoYLc'),
 ("Dr. Evermor's Forevertron", 'North Freedom', 'Wisconsin', 43.39, -89.77, 2, 'quirky art free', '',
  "The world's largest scrap metal sculpture.", 'G-w4Pb8zEI0'),
 # ---------------- Madison and south-central ----------------
 ('Madison', 'Madison', 'Wisconsin', 43.0747, -89.3841, 6, 'free history food art', 'https://www.visitmadison.com',
  'Must-see sights, free things to do, a downtown food tour and the Mad City model train show.',
  'qdTq6r9MJss HvOps-4XVm4 Mw-G6b8aKZM MF-YeE4pMdY 0ziuegtwvH0 eXQZykETqgs'),
 ('Epic Systems campus', 'Verona', 'Wisconsin', 42.9989, -89.564, 2, 'quirky art free', 'https://www.epic.com',
  'A whimsical, Harry Potter-themed office campus open to visitors at set times.', '0bEadVRqGj4 KEbbLxyy7dA'),
 ('National Mustard Museum', 'Middleton', 'Wisconsin', 43.0972, -89.5043, 2, 'quirky free smalltown', 'https://mustardmuseum.com',
  'Thousands of mustards and a fun small town to explore.', '7i0AMt4e8Ko'),
 ('Taliesin', 'Spring Green', 'Wisconsin', 43.141, -90.07, 3, 'history art', 'https://www.taliesinpreservation.org',
  "Frank Lloyd Wright's own home and studio.", '6QV_rP7xuoo'),
 ('House on the Rock', 'Spring Green', 'Wisconsin', 43.0925, -90.134, 4, 'quirky indoor history', 'https://www.thehouseontherock.com',
  'Wacky collections, especially at Christmas.', 'ev4AH2t1CyA'),
 ('Dodgeville', 'Dodgeville', 'Wisconsin', 42.9603, -90.13, 4, 'quirky smalltown', '',
  'The wonderful and the wacky.', 'RquwUM71K-4'),
 ('Cave of the Mounds', 'Blue Mounds', 'Wisconsin', 43.016, -89.815, 2, 'outdoors family indoor', 'https://caveofthemounds.com',
  'Underground Wisconsin.', 'XUdnr1AtrWA'),
 ('Mount Horeb trolls', 'Mount Horeb', 'Wisconsin', 43.0086, -89.7385, 2, 'quirky free smalltown', '',
  'The strange story of Troll Town.', 'oQcevPS4fK4'),
 ('Stoughton', 'Stoughton', 'Wisconsin', 42.9169, -89.2179, 3, 'history smalltown food', '',
  'Syttende Mai and Norwegian culture.', 'zRQfqWyphFc'),
 ('Fort Atkinson', 'Fort Atkinson', 'Wisconsin', 42.9289, -88.8371, 3, 'history smalltown', '',
  'A small town full of history and charm.', 'tuXa5Qdzng4'),
 ('Janesville Rotary Gardens', 'Janesville', 'Wisconsin', 42.668, -89.04, 2, 'outdoors art free', 'https://www.rotarybotanicalgardens.org',
  'Gardens in summer and a beautiful Christmas light walk.', 'FxELsuWVLH4 Ce-rApsoCbI'),
 ('Watertown', 'Watertown', 'Wisconsin', 43.1947, -88.7290, 3, 'smalltown history', '', 'Finding the fun in a small town.', 'jH5oGcmnNf8'),
 ('Beaver Dam', 'Beaver Dam', 'Wisconsin', 43.4578, -88.8373, 3, 'smalltown history free', '',
  'Fun, free activities and Dodge County fall fun.', 'ASCYPIXSLac 7XPNz0AxbZE'),
 ('Horicon Marsh', 'Horicon', 'Wisconsin', 43.45, -88.63, 3, 'outdoors free food', '', 'Bird watching, bees and cheese.', 'Huf3OFajfFA'),
 # ---------------- Lake Geneva and the southeast ----------------
 ('Lake Geneva', 'Lake Geneva', 'Wisconsin', 42.5917, -88.4334, 5, 'water history quirky family', 'https://www.visitlakegeneva.com',
  'Winterfest snow sculpting, the giant balloon build, the Santa Cruise, Black Point mansion and a drive-through safari.',
  '9Lj7Pa2pd5s HfeAco0UaI0 qS8Rom6Yz_Q LeIz_NtJLRY CIKFyzkykcc DdIe-wL8eUM gm4hmmvCVpM U0cxJGmqayI Xhq6Trutra8'),
 ('Yerkes Observatory', 'Williams Bay', 'Wisconsin', 42.5703, -88.5562, 2, 'history quirky', 'https://yerkesobservatory.org',
  'The Great Refractor, the telescope that changed the world.', 'cQbVdVDvvzU'),
 ('Delavan', 'Delavan', 'Wisconsin', 42.6331, -88.6437, 2, 'history', '', 'A classic car show.', 'CoZJ-dmQo4U'),
 ('East Troy Railway', 'East Troy', 'Wisconsin', 42.7853, -88.4051, 2, 'history family', 'https://easttroyrr.org',
  'Historic streetcars and interurbans.', '_zrndgeIj0Q'),
 ('Mukwonago and the Hollow at Phantom Lake', 'Mukwonago', 'Wisconsin', 42.8667, -88.3334, 3, 'smalltown family quirky food', '',
  'Small-town shops and Christmas charm, plus a pumpkin trail like no other.', 'w8luk4O181g 4WUo5xaIYuU tpsrPGNcJ-g wz4eVCnGq94 8neVGpt254w'),
 ('Old World Wisconsin', 'Eagle', 'Wisconsin', 42.8747, -88.4876, 3, 'history family', 'https://oldworldwisconsin.wisconsinhistory.org',
  'Santa, Krampus and a 19th-century Christmas.', 'qXE2QL8mP_o'),
 ('Palmyra Fly-In', 'Palmyra', 'Wisconsin', 42.8778, -88.5859, 2, 'history', '', 'Vintage planes.', 'yuhcz8bZF_4'),
 ('Milwaukee', 'Milwaukee', 'Wisconsin', 43.0389, -87.9065, 6, 'food history indoor art', 'https://www.visitmilwaukee.org',
  'The travel guide, hidden food gems, the SafeHouse, the Domes, Harley-Davidson Museum, Enchant, SnowGlobe and big shows.',
  'hfk09UvIkBM ASq8MG5FkUw TqoQthkouhY YCZKbVJT6K0 HWkwKbGobjY rPA5rl5p_Zg L5gHdp8e5kY Ikp0qfgYxCc SSkfe_zDT0I'),
 ('Trainfest', 'West Allis', 'Wisconsin', 43.0167, -88.0070, 3, 'family indoor quirky', '', 'Incredible model railroad layouts.', 'jcLzt6o45PA YX0FlOJn_qk'),
 ('Milwaukee Lionel Railroad Club', 'New Berlin', 'Wisconsin', 42.985, -88.079, 2, 'quirky family indoor history', 'https://milw-lrrc.org',
  "The world's oldest Lionel club and its huge O scale layout.", 'vo-mYhRpBLA'),
 ('Holy Hill and Fox & Hounds', 'Hubertus', 'Wisconsin', 43.2447, -88.3285, 3, 'history art food', '',
  'A hilltop basilica, sculpture, and Christmas at an iconic supper club.', 'r-7wA_cCOZc p92h3_gLtT8'),
 ('Cedarburg', 'Cedarburg', 'Wisconsin', 43.2967, -87.9876, 3, 'smalltown shopping history', '', 'Historic downtown shops and parks.', 'vvbJNyfnixM'),
 ('West Bend', 'West Bend', 'Wisconsin', 43.425, -88.183, 4, 'art family food smalltown shopping', '',
  'Small-town art, shops, museums and a wild zoo.', 'EQgc01n7he0'),
 ('Wisconsin Automotive Museum', 'Hartford', 'Wisconsin', 43.3178, -88.3790, 2, 'history indoor', '',
  "Vintage cars everywhere in Wisconsin's largest automobile museum.", 'X8ccpLJMA0o'),
 ('Racine', 'Racine', 'Wisconsin', 42.7261, -87.7829, 3, 'food history art', '',
  'Kringle tasting and a Frank Lloyd Wright Wingspread tour.', 'vOttLMFk7kU fSSZasqjt98'),
 ('Kenosha', 'Kenosha', 'Wisconsin', 42.5847, -87.8212, 3, 'water outdoors free', '',
  'A harbor town, plus the kite festival.', 'qX6zA-S-L7s UV8H7GFzz2Y'),
 # ---------------- East and northeast Wisconsin ----------------
 ('Sheboygan and Kohler', 'Sheboygan', 'Wisconsin', 43.7508, -87.7145, 4, 'water art food', '',
  'One of the best day trips, and the Kohler art museums.', 'ZlDvhVxsdvY stU84w7S3P4'),
 ('EAA Aviation Museum', 'Oshkosh', 'Wisconsin', 43.985, -88.578, 3, 'history family indoor art food', 'https://www.eaa.org/eaa-museum',
  'Hands-on aviation fun, outdoor art and sweet treats.', '6i9XKnuf3sY'),
 ('Green Bay', 'Green Bay', 'Wisconsin', 44.5133, -88.0133, 5, 'history food family indoor', '',
  'The Packers experience, Titletown eats, the National Railroad Museum and the Automobile Gallery.',
  'OqsiqxsheBw 93S9EwalGZE jngv2JFzVOM lTuyzLSlZ6E szdpbMZR18s'),
 ('Door County', 'Fish Creek', 'Wisconsin', 45.1286, -87.2443, 8, 'outdoors water food free smalltown shopping', 'https://www.doorcounty.com',
  'Five state parks, the food, free things to do and winter fun.',
  'twXb0SHY7y8 Z8n1m26Mc_Y IXmnoxZjfdk Ln-pB0CkUsc BOd2fTIfPXY uycuHz1QF5o sAsuELQSJpw'),
 ('Washington Island', 'Washington Island', 'Wisconsin', 45.385, -86.9, 6, 'outdoors water smalltown', '',
  "Door County's magical island.", 'BsdnRVN8R5E'),
 ('Shawano', 'Shawano', 'Wisconsin', 44.7822, -88.6090, 3, 'smalltown outdoors', '', 'What most visitors miss.', 'GmFlWaF2lbU'),
 # ---------------- Central and north Wisconsin ----------------
 ('Stevens Point', 'Stevens Point', 'Wisconsin', 44.5236, -89.5746, 3, 'food smalltown', '', 'Potatoes, pints and Pointers.', 'rbkplbrgeuA'),
 ('Jurustic Park', 'Marshfield', 'Wisconsin', 44.70, -89.95, 2, 'quirky art free', '', 'A hidden gem of metal creatures.', '6_LOjoJ2JP4'),
 ('Rhinelander', 'Rhinelander', 'Wisconsin', 45.6366, -89.4121, 3, 'quirky smalltown outdoors', '', 'The town of the mythical Hodag.', 'TWaEbbxzCDk'),
 ('Snowmobile Hall of Fame', 'St. Germain', 'Wisconsin', 45.914, -89.49, 2, 'history quirky', '', 'An epic collection of vintage and racing sleds.', 'JUmW87rwdW4'),
 ('Cranfest', 'Warrens', 'Wisconsin', 44.1317, -90.4996, 4, 'food smalltown shopping', '', "The world's largest cranberry festival.", 'amXIVTKaDKc'),
 ('Black River Falls', 'Black River Falls', 'Wisconsin', 44.2947, -90.8515, 4, 'outdoors', '', 'UTVing and outdoor fun.', '0Jrhclvvp_Q'),
 ('American Birkebeiner', 'Hayward', 'Wisconsin', 46.013, -91.4846, 4, 'outdoors', '', "North America's biggest ski race.", 'gAvmMtlbbbk'),
 ('Canoe Bay', 'Chetek', 'Wisconsin', 45.3142, -91.6510, 8, 'outdoors water splurge', '', "Possibly Wisconsin's most romantic getaway.", 'JQl6igfwoh8'),
 # ---------------- West Wisconsin and Great River Road ----------------
 ('Eau Claire', 'Eau Claire', 'Wisconsin', 44.8113, -91.4985, 3, 'art free outdoors', 'https://www.sculpturetour.org',
  'A downtown art scene and the sculpture tour.', 'Iy8hZ2HdoQA QFp3XarEJ20'),
 ('Menomonie', 'Menomonie', 'Wisconsin', 44.8755, -91.9193, 3, 'art history smalltown', '', 'Art and history in a small town.', 'rHa-8O2l9kg'),
 ("Elmer's Auto & Toy Museum", 'Fountain City', 'Wisconsin', 44.13, -91.71, 3, 'history quirky', '',
  'The largest pedal car collection and rare classic cars.', 'iZiSgTBtclY yGN2wIzXZaY 19DOguqhYFQ'),
 ('La Crosse', 'La Crosse', 'Wisconsin', 43.8014, -91.2396, 5, 'food outdoors history', 'https://www.explorelacrosse.com',
  '11 things to do, a downtown food tour, hidden gems and the Wisconsin Ford Museum.',
  'QenGXJVP4Vo kzlNMQCxnK8 mGmjoqri_Yc X8yy8wP4ojw k5glF_Z0X0c'),
 ('Sparta and the Elroy-Sparta Trail', 'Sparta', 'Wisconsin', 43.9441, -90.8129, 4, 'outdoors quirky history', '',
  'Bike trail tunnels, the FAST fiberglass graveyard and the Deke Slayton museum.', 'esbinP8u_1U kZkxMefjLhQ'),
 ('Kickapoo Valley', 'Westby', 'Wisconsin', 43.6569, -90.8540, 4, 'outdoors smalltown food', '', 'Westby, Elroy and Cashton.', 'SFPd5JRGwYk'),
 ("Wisconsin's Great River Road", 'Alma', 'Wisconsin', 44.32, -91.91, 6, 'outdoors water food smalltown', '',
  'What to eat, see and do along the Mississippi.', 'C8wsw0loqUk'),
 ('Great River Road: southern Wisconsin', 'Cassville', 'Wisconsin', 42.714, -90.99, 5, 'outdoors water smalltown', '',
  'Hidden gems on the southern stretch.', '_3QGLhtWztM'),
 ('Madeline Island', 'La Pointe', 'Wisconsin', 46.7772, -90.7871, 6, 'outdoors water smalltown', '', 'The best things to do on the island.', '24QnRKYI2PA'),
 ('Copper Falls and Ashland murals', 'Mellen and Ashland', 'Wisconsin', 46.45, -90.75, 4, 'outdoors art free', 'https://dnr.wisconsin.gov/topic/parks/copperfalls',
  "Waterfalls and the murals of Lake Superior's southern shore.", 'sPDzRbHB6C0'),
 # ---------------- Michigan ----------------
 ('Ironwood and Copper Peak', 'Ironwood', 'Michigan', 46.4547, -90.1710, 4, 'outdoors quirky', '',
  "Factory tours, waterfalls and the world's tallest man-made ski jump.", 'LuLlEHUQIow RzzdMoplgT8'),
 ('Porcupine Mountains', 'Ontonagon', 'Michigan', 46.81, -89.67, 5, 'outdoors water', '',
  'The best of the Porkies, even without hiking.', '2v0DfZQkTHI ZzqgSz-9AWs'),
 ('Keweenaw Peninsula', 'Calumet', 'Michigan', 47.2466, -88.4540, 6, 'outdoors history quirky', '',
  'Abandoned copper mines, a Cold War radar station and the best of the Keweenaw.', 'N8LO9RaLG3Y qZrqhnNblbE -17XDm1q7rQ'),
 ('Marquette', 'Marquette', 'Michigan', 46.5436, -87.3954, 4, 'food outdoors water', '', 'Top things to eat, see and do in the U.P.', 'NjeVPiWWIgM'),
 ('Pictured Rocks', 'Munising', 'Michigan', 46.4111, -86.6479, 5, 'outdoors water', '', 'The cruise and the best of the lakeshore.', 'rYuAbxabJj4 im8XWh1IdfY'),
 ('Mackinac Island', 'Mackinac Island', 'Michigan', 45.8492, -84.6189, 6, 'outdoors history food water splurge', 'https://www.mackinacisland.org',
  'A car-free island and the iconic Grand Hotel.', 'wZttfg0zpgU 2BiZkK2kWLU'),
 ('Petoskey and Harbor Springs', 'Petoskey', 'Michigan', 45.3736, -84.9553, 5, 'water smalltown food', '', 'Road tripping the tip of the mitt.', 'FXefk3UFMVQ'),
 ('Charlevoix', 'Charlevoix', 'Michigan', 45.3181, -85.2584, 4, 'water smalltown', '', 'The best things to do in Charlevoix.', 'QiXXEH9dKTY'),
 ('Sleeping Bear Dunes and Fishtown', 'Leland', 'Michigan', 44.88, -85.98, 6, 'outdoors water', '', 'An epic Michigan coast road trip.', 'Gr_ymmQSSdQ'),
 ('Mac Woods Dune Rides', 'Mears', 'Michigan', 43.6900, -86.4870, 2, 'outdoors family quirky', '', 'The best way to explore the sand dunes.', 'h7JNlTSDTdw'),
 ('Grand Haven, Muskegon and Ludington', 'Muskegon', 'Michigan', 43.2342, -86.2484, 6, 'water outdoors', '', 'Lake Michigan Circle Tour stops.', 'c8uWxSae-ps'),
 ('Holland and Saugatuck', 'Holland', 'Michigan', 42.7875, -86.1089, 5, 'water smalltown shopping', '', "Exploring Michigan's lakeshore.", 'jLbxcXXhzbs'),
 ('Gilmore Car Museum', 'Hickory Corners', 'Michigan', 42.4383, -85.4100, 5, 'history indoor', 'https://www.gilmorecarmuseum.org',
  '400 classic cars on 90 acres, plus a hidden motorcycle museum.', 'eNJcYvbedJQ d9KtsK3eob8'),
 # ---------------- Lake Superior north shore and Ontario ----------------
 ("Minnesota's North Shore", 'Two Harbors', 'Minnesota', 47.0227, -91.6707, 6, 'outdoors water', '',
  'The 10 best things to do on the North Shore.', 'rDx9jnOFPuw'),
 ('Grand Marais', 'Grand Marais', 'Minnesota', 47.7505, -90.3343, 4, 'outdoors water smalltown', '',
  'North Shore start of day two on the Lake Superior Circle Tour.', 'I-r3HwjZN3I'),
 ('Kakabeka Falls and Thunder Bay', 'Thunder Bay', 'Ontario', 48.39, -89.4, 4, 'outdoors history', 'https://www.ontarioparks.ca/park/kakabekafalls',
  'Forts, the "Niagara of the North" and the start of the Canadian shore.', 'I-r3HwjZN3I LAcqRz0ojAs'),
 ('Wawa', 'Wawa', 'Ontario', 47.9937, -84.7739, 3, 'outdoors water smalltown', '',
  "Along the wild eastern half of Superior's Canadian shore.", 'LAcqRz0ojAs X1FX5Jv8qEk'),
 # ---------------- Minnesota ----------------
 ('Mall of America', 'Bloomington', 'Minnesota', 44.8549, -93.2422, 5, 'family indoor shopping quirky food', 'https://www.mallofamerica.com',
  'Attractions guide, food tours, a $100 food challenge and scavenger hunts.',
  '7PF-vJOMxVc _RGQKrtLe9k MdsaFN8DtsY QygMIrB_GMo xaJafbAKiYc VvpmreKFgsg'),
 ("Jim's Apple Farm candy store", 'Jordan', 'Minnesota', 44.6669, -93.6266, 2, 'food quirky family', '', "Minnesota's largest candy store.", 'LGpdwosvjZA'),
 ('Stillwater', 'Stillwater', 'Minnesota', 45.0564, -92.8060, 4, 'smalltown food history', '', 'Winter activities, what to see and eat, and the World Snow Sculpting Championship.', 'Urklvrf0RE0 NgYGIkU-8wY'),
 ('Mankato', 'Mankato', 'Minnesota', 44.1636, -93.9994, 4, 'smalltown outdoors food', '', 'A day trip guide.', 'Si0fG1o6Uh4'),
 ('New Ulm', 'New Ulm', 'Minnesota', 44.3125, -94.4605, 4, 'food history smalltown', '', 'A taste of Germany in the Midwest.', 'ZIsPndJQw-I'),
 ("Minnesota's Great River Road", 'Wabasha', 'Minnesota', 44.3836, -92.0329, 5, 'outdoors water smalltown', '', 'Hidden gems along the river.', 'EUoQbbTiEmo'),
 # ---------------- Iowa ----------------
 ('Decorah', 'Decorah', 'Iowa', 43.3033, -91.7857, 4, 'outdoors smalltown', '', "Iowa's most beautiful small town.", 'WqWYwPr7yJ4'),
 ('Dubuque', 'Dubuque', 'Iowa', 42.5006, -90.6646, 5, 'history water food', '', "Iowa's oldest city.", 'pxbeAblu4Dg'),
 ('Dyersville', 'Dyersville', 'Iowa', 42.4844, -91.1229, 3, 'history quirky family', '', 'The Field of Dreams and more.', 'TyClHqK7TLA'),
 ('Maquoketa Caves', 'Maquoketa', 'Iowa', 42.1170, -90.7740, 3, 'outdoors family free', '', "Iowa's most unique state park.", '4mTVpFyZpFM'),
 ('Quad Cities', 'Davenport', 'Iowa', 41.5236, -90.5776, 5, 'food water history', '', 'What to do, see and eat.', 'Kk7h9t6sDHY'),
 ('Iowa 80 Truck Stop', 'Walcott', 'Iowa', 41.5847, -90.7726, 2, 'quirky food free', 'https://iowa80truckstop.com', "The world's largest truck stop.", 'P4seO-2_cdE'),
 ('Amana Colonies', 'Amana', 'Iowa', 41.8008, -91.871, 5, 'history food smalltown shopping', 'https://amanacolonies.com',
  'Historic villages with handmade crafts and hearty local food.', '7VDHwYCuMr8'),
 ('Antique Car Museum of Iowa', 'Coralville', 'Iowa', 41.676, -91.58, 2, 'history indoor', '', 'Where classic car history comes alive.', '8VfXgy35dak'),
 ('Des Moines', 'Des Moines', 'Iowa', 41.5868, -93.625, 5, 'quirky food art', '', 'Unique things to do.', 'MOXw6o7twDM'),
 ('Pella', 'Pella', 'Iowa', 41.4080, -92.9163, 4, 'history smalltown food', '', 'Dutch heritage at Tulip Time.', 'hMOc7z8xzvA'),
 # ---------------- Illinois and Indiana ----------------
 ('Galena', 'Galena', 'Illinois', 42.4167, -90.4290, 5, 'history food smalltown free shopping', '', 'Where to eat, free attractions and hidden gems.', 'uZEPsFSy2QE YUkQu_SfYbk QZx85gW7ls0'),
 ("Illinois' Great River Road", 'Fulton', 'Illinois', 41.8673, -90.1596, 4, 'outdoors water smalltown', '', 'Hidden gems from Fulton to Savannah.', '5X-_vAuIWIM'),
 ('Rockford', 'Rockford', 'Illinois', 42.2711, -89.094, 4, 'history art quirky', '', 'Sock monkeys, Frank Lloyd Wright and the Laurent House.', 'ZS4iF5TTF1c ZqM6iYyFoO8'),
 ('Historic Auto Attractions', 'Roscoe', 'Illinois', 42.4128, -89.0090, 3, 'history quirky indoor', '', 'The incredible car museum you never knew existed.', 'V1GjA_Fv9RM'),
 ('Volo Auto Museum', 'Volo', 'Illinois', 42.3254, -88.1676, 4, 'history quirky indoor family', 'https://www.volocars.com',
  'Classic cars, movie and TV cars, vintage RVs and pedal cars.', 'YPfAZgZF7CE jXeBRk3QyNY YL893c0cffI'),
 ('Starved Rock State Park', 'Oglesby', 'Illinois', 41.3203, -88.9940, 4, 'outdoors free', '', "Illinois' top parks, plus Garden of the Gods.", 'sFioftb3QMA'),
 ('South Bend', 'South Bend', 'Indiana', 41.6764, -86.2520, 4, 'history indoor', '', 'The National Studebaker Museum and a Notre Dame campus tour.', 'z7wjA5noKnE 8iQXtose3F4'),
 # ---------------- South Dakota ----------------
 ('Sioux Falls', 'Sioux Falls', 'South Dakota', 43.5446, -96.7311, 3, 'outdoors free', '', 'The stop to make before Mount Rushmore.', '91zOgf7Vrv4'),
 ('Wall Drug', 'Wall', 'South Dakota', 43.9925, -102.2413, 2, 'quirky food shopping', '', 'We followed the signs for 300 miles.', 'bc0MfcbLeQM'),
 ('Badlands National Park', 'Interior', 'South Dakota', 43.75, -101.95, 6, 'outdoors', '', 'A one-day itinerary.', 'rPyikoQiies'),
 ('Rapid City', 'Rapid City', 'South Dakota', 44.0805, -103.2310, 4, 'food history art', '', 'More than just Mount Rushmore.', 'RdVbzJmq5Es'),
 ('Mount Rushmore', 'Keystone', 'South Dakota', 43.8791, -103.4591, 3, 'history outdoors', '', 'What you need to know before you go.', '9OMGOJWrZXU'),
 ('Custer State Park', 'Custer', 'South Dakota', 43.7360, -103.42, 6, 'outdoors', '', "7 things you can't miss.", 'M3OLbWQHHt8'),
 ('Wind Cave National Park', 'Hot Springs', 'South Dakota', 43.5560, -103.4780, 3, 'outdoors', '', 'The full cave tour experience.', '5WGsADjIaWw'),
 ('Hot Springs', 'Hot Springs', 'South Dakota', 43.4316, -103.4744, 4, 'water smalltown', '', "The road trip stop you've never heard of.", 'dgHCGncb4lk'),
 # ---------------- Further afield (listed, not pinned on the Midwest map) ----------------
 ('National Corvette Museum', 'Bowling Green', 'Kentucky', 36.9933, -86.4430, 3, 'history indoor', 'https://www.corvettemuseum.org', 'A sports car lover\'s dream.', '9Z7gWqJFlpk'),
 ('Cumberland Falls', 'Corbin', 'Kentucky', 36.8387, -84.3450, 4, 'outdoors', '', 'Eagle Falls and the birthplace of KFC.', 's4ACaUJTaj8'),
 ('Ocoee', 'Ocoee', 'Tennessee', 35.10, -84.60, 6, 'outdoors water', '', 'Canoeing, hiking and waterfalls.', 'QNxDhksnyCA'),
 ('Jacksonville', 'Jacksonville', 'Florida', 30.3322, -81.6557, 6, 'food water shopping', '', 'What to see, do and eat, with a local.', 'q8xPtI6iz7g aNwMBtc9_I4 ktXJqPcUnpI'),
 ('Ichetucknee Springs', 'Fort White', 'Florida', 29.98, -82.76, 4, 'outdoors water', '', "North Florida's must-see.", 'F5RfJ_SgRHM'),
 ('St. Augustine', 'St. Augustine', 'Florida', 29.8946, -81.3145, 4, 'history', '', 'Tips for the Nights of Lights.', 'QblXI4oMGaI'),
 ('Golden Isles', 'Jekyll Island', 'Georgia', 31.07, -81.42, 6, 'water outdoors', '', 'Island hopping Jekyll and St. Simons.', 'PlC6tWaHSH4'),
]

# Added from the Google Takeout recording locations and descriptions (12/10).
P += [
 ('Montello and the Historic Dodge House', 'Montello', 'Wisconsin', 43.7914, -89.3198, 4, 'smalltown history shopping food outdoors', 'https://historicdodgehouse.com/',
  'Stay in an 1893 house, watch a private movie in the historic theater, then find candy, antiques and the granite quarry falls.', 'mGnPe0uZHZU ycfvqthgwU4'),
 ('Corn Palace and I-90 stops', 'Mitchell', 'South Dakota', 43.7094, -98.0298, 3, 'quirky history free art', 'https://cornpalace.com/',
  "The Corn Palace, the Dignity statue and Al's Oasis: the stops most people drive right past.", 'T6BrAA1VUrk'),
 ('Winona and the Alexander Mansion', 'Winona', 'Minnesota', 44.0554, -91.6664, 4, 'history smalltown', 'https://www.alexandermansionbb.com/',
  'An Amtrak Borealis train trip to a hidden-gem bed and breakfast.', 'AADWIQX7_O0'),
 ('Country Christmas', 'Pewaukee', 'Wisconsin', 43.0542, -88.2169, 2, 'family', 'https://www.thecountrychristmas.com/',
  "Wisconsin's longest-running drive-through Christmas light display.", 'Qfrg4MtZyTk E6T4JN23__M'),
 ('LARK Toys', 'Kellogg', 'Minnesota', 44.3086, -91.9957, 2, 'quirky shopping family food', 'https://www.larktoys.com/',
  'A hand-carved carousel, vintage toys, candy and fudge.', 'cycWRgRq4HU'),
 ('Annunciation Greek Orthodox Church', 'Wauwatosa', 'Wisconsin', 43.0495, -88.0076, 1.5, 'history art', 'https://www.annunciationwi.org/',
  "One of Frank Lloyd Wright's most unusual buildings.", 'raw2FBAE2Wc'),
 ('Top of the Lake Snowmobile Museum', 'Naubinway', 'Michigan', 46.0925, -85.4476, 1.5, 'history quirky indoor', 'https://www.snowmobilemuseum.com/',
  'Rare and vintage snowmobiles with an expert guide.', 'gDrf9wYcEF4'),
 ('Paine Art Center and Gardens', 'Oshkosh', 'Wisconsin', 44.0247, -88.5426, 2, 'art history indoor', 'https://www.thepaine.org/',
  'Nutcracker in the Castle, a holiday storybook inside a historic mansion.', 'bYsyV3cwv84'),
 ('Warbirds and Classics over the Midwest', 'Fond du Lac', 'Wisconsin', 43.773, -88.4471, 3, 'quirky family outdoors', 'https://midwestwarbirds.com/',
  'Giant-scale radio-controlled warbirds in the air.', 'MiqRmm3piME'),
 ('St. Ignace and the eastern U.P.', 'St. Ignace', 'Michigan', 45.8756, -84.7323, 6, 'outdoors quirky smalltown', 'https://www.castlerockmi.com/',
  'Castle Rock, a troll statue, Palms Book State Park and the Fayette ghost town.', 'DmbWxT9b1XA'),
 ('Waukesha toy swap meet', 'Waukesha', 'Wisconsin', 43.0108, -88.2292, 2, 'quirky shopping indoor', '',
  "Vintage Hot Wheels and rare finds at a collectors' swap meet.", 'IXNgYXooJ_Y'),
 ("Sam's Christmas Village", 'Somerset', 'Wisconsin', 45.1244, -92.6735, 2, 'family outdoors', 'https://samschristmasvillage.com/',
  'A big Christmas light display out in the woods, and more.', 'a88MwRNmlZI'),
 ('Timberland Hills Orchard', 'Frederic', 'Wisconsin', 45.6591, -92.4671, 3, 'outdoors food family', 'https://www.timberlandhillsorchard.com/',
  'Apple picking, cider making and fall fun.', 'MhejYFWwpP8'),
 ('Tichigan Lions car show', 'Big Bend', 'Wisconsin', 42.8864, -88.2088, 3, 'quirky family outdoors', 'https://www.lionscharitycarshow.com/',
  "Wisconsin's largest one-day car show.", 'nKNerSA32Z0'),
 ('All-Ford car show', 'Brookfield', 'Wisconsin', 43.0609, -88.1261, 2, 'quirky outdoors', '',
  'Thunderbirds, Mustangs and Model As from every decade.', 'gwd2nxhz5HI'),
 ('Toy Train Barn', 'Argyle', 'Wisconsin', 42.7011, -89.8671, 2, 'quirky family indoor', '',
  'Huge model railroad layouts with clever animations.', 'FIGepWpTIFs'),
 ('Columbus Antique Mall', 'Columbus', 'Wisconsin', 43.338, -89.0154, 4, 'shopping indoor history', 'https://columbusantiquemall.wixsite.com/columbusantiquemall',
  "Wisconsin's largest antique mall: three floors that take all day.", 'NXGCMNgwcIM'),
]
# More videos for places already in the table.
ADD = {'Volo Auto Museum': 'MvbIjN7uNFk JwPLRe4XFNA', 'Sheboygan and Kohler': 'JvokRv-PKuw', 'Madison': 'bXfMEv59nV4',
       'Milwaukee': '2yqqm7qgC3Q', 'Custer State Park': '6fvvx_AUoUs', 'Trainfest': 'mAXLY5EfB9o'}
P = [row[:9] + (row[9] + (' ' + ADD[row[0]] if row[0] in ADD else ''),) for row in P]
assert all(k in [r[0] for r in P] for k in ADD)

def main():
    titles = dict(SHORTS)
    titles.update(EXTRA)
    # videos.txt is in the channel's order, newest first; n = 0 is the newest upload (used to sort "newest first").
    order = {}
    for line in open(os.path.join(HERE, 'videos.txt'), encoding='utf-8'):
        if '|' in line:
            vid, t = line.rstrip('\n').split('|', 1)
            titles[vid] = t
            order.setdefault(vid, len(order))
    rp = os.path.join(HERE, 'recs.json')
    recs = json.load(open(rp, encoding='utf-8')) if os.path.exists(rp) else {}
    used, out = set(), []
    for name, town, state, lat, lng, hours, tags, site, blurb, ids in P:
        vids = []
        for i in ids.split():
            assert i in titles, (name, i)
            used.add(i)
            v = {'id': i, 'title': titles[i], 'n': order.get(i, 9999)}
            if i in SHORTS:
                v['short'] = True
            vids.append(v)
        p = {'name': name, 'town': town, 'state': state, 'lat': lat, 'lng': lng, 'kind': 'episode',
             'hours': hours, 'tags': tags.split(), 'blurb': blurb, 'videos': vids}
        if site:
            p['site'] = site
        # Businesses they link in these videos' descriptions (from build_recs.py), minus the place's own site.
        own = site.rstrip('/').split('//')[-1].removeprefix('www.') if site else None
        seen, spots = set(), []
        for v in vids:
            for nm, u in recs.get(v['id'], []):
                key = u.rstrip('/').split('//')[-1].removeprefix('www.')
                if key in seen or (own and key == own):
                    continue
                seen.add(key)
                spots.append([nm, u])
        if spots:
            p['spots'] = spots
        out.append(p)
    # Places inside compilation videos (from chapters and description links): see data/stops.py.
    import sys
    sys.path.insert(0, HERE)
    from stops import STOPS
    by_name = {p['name']: p for p in out}
    def secs(ts):
        n = 0
        for part in ts.split(':'):
            n = n * 60 + int(part)
        return n
    for vid, (what, tags, hours, rows) in STOPS.items():
        assert vid in titles, vid
        used.add(vid)
        for name, town, state, lat, lng, ts, at in rows:
            if at:
                assert at in by_name, (vid, at)
                p = by_name[at]
            elif name in by_name:
                p = by_name[name]
            else:
                p = {'name': name, 'town': town, 'state': state, 'lat': lat, 'lng': lng, 'kind': 'stop', 'hours': hours,
                     'tags': tags.split(), 'blurb': '', 'whats': [], 'videos': []}
                out.append(p)
                by_name[name] = p
            if p.get('kind') == 'stop' and what not in p['whats']:
                p['whats'].append(what)
                w = p['whats']; p['blurb'] = 'Featured in our ' + (w[0] if len(w) == 1 else ', '.join(w[:-1]) + ' and ' + w[-1]) + '.'
            if not any(v['id'] == vid for v in p['videos']):
                p['videos'].append({'id': vid, 'title': titles[vid], 'n': order.get(vid, 9999), 't': secs(ts),
                                    'chapter': name if at or p.get('kind') != 'stop' else None})
            for v in p['videos']:
                if v.get('chapter') is None:
                    v.pop('chapter', None)
    for p in out:
        p.pop('whats', None)
    # Hand fixes to planner tags (a stop inherits its video's tags, so a cheese factory on a road trip needs 'food').
    TAG_FIX = {
        'food': (['Nelson Cheese Factory', 'Stockholm Pie and General Store', 'National Brewery Museum and Potosi Brewery',
                  'National Mustard Museum'],
                 ['Stoughton', 'West Bend', 'Kickapoo Valley', 'Mackinac Island', 'Rapid City', 'Dubuque', 'Mankato']),
    }
    for tag, (add, drop) in TAG_FIX.items():
        for p in out:
            if p['name'] in add and tag not in p['tags']:
                p['tags'].append(tag)
            if p['name'] in drop and tag in p['tags']:
                p['tags'].remove(tag)
    # Spread the many Dells-area pins in a small ring so each one can be clicked.
    import math
    ring = [p for p in out if p['town'] in ('Wisconsin Dells', 'Lake Delton') and p['name'] != 'Wisconsin Dells']
    for k, p in enumerate(ring):
        a = 2 * math.pi * k / len(ring)
        p['lat'] = round(43.6275 + 0.10 * math.sin(a), 4)
        p['lng'] = round(-89.771 + 0.14 * math.cos(a), 4)
    HIDE = {'jl5Kt3hd4KU', 'YqcWnLjZ7dA', 'iqtbLTNNx0E'}  # series announcements and the channel trailer
    more = [{'id': i, 'title': t, 'n': order.get(i, 9999)} for i, t in titles.items() if i not in used and i not in HIDE]
    js = ('// Generated by data/build_places.py from data/videos.txt. Edit the table there and re-run it.\n'
          '// hours: about how long to spend there. tags: used by the adventure planner (see TAGS in plan.js).\n'
          'window.PLACES = ' + json.dumps(out, ensure_ascii=False, indent=1) + ';\n'
          '// Videos not tied to one spot (road trips, round-ups, events whose location is not in the title).\n'
          'window.MORE_VIDEOS = ' + json.dumps(more, ensure_ascii=False, indent=1) + ';\n')
    open(os.path.join(HERE, '..', 'places.js'), 'w', encoding='utf-8').write(js)
    print(len(out), 'places,', len(used), 'videos pinned,', len(more), 'unpinned')
    for m in more:
        print('  unpinned:', m['id'], m['title'][:80])

main()
