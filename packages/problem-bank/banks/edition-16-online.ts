import type { CompetitionBank, ProblemBank } from '../src/sources';

// Edition 16's online round, relay only, as the relay practice site serves
// it: one competition per category, and the problems their relays use, each
// written once. Released, so the practice site may import it.
//
// The Hungarian is the round's LaTeX source, and the answers its key. The
// English is the edition's English booklet, corrected against the Hungarian
// where the two disagree. Neither source has hints, and neither gives the
// points: they are the 3, 3, 4, 4, 4, 5, 5, 6, 6 of the other online rounds.
//
// The figures are PNGs in the source, with no TikZ source, redrawn in TikZ
// for their low resolution.

export const competitions: CompetitionBank = {
  'qi68wm3z20--16-online-c': {
    languages: ['hu', 'en'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: '7fds4bux67--dionuszosz-szolo-penesz', points: 3 },
        { problemId: 'zpb3jc3lto--trojai-falo-katonai', points: 3 },
        { problemId: '3i0vswki72--morpheusz-makos-nyolcszog', points: 4 },
        { problemId: 'yst9u7xjls--zeusz-szabalyos-sokszog', points: 4 },
        { problemId: '6wjm7uhoop--bolha-hetes-pontba', points: 4 },
        { problemId: '0o7r0957o3--szasa-macska-dietaja', points: 5 },
        { problemId: 'h75qgs5rps--tablazat-2022-sor-oszlop', points: 5 },
        { problemId: '7bws65n6g5--aresz-kentaurjai', points: 6 },
        { problemId: '5z0pb41hac--kerberosz-harom-feje', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 16, round: 'online', category: 'C' },
  },
  '3uhvgnf1gd--16-online-d': {
    languages: ['hu', 'en'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: '8yjdfghpmo--dionuszosz-szolo-ket-szem', points: 3 },
        { problemId: '3i0vswki72--morpheusz-makos-nyolcszog', points: 3 },
        { problemId: '3gc8ol162a--gyros-baklava-viktor', points: 4 },
        { problemId: 'euf47h0b2d--bolha-tizenkettes-pontba', points: 4 },
        { problemId: '0o7r0957o3--szasa-macska-dietaja', points: 4 },
        { problemId: 'h75qgs5rps--tablazat-2022-sor-oszlop', points: 5 },
        { problemId: 'mc3mmvmx8n--loki-dolgozata', points: 5 },
        { problemId: '7bws65n6g5--aresz-kentaurjai', points: 6 },
        { problemId: '5z0pb41hac--kerberosz-harom-feje', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 16, round: 'online', category: 'D' },
  },
  '6q5xwzg94c--16-online-e': {
    languages: ['hu', 'en'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'yst9u7xjls--zeusz-szabalyos-sokszog', points: 3 },
        { problemId: '3gc8ol162a--gyros-baklava-viktor', points: 3 },
        { problemId: 'euf47h0b2d--bolha-tizenkettes-pontba', points: 4 },
        { problemId: '0o7r0957o3--szasa-macska-dietaja', points: 4 },
        { problemId: 'h75qgs5rps--tablazat-2022-sor-oszlop', points: 4 },
        { problemId: '7bws65n6g5--aresz-kentaurjai', points: 5 },
        { problemId: 'hiw1vynj7i--felezett-szamok-osszege', points: 5 },
        { problemId: 'ntkc9x9twf--perszephone-kerti-osvenye', points: 6 },
        { problemId: 'u988kbyg16--kerberosz-harom-feje-nehez', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 16, round: 'online', category: 'E' },
  },
};

