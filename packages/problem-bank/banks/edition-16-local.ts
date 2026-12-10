import type { CompetitionBank, ProblemBank } from '../src/sources';

// Edition 16's local round, relay only, as the relay practice site serves it:
// one competition per category, and the problems their relays use, each
// written once. Released, so the practice site may import it.
//
// The Hungarian is the relays' LaTeX source, which has no hints. The
// mathematicians' table is an image, as latex.js has no tabular. The map is
// the source's PNG, as it has no TikZ source; the digit chart, a
// low-resolution PNG there, is redrawn in TikZ.

export const competitions: CompetitionBank = {
  'g0wdjfbba2--16-local-a': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'vbzxa1c6p4--tunderliliom-szirmai', points: 3 },
        { problemId: 'dksurihsbm--kronosz-kikopi-gyerekeit', points: 3 },
        { problemId: 'htjuk84otj--anubisz-szeth-horusz-szamai', points: 3 },
        { problemId: '4iubho4w2x--odusszeusz-hazahajozik', points: 3 },
        { problemId: '8dg5owny3v--matematikusok-egy-varosban', points: 4 },
        { problemId: '3huk76f4k4--olumposzi-oszlopok', points: 4 },
        { problemId: '3ox2dze1e2--hajtogatott-vonalak', points: 4 },
        { problemId: 'yz2iqyrh71--heraklesz-birkai', points: 4 },
        { problemId: '4l20j38v5u--athene-szaz-nyila', points: 5 },
        { problemId: 'mvp6ak8oln--hat-isten-tronjai', points: 5 },
        { problemId: 'kuv5c0nljw--hera-negy-allitasa', points: 5 },
        { problemId: 'eiltrgavd6--peleusz-thetisz-palotaja', points: 5 },
        { problemId: 'nuzdtf5exx--dionuszosz-dominoi', points: 6 },
        { problemId: 'fg3wytgpr4--tizenegy-vonalka-kijelzo', points: 6 },
        { problemId: 'zia86y5yzd--ebedlo-szonyegei', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 16, round: 'local', category: 'A' },
  },
  'teoz5080s1--16-local-b': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'htjuk84otj--anubisz-szeth-horusz-szamai', points: 3 },
        { problemId: '4iubho4w2x--odusszeusz-hazahajozik', points: 3 },
        { problemId: '8dg5owny3v--matematikusok-egy-varosban', points: 3 },
        { problemId: 'yz2iqyrh71--heraklesz-birkai', points: 3 },
        { problemId: '3huk76f4k4--olumposzi-oszlopok', points: 4 },
        { problemId: '3ox2dze1e2--hajtogatott-vonalak', points: 4 },
        { problemId: 'cc6szpmgz4--amazonok-unnepsege', points: 4 },
        { problemId: 'mvp6ak8oln--hat-isten-tronjai', points: 4 },
        { problemId: 'kuv5c0nljw--hera-negy-allitasa', points: 5 },
        { problemId: 'n6jmhgqlhy--griffek-szilvai', points: 5 },
        { problemId: 'zyjjqlt1gs--athene-haromezer-nyolcszaz-nyila', points: 5 },
        { problemId: 'nuzdtf5exx--dionuszosz-dominoi', points: 5 },
        { problemId: 'zia86y5yzd--ebedlo-szonyegei', points: 6 },
        { problemId: 'eq0numwk9a--farkas-romulus-remus', points: 6 },
        { problemId: 'vcpgn7zk4b--haromszor-tukrozott-b-pont', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 16, round: 'local', category: 'B' },
  },
};

