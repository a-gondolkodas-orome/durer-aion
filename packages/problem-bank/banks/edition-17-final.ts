import type { CompetitionBank, ProblemBank } from '../src/sources';

// Edition 17's final, relay only, as the relay practice site serves it: one
// competition per category, and the problems their relays use, each written
// once. Released, so the practice site may import it.
//
// The Hungarian is the relays' LaTeX source, E+ in English too, from its own
// English source; the other categories have none. Neither has hints.
//
// A problem has one image, so where the source has two pictures the figure is
// both, one above the other: the lighthouses' TikZ, and the burnt-out
// display's two PNGs. Those PNGs are the source's own, with no TikZ to
// convert, and clear enough to keep. The broken line's dot grid is redrawn
// in TikZ: its PNG is a blurry 154 pixels wide.

export const competitions: CompetitionBank = {
  '9sm50cynf5--17-final-a': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: '56ojbyo57h--datum-szamjegyei-nulla-ot', points: 3 },
        { problemId: 'gs9n5abhhx--horgaszfelszereles-elosztasa', points: 3 },
        { problemId: 'hh4ms7pipb--kaloz-korut-kincshez', points: 3 },
        { problemId: 'p3s1547585--kaloz-ugroiskola', points: 3 },
        { problemId: '3m4sds5upt--csillag-jegtabla-pingvinek', points: 4 },
        { problemId: 'grrkusft2j--anett-korcsolyazik', points: 4 },
        { problemId: '1ab1ddz2ti--rab-titkosirasa', points: 4 },
        { problemId: 'eztdjd2nvq--harom-nap-horgaszas', points: 4 },
        { problemId: 'x5vpofvtwc--vitorla-harmadolo-hajtogatasa', points: 5 },
        { problemId: '9hqw3u0nuh--polipok-gyongyei', points: 5 },
        { problemId: '3s0q1aqn6c--zsombor-ajtajai', points: 5 },
        { problemId: 'ji28yo6723--teglalapok-negyzetracson', points: 5 },
        { problemId: 'x7pcf59f9g--vilagitotornyok-utvonala', points: 6 },
        { problemId: 'uz8hrd31og--kaloz-aranytombjei', points: 6 },
        { problemId: '5am5wl1t0r--orveny-iranyitott-utjai', points: 6 },
        { problemId: 'ap2d0jz1z5--golyok-szinei', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 17, round: 'final', category: 'A' },
  },
  'g46vz4vqcp--17-final-b': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'gs9n5abhhx--horgaszfelszereles-elosztasa', points: 3 },
        { problemId: 'p3s1547585--kaloz-ugroiskola', points: 3 },
        { problemId: '3m4sds5upt--csillag-jegtabla-pingvinek', points: 3 },
        { problemId: 'grrkusft2j--anett-korcsolyazik', points: 3 },
        { problemId: '1ab1ddz2ti--rab-titkosirasa', points: 4 },
        { problemId: 'x5vpofvtwc--vitorla-harmadolo-hajtogatasa', points: 4 },
        { problemId: '9hqw3u0nuh--polipok-gyongyei', points: 4 },
        { problemId: '3s0q1aqn6c--zsombor-ajtajai', points: 4 },
        { problemId: 'ji28yo6723--teglalapok-negyzetracson', points: 5 },
        { problemId: 'x7pcf59f9g--vilagitotornyok-utvonala', points: 5 },
        { problemId: 'uz8hrd31og--kaloz-aranytombjei', points: 5 },
        { problemId: '5am5wl1t0r--orveny-iranyitott-utjai', points: 5 },
        { problemId: 'km5eh7seb8--bolha-ugrasai', points: 6 },
        { problemId: 'wy3clcvktj--harmas-szamjegyu-napok', points: 6 },
        { problemId: 'sopest300j--rombusz-teglalapon', points: 6 },
        { problemId: 'ap2d0jz1z5--golyok-szinei', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 17, round: 'final', category: 'B' },
  },
  'waggj7s1b0--17-final-c': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'wsjonwgkyu--kocka-fuggetlen-elei', points: 3 },
        { problemId: '4s6wmeg1gj--panna-kapitany-kora', points: 3 },
        { problemId: 'r0prs5cweo--negyel-oszthato-haromjegyu', points: 3 },
        { problemId: 'bfeeum8twt--albert-kapitany-kincses-szigete', points: 3 },
        { problemId: 'm9hpuqfb31--otszor-otos-tablazat-osszegei', points: 4 },
        { problemId: 'tn5ozxfqsi--kiegett-vonalka-kijelzon', points: 4 },
        { problemId: 'bou8k7x7nk--polip-csapjainak-bilincselese', points: 4 },
        { problemId: '9c7m4pvdcx--betuk-birodalma-szavazas', points: 4 },
        { problemId: '1yq9n1jwzl--dobokockakbol-ragasztott-test', points: 5 },
        { problemId: 'o8381ozgw9--fele-negyzet-harmada-kob', points: 5 },
        { problemId: '63ywjyzw1c--hangyak-korvonalakon', points: 5 },
        { problemId: '9hxu36czbc--homokvar-vizesarka', points: 5 },
        { problemId: '5ofi43xcn7--nyolcjegyu-kacsaszamok', points: 6 },
        { problemId: 'lsh2abjdez--sarga-teglatest-5x7x9', points: 6 },
        { problemId: 'tiixwtu9z5--kulonbsegek-latin-negyzetben', points: 6 },
        { problemId: 'gc2w13gktk--viragosztas-koruton', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 17, round: 'final', category: 'C' },
  },
  'xzzisar5a3--17-final-d': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: '4s6wmeg1gj--panna-kapitany-kora', points: 3 },
        { problemId: '4mswq3x76c--leila-kor-alaku-tengere', points: 3 },
        { problemId: 'm9hpuqfb31--otszor-otos-tablazat-osszegei', points: 3 },
        { problemId: '2atgctd7zc--quadropoly-borton', points: 3 },
        { problemId: '1yq9n1jwzl--dobokockakbol-ragasztott-test', points: 4 },
        { problemId: '8lu0p4gb56--kardhal-kedvenc-szamai', points: 4 },
        { problemId: 'o9dm0ioyxy--teglalapok-negyzete-egy-egyenesen', points: 4 },
        { problemId: 'o8381ozgw9--fele-negyzet-harmada-kob', points: 4 },
        { problemId: '5ofi43xcn7--nyolcjegyu-kacsaszamok', points: 5 },
        { problemId: '63ywjyzw1c--hangyak-korvonalakon', points: 5 },
        { problemId: 'lsh2abjdez--sarga-teglatest-5x7x9', points: 5 },
        { problemId: '48z6mp5kg4--morgan-kapitany-darts', points: 5 },
        { problemId: 'zcc1gzwbvm--hat-diak-pontszamai', points: 6 },
        { problemId: 'nqhan7w4zy--dorka-szamainak-szorzatai', points: 6 },
        { problemId: 'tiixwtu9z5--kulonbsegek-latin-negyzetben', points: 6 },
        { problemId: 'o7mpb7ems7--racspontokon-atmeno-sokszog', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 17, round: 'final', category: 'D' },
  },
  'ltukcha5mo--17-final-e': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: '2atgctd7zc--quadropoly-borton', points: 3 },
        { problemId: 'm9hpuqfb31--otszor-otos-tablazat-osszegei', points: 3 },
        { problemId: 'tn5ozxfqsi--kiegett-vonalka-kijelzon', points: 3 },
        { problemId: '1yq9n1jwzl--dobokockakbol-ragasztott-test', points: 3 },
        { problemId: 'o9dm0ioyxy--teglalapok-negyzete-egy-egyenesen', points: 4 },
        { problemId: 'g0nkw4fsve--tizennegy-jegyu-kacsaszamok', points: 4 },
        { problemId: '8lu0p4gb56--kardhal-kedvenc-szamai', points: 4 },
        { problemId: '63ywjyzw1c--hangyak-korvonalakon', points: 4 },
        { problemId: 'y76nvo3cmg--fele-harmada-otode-hatvany', points: 5 },
        { problemId: 'zcc1gzwbvm--hat-diak-pontszamai', points: 5 },
        { problemId: '48z6mp5kg4--morgan-kapitany-darts', points: 5 },
        { problemId: 'tiixwtu9z5--kulonbsegek-latin-negyzetben', points: 5 },
        { problemId: 'qn907dgc76--sarga-teglatest-3x3x5', points: 6 },
        { problemId: 'stewroj2nz--beirt-kor-erinto-kor', points: 6 },
        { problemId: 't2lqst0evu--buszok-arkarol-fuzerre', points: 6 },
        { problemId: '6bxoo1lbj6--magassagokbol-kerulet', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 17, round: 'final', category: 'E' },
  },
  'xkqdjl9qaw--17-final-e-plus': {
    languages: ['hu', 'en'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'g0nkw4fsve--tizennegy-jegyu-kacsaszamok', points: 3 },
        { problemId: '8lu0p4gb56--kardhal-kedvenc-szamai', points: 3 },
        { problemId: '63ywjyzw1c--hangyak-korvonalakon', points: 3 },
        { problemId: 'y76nvo3cmg--fele-harmada-otode-hatvany', points: 3 },
        { problemId: 'nqhan7w4zy--dorka-szamainak-szorzatai', points: 4 },
        { problemId: '48z6mp5kg4--morgan-kapitany-darts', points: 4 },
        { problemId: '7wrb273xor--nyolc-diak-pontszamai', points: 4 },
        { problemId: 'syad992nk3--sarga-teglatest-3x5x5', points: 4 },
        { problemId: 'ebjar9arhw--szuletesnap-hatvanyban', points: 5 },
        { problemId: 'stewroj2nz--beirt-kor-erinto-kor', points: 5 },
        { problemId: 'tiixwtu9z5--kulonbsegek-latin-negyzetben', points: 5 },
        { problemId: '6bxoo1lbj6--magassagokbol-kerulet', points: 5 },
        { problemId: 't2lqst0evu--buszok-arkarol-fuzerre', points: 6 },
        { problemId: 'xuv39b15sh--negytenyezos-tortek-osszege', points: 6 },
        { problemId: 'hlwzdga2wg--egeszreszek-timinek', points: 6 },
        { problemId: 'c4dxbvh36x--pokoli-szamok', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 17, round: 'final', category: 'E+' },
  },
};

