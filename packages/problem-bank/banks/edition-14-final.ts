import type { CompetitionBank, ProblemBank } from '../src/sources';

// Edition 14's final, relay only, categories C to E+, as the relay practice
// site serves it: one competition per category, and the problems their relays
// use, each written once. Released, so the practice site may import it.
//
// The Hungarian is the relays' LaTeX source, the English the edition's English
// booklet, corrected against the Hungarian where the two disagree. Neither has
// hints.
//
// The dominoes and the digital clock have two figures in the source, with text
// between them; a problem has one image, so theirs stacks the two in order.

export const competitions: CompetitionBank = {
  'gkzko9kin8--14-final-c': {
    languages: ['hu', 'en'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: '1upa7jdx1t--szamjegykartyak-osszege', points: 3 },
        { problemId: 'hmr3k4pxbo--hatosorszag-naptara', points: 3 },
        { problemId: '6nn983adx9--szamjegyei-legalabb-harommal-nagyobb', points: 3 },
        { problemId: 'h4ey3471bp--dora-dominokeszlete', points: 3 },
        { problemId: 'p1o6016c7t--mocsar-kartyajatek', points: 4 },
        { problemId: '5tcdl9hjx1--negyzetracsba-metszo-egyenes', points: 4 },
        { problemId: '5qql5aiv7f--haromfele-szomszedos-szamjegy', points: 4 },
        { problemId: '5t673qcesh--trapez-szoge-ketszerese', points: 4 },
        { problemId: '39r0l0ymdo--jotunder-atm', points: 5 },
        { problemId: 'z8ta9rdirz--abszolut-relativ-szamok', points: 5 },
        { problemId: '8z86ocxd5i--billy-vadnyugati-birtoka', points: 5 },
        { problemId: '9e38hcxbzd--billy-lovai-ugralnak', points: 5 },
        { problemId: 'vlanqnsdpw--digitalis-ora-tiz-vonalka', points: 6 },
        { problemId: 'ir27x41qjx--jimmy-haromszog-kertje', points: 6 },
        { problemId: 'csf9ftgstq--durer-csapatok-villamoson', points: 6 },
        { problemId: 'r5v3jj56ul--atrendezodo-napok', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 14, round: 'final', category: 'C' },
  },
  '2tp03zdo03--14-final-d': {
    languages: ['hu', 'en'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: '6nn983adx9--szamjegyei-legalabb-harommal-nagyobb', points: 3 },
        { problemId: '1hceh1ldv7--szamjegykartyak-legnagyobb-osszege', points: 3 },
        { problemId: 'b3ond8p115--kettohatvanyok-negyzetszam', points: 3 },
        { problemId: 'p1o6016c7t--mocsar-kartyajatek', points: 3 },
        { problemId: '39r0l0ymdo--jotunder-atm', points: 4 },
        { problemId: '5tcdl9hjx1--negyzetracsba-metszo-egyenes', points: 4 },
        { problemId: 'au8g9ca3je--derekszogu-haromszog-terulete', points: 4 },
        { problemId: 'mgpnohliry--bastya-kilenc-lepese', points: 4 },
        { problemId: 'z8ta9rdirz--abszolut-relativ-szamok', points: 5 },
        { problemId: 'qlm1reh6u2--dedi-pogacsai', points: 5 },
        { problemId: 'w4je5v37qv--haromszog-sulyvonal-osszetolas', points: 5 },
        { problemId: '9e38hcxbzd--billy-lovai-ugralnak', points: 5 },
        { problemId: 'h3a65ev4g1--rui-tehenek-ara', points: 6 },
        { problemId: 'csf9ftgstq--durer-csapatok-villamoson', points: 6 },
        { problemId: 'bepxkglv5q--digitalis-ora-nyolc-vonalka', points: 6 },
        { problemId: 'gmssfbojpy--haromszaz-oszthatosagi-allitas', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 14, round: 'final', category: 'D' },
  },
  '9wy0z6ceyl--14-final-e': {
    languages: ['hu', 'en'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'hmr3k4pxbo--hatosorszag-naptara', points: 3 },
        { problemId: 'b3ond8p115--kettohatvanyok-negyzetszam', points: 3 },
        { problemId: '5tcdl9hjx1--negyzetracsba-metszo-egyenes', points: 3 },
        { problemId: '5qql5aiv7f--haromfele-szomszedos-szamjegy', points: 3 },
        { problemId: 'y7aa2pkd6w--tortkifejezes-egesz-erteke', points: 4 },
        { problemId: 'wv1zd1bd43--graf-fokszamai-negyjegyu', points: 4 },
        { problemId: 'ir27x41qjx--jimmy-haromszog-kertje', points: 4 },
        { problemId: 'np4l8u023r--polinom-masodfoku-egyutthato', points: 4 },
        { problemId: 'mgpnohliry--bastya-kilenc-lepese', points: 5 },
        { problemId: 'oq66tiv6st--haromszog-sulyvonal-osszetolas-szogek', points: 5 },
        { problemId: 'h3a65ev4g1--rui-tehenek-ara', points: 5 },
        { problemId: '9e38hcxbzd--billy-lovai-ugralnak', points: 5 },
        { problemId: '1urs6qgiwd--trapez-szoge-haromszorosa', points: 6 },
        { problemId: 'znsv745ehy--fuggveny-modulo-tizenhet', points: 6 },
        { problemId: 'nwnc31ry6a--albrecht-kiralyi-csaladja', points: 6 },
        { problemId: '25ermijx50--negyzetracs-egybenyitasa', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 14, round: 'final', category: 'E' },
  },
  'h16ip3a59p--14-final-e-plus': {
    languages: ['hu', 'en'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'au8g9ca3je--derekszogu-haromszog-terulete', points: 3 },
        { problemId: 'm55twewuby--francia-falu-lakoi', points: 3 },
        { problemId: 'y7aa2pkd6w--tortkifejezes-egesz-erteke', points: 3 },
        { problemId: 'wv1zd1bd43--graf-fokszamai-negyjegyu', points: 3 },
        { problemId: '03u9veh130--rettegett-joe-seriffvizsga', points: 4 },
        { problemId: 'oq66tiv6st--haromszog-sulyvonal-osszetolas-szogek', points: 4 },
        { problemId: 'mgpnohliry--bastya-kilenc-lepese', points: 4 },
        { problemId: 'gmssfbojpy--haromszaz-oszthatosagi-allitas', points: 4 },
        { problemId: 'h3a65ev4g1--rui-tehenek-ara', points: 5 },
        { problemId: 'buclgf7kpo--billy-lovai-racspontokon', points: 5 },
        { problemId: 'rm70a6bu4t--fuggveny-modulo-tizenhet-negyszerese', points: 5 },
        { problemId: '1urs6qgiwd--trapez-szoge-haromszorosa', points: 5 },
        { problemId: '4sdu6f0ugg--pingpongverseny-fiuk-lanyok', points: 6 },
        { problemId: 'nwnc31ry6a--albrecht-kiralyi-csaladja', points: 6 },
        { problemId: '25ermijx50--negyzetracs-egybenyitasa', points: 6 },
        { problemId: 'roay7yw4ch--negyszog-szamtani-sorozat', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 14, round: 'final', category: 'E+' },
  },
};

