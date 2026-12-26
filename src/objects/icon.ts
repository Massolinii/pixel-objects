import { BASE, Element, define, draw, name, outline, paint, picture } from './pixels'

const COLORS = {
  K: 'var(--px-line)', D: 'var(--px-line)', W: 'var(--px-paper)', I: 'var(--px-paper-shade)', Y: 'var(--px-yellow)', O: 'var(--px-wood-shade)',
  C: 'var(--px-accent-light)', R: 'var(--px-accent)', M: 'var(--px-leaf)', L: 'var(--px-blue)',
}

const ARROW = '.....LL..../.....LLL.../.....LLLL../LLLLLLLLLL./LLLLLLLLLLL/LLLLLLLLLL./.....LLLL../.....LLL.../.....LL....'
const mirror = (art: string) => art.split('/').map(row => [...row].reverse().join('')).join('/')
/** Rows become columns: what goes right goes down. */
const turn = (art: string) => { const rows = art.split('/'); return [...rows[0]!].map((_, column) => rows.map(row => row[column]).join('')).join('/') }

/** One letter for each pixel, a dot is empty, / starts a new row. First drawn for the game TripSafety Simulation. */
export const ICONS = {
  heart: '..CC...CC../.CWCC.CCCC./CWCCCCCCCCC/CCCCCCCCCCC/CCCCCCCCCCR/.CCCCCCCCR./..CCCCCCR../...CCCCR.../....CCR..../.....R.....',
  coin: '...YYYY.../..YYYYYY../.YYWWYYYO./.YWYYYYYO./.YWYYYYYO./.YYYYYYYO./.YYYYYYYO./..YYYYOO../...OOOO...',
  check: '..........MM/.........MMM/........MMM./MM.....MMM../MMM...MMM.../.MMM.MMM..../..MMMMM...../...MMM....../....M.......',
  cross: 'CC......CC/CCC....CCC/.CCC..CCC./..CCCCCC../...CCCC.../..CCCCCC../.CCC..CCC./CCC....CCC/CC......CC',
  eye: '...WWWWWW.../.WWWWWWWWWW./WWWWKKKKWWWW/WWWKKWWKKWWW/WWWKKKKKKWWW/WWWWKKKKWWWW/.WWWWWWWWWW./...WWWWWW...',
  thumb: '.....WW...../.....WWW..../....WWW...../....WW....../LL.WWWWWWWW./LLWWWWWWWWW./LLWWWWWWWWW./LLWWWWWWWW../LL.WWWWWWW../LL..WWWWW...',
  pencil: '.........CC./........YCC./.......YYY../......YYY.../.....YYY..../....YYY...../...YYY....../..WYY......./..LW........',
  camera: '...LLLL...../.IIIIIIIIII./IIIIWWWIIICI/IIIWLLLWIIII/IIWLKKKLWIII/IIWLKKKLWIII/IIIWLLLWIIII/.IIIWWWIIII.',
  phone: '.MMM......../.MMMM......./.MMMM......./.MMM......../.MMM......../..MMM......./...MMM..MM../....MMMMMMM./.....MMMMMM./......MMMM..',
  calendar: '..W......W../.CWCCCCCCWC./.CCCCCCCCCC./.IIIIIIIIII./.ILILILILII./.IIIIIIIIII./.ILILILILII./.IIIIIIIIII./.ILILYYILII./.IIIIYYIIII.',
  megaphone: '.........YY./......YYYYY./..WYYYYYYYY./WWYYYYYYYYY./WWYYYYYYYYYO/WWYYYYYYYYY./..WYYYYYYYY./...II.YYYYY./...II....YY./...II.......',
  candle: '.....Y....../....YYY...../....YWY...../.....Y....../....WWW...../....WII...../....WII...../....WII...../....WII...../..OOOOOOO...',
  soup: '...I...I..../....I...I.../...I...I..../............/WWWWWWWWWWWW/.YYYYYYYYYY./.CCCCCCCCCC./..CCCCCCCC../...RRRRRR.../....RRRR....',
  medicine: '....CCCC..../....CCCC..../....CCCC..../CCCCCCCCCCCC/CWCCCCCCCCCC/CCCCCCCCCCCC/CCCCCCCCCCCC/....CCCC..../....CCCC..../....RRRR....',
  suitcase: '....IIII..../....I..I..../.OOOOOOOOOO./.OOYOOOOYOO./.OOYOOOOYOO./.OOYOOOOYOO./.OOYOOOOYOO./.OOYOOOOYOO./.OOOOOOOOOO./..I......I..',
  plane: '................/MM............../MMM...WW......../WWWW...WWW....../.WWWWWWWWWWWWW../.WWWLWLWLWLWWLW./..IIIIIIIIIIIII./.......LLLL...../......LLL......./.....LL.........',
  train: '..CCCCCCCC../.CCCCCCCCCC./.CIIICCIIIC./.CIIICCIIIC./.CCCCCCCCCC./.WWWWWWWWWW./.CYCCCCCCYC./.CCCCCCCCCC./..K......K../.K........K.',
  car: '...YYYYYY.../..YIIYYIIY../.YIIIYYIIIY./YYYYYYYYYYYY/WYYYYYYYYYYC/YYYYYYYYYYYY/.KK......KK./.KK......KK.',
  ship: '......CC......../......CC..WW..../....WWWWWWWWW.../....WLWLWLWLW.../..WWWWWWWWWWWWW./LLLLLLLLLLLLLLLL/.LYLLYLLYLLYLLL./..CCCCCCCCCCCC..',
  boat: '.....W..../....WW..../...WWWI.../..WWWWI.../.....L..../CCCCCCCCCC/.RRRRRRRR.',
  hotel: '..IIIIIIII../..IYYIIYYI../..IYYIIYYI../..IIIIIIII../..IYYIIYYI../..IYYIIYYI../..IIIIIIII../..IIIDDIII../..IIIDDIII../.LLLLLLLLLL.',
  office: '..LCCC....../..LCCC....../WWWWWWW...../WYYWYYW...../WWWWWWW...../WYYWYYWIIIII/WWWWWWWIYIYI/WYYWYYWIIIII/WWWWWWWIYIYI/WWWLWWWIIIII/WWWLWWWIIIII',
  tree: '....MMMM..../..MMMMMMMM../.MMWMMMMMMM./.MWMMMMMMMM./MMMMMMMMMMMM/.MMMMMMMMMM./..MMMMMMMM../.....OO...../.....OO...../....OOOO....',
  cactus: '.....MM...../.....MM..MM./.MM..MM..MM./.MM..MM..MM./.MM..MMMMMM./.MMMMMMMMM../..MMMMM...../.....MM...../.....MM...../..OOOOOOOO..',
  mountain: '.....WW...../....WWWW..../....WIIW..../...IIIILL.../...IIILLL.../..IIIILLLL../..IIILLLLL../.IIIILLLLLL./IIIIILLLLLLL',
  fire: '.....C....../.....CC...../....CCC..C../..C.CCCC.C../..CCCCCCCC../.CCCCYYCCCC./.CCCYYYYCCC./.CCYYWWYYCC./..CYYWWYYC../...CYYYYC...',
  lifebuoy: '...CCWWCC.../.CCCCWWCCCC./.CC......CC./WW........WW/WW........WW/.CC......CC./.CCCCWWCCCC./...CCWWCC...',
  star: '.....YY...../.....YY...../....YYYY..../YYYYYYYYYYYY/.YYWYYYYYYO./..YYYYYYYO../..YYYYYYYO../..YYYYYYYO../.YYYOOOYYYO./.YYO....OYO.',
  sun: '.....YY...../.Y...YY...Y./..Y......Y../....YYYY..../...YYWYYY.../YY.YWYYYO.YY/YY.YYYYYO.YY/...YYYYOO.../....OOOO..../..Y......Y../.Y...YY...Y./.....YY.....',
  moon: '...YYYY...../..YYYO....../.YYYO......./YYYO......../YYYO......../YYYO......../YYYYO.....Y./.YYYYOOOYYY./..YYYYYYYY../....YYYY....',
  cloud: '....WWWW..../..WWWWWWW.../.WWWWWWWWWW./WWWWWWWWWWWW/WWWWWWWWWWWI/.IIIIIIIIII.',
  umbrella: '.....OO...../...CCCCCC.../..CCWCCCCC../.CCWCCCCCCC./CCCCCCCCCCCC/C..CC..CC..C/.....OO...../.....OO...../..O..OO...../..OOOO......',
  flower: '...CCCC.../..CCCCCC../.CCCYYCCC./.CCYYYYCC./.CCCYYCCC./..CCCCCC../...CCCC.../....MM.MM./....MMMM../....MM....',
  fish: '....LLLL..../L.LLLLLLLL../LLLLLLLLLKL./LLLLLLLLLLLL/LLLLIIIILLL./L.LLLLLLLL../....LLLL....',
  paw: '...OO..OO.../...OO..OO.../.O.OO..OO.O./OO........OO/OO..OOOO..OO/...OOOOOO.../..OOOOOOOO../..OOOOOOOO../...OO..OO...',
  ghost: '...WWWWWW.../..WWWWWWWW../.WWWWWWWWWW./.WWKKWWKKWW./.WWKKWWKKWI./.WWWWWWWWWI./.WWWCCCCWWI./.WWWWWWWWWI./.WWWWWWWWWI./.WWIWWWIWWI./.WI..WI..WI.',
  smile: '...YYYYYY.../.YYYYYYYYYY./.YYYYYYYYYY./YYYKYYYYKYYO/YYYKYYYYKYYO/YYYYYYYYYYYO/YYKYYYYYYKYO/YYYKKKKKKYYO/.YYYYYYYYYO./.YYYYYYYYOO./...OOOOOO...',
  home: '.....CC...../....CCCC.CC./...CCCCCCCC./..CCCCCCCCC./.CCCCCCCCCC./CCCCCCCCCCCC/..WWWWWWWW../..WLLWOOWW../..WLLWOOWW../..WWWWOOWW..',
  mail: 'WWWWWWWWWWWW/WLWWWWWWWWLW/WWLWWWWWWLWW/WWWLWWWWLWWW/WWLWLLLLWLWW/WLWWWWWWWWLW/IIIIIIIIIIII',
  search: '..IIII....../.ILLLLI...../ILWLLLLI..../ILWLLLLI..../ILLLLLLI..../ILLLLLLI..../.ILLLLI...../..IIIIOO..../......OOO.../.......OOO../........OO..',
  gear: '....IIII..../.II.IIII.II./.IIIIIIIIII./..IIIIIIII../IIIII..IIIII/IIII....IIII/IIII....IIII/IIIII..IIIII/..IIIIIIII../.IIIIIIIIII./.II.IIII.II./....IIII....',
  key: '..YYYY....../.YY..YY...../YY....YYYYYY/YY....YYYYYO/.YY..YY.Y.YO/..YYYY..Y.Y.',
  lock: '...IIII.../..II..II../..I....I../..I....I../YYYYYYYYYY/YWYYYYYYYO/YYYYKKYYYO/YYYYKKYYYO/YYYYYYYYYO/OOOOOOOOOO',
  bell: '.....YY...../...YYYYYY.../..YYWYYYYO../..YWYYYYYO../..YWYYYYYO../..YYYYYYYO../.YYYYYYYYOO./YYYYYYYYYYOO/....OOOO....',
  pin: '...CCCC.../.CCCCCCCR./CCCWWWWCCR/CCCWWWWCCR/CCCWWWWCCR/.CCCCCCCR./..CCCCCR../...CCCR.../....CR..../....CR....',
  flag: 'OO........../OOCCCCC...../OOCCCCCCCCC./OOCCCCCCCCCC/OOCCCCCCCCC./OO...CCCCCC./OO........../OO........../OO........../OO..........',
  book: 'WWWWW..WWWWW/WIIIWWWWIIIW/WWWWWLLWWWWW/WIIIWLLWIIIW/WWWWWLLWWWWW/WIIWWLLWIIWW/WWWWWLLWWWWW/CCCCCRRCCCCC',
  music: '....LLLLLLL./....LLLLLLL./....LL...LL./....LL...LL./....LL...LL./.LLLLL.LLLL./LLLLLLLLLLL./LLLLL.LLLLL./.LLL...LLL..',
  gift: '..YY....YY../.Y..Y..Y..Y./..YYYYYYYY../CCCCCYYCCCCC/CWCCCYYCCCCR/RRRRRYYRRRRR/.CCCCYYCCCR./.CCCCYYCCCR./.CCCCYYCCCR./.CCCCYYCCCR.',
  cake: '.....Y....../.....R....../..WWWWWWWW../.WWWWWWWWWW./.WCWWCWWCWW./.CCCCCCCCCC./.YYYYYYYYYY./.CCCCCCCCCC./IIIIIIIIIIII',
  cup: '...I..I...../....I..I..../............/CCCCCCCCC.../CWCCCCCCCCC./CWCCCCCCR.CC/CWCCCCCCR.CC/CCCCCCCCCCC./CCCCCCCCR.../.RRRRRRR....',
  trophy: 'YYYYYYYYYYYY/Y.YWYYYYYO.Y/Y.YWYYYYYO.Y/YYYWYYYYYOYY/..YYYYYYYO../...YYYYYO.../....YYYO..../.....YO...../.....YO...../...OOOOOO...',
  crown: 'Y....YY....Y/YY..YYYY..YY/YYYYYYYYYYYY/YYYYYYYYYYYO/YCYYYLLYYYCO/YYYYYYYYYYYO/OOOOOOOOOOOO',
  rocket: '.....CC...../....CCCC..../....WWWW..../...WWWWWI.../...WLLLWI.../...WLLLWI.../...WWWWWI.../.CCWWWWWICC./CCCWWWWWICCC/CC..YYYY..CC/....YOOY..../.....OO.....',
  gamepad: '.LLLLLLLLLL./LLLWLLLLLLLL/LLWWWLLLLCLL/LLLWLLLLYLLL/LLLLLLLLLLLL/LLLLLLLLLLLL/LLL......LLL/.LL......LL.',
  swap: '...LL......./..LLL......./.LLLLLLLLLL./.LLLLLLLLLL./..LLL......./...LL..CC.../.......CCC../.CCCCCCCCCC./.CCCCCCCCCC./.......CCC../.......CC...',
  brush: '.........OO./........OOO./.......OOO../......OOO.../.....IOO..../....III...../..CCCI....../.CCCC......./.CCCC......./CCCC......../CC..........',
  globe: '...LLLLLL.../..LLMMMLLL../.LLMMMMLLLL./LLLMMMLLMMLL/LLLLMLLMMMML/LWLLLLLMMMML/LWLLLLLLMMLL/LLLMMLLLMLLL/.LLMMMLLLLL./..LLMMLLLL../...LLLLLL...',
  water: '.....LLLL.../....L....L../L..LLLLLL.L./LL.LLLLLL..L/.LLLWLLLL..L/..LLWLLLL.L./...LWLLLLL../...LLLLLL.../...LLLLLL.../...LLLLLL...',
  hat: '..LLLLLLLL../..LWLLLLLL../..LWLLLLLL../..LWLLLLLL../..CCCCCCCC../..LLLLLLLL../LLLLLLLLLLLL/.LLLLLLLLLL.',
  person: '....OOOO..../...OOOOOO.../...OWWWWO.../...WKWWKW.../...WWWWWW.../....WWWW..../..CCCCCCCC../.CCCCCCCCCC./.CCCCCCCCCC./.CC.CCCC.CC.',
  code: '..LL...CC.LL../.LL....CC..LL./LL....CC....LL/LL....CC....LL/.LL..CC....LL./..LL.CC...LL..',
  storm: '...WWWW...../..WWWWWWWW../.WWWWWWWWWWW/WWWWWWWWWWWW/IIIIIIIIIIII/....YYY...../...YYY....../..YYYYYY..../....YYY...../...YYY....../...Y........',
  strike: '..CCCCCCCC../.CCCCCCCCCC./.CIIICCIIIC./.CIIICCIIIC./.CCCCCCCCCC./YYKKYYKKYYKK/YKKYYKKYYKKY/.CCCCCCCCCC./..K......K../.K........K.',
  blackout: 'CC.IIIIII.../.CCWWIIIII../..CCWIIIIII./.IWCCIIIIII./.IIICCIIIII./.IIIICCIIII./..IIIICCII../...IIIICC.../....OOOOCC../....OOOO.CC./.....OO...CC',
  protest: '.CCCCCCCCCC./.CCCCWWCCCC./.CCCCWWCCCC./.CCCCWWCCCC./.CCCCCCCCCC./.CCCCWWCCCC./.CCCCCCCCCC./.....OO...../.....OO...../.....OO.....',
  ill: '........WW../.......WCCW./......WCCW../.....WCCW.../....WCCW..../...WCCW...../..CCCW....../.CWCCC....../.CCCCC....../..CCC.......',
  passport: '.RRRRRRRRRR./.RRRRRRRRRR./.RRRRYYRRRR./.RRRYRRYRRR./.RRRYRRYRRR./.RRRRYYRRRR./.RRRRRRRRRR./.RRYYYYYYRR./.RRRRRRRRRR./.RRRRRRRRRR.',
  ticket: 'WWWWWWWWWWWW/WCCWWWWIWWWW/WCCWLLWIWLLW/.WWWWWWWWWW./.WLLLLWIWLW./WWWWWWWIWWWW/WLLWLLWIWLLW/WWWWWWWWWWWW',
  taxi: '.....CC...../...YYYYYY.../..YIIYYIIY../.YIIIYYIIIY./YYYYYYYYYYYY/WKYKYKYKYKYC/YYYYYYYYYYYY/.KK......KK./.KK......KK.',
  signpost: '.....OO...../.MMMMMMMMM../.MWWMWWMWMM./.MMMMMMMMM../.....OO...../..CCCCCCCCC./.CCWWCWWCWC./..CCCCCCCCC./.....OO...../.....OO...../....OOOO....',
  pause: 'WW..WW/WW..WW/WW..WW/WW..WW/WW..WW/WW..WW/WW..WW',
  map: '....IIII..../WWWWIMMIWWWW/WMMWIMMIWWCW/WMMWIIMIWCCC/WMMWIIIIWWCW/WWWWILIIWWLW/WWLWLILIWLWW/WLWWIIILWMMW/WWWWIIIIWMMW/WWWWIIIIWWWW/WWWW....WWWW',
  course: '.....LL...../...LLLLLL.../.LLLLLLLLLL./LLLLLLLLLLLL/.LLLLLLLLLLY/...LLLLLL..Y/..RRLLLLRR.Y/..RRRRRRRR.Y/..RRRRRRRR.O/...RRRRRR...',
  alert: '.....YY...../.....YY...../....YYYY..../....YKKY..../...YYKKYY.../...YYKKYY.../..YYYKKYYY../..YYYYYYYY../.YYYYKKYYYY./.YYYYYYYYYY./YYYYYYYYYYYY',
  right: ARROW, left: mirror(ARROW), down: turn(ARROW), up: turn(mirror(ARROW)),
  plus: '...MMM.../...MMM.../...MMM.../MMMMMMMMM/MMMMMMMMM/MMMMMMMMM/...MMM.../...MMM.../...MMM...',
  minus: 'CCCCCCCCC/CCCCCCCCC/CCCCCCCCC',
  menu: 'WWWWWWWWWWW/IIIIIIIIIII/.........../WWWWWWWWWWW/IIIIIIIIIII/.........../WWWWWWWWWWW/IIIIIIIIIII',
  info: '...LLLLLL.../.LLLLWWLLLL./.LLLLWWLLLL./LLLLLLLLLLLL/LLLLWWWLLLLL/LLLLLWWLLLLL/LLLLLWWLLLLL/LLLLLWWLLLLL/.LLLWWWWLLL./.LLLLLLLLLL./...LLLLLL...',
  question: '...LLLLLL.../.LLLWWWWLLL./.LLWWLLWWLL./LLLWWLLWWLLL/LLLLLLWWWLLL/LLLLLWWLLLLL/LLLLLWWLLLLL/LLLLLLLLLLLL/.LLLLWWLLLL./.LLLLWWLLLL./...LLLLLL...',
  trash: '....IIII..../WWWWWWWWWWWW/IIIIIIIIIIII/............/.WWWWWWWWWW./.WIWWIWWIWI./.WIWWIWWIWI./.WIWWIWWIWI./.WIWWIWWIWI./.WIWWIWWIWI./..IIIIIIII..',
  download: '....LLL..../....LLL..../....LLL..../.LLLLLLLLL./..LLLLLLL../...LLLLL.../....LLL..../W....L....W/WW.......WW/WWWWWWWWWWW/IIIIIIIIIII',
  upload: '.....L...../....LLL..../...LLLLL.../..LLLLLLL../.LLLLLLLLL./....LLL..../....LLL..../W...LLL...W/WW.......WW/WWWWWWWWWWW/IIIIIIIIIII',
  link: '.IIIII..IIIII./IIIIII..IIIIII/II..........II/II..WWWWWW..II/II..WWWWWW..II/II..........II/IIIIII..IIIIII/.IIIII..IIIII.',
  share: '........CC../.......CCCC./.....IICCCC./...III..CC../.CCI......../CCCC......../CCCC......../.CCI......../...III..CC../.....IICCCC./.......CCCC./........CC..',
  open: 'WWWWW..LLLLL/WWWWW...LLLL/WWI.....LLLL/WWI....LLLLL/WWI...LLL..L/WWI..LLL..../WWI...L..WW./WWI......WW./WWWWWWWWWWW./IIIIIIIIIII.',
  copy: 'IIIIIIII..../IWWWWWWI..../IWWWWWWI..../IWWKKKKKKKKK/IWWKWWWWWWWW/IWWKWLLLLLWW/IWWKWWWWWWWW/IIIKWLLLLLWW/...KWWWWWWWW/...KWLLLWWWW/...KWWWWWWWW',
  refresh: '...LLLLL..L./..LLLLLLLLL./.LLL....LLL./LLL....LLLL./LL........../LL........../LLL.....LLL./.LLL...LLL../..LLLLLLL.../...LLLLL....',
  filter: 'YYYYYYYYYYYY/YWYYYYYYYYYO/.YWYYYYYYYO./..YYYYYYYO../...YYYYYO.../....YYYO..../....YYYO..../....YYYO..../.....YYO..../......YO....',
  grid: 'LLLL..CCCC/LLLL..CCCC/LLLL..CCCC/LLLL..CCCC/........../........../YYYY..MMMM/YYYY..MMMM/YYYY..MMMM/YYYY..MMMM',
  list: 'CC..WWWWWWW/CC..WWWWWWW/.........../YY..WWWWWWW/YY..WWWWWWW/.........../MM..WWWWWWW/MM..WWWWWWW',
  play: 'MM......./MMMM...../MMMMMM.../MMMMMMMM./MMMMMMMMM/MMMMMMMM./MMMMMM.../MMMM...../MM.......',
  stop: 'CCCCCCCCC/CWWCCCCCC/CWCCCCCCC/CCCCCCCCC/CCCCCCCCR/CCCCCCCCR/CCCCCCCCR/CCCCCCCCR/CRRRRRRRR',
  sound: '....WW....../...WWW..LL../WWWWWW...LL./WWWWWW....LL/WWWWWW....LL/IIIIII....LL/IIIIII...LL./...III..LL../....II......',
  mute: '....WW....../...WWW....../WWWWWW.C...C/WWWWWW.CC.CC/WWWWWW..CCC./IIIIII..CCC./IIIIII.CC.CC/...III.C...C/....II......',
  chat: '.WWWWWWWWWW./WWWWWWWWWWWW/WWWWWWWWWWWW/WWLLWLLWLLWW/WWLLWLLWLLWW/WWWWWWWWWWWW/IIIIIIIIIIII/.IIIIIIIIII./..WWW......./..WW......../..W.........',
  bookmark: 'CCCCCCCC/CWCCCCCC/CWCCCCCC/CWCCCCCR/CCCCCCCR/CCCCCCCR/CCCCCCCR/CCCRRCCR/CCR..RCR/CR....RR',
  picture: 'WWWWWWWWWWWW/WLLLLLLLLLLW/WLLLLLLYYLLW/WLLLLLLYYLLW/WLLMLLLLLLLW/WLMMMLLLMLLW/WMMMMMLMMMLW/WMMMMMMMMMMW/WWWWWWWWWWWW',
  folder: 'YYYYY......./YYYYYY....../YYYYYYYYYYYY/OOOOOOOOOOOO/YYYYYYYYYYYY/YWYYYYYYYYYY/YYYYYYYYYYYY/YYYYYYYYYYYO/YYYYYYYYYYYO/OOOOOOOOOOOO',
  file: 'WWWWWW.../WWWWWWI../WWWWWWII./WLLLWWIII/WWWWWWWWW/WLLLLLLWW/WWWWWWWWW/WLLLLLLWW/WWWWWWWWW/WLLLLWWWW/IIIIIIIII',
  save: 'LLLLLLLLLL./LLIIIIIILLL/LLIIILLILLL/LLIIILLILLL/LLIIIIIILLL/LLLLLLLLLLL/LWWWWWWWWWL/LWLLLLLLLWL/LWWWWWWWWWL/LWLLLLLWWWL/LWWWWWWWWWL',
  hidden: 'WW........WW/WWW......WWW/.WWWW..WWWW./...WWWWWW.../..W..WW..W../.WW..WW..WW./.W...WW...W.',
  clock: '...WWWWWW.../.WWWWKWWWWW./.WWWWKWWWWW./WWWWWKWWWWWW/WWWWWKWWWWWW/WWWWWKKKKWWW/WWWWWWWWWWWW/WWWWWWWWWWWI/.WWWWWWWWWI./.WWWWWWWWII./...IIIIII...',
  wifi: '...LLLLLL.../.LLLLLLLLLL./LLLL....LLLL/LL........LL/....LLLL..../...LLLLLL.../...LL..LL.../............/.....LL...../.....LL.....',
  battery: 'WWWWWWWWWWWW../WMMWMMWMMWWW../WMMWMMWMMWWWII/WMMWMMWMMWWWII/WMMWMMWMMWWW../IIIIIIIIIIII..',
  cart: 'WWW........./..WLLLLLLLLL/..WLWLLWLLWL/..WLWLLWLLW./..WLLLLLLLL./...LLLLLLL../...W......../...WWWWWWWW./............/...KK....KK./...KK....KK.',
  card: 'LLLLLLLLLLLL/LLLLLLLLLLLL/KKKKKKKKKKKK/KKKKKKKKKKKK/LLLLLLLLLLLL/LYYYLLLLLWWL/LYYYLLLLLWWL/LLLLLLLLLLLL',
  tag: '......YYYYYY/.....YYYYYYY/....YYYYYKYY/...YYYYYYYYY/..YYWYYYYYYY/.YYWYYYYYYYO/YYWYYYYYYYO./.YYYYYYYYO../..YYYYYYO.../...YYYYO..../....YYO.....',
  truck: 'CCCCCCCC..../CWCCCCCC..../CWCCCCCCWWW./CCCCCCCCWLLW/CCCCCCCCWLLW/CCCCCCCCWWWW/RRRRRRRRIIII/.KK.....KK../.KK.....KK..',
  bread: '..YYYYYYYY../.YWYOYYOYYO./YWYYOYYOYYYO/YYYYOYYOYYYO/YYYYYYYYYYYO/YYYYYYYYYYOO/.OOOOOOOOOO.',
  idea: '...YYYYYY.../..YYWWYYYY../.YYWYYYYYYY./.YYWYYYYYYY./.YYYYYYYYYO./.YYYYYYYYYO./..YYYYYYOO../...YYYYOO.../....WWWW..../....IIII..../.....II.....',
  sword: '.........WWW/........WWWI/.......WWWI./......WWWI../Y....WWWI.../YY..WWWI..../.YYWWWI...../..YYWI....../..OYYY....../.OOO.YY...../OOO...YY..../OO..........',
  shield: 'LLLLLYYLLLLL/LWWLLYYLLLLL/LWLLLYYLLLLL/LLLLLYYLLLLL/YYYYYYYYYYYY/YYYYYYYYYYYY/LLLLLYYLLLLL/.LLLLYYLLLL./..LLLYYLLL../...LLYYLL.../....LYYL..../.....YY.....',
  potion: '....OOOO..../....OOOO..../.....WW...../....WWWW..../....WIIW..../...WCCCCW.../..WCCWCCCW../.WCCWCCCCCW./.WCCCCCCCRW./.WCCCCCCRRW./..WRRRRRRW../...WWWWWW...',
  gem: '..LLLLLLLL../.LWWLLLLIIL./LWWLLLLLLIIL/LLLLLLLLLLLL/.LLLLLLLLLL./..LLLLLLLL../...LLLLLL.../....LLLL..../.....LL.....',
  bomb: '........Y.Y./......OO.Y../.....O..Y.Y./....III...../..LLLLLLL.../.LLWWLLLLL../LLWWLLLLLLL./LLWLLLLLLLL./LLLLLLLLLLL./LLLLLLLLLLL./.LLLLLLLLL../..LLLLLLL...',
  skull: '..WWWWWWWW../.WWWWWWWWWW./WWWWWWWWWWWW/WWKKKWWKKKWW/WWKKKWWKKKWW/WWKKWWWWKKWW/WWWWWKKWWWWW/.IWWWWWWWWI./..WWWWWWWW../..WKWWKWWK../..WKWWKWWK..',
}
/** The letter that is the shade of another one. */
const SHADES: Record<string, string> = { C: 'R', Y: 'O', W: 'I', I: 'L' }
/** The letter that a drawing uses the most, outline apart. */
const mainOf = (rows: string) => [...'CYMLOWIR'].sort((a, b) => rows.split(b).length - rows.split(a).length)[0]!
/** The colours of an icon. With a `color`, that takes the place of the main one, and its shade follows. */
export function colorsOf(art: string, color: string | null): Record<string, string> {
  const main = mainOf(art)
  return color ? { ...COLORS, [main]: color, [SHADES[main] ?? '']: `color-mix(in oklab, ${color} 70%, var(--px-ink))` } : COLORS
}