export const problems: ProblemBank = {
  'vbzxa1c6p4--tunderliliom-szirmai': {
    answer: 28,
    content: {
      hu: {
        problemText: "Az ábrán láthatjátok Artemisz egyik kedvenc virágának, a tündérliliomnak a rajzát. Hány szirma van a virágnak?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/16h/plYYcLrWK74iVmCY-virag_kep.svg',
      },
    },
  },
  'dksurihsbm--kronosz-kikopi-gyerekeit': {
    answer: 12,
    content: {
      hu: {
        problemText: "Mivel Kronosz félt, hogy gyerekei letaszítják a trónjáról, ezért születésük után lenyelte őket, ám később Zeusz kényszerére egyesével kiköpte őket. Hányféle sorrendben köphette ki Kronosz Zeusz öt testvérét: Hesztiát, Démétért, Hérát, Hádészt és Poszeidónt a gyomrából, ha a három „H” kezdőbetűssel kezdte?",
      },
    },
  },
  'htjuk84otj--anubisz-szeth-horusz-szamai': {
    answer: 20,
    content: {
      hu: {
        problemText: "Anubisz, Széth és Hórusz felváltva írnak fel számokat a táblára. Először Anubisz felír egy \\(2\\)-est, majd Széth egy \\(3\\)-ast, majd Hórusz egy \\(7\\)-est. Ezután újrakezdődik a kör: Anubisz ír ismét egy \\(2\\)-est, majd Széth egy \\(3\\)-ast, és így tovább, egészen addig, amíg a felírt számok összege el nem éri a \\(77\\)-et. Összesen hány számot írtak fel a táblára?",
      },
    },
  },
  '4iubho4w2x--odusszeusz-hazahajozik': {
    answer: 20,
    content: {
      hu: {
        problemText: "Odüsszeusz haza szeretne hajózni Trójából Ithakába. Az útja csak az ábra szerinti rácsvonalak mentén vezethet, és a szigeteket ki kell kerülnie. Egy rácsnégyzet oldala 1 kilométer hosszú. Hány kilométer hosszú a legrövidebb út, amin hazajuthat?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/16h/jv1mtBxAVr2fegIP-terkep_kep.png',
      },
    },
  },
  '8dg5owny3v--matematikusok-egy-varosban': {
    answer: 6,
    content: {
      hu: {
        problemText: "Az alábbi táblázat néhány magyarországi matematikaverseny névadójának nevét, valamint születési és halálozási évét tartalmazza. A táblázat alapján legfeljebb hányan tartózkodhattak volna közülük egyszerre egy városban (élve)?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/16h/pNtNYHRGLaRJaGMt-matematikusok_kep.svg',
      },
    },
  },
  '3huk76f4k4--olumposzi-oszlopok': {
    answer: 8649,
    content: {
      hu: {
        problemText: "Az olümposzi tanácsteremben 124 oszlop helyezkedik el négyzet alakban az ábrán látható módon. Hány négyzetméter az oszlopok középpontjai által meghatározott négyzet területe, ha a szomszédos oszlopok középpontjai 3 méterre vannak egymástól?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/16h/hr9YCKzu4R6CCOmS-oszlopok_kep.svg',
      },
    },
  },
  '3ox2dze1e2--hajtogatott-vonalak': {
    answer: 4,
    content: {
      hu: {
        problemText: "Legkevesebb hány hajtogatás szükséges ahhoz, hogy az ábrán látható hajtogatott vonalak kirajzolódjanak?\\\\\n\\textit{Ahol nincs szaggatott vonal, ott nem hajthatjuk meg a lapot.}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/16h/lHSEWWtYwUhXG5No-hajtogatas_kep.svg',
      },
    },
  },
  'yz2iqyrh71--heraklesz-birkai': {
    answer: 5,
    content: {
      hu: {
        problemText: "Héraklész azon elmélkedik, hogyan csoportosítsa a birkáit. Ha hármasával csoportosítja őket, akkor 2 marad ki, ha négyesével, akkor 3, ha pedig ötösével, akkor 2. Hány birka marad ki, ha hatosával csoportosítja őket, ha tudjuk, hogy Héraklésznak 100-nál kevesebb birkája van?",
      },
    },
  },
  '4l20j38v5u--athene-szaz-nyila': {
    answer: 6,
    content: {
      hu: {
        problemText: "Athéné 100 darabos nyílgyűjteményében arany, ezüst, bronz és fa nyilak vannak. Tudjuk, hogy összesen feleannyi ezüst és harmadannyi arany nyíl van a gyűjteményben, mint bronz. Azt is tudjuk, hogy a gyűjteményben 78 fa nyíl van. Hány ezüst nyíl van a gyűjteményben?",
      },
    },
  },
  'mvp6ak8oln--hat-isten-tronjai': {
    answer: 144,
    content: {
      hu: {
        problemText: "Hat olümposzi isten, Zeusz, Poszeidón, Hádész, Héra, Aphrodité és Athéné le szeretnének ülni az egy sorban lévő trónjaikra. Viszont Zeusz főistenként nem ülhet a sor szélére, és féltékeny felesége, Héra azt sem engedi, hogy más nő (Aphrodité vagy Athéné) mellé üljön. Hányféleképpen ülhetnek le az istenek?",
      },
    },
  },
  'kuv5c0nljw--hera-negy-allitasa': {
    answer: 33,
    content: {
      hu: {
        problemText: "Héra gondolt egy pozitív egész számra, és mondott róla Aphroditénak 4 állítást, melyből három igaz, egy pedig hamis:\n\\begin{itemize} \\item A szám kétjegyű. \\item A szám osztható 4-gyel. \\item A számjegyek összege 6. \\item A szám csupa egyforma számjegyekből áll. \\end{itemize}\nAphrodité így még nem tudta megmondani, melyik számra gondolt Héra, ezért Héra azt is elárulta, melyik állítás a hamis. Ebből Aphrodité már egyértelműen meg tudta mondani a gondolt számot. Melyik számra gondolt Héra?",
      },
    },
  },
  'eiltrgavd6--peleusz-thetisz-palotaja': {
    answer: 105,
    content: {
      hu: {
        problemText: "Péleusz és Thetisz lakodalmára 53 vendéggel több érkezett, mint amennyit el tudnak szállásolni. A probléma megoldására egy vadonatúj palotát építenek. Az új palotában egy 5 fős lakosztály megépítése 12, egy 10 fős lakosztály megépítése 19, egy 12 fős lakosztály megépítése 24 tálentum aranyba kerül. Legkevesebb hány tálentum aranyba kerül megépíteni a palotát úgy, hogy el tudjanak szállásolni benne legalább 53 embert?",
      },
    },
  },
  'nuzdtf5exx--dionuszosz-dominoi': {
    answer: 10,
    content: {
      hu: {
        problemText: "Dionüszosz lefedte az alábbi táblát \\(1 \\times 2\\)-es és \\(1 \\times 3\\)-as dominókkal úgy, hogy minden dominó pontosan egy \\(+\\) jelet fedjen. Hány dominót helyezett el függőleges irányban?\\\\\n\\textit{Dionüszosz minden mezőt lefed dominóval, és a dominók nem fedhetik át egymást.}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/16h/MClYSrPOr2VgfbS0-dominok_kep.svg',
      },
    },
  },
  'fg3wytgpr4--tizenegy-vonalka-kijelzo': {
    answer: 45,
    content: {
      hu: {
        problemText: "Egy digitális kijelző három számjegyet tud kiírni. Most éppen 11 vonalka világít, és egy olyan háromjegyű számot látunk, mely nem tartalmaz 0-t. Hányféle számot írhat ki éppen a kijelző?\\\\\n\\textit{Az ábrán látható, hogy melyik számjegyet hogyan jeleníti meg a kijelző.}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/16h/MB1EPwlUsGrVU3c0-digitalisszamjegyek_kep.svg',
      },
    },
  },
  'zia86y5yzd--ebedlo-szonyegei': {
    answer: 86,
    content: {
      hu: {
        problemText: "Egy ebédlő padlója \\(12\\times12\\) darab \\(1\\) méter oldalhosszúságú négyzet alakú csempével van kirakva (az oszlopokat és sorokat is 1-től 12-ig számozzuk), ám a 4. oszlop és 5. sor találkozásánál lévő csempe helyén egy tartóoszlop áll. A maradék 143 csempét le szeretnénk fedni téglalap alakú szőnyegekkel átfedés nélkül úgy, hogy a szőnyegek kerületeinek összege a lehető legkisebb legyen. Hány méter lesz ez az összeg?",
      },
    },
  },
  'cc6szpmgz4--amazonok-unnepsege': {
    answer: 11,
    content: {
      hu: {
        problemText: "Herkules az amazonok szigetén vett részt egy ünnepségen. Ezen az ünnepségen a férfiak mindenkit fejbiccentéssel, míg a nők a nőket öleléssel köszöntötték. Mennyivel több nő vett részt, mint férfi, ha 66 ölelés és 12 biccentés történt?\\\\\n\\textit{A nők a férfiakról nem vesznek tudomást.}",
      },
    },
  },
  'n6jmhgqlhy--griffek-szilvai': {
    answer: 37,
    content: {
      hu: {
        problemText: "Kőmorzsoló és Vasgyúró testvérek. Mindketten 25 km-re laknak Fehérlófiától, akihez griffháton szeretnének eljutni. Kőmorzsoló könnyebb, mint Vasgyúró, így az ő griffje 25 km/h sebességgel tud haladni, és közben percenként 3 szem szilvát kell ennie. Vasgyúró griffje 20 km/h sebességgel tud haladni, és közben percenként 5 szem szilvát eszik. Hányszor annyi szilvát eszik meg Vasgyúró griffje, mint Kőmorzsolóé, amíg elérnek Fehérlófiához?\\\\\n\\textbf{Az egyszerűsített tört alak számlálójának és nevezőjének összege a válasz.}",
      },
    },
  },
  'zyjjqlt1gs--athene-haromezer-nyolcszaz-nyila': {
    answer: 228,
    content: {
      hu: {
        problemText: "Hermész szórakozásból összekeverte Athéné 3800 darabos nyílgyűjteményét, melyben arany, ezüst, bronz és fa nyilak vannak. Tudjuk, hogy összesen feleannyi ezüst és harmadannyi arany nyíl van a gyűjteményben, mint bronz. A keverés után Hermész százasával tegezekbe pakolta a nyilakat úgy, hogy minden tegezbe 78 fa nyíl került. Hány ezüst nyíl van a gyűjteményben?",
      },
    },
  },
  'eq0numwk9a--farkas-romulus-remus': {
    answer: 600,
    content: {
      hu: {
        problemText: "A farkas (F) egy \\(6 \\times 6\\)-os alaprajzú téren szeretne hazajutni (H). A hazaút során útközben szeretné felvenni két nevelt csemetéjét, Romulust (Ro) és Remust (Re), akik az ábrán jelölt mezőkön játszanak. A farkas mindig csak az előzővel oldalszomszédos mezőre lép tovább, és ugyanazt a mezőt többször is látogathatja az út során. Ezenkívül szeretne a fenti feltételek mellett a legrövidebb úton hazajutni. Hányféle útvonal közül választhat?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/16h/uKiizzKpEiUSSUaf-6x6kettoterint_kep.svg',
      },
    },
  },
  'vcpgn7zk4b--haromszor-tukrozott-b-pont': {
    answer: 24,
    content: {
      hu: {
        problemText: "Az \\(ABC\\) háromszögben az \\(A\\), \\(B\\) és \\(C\\) csúcsoknál lévő szögek ebben a sorrendben \\(90^{\\circ}\\), \\(30^{\\circ}\\) és \\(60^{\\circ}\\). A \\(BC\\) oldal hossza 12 centiméter. Szeretnénk a \\(B\\) pontot valamilyen sorrendben minden oldalegyenesre pontosan egyszer tükrözni úgy, hogy először a \\(B\\) pontot, majd másodjára a \\(B\\) pont képét, harmadjára pedig a \\(B\\) képének képét tükrözzük. Legfeljebb hány centiméterre kerülhetett a három tükrözés után \\(B\\) képe a \\(C\\) ponttól?",
      },
    },
  },
};