export const problems: ProblemBank = {
  '7fds4bux67--dionuszosz-szolo-penesz': {
    answer: 4,
    content: {
      hu: {
        problemText: "Dionüszosz szőlőskertjében egy fürt szőlő egyik szeme megpenészedett (az ábrán a szürke). Minden nap pontosan azok a szemek fognak még megpenészedni, amik érintkeznek penészes szemmel. Hány nap múlva lesz penészes az egész szőlőfürt? (Az ábrán a teljes fürt látható.)",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/16o/H0GkUkRw6Nbl3glu-szolo.svg',
      },
      en: {
        problemText: "In Dionysus’ garden, one of the grapes in a bunch of grapes went mouldy (it is marked grey in the figure). Every day, the grapes that are in contact with at least one mouldy grape also go mouldy. In how many days will the entire bunch be mouldy? (The figure shows the entire bunch.)",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/16o/H0GkUkRw6Nbl3glu-szolo.svg',
      },
    },
  },
  'zpb3jc3lto--trojai-falo-katonai': {
    answer: 48,
    content: {
      hu: {
        problemText: "Mint köztudott, Trójánál a görögök egy óriási ajándéknak álcázott fából készült négylábú lóba rejtve katonákat juttattak a trójai várba. Ezzel a trójai falóval \\(25\\)-ször annyi láb került be a vár belsejébe, mint ahogy azt a trójaiak hitték. Hány görög katona jutott be a várba?",
      },
      en: {
        problemText: "As is well known, the Greeks got some of their soldiers into Troy hidden in a huge four-legged wooden horse, disguised as a gift. With the Trojan horse, \\(25\\) times as many legs got into the city as the Trojans thought. How many Greek soldiers got into the city?",
      },
    },
  },
  '3i0vswki72--morpheusz-makos-nyolcszog': {
    answer: 700,
    content: {
      hu: {
        problemText: "Morpheusznak, az álmok istenének egy olyan négyzet alakú kertje van, aminek egy oldalának a hossza \\(30\\)~m (az ábrán a kert az \\(ABCD\\) négyzet). Az oldalak harmadolópontjai által meghatározott nyolcszögbe mákot szeretne ültetni (az ábrán ez az \\(EFGHIJKL\\) szürke nyolcszög). Hány négyzetméternyi területre szeretne mákot ültetni Morpheusz?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/16o/IDpLAQfplTVyJG6R-nyolcszog.svg',
      },
      en: {
        problemText: "Morpheus, the god of dreams, has a square-shaped garden. Each side of the garden is \\(30\\)~m long (the garden is the square \\(ABCD\\) in the figure). He wants to plant poppies in the octagon defined by the points that divide the sides into thirds (this is the grey octagon \\(EFGHIJKL\\) in the figure). On how many square metres does Morpheus want to plant poppies?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/16o/IDpLAQfplTVyJG6R-nyolcszog.svg',
      },
    },
  },
  'yst9u7xjls--zeusz-szabalyos-sokszog': {
    answer: 18,
    content: {
      hu: {
        problemText: "Zeusz egy óriási papírlapra egy hatalmas szabályos sokszöget rajzolt a halandóknak. A sokszög olyan nagy, hogy az emberek nem szeretnék körbejárni, viszont azt meg tudták mérni, hogy egy szöge \\(160^{\\circ}\\). Hány oldala van az alakzatnak? (Szabályos sokszög az a sokszög, aminek minden szöge ugyanakkora és minden oldala ugyanakkora.)",
      },
      en: {
        problemText: "Zeus drew a huge regular polygon on a huge piece of paper for the mortals. The polygon is so big that people do not want to walk around it, but they could measure that one of its angles is \\(160^{\\circ}\\). How many sides does the polygon have? (A regular polygon is a polygon whose angles are all equal and whose sides are all equal.)",
      },
    },
  },
  '6wjm7uhoop--bolha-hetes-pontba': {
    answer: 5,
    content: {
      hu: {
        problemText: "Egy bolha csücsül a számegyenes \\(0\\) pontjában. Az első lépésben a bolha egyet ugrik jobbra vagy balra, a második lépésben kettőt ugrik jobbra vagy balra, és így tovább, mindig ahányadik lépés jön, annyit ugrik jobbra vagy balra. Legkevesebb hányadik lépés végén érhet a \\(7\\) pontba?",
      },
      en: {
        problemText: "A flea is sitting at the point \\(0\\) of the number line. In the first step, the flea jumps one unit to the right or to the left, in the second step it jumps two units to the right or to the left, and so on: in the \\(n\\)th step it jumps \\(n\\) units to the right or to the left. After which step can it first be at the point \\(7\\)?",
      },
    },
  },
  '0o7r0957o3--szasa-macska-dietaja': {
    answer: 16,
    content: {
      hu: {
        problemText: "Szása, a macska különleges diétát kezd azután, hogy allergiás lett a sertéshúsra. Háromféle eledelt ehet ezután: csirkéset, marhásat és halasat. A diéta szerint nem ehet két egymást követő napon azonos fajtájú eledelt. Ezenkívül, ha halas eledelt evett egy napon, akkor a következő két napon nem ehet azt. Hányféleképpen ehet Szása a diéta első hét napján, ha a harmadik nap mindenképp halasat szeretne enni és a diéta előtti két napon még sertést evett?",
      },
      en: {
        problemText: "Sasha the cat starts a special diet because he has become allergic to pork. From now on he can eat three kinds of food: chicken, beef and fish. According to his diet, he cannot eat the same food on two consecutive days, and if he eats fish on a day, he cannot eat it on the following two days. In how many different ways can he eat in the first seven days of his diet if he wants to eat fish on the third day, and on the two days before the diet he still ate pork?",
      },
    },
  },
  'h75qgs5rps--tablazat-2022-sor-oszlop': {
    answer: 24,
    content: {
      hu: {
        problemText: "Egy \\(4\\times 4\\)-es táblázat mezőit szeretnénk kitölteni \\(0\\)-sokkal és \\(2\\)-esekkel úgy, hogy minden mezőbe pontosan egy számot írunk. Hány olyan kitöltés van, aminél minden sorban és oszlopban pontosan egy darab \\(0\\)-s van, és van olyan sor, illetve oszlop is, amit balról jobbra, illetve fentről lefelé olvasva a \\(2022\\) számot kapjuk?",
      },
      en: {
        problemText: "We would like to fill the cells of a \\(4 \\times 4\\) table with 0s and 2s, writing exactly one number in each cell. How many fillings are there in which every row and every column contains exactly one \\(0\\), and there is both a row and a column that give the number \\(2022\\) when read from left to right and from top to bottom, respectively?",
      },
    },
  },
  '7bws65n6g5--aresz-kentaurjai': {
    answer: 69,
    content: {
      hu: {
        problemText: "Árész hadseregében kentaurok, emberek és pegazusok harcolnak. Mindenkinek \\(1\\) feje van, a kentauroknak és pegazusoknak \\(4\\) lába, az embereknek \\(2\\) lába van, valamint az embereknek és a kentauroknak \\(2\\) keze, a pegazusoknak pedig \\(0\\) keze van. Árész a seregszemlén \\(193\\) fejet, \\(666\\) lábat és \\(244\\) kezet számolt. Hány kentaur van Árész hadseregében?",
      },
      en: {
        problemText: "Centaurs, humans and pegasi fight in Ares’ army. Everyone has \\(1\\) head, centaurs and pegasi have \\(4\\) legs, humans have \\(2\\) legs, and humans and centaurs have \\(2\\) arms, while pegasi have \\(0\\). At the inspection of his army, Ares counted \\(193\\) heads, \\(666\\) legs and \\(244\\) arms. How many centaurs are there in Ares’ army?",
      },
    },
  },
  '5z0pb41hac--kerberosz-harom-feje': {
    answer: 44,
    content: {
      hu: {
        problemText: "Az alvilág kapuját Hádész háromfejű kutyája, Kerberosz őrzi. Orpheusz egyetlen esélye a bejutásra, ha egyszerre elaltatja Kerberosz mindhárom fejét, ezért addig játszik a hárfáján, amíg mindhárom fej el nem alszik. Miután elkezdett zenélni, az első fej egyből elaludt, utána felváltva \\(2\\) percet alszik, \\(9\\) percet ébren van. A második fej \\(2\\) perc után aludt el, majd \\(2\\) percet alszik és \\(4\\) percet ébren van felváltva. A harmadik fej csak \\(4\\) perc után aludt el, majd \\(2\\) perceket alszik és \\(6\\) perceket van ébren. Legkevesebb hány perc zenélés után tud Orpheusz elsétálni Kerberosz mellett? (Orpheusznak a Kerberosz melletti elhaladás \\(10\\) másodpercig tart.)",
      },
      en: {
        problemText: "The gate of the underworld is guarded by Hades’ three-headed dog, Cerberus. Orpheus can only get in if he puts all three of Cerberus’ heads to sleep at the same time, so he plays his harp until all three heads are asleep. After he started playing, the first head fell asleep at once, and then it sleeps for \\(2\\) minutes and is awake for \\(9\\) minutes in turn. The second head fell asleep after \\(2\\) minutes, and then it sleeps for \\(2\\) minutes and is awake for \\(4\\) minutes in turn. The third head fell asleep only after \\(4\\) minutes, and then it sleeps for \\(2\\) minutes and is awake for \\(6\\) minutes in turn. After at least how many minutes of playing can Orpheus walk past Cerberus? (It takes Orpheus \\(10\\) seconds to walk past Cerberus.)",
      },
    },
  },
  '8yjdfghpmo--dionuszosz-szolo-ket-szem': {
    answer: 6,
    content: {
      hu: {
        problemText: "Dionüszosz szőlőskertjében egy fürt szőlő két szeme megpenészedett (az ábrán a szürkék). Minden nap pontosan azok a szemek fognak még megpenészedni, amik legalább két penészes szemmel érintkeznek. Hány nap múlva lesz penészes az egész szőlőfürt? (Az ábrán a teljes fürt látható.)",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/16o/GTfbb5ewFz94AkQX-szolo2.svg',
      },
      en: {
        problemText: "In Dionysus’ garden, two of the grapes in a bunch of grapes went mouldy (they are marked grey in the figure). Every day, the grapes that are in contact with at least two mouldy grapes also go mouldy. In how many days will the entire bunch be mouldy? (The figure shows the entire bunch.)",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/16o/GTfbb5ewFz94AkQX-szolo2.svg',
      },
    },
  },
  '3gc8ol162a--gyros-baklava-viktor': {
    answer: 8670,
    content: {
      hu: {
        problemText: "Jóska, Miki és Viktor elmentek a Trójai Falóba. Jóska rendelt \\(2\\) gyrost pitában és \\(3\\) baklavát, amiért \\(3660\\) Ft-ot fizetett, míg Miki \\(5330\\) Ft-ért \\(3\\) gyrost pitában és \\(4\\) baklavát rendelt. Hány forintot fizetett Viktor, ha \\(5\\) gyrost pitában és \\(6\\) baklavát rendelt?",
      },
      en: {
        problemText: "Jóska, Miki and Viktor went to the Trojan Horse restaurant. Jóska ordered \\(2\\) gyros in pita and \\(3\\) baklavas, for which he paid \\(3660\\) forints, while Miki paid \\(5330\\) forints for \\(3\\) gyros in pita and \\(4\\) baklavas. How many forints did Viktor pay if he ordered \\(5\\) gyros in pita and \\(6\\) baklavas?",
      },
    },
  },
  'euf47h0b2d--bolha-tizenkettes-pontba': {
    answer: 7,
    content: {
      hu: {
        problemText: "Egy bolha csücsül a számegyenes \\(0\\) pontjában. Az első lépésben a bolha egyet ugrik jobbra vagy balra, a második lépésben kettőt ugrik jobbra vagy balra, és így tovább, mindig ahányadik lépés jön, annyit ugrik jobbra vagy balra. Legkevesebb hányadik lépés végén érhet a \\(12\\) pontba?",
      },
      en: {
        problemText: "A flea is sitting at the point \\(0\\) of the number line. In the first step, the flea jumps one unit to the right or to the left, in the second step it jumps two units to the right or to the left, and so on: in the \\(n\\)th step it jumps \\(n\\) units to the right or to the left. After which step can it first be at the point \\(12\\)?",
      },
    },
  },
  'mc3mmvmx8n--loki-dolgozata': {
    answer: 60,
    content: {
      hu: {
        problemText: "Thor, Freya, Idun és Loki dolgozatot írnak, de nem ugyanazon a napon. A dolgozatban minden feladat \\(1\\) pontot ér. Thor a feladatok felét csinálta meg jól, Freya meg tudott csinálni \\(40\\) feladatot pontosan, Idun pedig a dolgozat negyedéig csinált meg minden feladatot helyesen. A mai napon Lokin a sor, de mivel nem tanult semmit, ezért segítséget kér a három társától. A többiek elmondják az általuk megoldott feladatok megoldását. Loki így pontosan azokat a feladatokat tudja megcsinálni, amiket a többiek közül legalább egyvalaki megoldott. Legfeljebb hány olyan feladat volt, amit nem tudott megoldani így Loki, ha a társai összesen \\(130\\) pontot szereztek?",
      },
      en: {
        problemText: "Thor, Freya, Idun and Loki are taking an exam, but not on the same day. Every problem in the exam is worth \\(1\\) point. Thor solved half of the problems correctly, Freya solved exactly \\(40\\) problems correctly, and Idun solved every problem in the first quarter of the exam correctly. Today it is Loki’s turn, but since he did not study at all, he asks his three friends for help. They tell him the solutions of the problems they solved, so Loki can solve exactly those problems that at least one of his friends solved. At most how many problems could Loki not solve this way, if his friends scored \\(130\\) points in total?",
      },
    },
  },
  'hiw1vynj7i--felezett-szamok-osszege': {
    answer: 98,
    content: {
      hu: {
        problemText: "Egy pozitív egész számot \\textit{felezett}nek nevezünk, ha kétjegyű és a két számjegyének szorzata osztója az eredeti számnak. Mennyi az összege a felezett számoknak?\n\n\\textit{A \\(0\\) nem osztója semelyik számnak sem.}",
      },
      en: {
        problemText: "We call a positive integer \\textit{halved} if it has two digits and the product of its two digits is a divisor of the number. What is the sum of all halved numbers?\n\n\\textit{\\(0\\) is not a divisor of any number.}",
      },
    },
  },
  'ntkc9x9twf--perszephone-kerti-osvenye': {
    answer: 24,
    content: {
      hu: {
        problemText: "Perszephoné kertjében a ház, egy bokor és egy fa a következőképpen helyezkedik el: a ház a fától nyugatra \\(9\\) méterre, míg a bokor \\(40\\) méterre északra van a háztól. Perszephoné egy kör alakú virágágyást készített, amelynek a bokor a középpontja, a kerülete pedig ugyanolyan távolságra van a fától, mint a fa a háztól. Szeretne egy egyenes ösvényt is építeni a házától indulva, amely pont érinti a virágágyás körvonalát. A két lehetséges érintő szakasz közül választ egyet és azon építi meg az ösvényt. (Az ösvény egyik végpontja a ház, a másik végpontja az érintési pont.) Hány méter hosszú lesz az ösvény?",
      },
      en: {
        problemText: "In Persephone’s garden, the house, a bush and a tree are placed as follows: the house is \\(9\\) metres west of the tree, and the bush is \\(40\\) metres north of the house. Persephone made a circular flowerbed centred at the bush, whose circumference is as far from the tree as the tree is from the house. She would also like to build a straight path starting from her house that touches the circumference of the flowerbed. She chooses one of the two possible tangent segments and builds the path along it. (One end of the path is the house, the other is the point of tangency.) How many metres long will the path be?",
      },
    },
  },
  'u988kbyg16--kerberosz-harom-feje-nehez': {
    answer: 67,
    content: {
      hu: {
        problemText: "Az alvilág kapuját Hádész háromfejű kutyája, Kerberosz őrzi. Orpheusz egyetlen esélye a bejutásra, ha egyszerre elaltatja Kerberosz mindhárom fejét, ezért addig játszik a hárfáján, amíg mindhárom fej el nem alszik. Miután elkezdett zenélni, az első fej egyből elaludt, utána felváltva \\(2\\) percet alszik, \\(9\\) percet ébren van. A második fej \\(1\\) perc után aludt el, majd \\(2\\) percet alszik és \\(4\\) percet ébren van felváltva. A harmadik fej csak \\(3\\) perc után aludt el, majd \\(2\\) perceket alszik és \\(5\\) perceket van ébren. Legkevesebb hány perc zenélés után tud Orpheusz elsétálni Kerberosz mellett? (Orpheusznak a Kerberosz melletti elhaladás \\(10\\) másodpercig tart.)",
      },
      en: {
        problemText: "The gate of the underworld is guarded by Hades’ three-headed dog, Cerberus. Orpheus can only get in if he puts all three of Cerberus’ heads to sleep at the same time, so he plays his harp until all three heads are asleep. After he started playing, the first head fell asleep at once, and then it sleeps for \\(2\\) minutes and is awake for \\(9\\) minutes in turn. The second head fell asleep after \\(1\\) minute, and then it sleeps for \\(2\\) minutes and is awake for \\(4\\) minutes in turn. The third head fell asleep only after \\(3\\) minutes, and then it sleeps for \\(2\\) minutes and is awake for \\(5\\) minutes in turn. After at least how many minutes of playing can Orpheus walk past Cerberus? (It takes Orpheus \\(10\\) seconds to walk past Cerberus.)",
      },
    },
  },
};