const STYLE = `${BASE}
  :host([move='float']) svg { animation: float 2.4s steps(1) infinite; }
  :host([move='shake']) svg { animation: shake 1.6s steps(1) infinite; }
  :host([move='blink']) svg { animation: blink 1.6s steps(1) infinite; }
  @keyframes float { 25%, 75% { translate: 0 calc(-1*var(--px, 4px)); } 50% { translate: 0 calc(-2*var(--px, 4px)); } }
  @keyframes shake { 5%, 15%, 25% { translate: calc(-1*var(--px, 4px)) 0; } 10%, 20% { translate: var(--px, 4px) 0; } 30% { translate: none; } }
  @keyframes blink { 50% { opacity: .25; } }
  @media (prefers-reduced-motion: reduce) { svg { animation: none !important; } }
`
export type IconName = keyof typeof ICONS

/**
 * <px-icon name="plane"></px-icon>
 * A small drawing. `color` paints its main colour again; `move` is float, shake or blink. Next to words it needs nothing else; alone, `label` says what it means to screen readers.
 */
export class PxIcon extends Element {
  static observedAttributes = ['name', 'label', 'color']

  constructor() {
    super()
    this.attachShadow({ mode: 'open' }).innerHTML = `<style>${STYLE}</style><span></span>`
  }

  connectedCallback() { this.update() }
  attributeChangedCallback() { if (this.isConnected) this.update() }

  private update() {
    const span = this.shadowRoot!.querySelector('span')!
    name(span, this.getAttribute('label'))
    const which = this.getAttribute('name') ?? ''
    const art: string = Object.hasOwn(ICONS, which) ? ICONS[which as IconName] : ''
    const rows = outline(art.split('/'))
    const color = this.getAttribute('color')
    paint(span, '--main', color)
    span.innerHTML = picture(rows[0]!.length, rows.length, draw(rows, colorsOf(art, color && 'var(--main)')))
  }
}
define('px-icon', PxIcon)
