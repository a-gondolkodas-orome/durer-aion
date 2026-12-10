import type { CompetitionBank, ProblemBank } from '../src/sources';

// Edition 20's local round, relay only, categories A and B, as the relay
// practice site serves it: one competition per category, and the problems their
// relays use, each written once. Released, so the practice site may import it.
//
// The dominoes' figure has no TikZ source, so it is the source's PNG.

export const competitions: CompetitionBank = {
  'bwwv2ucdu5--20-local-a': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'p3ca6eope8--hopehely', points: 3 },
        { problemId: '04i2vsn4s2--szamolas', points: 3 },
        { problemId: 'a6cnxrn1we--csomagolas', points: 3 },
        { problemId: 'qlsevt65xp--domino2', points: 3 },
        { problemId: '9asbpa8g34--pok', points: 4 },
        { problemId: 'b526nndt25--jegtomb', points: 4 },
        { problemId: '5dzaahmony--bogre', points: 4 },
        { problemId: 'jpzjgrz80r--jegtabla', points: 4 },
        { problemId: 'znx8hxfru6--labdak', points: 5 },
        { problemId: '4hza4jgiza--muvelet', points: 5 },
        { problemId: 'baj04422f2--forralo', points: 5 },
        { problemId: 'l7o3byw5fg--szamjegyek', points: 5 },
        { problemId: 'n47lovggv4--dobokocka', points: 6 },
        { problemId: 'ay8qnpxnbz--rejtveny', points: 6 },
        { problemId: 'q5ujbf9aov--torpebazisok', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 20, round: 'local', category: 'A' },
  },
  'acsre4qkvy--20-local-b': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'ak1x5djjzg--parketta', points: 3 },
        { problemId: 'a6cnxrn1we--csomagolas', points: 3 },
        { problemId: 'qlsevt65xp--domino2', points: 3 },
        { problemId: '5dzaahmony--bogre', points: 3 },
        { problemId: 'znx8hxfru6--labdak', points: 4 },
        { problemId: '4hza4jgiza--muvelet', points: 4 },
        { problemId: 'baj04422f2--forralo', points: 4 },
        { problemId: 'mplsxoxpns--ugralas', points: 4 },
        { problemId: 'l7o3byw5fg--szamjegyek', points: 5 },
        { problemId: 'n47lovggv4--dobokocka', points: 5 },
        { problemId: 'ay8qnpxnbz--rejtveny', points: 5 },
        { problemId: '1fuhlne2e4--napnyugta', points: 5 },
        { problemId: 'q5ujbf9aov--torpebazisok', points: 6 },
        { problemId: 't7nevce61f--orszagok-szigeten', points: 6 },
        { problemId: '06d1g9geqz--furcsa-dobokocka', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 20, round: 'local', category: 'B' },
  },
};

