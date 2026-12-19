// Yearly events the LoveNesters have filmed. Each one was checked on 2026-12-18 against at least two
// sources (the event's own site plus a news or tourism listing) to confirm it ran in 2026. Events that
// could not be confirmed for 2026 were taken off: Enchant Christmas (Milwaukee) and Mt. Olympus
// Nights of Lights (Wisconsin Dells). "when" gives the usual timing plus the confirmed 2026 dates.
// months: 1 = January … 12 = December. videos: YouTube ids from places.js / data/videos.txt.
window.EVENTS = [
  { name: "Lake Geneva Winterfest and America's Snow Sculpting Invitational", town: 'Lake Geneva, WI', months: [1, 2],
    when: 'Late January into early February (Jan 28 to Feb 1 in 2026)', videos: ['HfeAco0UaI0', 'qS8Rom6Yz_Q'], site: 'https://www.visitlakegeneva.com/winterfest/' },
  { name: 'American Birkebeiner', town: 'Cable and Hayward, WI', months: [2],
    when: 'Late February (race day was Feb 21 in 2026)', videos: ['gAvmMtlbbbk'], site: 'https://www.birkie.com' },
  { name: 'Mad City Model Railroad Show', town: 'Madison, WI', months: [2],
    when: 'A late-February weekend at the Alliant Energy Center (Feb 21 and 22 in 2026)', videos: ['MF-YeE4pMdY', 'bXfMEv59nV4', '0ziuegtwvH0', 'eXQZykETqgs'], site: 'https://www.nmra-scwd.org/mad-city-model-railroad-show' },
  { name: 'Pella Tulip Time', town: 'Pella, IA', months: [5],
    when: 'Early May, Thursday to Saturday (May 7 to 9 in 2026)', videos: ['hMOc7z8xzvA'], site: 'https://www.visitpella.com/tulip_time/' },
  { name: 'Syttende Mai', town: 'Stoughton, WI', months: [5],
    when: 'The weekend closest to May 17 (May 15 to 17 in 2026)', videos: ['zRQfqWyphFc'], site: 'https://www.stoughtonwi.com' },
  { name: 'Apple picking and cider season', town: 'Wisconsin orchards', months: [9, 10],
    when: 'September and October', videos: ['MhejYFWwpP8'] },
  { name: 'Cranfest', town: 'Warrens, WI', months: [9],
    when: 'The last full weekend of September (Sept 25 to 27 in 2026)', videos: ['amXIVTKaDKc'], site: 'https://www.cranfest.com' },
  { name: 'The Hollows at Phantom Lake', town: 'Mukwonago, WI', months: [10],
    when: 'Friday to Sunday evenings in October', videos: ['tpsrPGNcJ-g', 'wz4eVCnGq94', '8neVGpt254w'], site: 'https://phantomlakeymca.org/yhe-hollow' },
  { name: 'Trainfest', town: 'Milwaukee, WI', months: [11],
    when: 'A November weekend at the Baird Center (Nov 7 and 8 in 2026)', videos: ['jcLzt6o45PA', 'YX0FlOJn_qk'], site: 'https://www.eventcreate.com/e/trainfest-2026-reg' },
  { name: 'House on the Rock at Christmas', town: 'Spring Green, WI', months: [11, 12],
    when: 'Mid-November to just after Christmas (Nov 12 to Dec 28 in 2026)', videos: ['ev4AH2t1CyA'], site: 'https://www.thehouseontherock.com/exhibits/christmas/' },
  { name: 'Festival of Trees at the National Railroad Museum', town: 'Green Bay, WI', months: [11, 12, 1],
    when: 'Mid-November to early January (Nov 19, 2026 to Jan 3, 2027)', videos: ['lTuyzLSlZ6E'], site: 'https://nationalrrmuseum.org/festival-of-trees/' },
  { name: 'Rotary Gardens Holiday Light Show', town: 'Janesville, WI', months: [11, 12, 1],
    when: 'Select nights from late November to New Year (Nov 27, 2026 to Jan 2, 2027)', videos: ['Ce-rApsoCbI'], site: 'https://rotarybotanicalgardens.org/holiday-light-show' },
  { name: 'Santa Cruise on Geneva Lake', town: 'Lake Geneva, WI', months: [11, 12],
    when: 'From the day after Thanksgiving to just after Christmas (from Nov 27 in 2026)', videos: ['LeIz_NtJLRY'], site: 'https://www.cruiselakegeneva.com/santa-cruise' },
  { name: 'Home for the Holidays at Old World Wisconsin', town: 'Eagle, WI', months: [12],
    when: 'Two December weekends (Dec 5 and 6, 12 and 13 in 2026)', videos: ['qXE2QL8mP_o'], site: 'https://oldworldwisconsin.wisconsinhistory.org/upcoming-events/home-for-the-holidays' },
  { name: 'Mukwonago Magic (formerly Midnight Magic)', town: 'Mukwonago, WI', months: [12],
    when: 'The first Saturday in December (Dec 5 in 2026)', videos: ['4WUo5xaIYuU'] }
];

// Home page "Right now" themes. Each season picks videos whose titles match its pattern.
window.SEASONS = [
  { id: 'holiday', from: [11, 15], to: [12, 17], title: 'Holiday magic is here',
    intro: 'Light shows, Christmas towns and festive supper clubs: our favorite ways to celebrate the season.',
    kicker: 'Our holiday picks are below',
    match: /christmas|holiday|santa|lights|nutcracker|krampus|snowglobe|festival of trees/i },
  { id: 'winter', from: [12, 18], to: [3, 15], title: 'Winter fun, inside and out',
    intro: 'Indoor waterparks, ice, snow and snowmobiles: our favorite ways to beat the cold.',
    kicker: 'Beat the winter blues with these',
    // newest first, 8 picks, no limit per town
    limit: 8, perTown: 99, skipIds: ['OtZczEnRW-c', 'mAXLY5EfB9o'],
    match: /winter|snow|\bice\b|\bicy\b|frozen|birkebeiner|kalahari|wilderness|aquadome|indoor water|chula vista|great wolf/i,
    skip: /christmas|holiday|santa|nutcracker|krampus|snowglobe|lights|halloween|summer|impractical joker/i },
  { id: 'spring', from: [3, 16], to: [5, 31], title: 'Spring is for getting outside',
    intro: 'Tulips, waterfalls, gardens and the first road trips of the year.',
    kicker: 'Spring road trip ideas below',
    match: /tulip|syttende|garden|waterfall|falls|state park|trail|hike|cave/i, skip: /christmas|halloween|winter|lights/i },
  { id: 'summer', from: [6, 1], to: [8, 31], title: 'Summer on the water',
    intro: 'Waterparks, lake towns, dune rides, boat tours and island getaways.',
    kicker: 'Summer getaways below',
    match: /waterpark|waterslide|slide|noah|olympus|dune|boat|cruise|lighthouse|island|lakeshore|kite|harbor/i, skip: /without|santa|christmas|winter/i },
  { id: 'fall', from: [9, 1], to: [11, 14], title: 'Fall colors and harvest fun',
    intro: 'Pumpkin trails, apple orchards, cranberry festivals and supper clubs.',
    kicker: 'Fall favorites below',
    match: /\bfall\b|pumpkin|halloween|hollow|apple|cranberr|cranfest|supper club|porcupine|keweenaw/i, skip: /christmas/i }
];
