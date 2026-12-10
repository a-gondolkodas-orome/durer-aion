import type { CompetitionBank, ProblemBank } from '../src/sources';

// Edition 13's online round, relay only, as the relay practice site serves it:
// one competition per category, and the problems their relays use, each written
// once. Released, so the practice site may import it.

export const competitions: CompetitionBank = {
  'f3645sav6b--13-online-c': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: '9j0c7vx6qg--sakktabla-c', points: 3 },
        { problemId: 'jza5jz3f2a--csirkemuzeum', points: 3 },
        { problemId: 'bciehw17mg--durer-otszoge', points: 4 },
        { problemId: 'azczjrshxo--ikombi', points: 4 },
        { problemId: 'mi6hphlp0z--soteterdo', points: 4 },
        { problemId: 'yvj7tb5e0x--lampak', points: 5 },
        { problemId: 'x0vbf5wr89--susu', points: 5 },
        { problemId: 'f1tacrk0wa--irasjelek', points: 6 },
        { problemId: '3wt5gdtacx--akosebedel', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 13, round: 'online', category: 'C' },
  },
  '1b5g2t52z4--13-online-d': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'z7fc1w9jj9--sakktabla-d', points: 3 },
        { problemId: 'bqsw08chce--micimacko', points: 3 },
        { problemId: '4dbwfew8it--kirako', points: 3 },
        { problemId: 'mi6hphlp0z--soteterdo', points: 4 },
        { problemId: '30ii29fyai--ikea', points: 4 },
        { problemId: 've1pashtoy--fagyik', points: 5 },
        { problemId: 'rnd5bgq3nu--csempe', points: 5 },
        { problemId: 'yy3p3t75fk--konv4szog', points: 6 },
        { problemId: '78jmj7pyce--betumuvelet', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 13, round: 'online', category: 'D' },
  },
  'pfn3d7rvqi--13-online-e': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'rmxm54tlhn--tizeneggyel-oszthato-ketjegyuek', points: 3 },
        { problemId: 'iazban8cvi--levagott-tizszog', points: 3 },
        { problemId: '30ii29fyai--ikea', points: 3 },
        { problemId: '3wt5gdtacx--akosebedel', points: 4 },
        { problemId: 'yy3p3t75fk--konv4szog', points: 4 },
        { problemId: 'vcdpwdtkgt--susuv2', points: 4 },
        { problemId: 'rnd5bgq3nu--csempe', points: 5 },
        { problemId: '7kp39qiwl0--haromszog-dominok', points: 6 },
        { problemId: 'nub8w5s1uf--kartyak', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 13, round: 'online', category: 'E' },
  },
};