export const problems: ProblemBank = {
  '56ojbyo57h--datum-szamjegyei-nulla-ot': {
    answer: 62,
    content: {
      hu: {
        problemText: "A mai nap leírásában (2024. 01. 13.) minden számjegy szerepel 0-tól 4-ig. Hány nap múlva lesz a következő olyan nap, aminek a leírásában minden számjegy szerepel 0-tól 5-ig?",
      },
    },
  },
  'gs9n5abhhx--horgaszfelszereles-elosztasa': {
    answer: 6,
    content: {
      hu: {
        problemText: "Bogi, Dorka, Andris és Kristóf horgászni mennek. A horgászáshoz magukkal kell vinniük egy vödröt, egy horgászbotot, egy kukacos dobozt és egy hálót. Bogi vödröt, horgászbotot és hálót tud vinni, de kukacos dobozt nem. Dorka csak horgászbotot tud hozni. Andris csak horgászbotot és hálót tud szerezni, Kristóf viszont mind a négyet tudja hozni. Ha azt szeretnék, hogy mindenki pontosan az egyiket vigye, de mindenből legyen pontosan egy, akkor ki vigye a hálót? \\textbf{Válaszként az adott ember nevének betűszámát adjátok meg.}",
      },
    },
  },
  'hh4ms7pipb--kaloz-korut-kincshez': {
    answer: 5,
    content: {
      hu: {
        problemText: "Egy kalóz az alábbi térképen X-szel jelölt városban rejtette el a kincsét, mielőtt a helyőrség üldözni kezdte. Legkevesebb hány másik várost kell érintenie azelőtt, mielőtt vissza tud térni a kincséhez, ha csak a térképen jelölt utakon haladhat és az üldözői miatt sosem fordulhat vissza?\n\n\\textit{Az ábrán a pontok a városokat, a szakaszok az utakat jelölik. Ha a kalóz egy úton elindul, akkor csak a következő városban változtathat irányt.}",
        imageUrl: "https://durerimages.s3.eu-north-1.amazonaws.com/17d/tQuUfkUTbqYDcUak-korut.svg",
      },
    },
  },
  'p3s1547585--kaloz-ugroiskola': {
    answer: 48,
    content: {
      hu: {
        problemText: "Jack, a féllábú kalóz, az ábrán látható ugróiskolán játszik. Úgy szokott végigugrálni, hogy amelyik sorban két mező van, ott csak az egyikre ugrik rá, de minden más mezőt érint. Jack egyszer úgy ugrált végig (csak odafele ment, visszafele nem), hogy az általa kihagyott mezőkön lévő számok szorzata éppen $120$ volt. Mennyi az összege azoknak a mezőknek, amikre ekkor ráugrott?",
        imageUrl: "https://durerimages.s3.eu-north-1.amazonaws.com/17d/FiBGlSfmdhMFgONk-kalozugroiskola.svg",
      },
    },
  },
  '3m4sds5upt--csillag-jegtabla-pingvinek': {
    answer: 4,
    content: {
      hu: {
        problemText: "Az ábrán látható, csillag alakú jégtábla úszott az óceán felszínén, rajta pingvinekkel. Egyszer csak a jégtábla háromszög alakú darabokra tört úgy, hogy minden darabon pontosan egy pingvin volt. Legkevesebb hány pingvin állhatott a jégtáblán, mielőtt darabokra tört volna?\n\n\\textit{A csillag szabályos, azaz a csillag oldalai páronként egy-egy egyenesre esnek.}",
        imageUrl: "https://durerimages.s3.eu-north-1.amazonaws.com/17d/UkLCLaeIfXVF6qJM-jegtabla.svg",
      },
    },
  },
  'grrkusft2j--anett-korcsolyazik': {
    answer: 10,
    content: {
      hu: {
        problemText: "Anett a 17 napos téli szünetet a Balatonnál fogja tölteni. Minden nap szeretne korcsolyázni, de egy adott napon csak akkor tud kimenni, ha az előtte lévő három napból legalább kettőn $-5~^{\\circ}\\mathrm{C}$ alatt volt a napi átlaghőmérséklet. Legalább hány napon kell, hogy $-5~^{\\circ}\\mathrm{C}$ alatt legyen a napi átlaghőmérséklet a szünetben ahhoz, hogy Anett minden nap ki tudjon menni korcsolyázni?",
      },
    },
  },
  '1ab1ddz2ti--rab-titkosirasa': {
    answer: 5096,
    content: {
      hu: {
        problemText: "Egy rab megüzente a társának egy széf kódját, viszont tudta, hogy a börtönőrök minden üzenetet átnéznek, így ezt titkosítva tette meg. Amikor titkosít, a rab kiválaszt egy $0$ és $9$ közti egész számot, majd az üzenetben minden számjegyet kicserél az ennyivel nagyobb számra úgy, hogy ha a kapott szám kétjegyű lenne, akkor csak az utolsó számjegyét írja le. Például ha a $2$-t választja, akkor $891$ helyett $013$-at ír. A börtönőrök lehallgattak egy telefonhívást a rab és társa között, melyben elhangzott a következő (eredetileg helyes) összeadás: $593+98=514$. Mi a széf kódja, ha az elfogott üzenetben $2763$-at olvastak az őrök, és a rab mindkétszer ugyanazt a titkosítást használta?",
      },
    },
  },
  'eztdjd2nvq--harom-nap-horgaszas': {
    answer: 12,
    content: {
      hu: {
        problemText: "Andris, Balázs és Kristóf három egymást követő napon elmentek horgászni. Az első napon 37, a másodikon 30, a harmadikon 26 halat fogtak összesen. A harmadik nap végén összeszámolták, hogy Andris 40 halat, míg Balázs csak 24-et fogott a három nap alatt. Azt is észrevették, hogy Andris és Balázs, ketten együtt az első két nap pontosan 50 halat fogtak. Hány halat fogott Kristóf a harmadik napon?",
      },
    },
  },
  'x5vpofvtwc--vitorla-harmadolo-hajtogatasa': {
    answer: 175,
    content: {
      hu: {
        problemText: "Néhány matróz bevisz egy $24 \\times 54$ méteres, téglalap alakú vitorlát a hajó rakodóterébe. A kapitányuk azt az utasítást adta nekik, hogy hajtsák félbe először jobbról, majd lentről, majd balról, majd fentről és úgy helyezzék el. Ők viszont rosszul emlékeztek az utasításra: ugyan a jó sorrendben hajtották össze, de mindig csak a harmadát hajtották rá a többi részére. Hány négyzetméterrel lett így a négy hajtás után nagyobb a vitorla területe, mint a kapitány elképzelése szerint lett volna?",
      },
    },
  },
  '9hqw3u0nuh--polipok-gyongyei': {
    answer: 72,
    content: {
      hu: {
        problemText: "Két nagy és öt kis polip elindulnak hazafelé a korallzátonyról. Csak az egyikük tudja az utat hazafelé, ezért összekapaszkodnak egy összefüggő alakzattá, hogy ne tévedjenek el. Két polip úgy tud összekapcsolódni, hogy egy-egy csápjukat összefonják. Minden nagy polip minden szabad csápjában $3$ igazgyöngyöt, minden kis polip minden szabad csápjában $1$ igazgyöngyöt tud vinni. Azokkal a csápokkal amikkel egymást fogják, nem tudnak gyöngyöt fogni. Legfeljebb hány gyöngyöt tudnak hazavinni, ha ők döntik el, hogy hogyan kapaszkodnak össze?\n\n\\textit{Mindegyik polipnak 8 csápja van.}",
      },
    },
  },
  '3s0q1aqn6c--zsombor-ajtajai': {
    answer: 7,
    content: {
      hu: {
        problemText: "Zsombor házában minden helyiségnek pontosan három ajtaja van. Hány helyiségből áll Zsombor háza, ha összesen $11$ ajtaja van, és ezek közül az egyik a bejárati ajtó?\n\n\\textit{A házban minden helyiség téglalap alakú.}",
      },
    },
  },
  'ji28yo6723--teglalapok-negyzetracson': {
    answer: 526,
    content: {
      hu: {
        problemText: "Csenge rajzolt a négyzetrácsos füzetébe egy $30$ egység hosszú, $20$ egység széles téglalapot, aminek az oldalai a rácsvonalakra esnek. Hány olyan téglalap van a rajzolt téglalapban, aminek az oldalai 10 és 8 egység hosszúak és az oldalak szintén a rácsvonalakra esnek?\n\n\\textit{A nagy és a kis téglalap határai eshetnek egybe.}",
      },
    },
  },
  'x7pcf59f9g--vilagitotornyok-utvonala': {
    answer: 32,
    content: {
      hu: {
        problemText: "Lili szeretne eljutni a vitorlásával az $\\times$ jellel jelölt mezőre az éjszaka közepén. Ahhoz, hogy ne tévedjen el, megkérte barátját, Sárát, hogy kapcsolja fel néhány világítótorony fényét. A felkapcsolt világítótornyok négy irányba (balra, jobbra, felfelé, lefelé) világítanak a legközelebbi szárazföldet tartalmazó mezőig (lásd ábra). Sára úgy kapcsolt fel három világítótornyot, hogy Lili végig megvilágított úton tudjon eljutni az ${\\mathbf\\times}$-szel jelölt mezőre. Melyik világítótornyokat kapcsolta fel Sára? \\textbf{Válaszként a három felkapcsolt világítótorony számának szorzatát adjátok meg.}\n\n\\textit{A hajó mindig csak oldalszomszédos mezőre tud továbbhaladni. A kezdő és végmezőt is meg kell világítaniuk a tornyoknak.}",
        imageUrl: "https://durerimages.s3.eu-north-1.amazonaws.com/17d/kCkmN8iagOMihPV2-vilagitotorony.svg",
      },
    },
  },
  'uz8hrd31og--kaloz-aranytombjei': {
    answer: 15,
    content: {
      hu: {
        problemText: "A Szélkirálynő kapitánya 13 aranytömböt rejtett el 11 ládában, melyek mindegyikében legfeljebb 2 tömb fér el. A hajón elbújt egy kalóz, aki minden éjszaka leoson a raktárba és ott vagy feltör és beleles egy új ládába, vagy minden korábban feltört ládát kinyit és átnéz. Ha talál aranytömbö(ke)t, akkor pontosan egyet ellop. Legalább hány éjszakára van szüksége a kalóznak, hogy biztosan megszerezzen 7 aranytömböt, ha a kapitány minden reggel újraosztja a megmaradt tömböket a 11 láda között?",
      },
    },
  },
  '5am5wl1t0r--orveny-iranyitott-utjai': {
    answer: 20,
    content: {
      hu: {
        problemText: "Egy hajó el szeretne jutni A-ból B-be az ábrán látható vonalak mentén haladva úgy, hogy egyik pontot sem érinti kétszer. Hányféleképpen tudja megtenni az utat, ha a hajó az áramlat miatt a nyilakkal jelölt utakon csak a nyíl irányába tud menni?",
        imageUrl: "https://durerimages.s3.eu-north-1.amazonaws.com/17d/cEh8cYgpMXbcA4a2-orveny.svg",
      },
    },
  },
  'ap2d0jz1z5--golyok-szinei': {
    answer: 163,
    content: {
      hu: {
        problemText: "Egy zsákban 180 színes golyó van. Minden golyó egyszínű, és a zsákban mindegyik színű golyóból ugyanannyi darab található. Legkevesebb hány golyót kell kihúzni a zsákból, hogy biztosan meg tudjuk állapítani, hogy hányféle színű golyó volt eredetileg a zsákban?",
      },
    },
  },
  'km5eh7seb8--bolha-ugrasai': {
    answer: 20,
    content: {
      hu: {
        problemText: "Egy bolha egy 5×5-ös táblázat bal alsó mezőjéből a jobb felsőbe szeretne eljutni úgy, hogy minden lépésben fel, le, jobbra vagy balra ugrik egy mezőt. Ezt úgy szeretné megtenni, hogy nincs egymás után három olyan ugrása, amik közül kettő ugyanolyan irányú. Legkevesebb hány lépésben érhet célba?",
      },
    },
  },
  'wy3clcvktj--harmas-szamjegyu-napok': {
    answer: 2697,
    content: {
      hu: {
        problemText: "Hányadik olyan nap a mostani évezredben a mai nap (2024. 01. 13.), amelyet számokkal leírva a nap, a hónap és az év közül legalább az egyik tartalmaz $3$-as számjegyet?\n\n\\textit{A mostani évezred első napja 2001. 01. 01.}",
      },
    },
  },
  'sopest300j--rombusz-teglalapon': {
    answer: 108,
    content: {
      hu: {
        problemText: "Az $ABCD$ téglalapban az $AB$ oldal felezőpontja $E$, a $BC$ oldal felezőpontja $F$, a $CD$ oldal felezőpontja $G$. Az $FHIJ$ négyszög egy rombusz, amelynek $HI$ oldala átmegy a $D$, az $IJ$ oldala az $A$ ponton. Hány milliméter az $IH$ szakasz hossza, ha az $AB$ szakasz hossza $112$ milliméter, az $EF$ szakasz hossza pedig $72$ milliméter?",
        imageUrl: "https://durerimages.s3.eu-north-1.amazonaws.com/17d/E55zbhB1VZU5RJEv-rombusz.svg",
      },
    },
  },
  'wsjonwgkyu--kocka-fuggetlen-elei': {
    answer: 4,
    content: {
      hu: {
        problemText: "Erik kiválasztotta egy kockának néhány élét úgy, hogy semelyik két kiválasztott élnek ne legyen közös végpontja. Legfeljebb hány élt választhatott ki?",
      },
    },
  },
  '4s6wmeg1gj--panna-kapitany-kora': {
    answer: 26,
    content: {
      hu: {
        problemText: "Zorka kíváncsi volt, hogy Panna kapitány hány éves, ezért megkérdezte tőle. Ő erre azt felelte, hogy pont 25 évvel idősebb, mint Tamás nevű fia. Hány éves Panna kapitány, ha Zorka tudja, hogy Tamás 12 év múlva pont fele olyan idős lesz, mint most Panna?",
      },
    },
  },
  'r0prs5cweo--negyel-oszthato-haromjegyu': {
    answer: 372,
    content: {
      hu: {
        problemText: "Melyik az egyetlen olyan 4-gyel osztható háromjegyű szám, aminek az első jegye eggyel nagyobb az utolsónál, továbbá az első és utolsó jegyének szorzata eggyel kisebb a középsőnél?",
      },
    },
  },
  'bfeeum8twt--albert-kapitany-kincses-szigete': {
    answer: 24,
    content: {
      hu: {
        problemText: "A Dürerencicás-tengeren Albert kapitány hajójával $15$ km-t hajózott egyenesen, majd derékszögben balra fordult és újabb $12$ km-en át szelte a habokat egyenes vonalban, ezt követően ismét derékszögben balra fordult és újabb $10$ km-t tett meg hajójával egyenesen, így követve egy kincses térkép pontos utasításait, eljutva az áhított kincses szigetre. Legfeljebb hány kilométert spórolhatott volna meg Albert, ha már előre tudta volna, hogy hol van a kincses sziget és rögtön oda ment volna egyenesen?",
      },
    },
  },
  'm9hpuqfb31--otszor-otos-tablazat-osszegei': {
    answer: 84,
    content: {
      hu: {
        problemText: "Kartal egy $5 \\times 5$-ös táblázat mezőit kitölti $1$-től $25$-ig az egész számokkal, minden mezőbe egy számot írva és minden számot egyszer felhasználva. Ezek után Benedek minden sor után, Dani pedig minden oszlop alá odaírja a benne szereplő számok összegét. Jóska kivonja a Benedek által leírt legnagyobb számból a Dani által leírt legkisebb számot. Mi a lehető legnagyobb szám, amit Jóska eredményül kaphatott?",
      },
    },
  },
  'tn5ozxfqsi--kiegett-vonalka-kijelzon': {
    answer: 5,
    content: {
      hu: {
        problemText: "Egy digitális kijelző egy $1$ és $9999$ közti egész számot képes kijelezni, és egyesével számol másodpercenként, vagy mindig növekvő, vagy mindig csökkenő irányban. Sajnos az egyesek helyiértékén álló számjegynek kiégett a jobb felső vonalkája (minden más működik). Béla valamennyi ideig folyamatosan nézte a kijelzőt, és ez alapján nem tudta eldönteni, hogy a számlálás felfelé, vagy lefelé megy-e. Legfeljebb hány különböző számot próbált a kijelző megjeleníteni ezalatt?\n\n\\textit{Amikor a kijelző eléri növekvő irányban a $9999$-et, vagy csökkenő irányban az $1$-et, megáll. A kijelző a szám előtt nem jelez ki nullákat, és a négy rész rendre az ezresek, százasok, tízesek és egyesek helyén lévő számjegyet mutatja.}\n\n\\textit{Az ábra felső részén látható példaként, hogy a kijelző hogyan jelzi ki a $637$ számot. Az alsó részén pedig az látszik, hogy a kijelző (ha minden pálcika jól működne) melyik számjegyet hogyan jelezné ki.}",
        imageUrl: "https://durerimages.s3.eu-north-1.amazonaws.com/17d/NZUalu5pH8kQIcuz-kiegett_vonal.svg",
      },
    },
  },
  'bou8k7x7nk--polip-csapjainak-bilincselese': {
    answer: 105,
    content: {
      hu: {
        problemText: "Egy bűnöző polipnak nyolc csápja van. Amikor a rendőrök elfogják, négy bilincs segítségével, párosával akarják lebilincselni a csápjait. Minden csápot pontosan egy másikkal bilincselnek össze. Hányféleképpen tudják ezt megtenni?\n\n\\textit{Két bilincselési mód akkor különböző, ha van olyan csápja, amelyik másikkal van összebilincselve.}",
      },
    },
  },
  '9c7m4pvdcx--betuk-birodalma-szavazas': {
    answer: 40,
    content: {
      hu: {
        problemText: "A Betűk Birodalmában választásokat tartanak, ahol a három jelölt $A$, $B$ és $C$. Összesen $40$ szavazó dönt, akik $8$ darab $5$ fős csapatba oszlanak, majd minden csapat $2$ főszavazatot ad le. Pontosan azok a jelöltek kapnak egy csapattól főszavazatot, akiket az adott csapat legalább $2$ tagja támogat. Ha csak egy ilyen jelölt van, akkor $2$ főszavazatot kap a csapattól, ha pedig kettő, akkor ők $1$-$1$ főszavazatot kapnak. Mind a $40$ szavazó pontosan egy jelöltet támogat: $A$-t 16-an, $B$-t 12-en és $C$-t is $12$-en. Jelölje $x$, illetve $y$ azt, hogy a $16$ főszavazatból legalább, illetve legfeljebb hányat kaphat $A$. Mennyi $x\\cdot{y}$?",
      },
    },
  },
  '1yq9n1jwzl--dobokockakbol-ragasztott-test': {
    answer: 273,
    content: {
      hu: {
        problemText: "Összeragasztottunk $25$ szabályos dobókockát az ábrán látható módon úgy, hogy bármely két összeragasztott lapon a pöttyök száma megegyezik. Legfeljebb mennyi lehet a felszínen található pöttyök száma?\n\n\\textit{A pöttyöktől eltekintve a test a másik irányból nézve is ugyanígy néz ki. Egy dobókockát szabályosnak nevezünk, ha a szemközti lapokon a pöttyök száma összesen $7$.}",
        imageUrl: "https://durerimages.s3.eu-north-1.amazonaws.com/17d/pqVBVK6xfSN93AJe-dobokockatest.svg",
      },
    },
  },
  'o8381ozgw9--fele-negyzet-harmada-kob': {
    answer: 648,
    content: {
      hu: {
        problemText: "Melyik az a legkisebb pozitív egész szám, amelynek a fele négyzetszám, a harmada pedig köbszám?",
      },
    },
  },
  '63ywjyzw1c--hangyak-korvonalakon': {
    answer: 14,
    content: {
      hu: {
        problemText: "Az ábrán látható körvonalakon $9$ hangya járkál, mindannyian azonos, állandó sebességgel, anélkül, hogy megfordulnának vagy megállnának. Amikor egy hangya két kör érintési pontjára ér, választhat, hogy a két egymást érintő körvonal közül melyiken halad tovább előre, de ekkor sem fordulhat meg. Amikor két hangya szembetalálkozik egymással, akkor az egyik átmászik a másikon, és ha útjuk során korábban még nem találkoztak, akkor egyikük felkiált. Legfeljebb hányszor kiálthatnak fel a hangyák összesen, ha kezdetben az ábrán látható helyekről a megjelölt irányokba indulnak el?\n\n\\textit{Tudjuk, hogy a megadott kezdőhelyzetből indulva nem fordulhat elő olyan, hogy két hangya úgy találkozik, hogy éppen ugyanabba az irányba néznek.}",
        imageUrl: "https://durerimages.s3.eu-north-1.amazonaws.com/17d/ZP6UhOBt9Cpd4qab-hangyakor.svg",
      },
      en: {
        problemText: "On the circles of the diagram there are $9$ ants walking around, all of them with the same constant speed and without turning around or stopping. Whenever an ant reaches a point of tangency of two circles, it can choose which of the two circles it continues on, but without turning around. An ant cannot turn around even when it switches to another circle. Each time two ants meet, one of them climbs over the other and if they have not met before, one of them shouts once. What is the maximum number of times that the ants could have shouted if their initial positions and directions are as shown on the diagram?\n\n\\textit{We know that it is not possible that two ants meet while travelling in the same direction.}",
        imageUrl: "https://durerimages.s3.eu-north-1.amazonaws.com/17d/ZP6UhOBt9Cpd4qab-hangyakor.svg",
      },
    },
  },
  '9hxu36czbc--homokvar-vizesarka': {
    answer: 3000,
    content: {
      hu: {
        problemText: "Óxisz szigetének tengerpartján egy szabályos háromszög alapú homokvárat építettek, melyet vizesárokkal vettek körül az ábrán látható módon, aminek alapja téglalapokból és rombuszokból épül fel. A vizesárok mélysége a téglalap alapú részeken $35$ cm, a rombusz alapú részeken $\\sqrt{12}$ dm. A homokvár oldalai 2 méter, a rombuszok oldalai 1 méter hosszúak. Hány liter vízre volt szükség a vizesárok teletöltéséhez?",
        imageUrl: "https://durerimages.s3.eu-north-1.amazonaws.com/17d/wzU6EhncJSM6f6bt-sokszogorszag.svg",
      },
    },
  },
  '5ofi43xcn7--nyolcjegyu-kacsaszamok': {
    answer: 120,
    content: {
      hu: {
        problemText: "Egy számot nevezzünk \\textit{kacsaszámnak}, ha a számot visszafelé kiolvasva az eredetinél nagyobb számot kapunk. Csak az $1$-es és $2$-es számjegyek felhasználásával hány nyolcjegyű kacsaszám írható le?\n\n\\textit{Például a $37145$ kacsaszám, mert $54173\\gt 37145$.}",
      },
    },
  },
  'lsh2abjdez--sarga-teglatest-5x7x9': {
    answer: 575,
    content: {
      hu: {
        problemText: "Azonos méretű kiskockákból összeragasztottunk egy $5\\times 7\\times 9$-es téglatestet, melynek a középső kiskockája piros színű, a többi kiskocka pedig sárga, azonban mind különböző árnyalatú.\n\nAnita leszedett ebből néhány sárga kiskockát (legalább egyet) úgy, hogy egy olyan téglatest maradt, amelynek a felszínén nem látható piros szín. Hányféleképpen nézhetett ki a kapott téglatest?\n\n\\textit{Anita a téglatest aljáról is szedhetett le kiskockát, és a megmaradt téglatest minden lapja látható volt.}",
      },
    },
  },
  'tiixwtu9z5--kulonbsegek-latin-negyzetben': {
    answer: 2563,
    content: {
      hu: {
        problemText: "Töltsétek ki a táblázat mezőit az $1, 2, 3, 4, 5, 6$ számjegyekkel úgy, hogy minden sorban és oszlopban minden számjegy pontosan egyszer szerepeljen, és a táblázaton kívülre írt számok azt mutassák, hogy mi a legnagyobb szám, ami előáll az adott sorban/oszlopban két szomszédos mezőben álló szám különbségeként. \\textbf{Válaszként azt a négyjegyű számot adjátok meg, amit az ábrán szürkével jelölt négy mezőben lévő számjegyek fentről lefelé történő összeolvasásával kaptok!}",
        imageUrl: "https://durerimages.s3.eu-north-1.amazonaws.com/17d/OlzNiVLAvwVnTMcv-chigai.svg",
      },
      en: {
        problemText: "Fill in the grid with the digits $1, 2, 3, 4, 5, 6$ such that every row and column contains each digit exactly once. Furthermore, the numbers beside the grid indicate the highest absolute difference between any two consecutive digits in the row/column. \\textbf{The answer is the four digit number obtained by reading the digits in the grey squares from top to bottom.}",
        imageUrl: "https://durerimages.s3.eu-north-1.amazonaws.com/17d/OlzNiVLAvwVnTMcv-chigai.svg",
      },
    },
  },
  'gc2w13gktk--viragosztas-koruton': {
    answer: 194,
    content: {
      hu: {
        problemText: "Ibolya, Hanga, Kamilla és Rózsa virágokat osztanak a Bartolomeu körúton, melynek mindkét oldalán $26$-$26$ ház van. A házak párosával vannak, azaz minden házzal szemben van egy másik ház is az úttest túloldalán. Ibolya és Hanga csak a körút belső oldalán, Kamilla és Rózsa pedig csak a külső oldalán osztják a virágokat. Mind a négyen azonos irányban, ugyanattól a házpártól indulnak, és mindig egyszerre érkeznek meg a soron következő házpárhoz. Az első házpárnál mind a négyen osztanak virágot, majd ezután az út adott oldalán Ibolya és Kamilla minden második házba, Hanga minden harmadikba, Rózsa pedig minden ötödikbe visz virágot. Mennyi virágot osztanak szét összesen, ha addig osztják szét a virágokat ezzel a módszerrel, amíg minden házba jutott legalább egy?\n\n\\textit{Mind a négyen egyesével osztják a virágokat a meglátogatott házakba. A körút teljes kört zár be.}",
      },
    },
  },
  '4mswq3x76c--leila-kor-alaku-tengere': {
    answer: 50,
    content: {
      hu: {
        problemText: "Leila, a félszemű kalóz egy kör alakú tenger közepén volt hajójával. Naplementekor elindult kifelé valamelyik irányba és hajózott egyenesen 24 kilométert. Ám ekkor óriási vihar támadt, ami elfordította a hajót derékszögben balra. A vihar lecsendesedése után ebben az irányban hajózott még egyenesen 7 kilométert és végül ott ért partot. Hány kilométer a tenger átmérője?\n\n\\textit{A vihar alatt Leila lehorgonyzott, így a hajó nem mozdult el, csak elfordult.}",
      },
    },
  },
  '2atgctd7zc--quadropoly-borton': {
    answer: 5,
    content: {
      hu: {
        problemText: "A Quadropoly nevű társasjátékban Csaba börtönbe került. Egy játékos úgy próbálhat meg kiszabadulni a börtönből, hogy egyszerre dob két szabályos dobókockával. A próbálkozás akkor sikeres, ha a dobott számok összege $4$-gyel osztható. Mennyi annak a valószínűsége, hogy Csaba első próbálkozásra kiszabadul? \\textbf{Válaszként a tört legegyszerűbb alakjában a számláló és a nevező összegét adjátok meg!}",
      },
    },
  },
  '8lu0p4gb56--kardhal-kedvenc-szamai': {
    answer: 888,
    content: {
      hu: {
        problemText: "Egy kardhalnak speciális viszonya van a $8$-as számmal, így pontosan azok a háromjegyű számok a kedvencei, melyekre maga a szám, a számjegyek összege, és a számjegyek szorzata is osztható $8$-cal, de a számban nincsen $8$-cal osztható számjegy. Mennyi a kardhal kedvenc számainak összege?",
      },
      en: {
        problemText: "A swordfish has a special relationship with the number $8$, so its favourite numbers are exactly those three-digit numbers for which the number itself, the sum of its digits and the product of its digits are all divisible by $8$, but none of the number's digits are divisible by $8$. What is the sum of the swordfish's favourite numbers?",
      },
    },
  },
  'o9dm0ioyxy--teglalapok-negyzete-egy-egyenesen': {
    answer: 66,
    content: {
      hu: {
        problemText: "Adottak az $ABCD$ és $AEFG$ téglalapok úgy, hogy $E$ az $AB$ szakasz, $D$ pedig az $AG$ szakasz belső pontja. Legyen az $EF$ és $CD$ szakaszok metszéspontja $H$. Tudjuk, hogy $AEHD$ egy négyzet, aminek a területe $36$ egység, továbbá az $ABCD$ téglalap területe $10$-szerese az $AEFG$ téglalap területének. Hány egység hosszú az $AB$ szakasz, ha a $B$, $H$, $G$ pontok egy egyenesen vannak?",
      },
    },
  },
  '48z6mp5kg4--morgan-kapitany-darts': {
    answer: 45,
    content: {
      hu: {
        problemText: "Morgan kapitány az ábrán látható, négy szektorból álló táblára $9$ nyilat dobott. Ha egy nyíl eltalálta a táblát, akkor a nyíl pontértéke megegyezik az eltalált szektoron látható számmal. Ha egy nyíl nem találta el a táblát, akkor az nem ér pontot. Hányféle pozitív egész szám állhat az X helyén, ha Morgan összesen $175$ pontot ért el? \\textit{A szektorok határait nem találta el Morgan.}",
        imageUrl: "https://durerimages.s3.eu-north-1.amazonaws.com/17d/6I9rNEytwyAh9ZKP-darts.svg",
      },
      en: {
        problemText: "Captain Morgan threw $9$ darts aiming at the board composed of four sectors, depicted on the diagram. If a dart hit the board, then the Captain received points equal to the number in the sector that the dart hit. If the dart did not hit the board, the Captain received no points for that dart. How many distinct positive integers could be in the place of the X, if the Captain scored a total of $175$ points?\n\n\\textit{Captain Morgan didn't hit the border of any sector.}",
        imageUrl: "https://durerimages.s3.eu-north-1.amazonaws.com/17d/6I9rNEytwyAh9ZKP-darts.svg",
      },
    },
  },
  'zcc1gzwbvm--hat-diak-pontszamai': {
    answer: 180,
    content: {
      hu: {
        problemText: "Egy iskolából egy egyéni matematikaversenyen a 12.a és 12.b osztályokból három-három tanuló vett részt. Tudjuk, hogy a diákok a versenyen hat különböző pontszámot értek el, így a helyezéseik is különböznek. Matematikatanáruk csak a hat helyezés ismeretében megállapította, hogy a 12.b osztályosok pontszámainak összege nagyobb a 12.a osztályosok pontszámainak összegénél. Hányféle lehetett a hat diák sorrendje a versenyen?\n\n\\textit{A versenyen két versenyző közül az végez előrébb, akinek több pontja van. Ha két versenyzőnek ugyanannyi pontja van, akkor ugyanannyiadik helyen végeznek. A tanár a versenyen elérhető maximális pontszámot sem ismeri.}",
      },
    },
  },
  'nqhan7w4zy--dorka-szamainak-szorzatai': {
    answer: 31,
    content: {
      hu: {
        problemText: "Dorka leírt egy papírra néhány különböző pozitív egész számot az alábbi tulajdonsággal: Lili bármely $2\\le K\\le 100$ egész számra is gondol, tud találni a Dorka által leírt számok között néhány különbözőt (legalább egyet), melyeknek a szorzata éppen $K$. Legkevesebb hány számot írt le Dorka?",
      },
      en: {
        problemText: "Dorka wrote some different positive integers on a piece of paper with the following property: for any integer $2\\le K\\le 100$ that Lili thinks of, she can find some distinct numbers (at least one) among the ones written by Dorka whose product is exactly $K$. At least how many numbers did Dorka write on the paper?",
      },
    },
  },
  'o7mpb7ems7--racspontokon-atmeno-sokszog': {
    answer: 62,
    content: {
      hu: {
        problemText: "Az ábrán szereplő $3 \\times 4$-es rács $12$ pontját összekötöttük valamilyen sorrendben úgy, hogy egy olyan sokszöget kaptunk, melynek kerülete minden rácsponton pontosan egyszer halad át és minden csúcsa a pontok egyike. Hányféle lehetett a kapott sokszög?\n\n\\textit{A sokszög kerülete nem lehet önmetsző, és nem is érintkezhet saját magával. A forgatással vagy tükrözéssel egymásba vihető eseteket is különbözőnek tekintjük.}",
        imageUrl: "https://durerimages.s3.eu-north-1.amazonaws.com/17d/xScsYE79iZFhjQd0-torottvonal.svg",
      },
    },
  },
  'g0nkw4fsve--tizennegy-jegyu-kacsaszamok': {
    answer: 8128,
    content: {
      hu: {
        problemText: "Egy számot nevezzünk \\textit{kacsaszámnak}, ha a számot visszafelé kiolvasva az eredetinél nagyobb számot kapunk. Csak az $1$-es és $2$-es számjegyek felhasználásával hány $14$ jegyű kacsaszám írható le?\n\n\\textit{Például a $37145$ kacsaszám, mert $54173\\gt 37145$.}",
      },
      en: {
        problemText: "A number is called a \\textit{duck number} if by reading it backwards, we obtain a greater number than the original one. How many $14$-digit duck numbers can be written using only the digits $1$ and $2$?\n\n\\textit{For example, $37145$ is a duck number because $54173\\gt 37145$.}",
      },
    },
  },
  'y76nvo3cmg--fele-harmada-otode-hatvany': {
    answer: 1232,
    content: {
      hu: {
        problemText: "Legyen $N$ a legkisebb olyan pozitív egész, melynek fele négyzetszám, harmada köbszám, ötöde pedig egy egész szám ötödik hatványa. Hány pozitív osztója van $N$-nek?",
      },
      en: {
        problemText: "Let $N$ be the smallest positive integer such that the half of $N$ is a perfect square, the third of $N$ is a perfect cube and the fifth of $N$ is a perfect fifth power. How many positive divisors does $N$ have?",
      },
    },
  },
  'qn907dgc76--sarga-teglatest-3x3x5': {
    answer: 399,
    content: {
      hu: {
        problemText: "Azonos méretű kiskockákból összeragasztottunk egy $3\\times 3\\times 5$-ös téglatestet, melynek a középső kiskockája piros színű, a többi kiskocka pedig sárga, azonban mind különböző árnyalatú.\n\nAnita leszedett ebből néhány kiskockát (legalább egyet) úgy, hogy egy olyan téglatest maradt, amelynek a felszínén nem látható piros szín. Hányféleképpen nézhetett ki a kapott téglatest?\n\n\\textit{Anita a téglatest aljáról is szedhetett le kiskockát, és a megmaradt téglatest minden lapja látható volt.}",
      },
    },
  },
  'stewroj2nz--beirt-kor-erinto-kor': {
    answer: 64,
    content: {
      hu: {
        problemText: "Az $A$ középpontú $k$ kör sugara $14$ egység, és $B$ egy pont a körvonalon. Az $\\ell$ kör érinti az $AB$ szakaszt a felezőpontjában és érinti a $k$ kört is. Legyen $C$ az a pont, melyre az $ABC$ háromszög beírt köre $\\ell$. Hány egység az $ABC$ háromszög kerülete?",
      },
      en: {
        problemText: "The circle $k$ with centre $A$ has a radius of $14$ units, and $B$ is a point on $k$. The circle $\\ell$ is tangent to segment $AB$ in its midpoint and is also tangent to $k$. Let $C$ be the point for which the incircle of $ABC$ is $\\ell$. How many units is the perimeter of triangle $ABC$?",
      },
    },
  },
  't2lqst0evu--buszok-arkarol-fuzerre': {
    answer: 35,
    content: {
      hu: {
        problemText: "Hat település, Arka, Bőcs, Cák, Dég, Ete és Füzér egy út mentén egymás mellett helyezkedik el ilyen sorrendben. Az egymást követő falvak között buszjáratok közlekednek, minden szomszédos pár között állandó gyakorisággal. Ezek a gyakoriságok $5$, $7$, $9$, $11$ és $12$ perc az öt falupár között, de nem tudjuk, hogy milyen sorrendben. Egy napon Alex, Áron és Benedek három különböző időpontban ment el Arkáról Füzérre ezekkel a buszokkal: Alex 12:00-kor, Áron 12:01-kor, Benedek pedig 13:00-kor ért az arkai buszmegállóhoz. Azt is tudjuk, hogy míg Alex 14:20-kor, addig Áron csak 15:00-kor érkezett Füzérre. Hány perccel Áron után érkezett Benedek Füzérre?\n\n\\textit{A buszok pontosak, egész percben indulnak és érkeznek, az azonos falvak közt közlekedő buszok menetideje ugyanannyi, az átszállás nem kerül időbe, és mindhárman minden faluban az első lehetséges busszal mentek tovább.}",
      },
      en: {
        problemText: "Six villages, Arc, Bock, Chap, Deck, Et and Fuse are situated along a road in this order. There is a bus service between any pair of consecutive villages. For the five services, buses leave every $5$, $7$, $9$, $11$ and $12$ minutes, but we don't know which pair of consecutive villages corresponds to which frequency (between any two given villages, the frequency is constant). Today, Alex, Aron and Ben arrived at different times at the bus station in Arc: Alex arrived at 12:00, Aron at 12:01 and Ben at 13:00. They all aimed to get to Fuse; Alex arrived at the bus station in Fuse at 14:20, but Aron arrived only at 15:00. How many minutes elapsed between the arrivals of Aron and Ben in Fuse?\n\n\\textit{The buses come on time, they leave and arrive in a whole minute, buses between the same pair of villages always take the same time, transfer doesn't take any time, and they all took the earliest possible bus at each station.}",
      },
    },
  },
  '6bxoo1lbj6--magassagokbol-kerulet': {
    answer: 2600,
    content: {
      hu: {
        problemText: "Egy hegyesszögű háromszög magasságai $585$, $600$ és $936$ egység hosszúak. Hány egység hosszú a háromszög kerülete?",
      },
      en: {
        problemText: "The altitudes of an acute triangle are $585$, $600$ and $936$ units long. How many units is the perimeter of the triangle?",
      },
    },
  },
  '7wrb273xor--nyolc-diak-pontszamai': {
    answer: 8064,
    content: {
      hu: {
        problemText: "Egy iskolából egy egyéni matematikaversenyen a 12.a és 12.b osztályokból négy-négy tanuló vett részt. Tudjuk, hogy a diákok a versenyen nyolc különböző pontszámot értek el, így a helyezéseik is különböznek. Matematikatanáruk csak a nyolc helyezés ismeretében megállapította, hogy a 12.b osztályosok pontszámainak összege nagyobb a 12.a osztályosok pontszámainak összegénél. Hányféle lehetett a nyolc diák sorrendje a versenyen?\n\n\\textit{A versenyen két versenyző közül az végez előrébb, akinek több pontja van. Ha két versenyzőnek ugyanannyi pontja van, akkor ugyanannyiadik helyen végeznek. A tanár a versenyen elérhető maximális pontszámot sem ismeri.}",
      },
      en: {
        problemText: "At an individual maths competition there were $4$ students participating from each of the two classes 12.a and 12.b. We know that the students got 8 different total scores, meaning that their overall positions were also different. Simply by looking at the 8 positions, their teacher was able to conclude that the sum of scores of the students from class 12.b is greater than the sum from 12.a. What is the number of the possible orders of the eight students?\n\n\\textit{For any two students, the one having more points will have a higher position. If two students have the same score then their position is the same. The teacher does not even know the maximum possible score for the competition. }",
      },
    },
  },
  'syad992nk3--sarga-teglatest-3x5x5': {
    answer: 1041,
    content: {
      hu: {
        problemText: "Azonos méretű kiskockákból összeragasztottunk egy $3\\times 5\\times 5$-ös téglatestet, melynek a középső kiskockája piros színű, a többi kiskocka pedig sárga, azonban mind különböző árnyalatú.\n\nAnita leszedett ebből néhány kiskockát (legalább egyet) úgy, hogy egy olyan téglatest maradt, amelynek a felszínén nem látható piros szín. Hányféleképpen nézhetett ki a kapott téglatest?\n\n\\textit{Anita a téglatest aljáról is szedhetett le kiskockát, és a megmaradt téglatest minden lapja látható volt.}",
      },
      en: {
        problemText: "We glued together a $3\\times 5\\times 5$ cuboid from small cubes of the same size, where the middle cube is red and the rest of the cubes are yellow, each with a different shade.\n\nAnita removed some cubes (at least one) in such a way that the remaining object was a cuboid, with no visible red on its surface. In how many different ways could the resulting cuboid have looked?\n\n\\textit{Anita could have also removed cubes from the bottom of the cuboid, and all the faces of the remaining cuboid were visible.}",
      },
    },
  },
  'ebjar9arhw--szuletesnap-hatvanyban': {
    answer: 115,
    content: {
      hu: {
        problemText: "Gabi megkérdezte Benit, hogy mikor van a születésnapja. Erre Beni titokzatosan azt felelte, hogy csak azt árulja el, hogy mennyi $h^n$, ahol $h$ és $n$ rendre a születési dátumában a hónap és a nap sorszámát jelöli. Ebből az értékből Gabi még nem tudta meghatározni, hogy mikor van Beni születésnapja. Ezek alapján hány lehetséges napja van az évnek, amelyen Beni születhetett?",
      },
      en: {
        problemText: "Gabi asked Beni when his birthday was. Beni mysteriously replied that he is only telling the value of $m^d$, where $m$ and $d$ respectively represent the month and day of his date of birth. From this, Gabi has not yet been able to determine when Beni's birthday was. Based on this, how many possible days of the year are there on which Beni could have been born?",
      },
    },
  },
  'xuv39b15sh--negytenyezos-tortek-osszege': {
    answer: 1139,
    content: {
      hu: {
        problemText: "Mennyi $\\sum\\limits_{k=1}^{17} \\frac{1}{k(k+1)(k+2)(k+3)}$? \\textbf{Válaszként a tört legegyszerűbb alakjának számlálóját adjátok meg.}",
      },
      en: {
        problemText: "What is the value of $\\sum\\limits_{k=1}^{17} \\frac{1}{k(k+1)(k+2)(k+3)}$?\n\n\\textit{As an answer, give the numerator of the simplest form of the fraction.}",
      },
    },
  },
  'hlwzdga2wg--egeszreszek-timinek': {
    answer: 117,
    content: {
      hu: {
        problemText: "Benjamin gondolt egy $x$ valós számra, és elmondta Timinek az $\\left\\lfloor x^3\\right\\rfloor$ értéket. Timi azt elmondta nekünk, hogy ez egy $100$-nál nem nagyobb pozitív egész szám, valamint hogy $\\left\\lfloor x^3\\right\\rfloor$ ismeretében $\\left\\lfloor x^2\\right\\rfloor$ nem határozható meg egyértelműen. Jelölje $A$ azt, hogy ezen feltételek mellett a Timi által hallott szám értéke hányféle lehet. Ezután Benjamin gondolt egy $y$ valós számra is, és elmondta Timinek az $\\left\\lfloor y^4\\right\\rfloor$ értéket, majd Timi ismét elmondta nekünk, hogy ez egy $100$-nál nem nagyobb pozitív egész szám, továbbá azt is, hogy $\\left\\lfloor y^4\\right\\rfloor$ ismeretében $\\left\\lfloor y^3\\right\\rfloor$ nem határozható meg egyértelműen. Jelölje $B$ azt, hogy ezen feltételek mellett a Timi által másodjára hallott szám értéke hányféle lehet. Mennyi $A+B$?\n\n\\textit{Az $\\left\\lfloor r\\right\\rfloor$ jelölés az $r$ valós szám egészrészét jelöli, ami a legnagyobb olyan egész szám, amely $r$-nél nem nagyobb.}",
      },
      en: {
        problemText: "Benjamin thought of a real number $x$ and told Timi the value of $\\left\\lfloor x^3\\right\\rfloor$. We know from Timi that this is a positive integer not larger than $100$ and that by knowing the value of $\\left\\lfloor x^3\\right\\rfloor$, the value of $\\left\\lfloor x^2\\right\\rfloor$ cannot be determined uniquely. Let $A$ denote the number of possible values that Timi could have heard. After this Benjamin thought of a real number $y$ and told Timi the value of $\\left\\lfloor y^4\\right\\rfloor$. Timi also says that this second value is a positive integer not larger than $100$ and that by knowing the value of $\\left\\lfloor y^4\\right\\rfloor$, the value of $\\left\\lfloor y^3\\right\\rfloor$ cannot be determined uniquely. Let $B$ denote the number of possible values that Timi could have heard as the second value. What is the value of $A+B$?\n\n\\textit{The notation $\\left\\lfloor r\\right\\rfloor$ denotes the integer part of the real number $r$, which is the largest integer not greater than $r$.}",
      },
    },
  },
  'c4dxbvh36x--pokoli-szamok': {
    answer: 50,
    content: {
      hu: {
        problemText: "Egy $n$ pozitív egész számot nevezzünk \\textit{pokolinak}, ha $\\displaystyle\\frac{1! \\cdot 2! \\cdot \\ldots \\cdot 100!}{n!}$ egész és négyzetszám. Mennyi a pokoli számok összege?",
      },
      en: {
        problemText: "A positive integer $n$ is called \\textit{infernal} if $\\displaystyle\\frac{1! \\cdot 2! \\cdot \\ldots \\cdot 100!}{n!}$ is an integer and also a square of an integer. What is the sum of the infernal numbers?",
      },
    },
  },
};
