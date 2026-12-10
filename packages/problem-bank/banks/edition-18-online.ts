import type { CompetitionBank, ProblemBank } from '../src/sources';

// Edition 18's online round, relay only, as the relay practice site serves it:
// one competition per category, and the problems their relays use, each written
// once. Released, so the practice site may import it.
//
// The islands and the necklace figures have no TikZ source, so they are the
// source's PNGs.

export const competitions: CompetitionBank = {
  'gsf5vsom0c--18-online-c': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: '1569x1wrcz--3-kismalac', points: 3 },
        { problemId: 'p18r718vot--meteor', points: 3 },
        { problemId: 't39j1fs78e--torta', points: 4 },
        { problemId: 'bmmhhh0gm7--bicikli', points: 4 },
        { problemId: 'esdqperjmt--hatszog-konnyu', points: 4 },
        { problemId: 'qs28dydgs8--4-szin-csucs', points: 5 },
        { problemId: 'itsu5hpm4t--trapez', points: 5 },
        { problemId: 'qtyo4mqpz5--szamuraj', points: 6 },
        { problemId: 'iunomqhvk6--haromjegyu', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 18, round: 'online', category: 'C' },
  },
  'h7pdslziao--18-online-d': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'x4a5xquyhm--4-kismalac', points: 3 },
        { problemId: 'p18r718vot--meteor', points: 3 },
        { problemId: 'ed1y6rjt44--torta2', points: 4 },
        { problemId: 'rwm98b7z1z--fozes', points: 4 },
        { problemId: 'esdqperjmt--hatszog-konnyu', points: 4 },
        { problemId: 'itsu5hpm4t--trapez', points: 5 },
        { problemId: 'goe09q9m2n--egyenletrendszer', points: 5 },
        { problemId: 'iunomqhvk6--haromjegyu', points: 6 },
        { problemId: '6i0vudubtu--zsuzsi', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 18, round: 'online', category: 'D' },
  },
  'tvm0xfqqrb--18-online-e': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'huwzopjprj--5-kismalac', points: 3 },
        { problemId: 'zv3h247mmv--nyaklancok', points: 3 },
        { problemId: 'bmmhhh0gm7--bicikli', points: 4 },
        { problemId: 'goe09q9m2n--egyenletrendszer', points: 4 },
        { problemId: 'itsu5hpm4t--trapez', points: 4 },
        { problemId: 'qtyo4mqpz5--szamuraj', points: 5 },
        { problemId: 'x3xe8xho65--nyolcszog', points: 5 },
        { problemId: 'iunomqhvk6--haromjegyu', points: 6 },
        { problemId: '6i0vudubtu--zsuzsi', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 18, round: 'online', category: 'E' },
  },
};

