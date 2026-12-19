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
// Home page "Seasonal Suggestions". Picks are the newest videos (by upload order) whose titles match.
// Schedule set by LoveNesters on 2026-12-18.
window.SEASONS = [
  { id: 'holiday', from: [11, 1], to: [12, 24], title: 'Holiday magic is here',
    intro: 'Light shows, Christmas towns and festive outings that are running this season.',
    kicker: 'Our holiday picks are below',
    match: /christmas|holiday|santa|lights|nutcracker|krampus|snowglobe|festival of trees/i,
    // only Christmas videos whose event or attraction was confirmed by 2+ outside sources as running this year
    // (checked 2026-12-18). Not confirmed for 2026, so left out: Nights of Lights (Dells), Enchant and SnowGlobe
    // (Milwaukee), Fox & Hounds Christmas decor.
    onlyIds: ['gm4hmmvCVpM', 'U0cxJGmqayI', 'Qfrg4MtZyTk', 'E6T4JN23__M', 'LeIz_NtJLRY', 'bYsyV3cwv84', 'lTuyzLSlZ6E',
      'a88MwRNmlZI', 'qXE2QL8mP_o', 'Ce-rApsoCbI', 'QblXI4oMGaI', 'ev4AH2t1CyA', '4WUo5xaIYuU'],
    limit: 10, perTown: 99 },
  { id: 'winter', from: [12, 25], to: [3, 1], title: 'Winter fun, inside and out',
    intro: 'Indoor waterparks, snow and snowmobiles: our favorite ways to beat the cold.',
    kicker: 'Beat the winter blues with these',
    limit: 8, perTown: 99, skipIds: ['OtZczEnRW-c', 'mAXLY5EfB9o'],
    match: /winter|snow|indoor water|kalahari|wilderness|aquadome|chula vista|great wolf/i,
    skip: /christmas|holiday|santa|nutcracker|krampus|lights|halloween|summer|impractical joker/i },
  { id: 'spring', from: [3, 2], to: [5, 31], title: 'Spring is for getting outside',
    intro: 'Waterfalls, hikes, state parks and a Mall of America day for the rainy ones.',
    kicker: 'Spring road trip ideas below',
    limit: 8, perTown: 99,
    match: /waterfall|\bfalls\b|\bhik(e|es|ing)\b|state park|mall of america/i, skip: /christmas|halloween|winter|snow/i },
  { id: 'summer', from: [6, 1], to: [8, 31], title: 'Summer on the water',
    intro: 'Wisconsin Dells, waterpark resorts and summer days on the water.',
    kicker: 'Summer getaways below',
    limit: 8, perTown: 99,
    match: /wisconsin dells|\bdells\b|water ?park|waterslide|summer|\bwater\b/i, skip: /without|santa|christmas|winter|snow/i },
  { id: 'fall', from: [9, 1], to: [10, 31], title: 'Fall colors and Halloween fun',
    intro: 'Fall color drives, hikes and Halloween trails.',
    kicker: 'Fall favorites below',
    limit: 8, perTown: 99,
    match: /\bfall\b|autumn|\bhik(e|es|ing)\b|halloween/i, skip: /christmas/i }
];