export const problems: ProblemBank = {
  '9j0c7vx6qg--sakktabla-c': {
    answer: 160,
    content: {
      hu: {
        problemText: "Egy sakktábla fehér mezőire ketteseket írtunk, míg a feketékre hármasokat. Mennyi a sakktáblán látható számok összege?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/13o/TbhTX84A40ohtNOi-sakktabla_c.svg',
      },
    },
  },
  'jza5jz3f2a--csirkemuzeum': {
    answer: 12,
    content: {
      hu: {
        problemText: "Terka nénje udvarában $6$ kecske, $14$ csirke és néhány macska van. Hány macskája van, ha tudjuk, hogy az udvarban lévő állatoknak összesen $100$ lába van?",
      },
    },
  },
  'bciehw17mg--durer-otszoge': {
    answer: 120,
    content: {
      hu: {
        problemText: "Dürer ötszöget rajzol egy festményére. Az első szögét $90^{\\circ}$-nak választja. Majd egyre nagyobbakat választ: $100^{\\circ}$-os, $110^{\\circ}$-os és $120^{\\circ}$-os szöget is rajzolt. Hány fokos az ötszög ötödik szöge?",
      },
    },
  },
  'azczjrshxo--ikombi': {
    answer: 15,
    content: {
      hu: {
        problemText: "Az EKIA bútorboltban egymásra pakolt kockákból álló tornyokat állítanak ki dekorációként. Minden toronyhoz pontosan $4$ zöld és $2$ sárga kockát használnak fel. Hányféle különböző tornyot készíthetnek?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/13o/6qU5wW8IyAUjSq2n-ikombi.svg',
      },
    },
  },
  'mi6hphlp0z--soteterdo': {
    answer: 4,
    content: {
      hu: {
        problemText: "Az ábrán a nagy sötét erdő térképe látható. Jancsi elindult a 10-es számmal jelzett tisztásról, és minden ösvényen pontosan egyszer sétált végig. Hányas számú tisztáson kötött ki végül?\\\\ (A tisztásokat pontokkal, az ösvényeket szakaszokkal jelöltük.)",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/13o/WHAlVZbE3iPciXZi-soteterdo.svg',
      },
    },
  },
  'yvj7tb5e0x--lampak': {
    answer: 24,
    content: {
      hu: {
        problemText: "Az ábrán látható $49$ kis négyzet mindegyikében egy-egy lámpa található. A lámpákat a vastag vonalakkal blokkokra osztottuk. Egy-egy blokkban vagy az összes lámpa ég, vagy egyik sem. A sorok és oszlopok egy részénél megadtuk, hogy hány lámpa ég bennük. Hány lámpa ég a táblán?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/13o/FXLg8uJJKntFwkuP-lampak.svg',
      },
    },
  },
  'x0vbf5wr89--susu': {
    answer: 3,
    content: {
      hu: {
        problemText: "Mint az közismert, Süsünek, a sárkánynak egy feje van. Kevésbé ismert, hogy testvéreinek 3-3, apjának 7, édesanyjának 19 feje van. A családban a fejek átlagos száma 6. Süsü nélkül azonban 7 a fejek átlagos száma. Hány testvére van Süsünek?",
      },
    },
  },
  'f1tacrk0wa--irasjelek': {
    answer: 34,
    content: {
      hu: {
        problemText: "Egy novellában minden mondatot egy pont, kérdőjel vagy felkiáltójel zár le. A mondatok közben csak vessző szerepel. \\\\ A novella minden mondatában egy vessző szerepel, illetve az első és az utolsó mondat is kérdőjelre végződik.\\\\ Bármely két szomszédos kérdőjel közt pontosan 2 darab pont szerepel, és a novella 1 darab felkiáltójelet tartalmaz.\\\\ Ha 6 darab kérdőjel szerepel a novellában, hány írásjel van benne összesen?\\\\ \\emph{(Írásjelnek a vessző, a pont, a kérdőjel és a felkiáltójel számít.)}",
      },
    },
  },
  '3wt5gdtacx--akosebedel': {
    answer: 22,
    content: {
      hu: {
        problemText: "Ákos ebédelni megy egy étterembe. Az étterem kínálata az alábbi (a hús nélküli fogásokat v-vel jelöltük): \\begin{itemize} \\item Levesek: gyümölcsleves (v), paradicsomleves (v), marhahúsleves. \\item Főételek: marhapörkölt, sertéscsülök, rántott sajt (v), rántott hús, mákos tészta (v). \\item Desszertek: fagyikehely (v), gyümölcstorta (v). \\end{itemize} Egy levest, egy főételt és egy desszertet szeretne enni, de nem hisz a vegetáriánus étrendben, így mindenképpen szeretne húst is enni. Hányféleképpen rendelhet?",
      },
    },
  },
  'z7fc1w9jj9--sakktabla-d': {
    answer: 320,
    content: {
      hu: {
        problemText: "Egy sakktábla fehér mezőire négyeseket írtunk, míg a feketékre hatosokat. Mennyi a sakktáblán látható számok összege?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/13o/UJb1bKQt225X3YJS-sakktabla_d.svg',
      },
    },
  },
  'bqsw08chce--micimacko': {
    answer: 4,
    content: {
      hu: {
        problemText: "Ugyan Micimackó Malackát nem találta otthon, de szerencsére felfedezte Malacka mézescsuprait. Kétféle méretű csuprot talált: 3 dl-est, illetve 4 dl-est. Mindegyik tele volt mézzel, és Micimackó meg is ette az összesen 13 dl mézet. Hány csuprot talált Malackánál?",
      },
    },
  },
  '4dbwfew8it--kirako': {
    answer: 14,
    content: {
      hu: {
        problemText: "Egy négyzethálós lapból kivágtunk egy téglalapot, majd azt az ábrán látható $4$ alakzatra vágtuk szét. Hány cm volt a téglalap kerülete, ha a négyzetháló kis négyzeteinek oldalai $1$~cm hosszúak?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/13o/eUDoH9TxSpQPH1jn-kirako.svg',
      },
    },
  },
  '30ii29fyai--ikea': {
    answer: 1650,
    content: {
      hu: {
        problemText: "Ákos, Kartal és Kristóf elmentek az AKIE-be. Mivel elfáradtak a vásárlásban, beültek az áruház éttermébe enni. Kristóf $5$ hotdogot és $8$ húsgolyót vett, és $1320$~Ft-ot fizetett, míg Kartal $990$~Ft-ért $3$ hotdogot és $7$ húsgolyót evett ebédre. Hány forintot fizetett Ákos, ha ő $7$ hotdogot és $9$ húsgolyót rendelt?",
      },
    },
  },
  've1pashtoy--fagyik': {
    answer: 21,
    content: {
      hu: {
        problemText: "A hirtelen jött októberi melegben Dani egy 3 gombócos fagyit szeretne enni. Vanília-, csoki-, ill. citromfagyi kapható, de nem szereti, ha a citromra közvetlenül csokit tesznek. \\\\ Hányféleképpen tud fagyit kérni?\\\\ \\emph{(Két fagyit akkor is különbözőnek tekintünk, ha csak a gombócok sorrendjében térnek el. Természetesen Dani választhat azonos ízű gombócokat a fagyijába.)}",
      },
    },
  },
  'rnd5bgq3nu--csempe': {
    answer: 72,
    content: {
      hu: {
        problemText: "Az ábrán látható egybevágó csempéken szereplő ívek mindegyike olyan negyedkörív, amelynek a középpontja a megjelölt pontok egyike. Hány $\\text{cm}^2$ egy csempe területe, ha egy álló csempe magassága (a pirossal jelölt szakasz hossza) 12 cm?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/13o/lMKehkRlTpKovbH2-csempe.svg',
      },
    },
  },
  'yy3p3t75fk--konv4szog': {
    answer: 60,
    content: {
      hu: {
        problemText: "Hány \\textbf{konvex} négyszöget határoznak meg az ábrán látható egyenesek?\\\\ \\emph{(Ne felejtsétek el, hogy konvex négyszöget keresünk.)}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/13o/a5vTmwERwk4c4j7P-konv4szog.svg',
      },
    },
  },
  '78jmj7pyce--betumuvelet': {
    answer: 8093,
    content: {
      hu: {
        problemText: "Az alábbi egyenlőségben az azonos betűk azonos, a különböző betűk különböző számjegyeket jelölnek:\n\n$$\\overline{ER\\text{\\textit{Ő}}S}+\\overline{ERD\\text{\\textit{Ő}}}=\\overline{D\\text{\\textit{Ü}}RER}$$ Mennyi az $\\overline{\\text{\\textit{Ü}}RES}$ szó értéke?",
      },
    },
  },
  'rmxm54tlhn--tizeneggyel-oszthato-ketjegyuek': {
    answer: 495,
    content: {
      hu: {
        problemText: "Mit kapunk eredményül, ha összeadjuk az összes $11$-gyel osztható pozitív kétjegyű számot?",
      },
    },
  },
  'iazban8cvi--levagott-tizszog': {
    answer: 126,
    content: {
      hu: {
        problemText: "Egy szabályos tízszögnek az ábrán látható módon „levágjuk” az egyik csúcsát. Hány fok a keletkező kilencszög legkisebb belső szöge?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/13o/HIJiSzORbHF6OXPx-10szog.svg',
      },
    },
  },
  'vcdpwdtkgt--susuv2': {
    answer: 7,
    content: {
      hu: {
        problemText: "Süsü, a sárkány családjában a fejek számának átlaga 8. Mivel Süsünek csak egy feje van, a családja kitagadja őt, ezután a fejek számának átlaga 9-re nő a családban. Hányan maradnak a családban a kitagadás után?",
      },
    },
  },
  '7kp39qiwl0--haromszog-dominok': {
    answer: 4,
    content: {
      hu: {
        problemText: "Szabályos háromszögek egymáshoz illesztésével „dominókat” készítünk. 4 elemű dominóból háromféle van, ezek az ábrán láthatók. Hányféle 5 elemű dominó készíthető? \\\\ \\emph{(A forgatással vagy tükrözéssel egymásba vihető dominókat nem tekintjük különbözőnek.)}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/13o/9ODadZw4xdGCryF2-5elemes3szog.svg',
      },
    },
  },
  'nub8w5s1uf--kartyak': {
    answer: 4518,
    content: {
      hu: {
        problemText: "Kartal, Bálint, Gábor és Timi számjegykártyákkal játszanak. Az asztalra kiraknak 4 (nem feltétlenül különböző) számkártyát. Ebből a 4 számjegyből mindegyikük összeállít egy-egy négyjegyű számot, amit leírnak egy-egy papírlapra. Miután megmutatják egymásnak a számokat, észreveszik, hogy a Kartal, Bálint és Gábor által írt 3 darab négyjegyű szám összege éppen a Timi által leírt számmal egyezik meg. Melyik számot írta le Timi, ha az ő száma $4210$ és $4567$ között van?",
      },
    },
  },
};