export const problems: ProblemBank = {
  '1569x1wrcz--3-kismalac': {
    answer: 6,
    content: {
      hu: {
        problemText: "Három kismalac egy esős délután otthon ül a nappalijukban és könyvet olvas. Sajnos csak 3 könyvük van, melyekből az elsőt 30, a másodikat és a harmadikat 90 perc alatt tudják elolvasni. Mindegyikük minden könyvet legfeljebb egyszer olvas el. Mindhárom kismalac leírta egy papírra, hogy hány könyvet olvasott végig délután 2 és 5 óra között. Legfeljebb mennyi lehet a leírt számok összege?\n\n\\textit{Egy könyvet egyszerre csak egy kismalac tud olvasni.}",
      },
    },
  },
  'p18r718vot--meteor': {
    answer: 3,
    content: {
      hu: {
        problemText: "Anita és Bori, a két maffiózó az ábrán látható, szigetekre épült város különböző szigetein garázdálkodnak (Anita az A, Bori a B betűvel jelölt szigeten). Egy nap a rendőrség szigorú ellenőrzést vezetett be néhány hídon. Legalább hány hídra kellett kivonulnia a rendőröknek ahhoz, hogy a két maffiózó ne tudjon találkozni?\n\n\\textit{A maffiózók csak akkor tudnak találkozni, ha az egyikük el tud jutni a másikhoz kizárólag nem ellenőrzött hidakat használva.}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/18o/lpPHGUm9280yxK3b-szigetek.png',
      },
    },
  },
  't39j1fs78e--torta': {
    answer: 35,
    content: {
      hu: {
        problemText: "Robi anyukája négyzet alakú tortát sütött, melynek a tetejére pár szem málnát és epret szórt. Robi választhat egy szeletet a tortából, ha fel tudja vágni a rácsvonalak mentén téglalap alakú részekre úgy, hogy minden szeleten éppen egy szem eper és egy szem málna legyen. Maximum hány egység területű szeletet tud így magának választani Robi, ha a torta területe 100 egység?\n\n\\textit{Az ábrán látható a torta a négyzetráccsal, az epreket $E$, a málnákat $M$ betűk jelölik.}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/18o/JdKOOwoIvzVQCiEq-torta.svg',
      },
    },
  },
  'bmmhhh0gm7--bicikli': {
    answer: 18,
    content: {
      hu: {
        problemText: "Peti, Zoli, Marci és Zsoma 72 kilométer hosszú biciklitúrára indultak. Peti minden negyedik, Zoli minden ötödik, Marci pedig minden hetedik kilométer megkezdésekor ivott a kulacsából a túra kezdetétől számítva. (Tehát például Peti a 4., 8., 12., ... kilométerek elején ivott.) Peti éppen ivott, amikor Zsomának eszébe jutott, hogy elfelejtette hányadik kilométernél tartanak. Elkezdte figyelni a társait: következőként Zoli vette elő a kulacsát egyedül, három kilométerrel Peti után. Hány kilométer volt ekkor (amikor Zoli ivott) hátra a túrából?",
      },
    },
  },
  'esdqperjmt--hatszog-konnyu': {
    answer: 24,
    content: {
      hu: {
        problemText: "Az ábrán látható egy 144 egység területű szabályos hatszög, melynek minden átlóját berajzoltuk. Összesen hány egység a kiszínezett részek területe?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/18o/na5iUNqgTRwM6cLr-hatszog_konnyu.svg',
      },
    },
  },
  'qs28dydgs8--4-szin-csucs': {
    answer: 24,
    content: {
      hu: {
        problemText: "Az alábbi ábra 8 háromszög alakú részből áll. Hányféleképpen színezhetők ki a részek a piros, sárga, zöld és kék színekkel úgy, hogy bármely két szomszédos rész színe különböző legyen?\n\n\\textit{Azok a részek szomszédosak, melyeknek van közös pontja. A forgatással és tükrözéssel egymásba vihető megoldásokat különbözőnek tekintjük.}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/18o/Bg974mArjwPvpMXp-4_szin_csucs.svg',
      },
    },
  },
  'itsu5hpm4t--trapez': {
    answer: 66,
    content: {
      hu: {
        problemText: "Az $ABCD$ trapéz alapjai az $AB$ és $DC$ oldalak. Az $AD$ és $DC$ oldalai egyenlő hosszúak. Húzzunk párhuzamost a $C$ csúcson keresztül az $AD$ oldallal, ez az $AB$ alapot az $F$ pontban metszi. Tudjuk, hogy $F$ éppen felezi az $AB$ oldalt, valamint hogy a $DAC$ szög $24^{\\circ}$-os. Hány fokos az $FBC$ szög?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/18o/rxC8eWEE9muiuJ5y-trapez.svg',
      },
    },
  },
  'qtyo4mqpz5--szamuraj': {
    answer: 18,
    content: {
      hu: {
        problemText: "Egy nap a Kerekerdő hét lakója arra ébredt, hogy a kedvenc almafájukról eltűnt az összes alma. Az egér a sólymot, a farkas az őzet, a medve a farkast, a nyúl a rókát, az őz a medvét, a róka az egeret és a sólyom a nyulat gyanúsítja. Meghívták a baglyot, hogy megtalálja a tettest. A bagoly valamilyen sorrendben minden lakót kihallgat és közben felírja egy lapra, hogy az adott lakó kit gyanúsít, azonban csak annak a vallomását veszi figyelembe, akit addig még senki sem vádolt meg. Hányféle lehet a kihallgatás után a gyanúsítottak listája, ha a nevek sorrendje nem számít?",
      },
    },
  },
  'iunomqhvk6--haromjegyu': {
    answer: 816,
    content: {
      hu: {
        problemText: "Melyik a legnagyobb háromjegyű tízes számrendszerbeli szám, ami osztható a jegyeinek szorzatával?",
      },
    },
  },
  'x4a5xquyhm--4-kismalac': {
    answer: 8,
    content: {
      hu: {
        problemText: "Négy kismalac egy esős délután otthon ül a nappalijukban és könyvet olvas. Sajnos csak 4 könyvük van, melyekből az elsőt 30, a másodikat, harmadikat és negyediket 90 perc alatt tudják elolvasni. Mindegyikük minden könyvet legfeljebb egyszer olvas el. Minden kismalac leírta egy papírra, hogy hány könyvet olvasott végig délután 2 és 5 óra között. Legfeljebb mennyi lehet a leírt számok összege?\n\n\\textit{Egy könyvet egyszerre csak egy kismalac tud olvasni.}",
      },
    },
  },
  'ed1y6rjt44--torta2': {
    answer: 28,
    content: {
      hu: {
        problemText: "Robi anyukája téglalap alakú tortát sütött, melynek a tetejére pár szem málnát és epret szórt. Robi választhat egy szeletet a tortából, ha fel tudja vágni a rácsvonalak mentén téglalap alakú részekre úgy, hogy minden szeleten éppen egy szem eper és egy szem málna legyen. Maximum hány egység területű szeletet tud így magának választani Robi, ha a torta területe 77 egység?\n\n\\textit{Az alábbi, méretarányos ábrán látható a torta a négyzetráccsal, az epreket $E$, a málnákat $M$ betűk jelölik.}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/18o/IxlwAdJ3rBWHZkWw-torta2.svg',
      },
    },
  },
  'rwm98b7z1z--fozes': {
    answer: 5040,
    content: {
      hu: {
        problemText: "Ági, Bálint, Csilla, Dénes, Enikő, Feri és Gréta, a hét barát eltervezte, hogy a Balatonnál töltik a hétvégét és ehhez le is foglaltak 4 kétfős szobát. A szobák számozva vannak. Az utolsó pillanatban ketten úgy döntöttek, hogy inkább kempingeznek. A többiek elfoglalták a szobákat úgy, hogy egyik sem maradt üresen. Hányféle lehetett a szobabeosztás?\n\n\\textit{Két beosztás eltérő, ha van olyan szoba, ahol más az ott alvók halmaza.}",
      },
    },
  },
  'goe09q9m2n--egyenletrendszer': {
    answer: 217,
    content: {
      hu: {
        problemText: "Az $A$, $B$ és $C$ olyan pozitív egész számok, melyekre:\n\n\\begin{itemize} \\item $A+A\\cdot B=C$ \\item $B^3+1=C$ \\item $A\\geq24$ \\end{itemize} Mi az a legkisebb $C$, amire létezik olyan $A$ és $B$, hogy a feltételek teljesülnek rájuk?",
      },
    },
  },
  '6i0vudubtu--zsuzsi': {
    answer: 265,
    content: {
      hu: {
        problemText: "Adott egy utcahálózat, amiben Zsuzsi az $A$ jelű pontból a $B$ jelűbe akar eljutni. Az ábrán látható, hogy melyik kereszteződés hány méter magasan van a tengerszint felett. Két szomszédos kereszteződés között az utca vagy végig emelkedik, vagy végig lejt. Zsuzsi nagyon nem szeret felfele menni, így azt az utat választja, amin összesen a lehető legkevesebbet kell felfele mennie. Összesen hány métert megy felfele Zsuzsi a sétája során?\n\n\\textit{Például ha Zsuzsi $A$-ból $C$-be menne egyenesen, akkor ezen a két útszakaszon összesen $40$ métert menne felfelé: az elsőn $40$-et és a másodikon $0$-t.}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/18o/709VdBlogOihO5Cu-zsuzsi.svg',
      },
    },
  },
  'huwzopjprj--5-kismalac': {
    answer: 10,
    content: {
      hu: {
        problemText: "Öt kismalac egy esős délután otthon ül a nappalijukban és könyvet olvas. Sajnos csak 5 könyvük van, melyekből az elsőt 30, a többit egyenként 90 perc alatt tudják elolvasni. Mindegyikük minden könyvet legfeljebb egyszer olvas el. Minden kismalac leírta egy papírra, hogy hány könyvet olvasott végig délután 2 és 5 óra között. Legfeljebb mennyi lehet a leírt számok összege?\n\n\\textit{Egy könyvet egyszerre csak egy kismalac tud olvasni.}",
      },
    },
  },
  'zv3h247mmv--nyaklancok': {
    answer: 2,
    content: {
      hu: {
        problemText: "Feri, a Dürer Általános Iskola rendszerető portása minden talált tárgyat külön dobozban tart. Egy nap azt vette észre, hogy valaki elővette a nyakláncokat a dobozokból és összegubancolódva az asztalon hagyta őket az ábrán látható módon. Legalább hány nyaklánc csatját kell kinyitnia Ferinek, hogy mindegyiket visszatehesse a helyére?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/18o/3fYS155tSKY9KHSg-konnyucsomo.png',
      },
    },
  },
  'x3xe8xho65--nyolcszog': {
    answer: 5,
    content: {
      hu: {
        problemText: "Az ábrán egy szabályos nyolcszög látható. Mi a kiszínezett rész területének és a nyolcszög területének hányadosa?\n\n\\textbf{A válasz a megoldás (tört) egyszerűsített alakjában a számláló és a nevező összege.}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/18o/962lCE7ezTsdYoNy-nyolcszog.svg',
      },
    },
  },
};