export const problems: ProblemBank = {
  '1upa7jdx1t--szamjegykartyak-osszege': {
    answer: 1887,
    content: {
      hu: {
        problemText: "<p>Kartal, Bálint és Timi számjegykártyákkal játszanak. Az asztalon lévő három kártyán egy-egy számjegy található, a három számjegy összege \\(17\\). Először Kartal kirakott a három kártyából egy háromjegyű számot. Majd Bálint átrendezte a három kártyát úgy, hogy egy másik számot kapjon. Végül Timi is átrendezte a kártyákat, egy harmadik számot kapva. Ezek után észrevették, hogy nem volt olyan számjegykártya, ami hármójuk közül legalább kettőnek a számában ugyanazon a helyiértéken szerepelt volna. Mennyi a hármójuk által kirakott háromjegyű számok összege?</p>",
      },
      en: {
        problemText: "<p>Kartal, Bálint and Timi are playing with some cards. There are three cards on the table, each showing one digit, and the sum of the three digits is \\(17\\). First Kartal arranged the cards to make a three-digit number, then Bálint rearranged them to get another three-digit number, and finally Timi rearranged them again to obtain a third one. At the end they noticed that no card was in the same position in two of the three numbers. What is the sum of the three numbers?</p>",
      },
    },
  },
  'hmr3k4pxbo--hatosorszag-naptara': {
    answer: 9288,
    content: {
      hu: {
        problemText: "<p>Hatosországban így néz ki a naptár: egy év 12 darab hónapból, és minden hónap 6 darab <i>hat</i>ból áll. A hónapokat ugyanúgy nevezik, mint nálunk (januártól kezdve decemberig). Az egyes hónapokban a <i>hat</i>ok viszont különböző hosszúságúak: a \\(k\\). sorszámú hónapban az egyes <i>hat</i>ok \\(6^{k-1}\\) napból állnak. Hány napból áll Hatosországban a tavasz (azaz a március, április és május hónapok összesen)?</p>",
      },
      en: {
        problemText: "<p>In Sixland the calendar looks like this: a year consists of 12 months, and every month consists of 6 <i>six</i>es. The months have the same names as ours (from January to December). The <i>six</i>es are of different lengths in different months, however: in the \\(k\\)th month each <i>six</i> consists of \\(6^{k-1}\\) days. How many days does spring (that is, March, April and May together) have in Sixland?</p>",
      },
    },
  },
  '6nn983adx9--szamjegyei-legalabb-harommal-nagyobb': {
    answer: 31,
    content: {
      hu: {
        problemText: "<p>Hány olyan egész szám van \\(11\\) és \\(2021\\) között, melynek minden számjegye legalább \\(3\\)-mal nagyobb, mint az előző?</p>",
      },
      en: {
        problemText: "<p>How many integers between \\(11\\) and \\(2021\\) have the property that each of their digits is at least \\(3\\) larger than the previous one?</p>",
      },
    },
  },
  'h4ey3471bp--dora-dominokeszlete': {
    answer: 4,
    content: {
      hu: {
        problemText: "<p>Dóra az alábbi tíz dominóból álló készlettel játszik:</p><p>Dóra ezekből kirakta az alább látható ábrát. Néhány dominó függőlegesen, a többi pedig vízszintesen van forgatva.</p><p>Hány dominót helyezett függőlegesen a tíz közül? <i>(A dominók hátoldala üres.)</i></p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/14d/FqVadrxoI0bXD0O3-dominok.svg',
      },
      en: {
        problemText: "<p>Dóra is playing with the following set of ten dominoes:</p><p>Out of these, Dóra set out the figure below. Some dominoes are placed vertically, the others horizontally.</p><p>How many of the ten dominoes did she place vertically? <i>(The backs of the dominoes are blank.)</i></p>",
      },
    },
  },
  'p1o6016c7t--mocsar-kartyajatek': {
    answer: 11,
    content: {
      hu: {
        problemText: "<p>Egy este néhány gyerek a <i>mocsár</i> nevű kártyajátékot szeretné játszani 2 pakli franciakártyával (egy pakli 52 lap). A játék kezdetén az osztó az összes kártyát szétosztja a játékosok között a lehető legegyenlőbben (vagyis bármely két játékos lapjainak száma legfeljebb eggyel tér el egymástól). Így éppen 5 gyereknek jut eggyel több kártya, mint a többieknek.<br>Tíz órakor 3 gyerek elment aludni, a többiek játszottak tovább. Ezután már mindenkinek ugyanannyi lap jutott egy osztás során. Hányan játszottak eredetileg?</p>",
      },
      en: {
        problemText: "<p>One evening some children want to play a card game called <i>swamp</i> with 2 decks of French playing cards (52 cards per deck). At the start of the game the dealer deals all the cards among the players as equally as possible (that is, the numbers of cards of any two players differ by at most one). This way exactly 5 children get one card more than the others.<br>At ten o’clock 3 children went to bed, and the others played on. From then on, every player got the same number of cards in a deal. How many children were playing at the start?</p>",
      },
    },
  },
  '5tcdl9hjx1--negyzetracsba-metszo-egyenes': {
    answer: 73,
    content: {
      hu: {
        problemText: "<p>Az alábbi ábrán egy négyzetrácsba belemetsző egyenest láthatunk. Néhány keletkező négyszög területét az ábrába beírtuk. Mekkora a kérdőjellel jelölt rész területe?</p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/14d/6WeF2BLfKKYu4aD6-teruletek_abra.png',
      },
      en: {
        problemText: "<p>The figure below shows a line cutting through a square grid. The areas of some of the resulting quadrilaterals are written in the figure. What is the area of the region marked with a question mark?</p>",
      },
    },
  },
  '5qql5aiv7f--haromfele-szomszedos-szamjegy': {
    answer: 276,
    content: {
      hu: {
        problemText: "<p>Hány olyan négyjegyű pozitív egész szám van, melynek pontosan háromféle, egymással szomszédos értékű számjegye van? Például ilyen négyjegyű szám az 5464 vagy a 2001.<br><i>Két tízes számrendszerbeli számjegy akkor szomszédos értékű, ha a különbségük 1.</i></p>",
      },
      en: {
        problemText: "<p>How many four-digit positive integers have exactly three different digits, all consecutive in value? Such numbers are, for instance, 5464 and 2001.<br><i>Two decimal digits are consecutive in value if their difference is 1.</i></p>",
      },
    },
  },
  '5t673qcesh--trapez-szoge-ketszerese': {
    answer: 32,
    content: {
      hu: {
        problemText: "<p>Adott egy \\(ABCD\\) trapéz, amelynek alapjai \\(AD\\) és \\(BC\\). Az \\(AB\\) oldal hossza \\(13\\), \\(AD\\) hossza \\(14\\), valamint \\(CD\\) hossza \\(18\\) egység. Tudjuk, hogy az \\(ADC\\) szög kétszerese az \\(ABC\\) szögnek. Milyen hosszú a \\(BC\\) alap?</p>",
      },
      en: {
        problemText: "<p>Trapezoid \\(ABCD\\) has bases \\(AD\\) and \\(BC\\). Side \\(AB\\) is \\(13\\) long, \\(AD\\) is \\(14\\) long and \\(CD\\) is \\(18\\) long. We also know that angle \\(ADC\\) is twice angle \\(ABC\\). How long is base \\(BC\\)?</p>",
      },
    },
  },
  '39r0l0ymdo--jotunder-atm': {
    answer: 4045,
    content: {
      hu: {
        problemText: "<p>A \"Jótündér ATM\" úgy működik, hogy jelenlegi pénzünket megszorozza \\(a\\)-val, és még hozzáad \\(b\\) forintot. Sajnos - mint a legtöbb jótündér esetében - csak háromszor lehet szolgáltatását igénybe venni. Tudjuk, hogy ha háromszor használjuk az automatát, akkor a végén 21 forinttal többünk lesz, mint az eredeti pénzünk nyolcszorosa, bármennyi pénzünk is volt eredetileg. Ha Daninak most 2021 forintja van, és csak egyszer használja az ATM-et, akkor mennyi pénze lesz?</p>",
      },
      en: {
        problemText: "<p>The \"Good Fairy ATM\" works as follows: it multiplies our money by \\(a\\), and adds \\(b\\) forints to it. Unfortunately – as with most good fairies – its services can only be used three times. We know that if we use the machine three times, we end up with 21 forints more than eight times our original money, however much money we had to begin with. If Dani has 2021 forints now and uses the ATM only once, how much money will he have?</p>",
      },
    },
  },
  'z8ta9rdirz--abszolut-relativ-szamok': {
    answer: 247,
    content: {
      hu: {
        problemText: "<p>Egy pozitív egész számot <i>abszolút relatívnak</i> nevezünk, ha nincs benne nullás számjegy, és igaz rá, hogy bármely két számjegye relatív prím egymáshoz. Hány háromjegyű abszolút relatív szám van?<br><i>Két pozitív egész szám relatív prím egymáshoz, ha a legnagyobb közös osztójuk 1.</i></p>",
      },
      en: {
        problemText: "<p>We call a positive integer <i>absolutely relative</i> if none of its digits is zero, and any two of its digits are coprime. How many three-digit absolutely relative numbers are there?<br><i>Two positive integers are coprime if their greatest common divisor is 1.</i></p>",
      },
    },
  },
  '8z86ocxd5i--billy-vadnyugati-birtoka': {
    answer: 288,
    content: {
      hu: {
        problemText: "<p>Az alábbi térképen Billy vadnyugati birtoka van vastag vonallal jelölve. A birtok határa negyedkörívekből áll. A térképen minden kis négyzet területe 4 hektár. Hány hektáros Billy birtoka?</p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/14d/t5b5SXh4biRD6eL5-billy_birtoka.svg',
      },
      en: {
        problemText: "<p>The map below shows Billy’s land in the Wild West, marked by a bold line. The border of the land consists of quarter circles. On the map, the area of each small square is 4 hectares. How many hectares is Billy’s land?</p>",
      },
    },
  },
  '9e38hcxbzd--billy-lovai-ugralnak': {
    answer: 13,
    content: {
      hu: {
        problemText: "<p>Billy szabadon engedte a ménesét. A lovak ennek örömére egy négyzetrácsos rét rácsnégyzetein ugrálnak, amely rét minden irányban végtelen. Mindegyik ló az alábbi típusú ugrásokra képes: vízszintesen vagy függőlegesen valamelyik irányban hármat lép, majd balra fordul, és továbblép kettőt. Természetesen ugrás közben a ló nem ér le a földre.</p><p>A lovak éppen olyan mezőkön állnak, hogy semelyik kettő nem tud ugyanazon a mezőn találkozni ilyen ugrásokkal. Hány lova van Billynek, ha a számuk a lehető legnagyobb?</p><p><i>Az alábbi ábrán piros X-ek szemléltetik, hogy egy ugrás után egy ló mely mezőkön tud földet érni. Figyeljetek rá, hogy csak az ábrán látható négyféle ugrás lehetséges, nem pedig nyolcféle, mint a sakkban.</i></p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/14d/P36QaWPrsm0CP0wG-lougras_abra.png',
      },
      en: {
        problemText: "<p>Billy set his herd of horses free. To celebrate, the horses are jumping around on the squares of a grid meadow that is infinite in every direction. Each horse can make jumps of the following kind: it moves three squares horizontally or vertically in some direction, then turns left and moves two more. Of course, a horse does not touch the ground during a jump.</p><p>The horses are standing on squares such that no two of them can meet on the same square by such jumps. How many horses does Billy have, if their number is as large as possible?</p><p><i>In the figure below, red Xs show the squares where a horse can land after one jump. Note that only the four kinds of jump in the figure are possible, not eight as in chess.</i></p>",
      },
    },
  },
  'vlanqnsdpw--digitalis-ora-tiz-vonalka': {
    answer: 8,
    content: {
      hu: {
        problemText: "<p>Egy digitális óra az alábbi módon, vonalkákkal jelzi ki a számjegyeket:</p><p>Az óra mindig négy számjeggyel mutatja az aktuális időt (00:00-tól 23:59-ig). Például 09:45-kor ez látható a kijelzőjén:</p><p>Hány olyan percváltás van egy nap során - az éjfélre váltást is beleértve -, amikor ezen az órán legalább 10 vonalka állapotot vált (azaz bekapcsoltról kikapcsoltra változik, vagy fordítva)?</p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/14d/wXxlcOCjzZkbcHNL-digitalis_ora.png',
      },
      en: {
        problemText: "<p>A digital clock displays the digits with dashes as follows:</p><p>The clock always displays the current time with four digits, from 00:00 to 23:59. For instance, at 09:45 the display shows the following:</p><p>How many times in a day – including the change at midnight – does the minute change make at least 10 dashes of the clock change state (that is, turn from off to on or the other way round)?</p>",
      },
    },
  },
  'ir27x41qjx--jimmy-haromszog-kertje': {
    answer: 325,
    content: {
      hu: {
        problemText: "<p>Jimmy derékszögű háromszög alakú kertje egy kör alakú szigeten helyezkedik el úgy, hogy a háromszög csúcsai a sziget partján vannak. Amikor a kertjét kerítéssel vette körbe, észrevette, hogy a legrövidebb oldala éppen 36 méterrel rövidebb, mint a leghosszabb, a harmadik oldalra pedig 48 méternyi kerítést kellett tennie. A kert belsejében egy olyan kör alapú házat épített fel, melynek az alapterülete a lehető legnagyobb. Jimmy megmérte, hogy hány méter a távolság a ház alapjának középpontja és a sziget középpontja között. Mennyi ezen érték négyzete?</p>",
      },
      en: {
        problemText: "<p>Jimmy’s garden, in the shape of a right-angled triangle, lies on a circular island, with the vertices of the triangle on the shore of the island. When he fenced the garden in, he noticed that its shortest side was exactly 36 metres shorter than its longest side, and the third side took 48 metres of fence. Inside the garden he built a house with a circular base, as large as possible. Jimmy measured the distance between the centre of the base of the house and the centre of the island. What is the square of this distance?</p>",
      },
    },
  },
  'csf9ftgstq--durer-csapatok-villamoson': {
    answer: 1764,
    content: {
      hu: {
        problemText: "<p>Két háromfős Dürer csapat villamossal utazik a versenyre. Találtak két szemközti, öt-öt ülésből álló szabad üléssort, ahova szeretnének leülni (mindenki egy ülésen foglal helyet). Hányféleképpen foglalhatták el a helyeiket, ha a különböző csapatok versenyzői nem ültek szomszédos ülésekre? Válaszként a lehetőségek számának <b>tizedrészét</b> adjátok meg!<br><i>Két ülésrendet pontosan akkor tekintünk különbözőnek, ha van olyan versenyző, aki a két ülésrendben különböző helyre ült le.</i> <i>Csak az azonos üléssorba tartozó, egymás melletti üléseket tekintjük szomszédosnak.</i></p>",
      },
      en: {
        problemText: "<p>Two Dürer teams of three are travelling to the competition by tram. They found two empty rows of five seats each, facing each other, and want to sit down there (everyone in one seat). In how many ways can they take their seats, if members of different teams do not sit in neighbouring seats? Submit <b>one tenth</b> of the number of possibilities!<br><i>Two seating arrangements are different exactly if someone sits in a different seat in the two. Only seats next to each other in the same row are considered neighbouring.</i></p>",
      },
    },
  },
  'r5v3jj56ul--atrendezodo-napok': {
    answer: 2011,
    content: {
      hu: {
        problemText: "<p>Egy napot <i>átrendeződőnek</i> nevezünk, ha az aznapi dátumban a hónap és nap két-két számjegyéből ki lehet rakni az év négy számjegyét. Például \\(2004.04.02.\\) átrendeződő nap volt. Melyik az az év a 21. században, amelyik a legtöbb átrendeződő napot tartalmazza? Ha több ilyen év is van, válaszként a legkésőbbit adjátok meg!<br><i>Figyeljetek arra, hogy a 2100 még 21. századi év lesz!</i></p>",
      },
      en: {
        problemText: "<p>We call a day <i>rearranging</i> if the year’s four digits can be put together from the two digits of the month and the two digits of the day in its date. For example, \\(2004.04.02.\\) was a rearranging day. Which year of the 21st century has the most rearranging days? If there are several such years, submit the latest one!<br><i>Note that 2100 is still a year of the 21st century!</i></p>",
      },
    },
  },
  '1hceh1ldv7--szamjegykartyak-legnagyobb-osszege': {
    answer: 1887,
    content: {
      hu: {
        problemText: "<p>Kartal, Bálint és Timi számjegykártyákkal játszanak. Az asztalon lévő három kártyán egy-egy számjegy található, a három számjegy összege \\(17\\). Először Kartal kirakott a három kártyából egy háromjegyű számot. Majd Bálint átrendezte a három kártyát úgy, hogy egy másik számot kapjon. Végül Timi is átrendezte a kártyákat, egy harmadik számot kapva. Ezek után észrevették, hogy nem volt olyan számjegykártya, ami hármójuk közül legalább kettőnek a számában ugyanazon a helyiértéken szerepelt volna. Legfeljebb mennyi lehet a hármójuk által kirakott háromjegyű számok összege?</p>",
      },
      en: {
        problemText: "<p>Kartal, Bálint and Timi are playing with some cards. There are three cards on the table, each showing one digit, and the sum of the three digits is \\(17\\). First Kartal arranged the cards to make a three-digit number, then Bálint rearranged them to get another three-digit number, and finally Timi rearranged them again to obtain a third one. At the end they noticed that no card was in the same position in two of the three numbers. At most what can the sum of the three numbers be?</p>",
      },
    },
  },
  'b3ond8p115--kettohatvanyok-negyzetszam': {
    answer: 1010,
    content: {
      hu: {
        problemText: "<p>Hány olyan \\(n\\) egész szám van \\(1\\) és \\(2021\\) között, melyre \\(2^n+2^{n+3}\\) négyzetszám?</p>",
      },
      en: {
        problemText: "<p>How many integers \\(n\\) between \\(1\\) and \\(2021\\) are there for which \\(2^n+2^{n+3}\\) is a perfect square?</p>",
      },
    },
  },
  'au8g9ca3je--derekszogu-haromszog-terulete': {
    answer: 375,
    content: {
      hu: {
        problemText: "<p>Adott egy \\(ABC\\) derékszögű háromszög, amelyben \\(ACB\\sphericalangle =90^\\circ\\). \\(D\\) az \\(AB\\) szakasz egy belső pontja, és \\(E\\) az \\(AC\\) szakasz egy belső pontja. Ismert, hogy \\(ADE\\sphericalangle =90^\\circ\\), és hogy az \\(AD\\) szakasz hossza \\(8\\) egység, a \\(DE\\) szakasz hossza \\(15\\) egység, a \\(CE\\) szakasz hossza pedig \\(3\\) egység. Hány négyzetegység az \\(ABC\\) háromszög területe?</p>",
      },
      en: {
        problemText: "<p>\\(ABC\\) is a right-angled triangle with \\(ACB\\sphericalangle =90^\\circ\\). \\(D\\) is an interior point of segment \\(AB\\), and \\(E\\) is an interior point of segment \\(AC\\). We know that \\(ADE\\sphericalangle =90^\\circ\\), and that segment \\(AD\\) is \\(8\\) long, segment \\(DE\\) is \\(15\\) long and segment \\(CE\\) is \\(3\\) long. What is the area of triangle \\(ABC\\)?</p>",
      },
    },
  },
  'mgpnohliry--bastya-kilenc-lepese': {
    answer: 288,
    content: {
      hu: {
        problemText: "<p>A \\(8\\times8\\)-as sakktábla bal alsó mezőjén áll egy bástya. Szeretnénk eljuttatni a jobb felső sarokmezőbe. Ehhez a bástyával pontosan 9 lépést kell tennünk úgy, hogy minden lépésben 3 vagy 4 mezővel toljuk odébb. Hányféle ilyen eljutás létezik?<br><i>A bástya minden lépésben vízszintesen vagy függőlegesen mozog.</i></p>",
      },
      en: {
        problemText: "<p>A rook stands on the bottom left square of an \\(8\\times8\\) chessboard. We want to get it to the top right corner square, in exactly 9 moves, each of which moves it 3 or 4 squares. How many ways are there to do this?<br><i>In each move the rook moves horizontally or vertically.</i></p>",
      },
    },
  },
  'qlm1reh6u2--dedi-pogacsai': {
    answer: 29,
    content: {
      hu: {
        problemText: "<p>Dédi dédunokái kilencen vannak. Dédit meglátogatja a nagycsalád egy része, így ő rengeteg (<i>tényleg</i> rengeteg) pogácsát sütött, hogy az érkező dédunokáit egyenlő arányban megkínálhassa velük. Dédi megállapította, hogy az elkészült pogácsák száma nem osztható \\(k\\)-val, így ha \\(k\\) dédunokája jön látogatóba, köztük nem tudná igazságosan szétosztani az elkészült egész pogácsákat. Ezzel a lendülettel dédi meg is evett \\(k\\) darab pogácsát. Ami viszont jó hír, hogy ha nem \\(k\\), hanem bármely más számú dédunokája is látogatná meg, a megmaradt pogácsákat köztük már egyenlően el tudná osztani.</p><p>Melyek azok a \\(2\\le k\\le 9\\) egész számok, melyekre dédi süthetett annyi pogácsát eredetileg, hogy a fentiek teljesülhessenek? Válaszként a megfelelő \\(k\\) értékek összegét adjátok meg!</p>",
      },
      en: {
        problemText: "<p>Great-granny has nine great-grandchildren. Part of the extended family is coming to visit her, so she baked a great many (<i>really</i> a great many) scones, so that she can share them equally among the great-grandchildren who come. She noticed that the number of scones she made is not divisible by \\(k\\), so if \\(k\\) of her great-grandchildren came to visit, she could not share the whole scones fairly among them. So she promptly ate \\(k\\) scones. The good news is that if not \\(k\\) but any other number of her great-grandchildren came to visit, she could share the remaining scones equally among them.</p><p>For which integers \\(2\\le k\\le 9\\) could Great-granny have baked a number of scones such that all this can happen? Submit the sum of the suitable values of \\(k\\)!</p>",
      },
    },
  },
  'w4je5v37qv--haromszog-sulyvonal-osszetolas': {
    answer: 90,
    content: {
      hu: {
        problemText: "<p>Adott egy háromszög, melynek \\(a\\) oldala \\(20 \\mathrm{cm}\\) hosszú, területe pedig \\(125 \\mathrm{cm}^2\\). Berajzoljuk az \\(a\\) oldalhoz tartozó súlyvonalat, e mentén kettévágjuk a háromszöget, majd egymás felé toljuk a keletkezett két darabot úgy, hogy közben az \\(a\\) oldalból keletkezett két szakasz végig az eredeti oldalegyenesen marad. Addig toljuk egymás felé a darabokat, amíg először el nem érjük azt, hogy a két szakasz közös része \\(4 \\mathrm{cm}\\) hosszú legyen. Hány \\(\\mathrm{cm}^2\\) az így keletkezett alakzatnak a területe?<br><i>A keletkezett alakzat a két darab uniója, ami egy hétszög.</i></p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/14d/joMTlfxfcNY6p9da-osszetolas_abra_D.png',
      },
      en: {
        problemText: "<p>A triangle is given. Its side \\(a\\) is \\(20 \\mathrm{cm}\\) long, and its area is \\(125 \\mathrm{cm}^2\\). We cut the triangle into two parts along the median to side \\(a\\). Then we move the two parts towards each other, such that the two segments of side \\(a\\) stay on the line of side \\(a\\) all the time. We move the two parts towards each other until the common part of the two segments first becomes \\(4 \\mathrm{cm}\\) long. What is the area of the resulting shape in \\(\\mathrm{cm}^2\\)?<br><i>The resulting shape is the union of the two parts, which is a heptagon.</i></p>",
      },
    },
  },
  'h3a65ev4g1--rui-tehenek-ara': {
    answer: 12,
    content: {
      hu: {
        problemText: "<p>Rui japán üzletember Amerikában, aki szarvasmarha-kereskedelemmel foglalkozik. A fekete csütörtöki napon még \\(2000\\) dollárért adta el egy-egy tehenét (a tehenei ára egységes). A válság kitörésével azonban hatalmas méretű ingadozások léptek fel a keresletben, amihez Rui is kénytelen volt igazodni. Minden nap kétszerezte, felezte, ötszörözte vagy ötödölte a tehenek előző napi árát (még centekben is hajlandó volt visszaadni a kuncsaftjainak). Tette mindezt úgy, hogy betartotta a híres japán babonát is, így a dollárokban vett ár egészrésze soha nem kezdődött 4-es számjeggyel.<br>Azon a napon, amikor Billy felkereste, hogy vásároljon tőle, egy-egy tehén ára \\(80\\) dollár volt. Legkevesebb hány nappal jártunk ekkor fekete csütörtök után?</p>",
      },
      en: {
        problemText: "<p>Rui is a Japanese businessman in America who trades in cattle. On Black Thursday he was still selling his cows for \\(2000\\) dollars each (all his cows had the same price). After the crash, however, demand fluctuated wildly, and Rui had to follow it. Every day he doubled, halved, multiplied by five or divided by five the previous day’s price of the cows (he was even willing to give change in cents). He did all this while keeping to the famous Japanese superstition, so the integer part of the price in dollars never started with the digit 4.<br>On the day Billy visited him to buy cows, the price of a cow was \\(80\\) dollars. At least how many days after Black Thursday was this?</p>",
      },
    },
  },
  'bepxkglv5q--digitalis-ora-nyolc-vonalka': {
    answer: 17,
    content: {
      hu: {
        problemText: "<p>Egy digitális óra az alábbi módon, vonalkákkal jelzi ki a számjegyeket:</p><p>Az óra mindig négy számjeggyel mutatja az aktuális időt (00:00-tól 23:59-ig). Például 09:45-kor ez látható a kijelzőjén:</p><p>Hány olyan percváltás van egy nap során - az éjfélre váltást is beleértve -, amikor ezen az órán legalább 8 vonalka állapotot vált (azaz bekapcsoltról kikapcsoltra változik, vagy fordítva)?</p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/14d/wXxlcOCjzZkbcHNL-digitalis_ora.png',
      },
      en: {
        problemText: "<p>A digital clock displays the digits with dashes as follows:</p><p>The clock always displays the current time with four digits, from 00:00 to 23:59. For instance, at 09:45 the display shows the following:</p><p>How many times in a day – including the change at midnight – does the minute change make at least 8 dashes of the clock change state (that is, turn from off to on or the other way round)?</p>",
      },
    },
  },
  'gmssfbojpy--haromszaz-oszthatosagi-allitas': {
    answer: 137,
    content: {
      hu: {
        problemText: "<p>Benedek a következő \\(300\\) állítást írja le egy lapra:</p><table cellpadding=\"4\" style=\"border-collapse:collapse;margin:auto\"><tr><td>\\(2 \\mid 1!\\)</td></tr><tr><td>\\(3 \\mid 1!\\)</td><td>\\(3 \\mid 2!\\)</td></tr><tr><td>\\(4 \\mid 1!\\)</td><td>\\(4 \\mid 2!\\)</td><td>\\(4 \\mid 3!\\)</td></tr><tr><td>\\(5 \\mid 1!\\)</td><td>\\(5 \\mid 2!\\)</td><td>\\(5 \\mid 3!\\)</td><td>\\(5 \\mid 4!\\)</td></tr><tr><td>\\(\\vdots\\)</td></tr><tr><td>\\(24 \\mid 1!\\)</td><td>\\(24 \\mid 2!\\)</td><td>\\(24 \\mid 3!\\)</td><td>\\(24 \\mid 4!\\)</td><td>\\(\\cdots\\)</td><td>\\(24 \\mid 23!\\)</td></tr><tr><td>\\(25 \\mid 1!\\)</td><td>\\(25 \\mid 2!\\)</td><td>\\(25 \\mid 3!\\)</td><td>\\(25 \\mid 4!\\)</td><td>\\(\\cdots\\)</td><td>\\(25 \\mid 23!\\)</td><td>\\(25 \\mid 24!\\)</td></tr></table><p>Hány igaz állítást írt le Benedek?</p><p><i>Az \\(|\\) jel az oszthatóságot jelenti, például \\(6\\mid 4!\\) jelentése: a \\(6\\) osztója a \\(4!\\) számnak.</i></p>",
      },
      en: {
        problemText: "<p>Benedek writes the following \\(300\\) statements on a piece of paper:</p><table cellpadding=\"4\" style=\"border-collapse:collapse;margin:auto\"><tr><td>\\(2 \\mid 1!\\)</td></tr><tr><td>\\(3 \\mid 1!\\)</td><td>\\(3 \\mid 2!\\)</td></tr><tr><td>\\(4 \\mid 1!\\)</td><td>\\(4 \\mid 2!\\)</td><td>\\(4 \\mid 3!\\)</td></tr><tr><td>\\(5 \\mid 1!\\)</td><td>\\(5 \\mid 2!\\)</td><td>\\(5 \\mid 3!\\)</td><td>\\(5 \\mid 4!\\)</td></tr><tr><td>\\(\\vdots\\)</td></tr><tr><td>\\(24 \\mid 1!\\)</td><td>\\(24 \\mid 2!\\)</td><td>\\(24 \\mid 3!\\)</td><td>\\(24 \\mid 4!\\)</td><td>\\(\\cdots\\)</td><td>\\(24 \\mid 23!\\)</td></tr><tr><td>\\(25 \\mid 1!\\)</td><td>\\(25 \\mid 2!\\)</td><td>\\(25 \\mid 3!\\)</td><td>\\(25 \\mid 4!\\)</td><td>\\(\\cdots\\)</td><td>\\(25 \\mid 23!\\)</td><td>\\(25 \\mid 24!\\)</td></tr></table><p>How many true statements did Benedek write down?</p><p><i>The symbol \\(|\\) denotes divisibility; for example, \\(6\\mid 4!\\) means that \\(6\\) is a divisor of \\(4!\\).</i></p>",
      },
    },
  },
  'y7aa2pkd6w--tortkifejezes-egesz-erteke': {
    answer: 807,
    content: {
      hu: {
        problemText: "<p>Hány olyan \\(1\\le x\\le 2021\\) egész szám van, melyre a \\[\\frac{2x^3-6x^2-3x-20}{5(x-4)}\\] kifejezés értéke egész szám?</p>",
      },
      en: {
        problemText: "<p>For how many integers \\(1\\le x\\le 2021\\) is the value of the expression \\[\\frac{2x^3-6x^2-3x-20}{5(x-4)}\\] an integer?</p>",
      },
    },
  },
  'wv1zd1bd43--graf-fokszamai-negyjegyu': {
    answer: 46,
    content: {
      hu: {
        problemText: "<p>Bertalan gondolt egy négyjegyű pozitív egész számra. Ezután rajzolt egy 4 csúcsú egyszerű gráfot, melynek a csúcsaiba valamilyen sorrendben beírta a gondolt számának négy számjegyét (minden csúcsba egyet). Mindezt úgy tette meg, hogy minden csúcsba éppen a csúcs fokszáma került. Hányféle számra gondolhatott Bertalan?<br><i>Egy egyszerű gráfban minden él két különböző csúcsot köt össze, és bármely két csúcs között csak legfeljebb egy él fut.</i></p>",
      },
      en: {
        problemText: "<p>Bertalan thought of a four-digit positive integer. Then he drew a simple graph on 4 vertices, and wrote the four digits of his number into its vertices in some order (one into each vertex), in such a way that each vertex got exactly its own degree. How many numbers could Bertalan have thought of?<br><i>In a simple graph every edge connects two different vertices, and there is at most one edge between any two vertices.</i></p>",
      },
    },
  },
  'np4l8u023r--polinom-masodfoku-egyutthato': {
    answer: 8,
    content: {
      hu: {
        problemText: "<p>Csaba megkereste az összes olyan \\(p\\) valós számot, melyre az alábbi \\(g(x)\\) polinom másodfokú tagjának együtthatója \\(2021\\). Mi ezen \\(p\\) értékek összege?</p><p>\\[g(x)=(x-1)^2(p+2x)^2\\]</p>",
      },
      en: {
        problemText: "<p>Csaba found all real numbers \\(p\\) for which the coefficient of the quadratic term of the polynomial \\(g(x)\\) below is \\(2021\\). What is the sum of these values of \\(p\\)?</p><p>\\[g(x)=(x-1)^2(p+2x)^2\\]</p>",
      },
    },
  },
  'oq66tiv6st--haromszog-sulyvonal-osszetolas-szogek': {
    answer: 90,
    content: {
      hu: {
        problemText: "<p>Adott egy háromszög, melynek \\(a\\) oldala \\(20 \\mathrm{cm}\\) hosszú, területe pedig \\(125 \\mathrm{cm}^2\\). Tudjuk, hogy az \\(a\\) oldalon fekvő szögek közül az egyik kétszerese a másiknak. Berajzoljuk az \\(a\\) oldalhoz tartozó súlyvonalat, e mentén kettévágjuk a háromszöget, majd egymás felé toljuk a keletkezett két darabot úgy, hogy közben az \\(a\\) oldalból keletkezett két szakasz végig az eredeti oldalegyenesen marad. Addig toljuk egymás felé a darabokat, amíg először el nem érjük azt, hogy a két szakasz közös része \\(4 \\mathrm{cm}\\) hosszú legyen. Hány \\(\\mathrm{cm}^2\\) az így keletkezett alakzatnak a területe?<br><i>A keletkezett alakzat a két darab uniója, ami egy hétszög.</i></p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/14d/kaiTKQKnASRUYHkh-osszetolas_abra_EEp.png',
      },
      en: {
        problemText: "<p>A triangle is given. Its side \\(a\\) is \\(20 \\mathrm{cm}\\) long, and its area is \\(125 \\mathrm{cm}^2\\). We know that one of the angles on side \\(a\\) is twice the other. We cut the triangle into two parts along the median to side \\(a\\). Then we move the two parts towards each other, such that the two segments of side \\(a\\) stay on the line of side \\(a\\) all the time. We move the two parts towards each other until the common part of the two segments first becomes \\(4 \\mathrm{cm}\\) long. What is the area of the resulting shape in \\(\\mathrm{cm}^2\\)?<br><i>The resulting shape is the union of the two parts, which is a heptagon.</i></p>",
      },
    },
  },
  '1urs6qgiwd--trapez-szoge-haromszorosa': {
    answer: 133,
    content: {
      hu: {
        problemText: "<p>Adott egy \\(ABCD\\) trapéz, amelyben \\(AB \\parallel CD\\), \\(AB=70\\), \\(AD=32\\) és \\(BC=49\\). Tudjuk, hogy \\(ABC\\sphericalangle=3\\cdot ADC\\sphericalangle\\). Milyen hosszú a \\(CD\\) alap?</p>",
      },
      en: {
        problemText: "<p>In trapezoid \\(ABCD\\), \\(AB \\parallel CD\\), \\(AB=70\\), \\(AD=32\\) and \\(BC=49\\). We know that \\(ABC\\sphericalangle=3\\cdot ADC\\sphericalangle\\). How long is base \\(CD\\)?</p>",
      },
    },
  },
  'znsv745ehy--fuggveny-modulo-tizenhet': {
    answer: 48,
    content: {
      hu: {
        problemText: "<p>Hány olyan \\(f\\) függvény van \\(\\{1,2,\\dots,16\\}\\)-ból \\(\\{1,2,\\dots,16\\}\\)-ba, melyre minden \\({1\\le x\\le 16}\\) egész számra \\(f(f(x))-4x\\) osztható 17-tel?</p>",
      },
      en: {
        problemText: "<p>How many functions \\(f\\) from \\(\\{1,2,\\dots,16\\}\\) to \\(\\{1,2,\\dots,16\\}\\) are there such that \\(f(f(x))-4x\\) is divisible by 17 for every integer \\({1\\le x\\le 16}\\)?</p>",
      },
    },
  },
  'nwnc31ry6a--albrecht-kiralyi-csaladja': {
    answer: 20,
    content: {
      hu: {
        problemText: "<p>Albrecht királyi családot alapított. A családban mindenkinek pontosan \\(8\\) gyermeke van. Egyetlen, de fontos szabály van: bárki unokái közül legfeljebb \\(x\\)-et hívhatnak Bélának. (Albrecht egyik gyermekét sem hívják Bélának.) Mennyi \\(x\\) legkisebb értéke, amely esetén lehetséges, hogy egy adott időponttól kezdve a család minden újszülöttjének legyen Béla nevű egyenes ági felmenője a királyi családon belül?<br><i>Albrecht és leszármazottjai közül semelyik két személynek nincs közös gyermeke.</i></p>",
      },
      en: {
        problemText: "<p>Albrecht founded a royal family. In the family everyone has exactly \\(8\\) children. There is a single but important rule: at most \\(x\\) of anyone’s grandchildren may be called Béla. (None of Albrecht’s children is called Béla.) What is the smallest value of \\(x\\) for which it is possible that from some point in time on, every newborn of the family has an ancestor in the direct line called Béla within the royal family?<br><i>No two people among Albrecht and his descendants have a child in common.</i></p>",
      },
    },
  },
  '25ermijx50--negyzetracs-egybenyitasa': {
    answer: 2911,
    content: {
      hu: {
        problemText: "<p>Adott egy \\(2\\times 7\\) egységnégyzetből álló négyzetrács. A rácsban található mezőket minden oldalról falak szegélyezik (a belső falak két-két mező közös határoló falai). Szeretnénk egybenyitni a négyzetrács mezőit. Ehhez a belső falak közül lerombolunk néhányat úgy, hogy ezután a négyzetrács bármely mezőjéről bármely másikra el lehessen jutni úgy, hogy közben nem lépünk át falon. Hányféleképpen nyithatjuk egybe a rácsot, ha ehhez minimális számú falat döntünk le?</p><p><i>Az ábrán egy lehetséges egybenyitás látható. A jobb oldali ábrán a megmaradó belső falakat pirossal, a leromboltakat halvány rózsaszínnel jelöltük. Két egybenyitást akkor tekintünk azonosnak, ha mindkettőben pontosan ugyanazokat a falakat romboljuk le.</i></p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/14d/h7gpFykrgB3XFdgx-egybenyitas_abra.png',
      },
      en: {
        problemText: "<p>Consider a grid of \\(2\\times 7\\) unit squares. The squares of the grid are bordered by walls on every side (an inner wall is the common wall of two squares). We want to open the squares of the grid up into one: we demolish some of the inner walls so that afterwards one can get from any square of the grid to any other without crossing a wall. In how many ways can we open up the grid if we demolish as few walls as possible?</p><p><i>The figure shows one possible way. In the figure on the right, the remaining inner walls are red and the demolished ones light pink. Two ways are considered the same if exactly the same walls are demolished in both.</i></p>",
      },
    },
  },
  'm55twewuby--francia-falu-lakoi': {
    answer: 2401,
    content: {
      hu: {
        problemText: "<p>Egy francia faluban a lakók száma négyzetszám. Ha még 100 ember beköltözne a faluba, akkor a lakók száma egy négyzetszámnál eggyel több lenne, ha pedig még újabb 100 ember beköltözne, akkor ismét négyzetszám lenne. Hányan laknak a faluban, ha a lehető legkevesebben vannak?</p>",
      },
      en: {
        problemText: "<p>The number of inhabitants of a French village is a perfect square. If 100 more people moved into the village, the number of inhabitants would be one more than a perfect square, and if another 100 people moved in, it would be a perfect square again. How many people live in the village, if their number is as small as possible?</p>",
      },
    },
  },
  '03u9veh130--rettegett-joe-seriffvizsga': {
    answer: 146,
    content: {
      hu: {
        problemText: "<p>Rettegett Joe seriffvizsgára jelentkezik. A vizsgán három feladat van: nyomolvasás, célba lövés és lasszódobás. Minden feladatot egy adott (feladatonként eltérő) valószínűséggel old meg sikeresen, és a feladatok sikere egymástól független. A vizsgát akkor teljesíti, ha a 3 feladatból legalább kettőt sikeresen teljesít. Joe kiszámolta, hogy ha a nyomolvasással kezdi a vizsgát, és az sikerül neki, akkor 32% az esélye a vizsga teljesítésére. Ha célba lövéssel kezd, és az sikerül neki, akkor 49% az esélye a teljesítésre, míg ha egy sikeres lasszódobással kezdi a vizsgát, akkor 52%.</p><p>Annak az esélye (a vizsga előtt nézve), hogy Joe sikeresen teljesíti a seriffvizsgát, \\(\\frac{X}{1000}\\). Mennyi \\(X\\) értéke?</p>",
      },
      en: {
        problemText: "<p>Dreaded Joe applies for the sheriff exam. The exam has three tasks: tracking, target shooting and lasso throwing. He completes each task successfully with a given probability (different for each task), and the tasks succeed independently of each other. He passes the exam if he completes at least two of the 3 tasks successfully. Joe worked out that if he starts the exam with tracking and succeeds in it, his chance of passing is 32%. If he starts with target shooting and succeeds, his chance of passing is 49%, while if he starts with a successful lasso throw, it is 52%.</p><p>The probability (as seen before the exam) that Joe passes the sheriff exam is \\(\\frac{X}{1000}\\). What is the value of \\(X\\)?</p>",
      },
    },
  },
  'buclgf7kpo--billy-lovai-racspontokon': {
    answer: 306,
    content: {
      hu: {
        problemText: "<p>Billy lovai a sík azon pontjain ugrálnak, melyek mindkét koordinátája egész. Mindegyik ló az alábbi típusú ugrásokra képes: egy pontról átugorhat annak a \\((15,9)\\), \\((-9,15)\\), \\((-15,-9)\\) vagy \\((9,-15)\\) vektorral való eltoltjára.</p><p>A lovak éppen olyan pontokon állnak, hogy semelyik kettő nem tud ugyanazon a ponton találkozni ilyen ugrásokkal. Hány lova van Billynek, ha a számuk a lehető legnagyobb?</p>",
      },
      en: {
        problemText: "<p>Billy’s horses are jumping around on the points of the plane both of whose coordinates are integers. Each horse can make jumps of the following kind: from a point it can jump to its translate by the vector \\((15,9)\\), \\((-9,15)\\), \\((-15,-9)\\) or \\((9,-15)\\).</p><p>The horses are standing on points such that no two of them can meet on the same point by such jumps. How many horses does Billy have, if their number is as large as possible?</p>",
      },
    },
  },
  'rm70a6bu4t--fuggveny-modulo-tizenhet-negyszerese': {
    answer: 5105,
    content: {
      hu: {
        problemText: "<p>Hány olyan \\(f\\) függvény van \\(\\{1,2,...,16\\}\\)-ból \\(\\{1,2,\\ldots,16\\}\\)-ba, hogy \\(f(f(x))\\equiv 4f(x)\\) (mod 17) teljesül minden \\(1\\le x\\le 16\\) egészre? Válaszként az eredményt mod \\(10000\\) adjátok meg.</p>",
      },
      en: {
        problemText: "<p>How many functions \\(f\\) from \\(\\{1,2,\\ldots,16\\}\\) to \\(\\{1,2,\\ldots,16\\}\\) are there such that \\(f(f(x))\\equiv 4f(x)\\) (mod 17) holds for every integer \\(1\\le x\\le 16\\)? Submit the result modulo \\(10000\\).</p>",
      },
    },
  },
  '4sdu6f0ugg--pingpongverseny-fiuk-lanyok': {
    answer: 100,
    content: {
      hu: {
        problemText: "<p>Egy pingpongversenyen mindenki mindenkivel pontosan egyszer játszott. A verseny végén minden fiú háromszor annyi győzelmet ért el fiúk ellen, mint lányok ellen, és minden lány kétszer annyi lánytól kapott ki, mint fiútól. Hány résztvevője volt a pingpongversenynek, ha tudjuk, hogy 10-zel több fiú vett részt, mint lány? <i>Minden meccs egy ember győzelmével ér véget.</i></p>",
      },
      en: {
        problemText: "<p>At a table tennis competition, everyone played everyone else exactly once. At the end of the competition every boy had won three times as many matches against boys as against girls, and every girl had lost to twice as many girls as boys. How many competitors were there, if there were 10 more boys than girls? <i>Every match ends with one player winning.</i></p>",
      },
    },
  },
  'roay7yw4ch--negyszog-szamtani-sorozat': {
    answer: 22,
    content: {
      hu: {
        problemText: "<p>Egy konvex négyszög szögeinek nagyságai az óramutató járásával megegyező sorrendben egy számtani sorozatot alkotnak, valamint az oldalhosszai is egy számtani sorozatot alkotnak (ezek viszont nem feltétlenül az óramutató járásával megegyező sorrendben). Ha a négyszög nem négyzet, és a legrövidebb oldala \\(1\\) egység, akkor a kerülete \\(a+\\sqrt{b}\\), ahol \\(a\\) és \\(b\\) pozitív egész számok. Mennyi \\(a+b\\) értéke?</p>",
      },
      en: {
        problemText: "<p>The angles of a convex quadrilateral, in clockwise order, form an arithmetic sequence, and its side lengths also form an arithmetic sequence (though not necessarily in clockwise order). If the quadrilateral is not a square and its shortest side is \\(1\\) unit long, then its perimeter is \\(a+\\sqrt{b}\\), where \\(a\\) and \\(b\\) are positive integers. What is the value of \\(a+b\\)?</p>",
      },
    },
  },
};
