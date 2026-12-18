// Yearly events the LoveNesters have filmed. Dates move every year, so each event has the months it
// usually happens and a short "when" note. Always check the event's own site before going.
// months: 1 = January … 12 = December. videos: YouTube ids from places.js / data/videos.txt.
window.EVENTS = [
  { name: 'Lake Geneva Winterfest and the National Snow Sculpting Championship', town: 'Lake Geneva, WI', months: [1, 2],
    when: 'Usually late January into early February', videos: ['HfeAco0UaI0', 'qS8Rom6Yz_Q'], site: 'https://www.visitlakegeneva.com' },
  { name: 'American Birkebeiner', town: 'Cable and Hayward, WI', months: [2],
    when: 'Usually late February', videos: ['gAvmMtlbbbk'], site: 'https://www.birkie.com' },
  { name: 'Pella Tulip Time', town: 'Pella, IA', months: [5],
    when: 'Usually the first weekend of May', videos: ['hMOc7z8xzvA'], site: 'https://www.pellatuliptime.com' },
  { name: 'Syttende Mai', town: 'Stoughton, WI', months: [5],
    when: 'The weekend closest to May 17', videos: ['zRQfqWyphFc'] },
  { name: 'Apple picking and cider season', town: 'Wisconsin orchards', months: [9, 10],
    when: 'September and October', videos: ['MhejYFWwpP8'] },
  { name: 'Cranfest', town: 'Warrens, WI', months: [9],
    when: 'Usually the last full weekend of September', videos: ['amXIVTKaDKc'], site: 'https://www.cranfest.com' },
  { name: 'The Hollow at Phantom Lake', town: 'Mukwonago, WI', months: [10],
    when: 'October evenings', videos: ['tpsrPGNcJ-g', 'wz4eVCnGq94', '8neVGpt254w'] },
  { name: 'Trainfest', town: 'Milwaukee area, WI', months: [11],
    when: 'Usually mid-November', videos: ['jcLzt6o45PA', 'YX0FlOJn_qk'] },
  { name: 'Festival of Trees at the National Railroad Museum', town: 'Green Bay, WI', months: [11, 12],
    when: 'The holiday season', videos: ['lTuyzLSlZ6E'] },
  { name: 'Enchant Christmas light maze', town: 'Milwaukee, WI', months: [11, 12],
    when: 'Late November through December', videos: ['rPA5rl5p_Zg'] },
  { name: 'Rotary Gardens holiday light walk', town: 'Janesville, WI', months: [11, 12],
    when: 'Late November through December', videos: ['Ce-rApsoCbI'], site: 'https://www.rotarybotanicalgardens.org' },
  { name: 'Santa Cruise on Geneva Lake', town: 'Lake Geneva, WI', months: [11, 12],
    when: 'Weekends from late November to Christmas', videos: ['LeIz_NtJLRY'] },
  { name: 'Nights of Lights', town: 'Wisconsin Dells, WI', months: [11, 12, 1],
    when: 'The holiday season', videos: ['ruR_ef6y7_A'] },
  { name: 'House on the Rock at Christmas', town: 'Spring Green, WI', months: [11, 12, 1],
    when: 'Mid-November into early January', videos: ['ev4AH2t1CyA'], site: 'https://www.thehouseontherock.com' },
  { name: 'Christmas at Old World Wisconsin', town: 'Eagle, WI', months: [12],
    when: 'December weekends', videos: ['qXE2QL8mP_o'], site: 'https://oldworldwisconsin.wisconsinhistory.org' },
  { name: 'Small-town Christmas in Mukwonago', town: 'Mukwonago, WI', months: [12],
    when: 'Early December', videos: ['4WUo5xaIYuU'] }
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