export const problems: ProblemBank = {
  'p3ca6eope8--hopehely': {
    answer: 42,
    content: {
      hu: {
        problemText: "Szonja, az eszkimólány az ábrán látható hópelyhet készíti hurkapálcikákból. Az ábrán bármely két szomszédos pont között éppen egy pálcika távolság van. Összesen hány hurkapálcikára lesz szüksége a hópehely elkészítéséhez?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/20h/7d5eYeLyMUhSOd3Z-hopehely.svg',
      },
    },
  },
  '04i2vsn4s2--szamolas': {
    answer: 200,
    content: {
      hu: {
        problemText: "Mi az alábbi műveletsor eredménye? \\begin{center} $101 \\cdot (100+99)-99 \\cdot (100+101)=?$ \\end{center}",
      },
    },
  },
  'a6cnxrn1we--csomagolas': {
    answer: 11,
    content: {
      hu: {
        problemText: "A Jéggombóc cukorkákat dobozokban árulják. Egy dobozban 3 zacskó van és minden zacskóban 3 cukorka. Legkevesebb hány csomagolást (dobozt és zacskót összesen) kell kibontania Annának, ha 22 Jéggombóc cukorkát szeretne megenni?",
      },
    },
  },
  'qlsevt65xp--domino2': {
    answer: 6,
    content: {
      hu: {
        problemText: "Olaf szeretné a dominóit úgy lehelyezni, hogy a szomszédos dominókon az egymással érintkező dominórészeken ugyanannyi pötty legyen. Miután Olaf a maradék 5 dominót is lerakja a pontozott részekre, hány pötty lesz a szürke helyre került dominón?\n\n\\textit{Olaf el is forgathatja a dominókat mielőtt lerakná őket.}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/20h/Mj9t5Ofr3ggohcwJ-dominok.png',
      },
    },
  },
  '9asbpa8g34--pok': {
    answer: 11,
    content: {
      hu: {
        problemText: "Egy pók ül a hálója legfelső pontján, amikor a hálójába beleakad egy légy az ábrán látható helyen. Legkevesebb hány vízcseppen kell áthaladnia a póknak, hogy eljusson a zsákmányához?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/20h/EfwCiQ9v9TYvNkqN-pok.svg',
      },
    },
  },
  'b526nndt25--jegtomb': {
    answer: 75,
    content: {
      hu: {
        problemText: "Az ábrán egy sziget térképe látható, amelyen a parton pontokkal jelöltük a kikötővárosok helyét, a köztük lévő egyenes partszakaszokra pedig ráírtuk, hogy hány kilométer hosszúak. A törvény szerint az egyes kikötővárosok lakói a part azon részén halászhatnak, amely a városok közül a sajátjukhoz esik legközelebb a partvonal mentén. Máté abba a városba szeretne beköltözni, amely lakói a leghosszabb partvonalon tudnak halászni. Hány kilométer hosszú partszakasz tartozik ehhez a városhoz?\n\n\\textit{Az ábrán példaként pirossal jelöltük az egyik városhoz tartozó partszakaszt.}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/20h/o0zjlygcOaWcevp1-jegtomb.svg',
      },
    },
  },
  '5dzaahmony--bogre': {
    answer: 4,
    content: {
      hu: {
        problemText: "Bagolynak 24 bögréje van, melyek mindegyike vagy kék vagy sárga színű, a mintájuk pedig vagy pingvines vagy jegesmedvés. Tudjuk, hogy a bögrék fele kék és a fele sárga, valamint azt is, hogy kétszer annyi pingvines bögréje van, mint jegesmedvés. Legkevesebb hány pingvines sárga bögréje lehet Bagolynak?",
      },
    },
  },
  'jpzjgrz80r--jegtabla': {
    answer: 5,
    content: {
      hu: {
        problemText: "Piri, a pingvin az ábrán látható jégtáblán áll. Egyszer csak egy repedés jelenik meg az 1. szaggatott vonal mentén, majd a tábla a repedés mentén kettéválik. Nem sokkal később hasonló történik a 2., majd a 3. és végül a 4. vonal mentén is. Minden alkalommal, amikor Piri egy olyan jégtáblán áll, amin megjelenik egy repedés, még a szétválás előtt rááll a két rész közül a nagyobbra. Hány négyzetméter területű jégtáblán áll Piri a negyedik szétválás után, ha az ábrán egy kis négyzet oldala 1 méter?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/20h/g7XD07qz8ZLW0rlJ-jegtabla.svg',
      },
    },
  },
  'znx8hxfru6--labdak': {
    answer: 18,
    content: {
      hu: {
        problemText: "Pufóka, a fóka szeret labdákkal játszani. Öt labdája van: $2$ piros, $2$ zöld és $1$ kék. Hányféleképpen rendezheti sorba az 5 labdát, ha a két zöld labda nem kerülhet egymás mellé, és az azonos színű labdákat egyformának tekintjük?",
      },
    },
  },
  '4hza4jgiza--muvelet': {
    answer: 72,
    content: {
      hu: {
        problemText: "Zsófi kapott nyolc számkártyát az alábbi számjegyekkel: $2, 0, 2, 6, 2, 0, 2, 7$. Ezeket szeretné elhelyezni az alábbi műveletben úgy, hogy minden négyzetbe pontosan egy számkártyát tesz. Mi a legnagyobb szám, amit így kaphat a műveletsor eredményeként?\n\n\\begin{center} $(\\square+\\square)\\cdot(\\square-\\square+\\square-\\square+\\square-\\square)$ \\end{center}",
      },
    },
  },
  'baj04422f2--forralo': {
    answer: 60,
    content: {
      hu: {
        problemText: "Egy vízforraló a digitális kijelzőjén kiírja a benne lévő víz hőfokát (0 és 99 fok között). A képernyő azonban elromlott, úgyhogy az ábrán jelölt négy kis pálcika folyamatosan világít.\n\nMiközben a víz hőmérséklete egy fokonként nőtt, a képernyőn a következő számokat láttuk egymás után: 99, 98, 97, 98, 99, 80. Hány fokos volt akkor a víz, amikor a képernyőn a 80-at láttuk?\n\n\\textit{Egy jól működő képernyő a számjegyeket az alábbi módon írja ki, egyjegyű számok esetén pedig a tízes helyi értékre nem ír ki semmit.}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/20h/7nwpV5DHN0YR05zu-forralo.svg',
      },
    },
  },
  'l7o3byw5fg--szamjegyek': {
    answer: 9,
    content: {
      hu: {
        problemText: "Szabi egy olyan háromjegyű számra gondolt, amelyben szerepel két egyforma számjegy és a számjegyek összege osztható $7$-tel. Hányféle számra gondolhatott Szabi, ha még azt is tudjuk, hogy a számból $3$-at kivonva egy $5$-tel osztható számot kapunk?",
      },
    },
  },
  'n47lovggv4--dobokocka': {
    answer: 140,
    content: {
      hu: {
        problemText: "Szabályos dobókockákból az ábrán látható kis koronát szeretnénk összeragasztani. Legkevesebb hány pötty lesz látható a korona külsején?\n\n\\textit{A korona külseje alatt azokat a kockalapokat értjük, amelyeket nem ragasztottunk össze egy másikkal. Egy szabályos dobókockán a szemközti lapokon szereplő pöttyök számának összege $7$.}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/20h/2pIRbTDPhvUiAzHv-dobokocka.svg',
      },
    },
  },
  'ay8qnpxnbz--rejtveny': {
    answer: 84,
    content: {
      hu: {
        problemText: "Hópihe, a pingvin, a tábla bal alsó sarkából indulva eltotyogott a jobb felső sarkába úgy, hogy mindig élszomszédos mezőre lépett rá. Tudjuk, hogy az útja során nem lépett kétszer ugyanarra a számra. Mennyi a szorzata azoknak a számoknak, amikre a negyedik, ötödik és hatodik lépésben lépett rá?\n\n\\textit{Azt számoljuk első lépésnek, amikor Hópihe a bal alsó sarokból valamelyik szomszédos számra átlépett.}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/20h/enX4PBBky9FsS2P8-rejtveny.svg',
      },
    },
  },
  'q5ujbf9aov--torpebazisok': {
    answer: 102,
    content: {
      hu: {
        problemText: "Judit felosztotta a kertjét $9$ kis parcellára az ábrán látható módon. A parcellákba tulipánt és jácintot szeretne ültetni úgy, hogy egy parcellába pontosan egyféle virágot ültet, továbbá minden sorban és minden oszlopban legyen tulipánt és jácintot tartalmazó parcella is. Hányféleképpen teheti ezt meg Judit?\n\n\\textit{Két eset akkor különböző, ha van olyan parcella, ahova Judit nem ugyanazt a fajta virágot ülteti.}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/20h/xrzhL1k30rid8W4Q-torpebazisok.svg',
      },
    },
  },
  'ak1x5djjzg--parketta': {
    answer: 64,
    content: {
      hu: {
        problemText: "Karcsiék leparkettázták a szobájukat kis, L alakú parkettákkal az ábrán látható módon. Hány parkettát használtak fel?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/20h/mehx572xbMbQGh8I-parketta.svg',
      },
    },
  },
  'mplsxoxpns--ugralas': {
    answer: 8,
    content: {
      hu: {
        problemText: "Erik házának udvarán két egyenes repedés fut végig az ábrán látható módon. Erik a következőt játssza: elindul a $P$ pontból és átugrik az $e$ egyenes szerinti tengelyes tükörképére. Ezután átugrik innen az aktuális helyének $f$ egyenes szerinti tengelyes tükörképére, majd ezt folytatva felváltva ugrik a két egyenes szerinti tükörképére. Hány ugrás után ér vissza először a $P$ pontba?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/20h/HDSaDYA0wmYFTFpr-ugralas.svg',
      },
    },
  },
  '1fuhlne2e4--napnyugta': {
    answer: 2148,
    content: {
      hu: {
        problemText: "Norvégiában egy kutató megfigyelést végzett. Reggel $9$ órakor azt a két megállapítást tette, hogy \\begin{itemize} \\item a mai nap pontosan egyötöd részében nincs fent a Nap, \\item ma még kétszer annyi idő van hátra napnyugtáig, mint amennyi napfelkelte óta eltelt. \\end{itemize} Mikor lesz napnyugta a mai napon? \\textbf{A választ 24 órás formátumban adjátok meg, például 14:32 esetén 1432-t írjatok be válasznak.}",
      },
    },
  },
  't7nevce61f--orszagok-szigeten': {
    answer: 90,
    content: {
      hu: {
        problemText: "Egy téglalap alakú országot négy tartományra osztottak fel az ábrán látható módon úgy, hogy mind a négy tartomány területe és kerülete is azonos lett. Az $A$ és $B$ tartományok téglalap alakúak. Hány kilométer a $C$ és $D$ tartományok közti határvonal, ha az ország külső határa $420$ km hosszú?\n\n\\textit{Az ábra nem méretarányos.}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/20h/CaIi01coWCsjRYfJ-orszagok_szigeten.svg',
      },
    },
  },
  '06d1g9geqz--furcsa-dobokocka': {
    answer: 17,
    content: {
      hu: {
        problemText: "Egy szabályos dobókockán a szemközti lapokon lévő számok összege $7$. Szeretnénk egy olyan dobókockát csinálni, amelyen szintén $6$ különböző pozitív egész szám van, de az összegek helyett a szemközti lapokon lévő számok szorzatai egyeznek meg. Hányféleképpen tehetjük ezt meg úgy, hogy a szemközti lapokon lévő számok szorzata kisebb legyen $39$-nél?\n\n\\textit{Két kocka akkor számít különbözőnek, ha nem ugyanaz a hat szám szerepel rajtuk.}",
      },
    },
  },
};
