import type { CompetitionBank, ProblemBank } from '../src/sources';

// Edition 19's local round, relay only, categories A and B, as the relay
// practice site serves it: one competition per category, and the problems their
// relays use, each written once. Released, so the practice site may import it.

export const competitions: CompetitionBank = {
  'blu96oa7am--19-local-a': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: '8e95c591kn--koveka', points: 3 },
        { problemId: 'rxybs1rsgr--haromjegyu', points: 3 },
        { problemId: 'dtk7spbov9--utak', points: 3 },
        { problemId: 'vhnylbve2l--paszuly', points: 3 },
        { problemId: 'gd6s3dzl91--tojas', points: 4 },
        { problemId: 'p05fzl8uwq--tanc', points: 4 },
        { problemId: 'v4qiopf5c4--nyelvek', points: 4 },
        { problemId: '0rgsmr3wb4--foci', points: 4 },
        { problemId: '88yj4xrozh--busz', points: 5 },
        { problemId: 'e47eoqxqe2--tepsi', points: 5 },
        { problemId: 'gqh5djso9w--feligazmondo', points: 5 },
        { problemId: 'o1knanzpkr--vartorony-magassag', points: 5 },
        { problemId: '24aqw4wwxs--gyogyszer', points: 6 },
        { problemId: '2iutvc8803--boszorkanyfutama', points: 6 },
        { problemId: '9ssm9cj8q3--racsharomszog', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 19, round: 'local', category: 'A' },
  },
  'lpy5gs5lou--19-local-b': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'ribv7183je--kovekb', points: 3 },
        { problemId: 'dtk7spbov9--utak', points: 3 },
        { problemId: 'gd6s3dzl91--tojas', points: 3 },
        { problemId: 'p05fzl8uwq--tanc', points: 3 },
        { problemId: 'v4qiopf5c4--nyelvek', points: 4 },
        { problemId: '88yj4xrozh--busz', points: 4 },
        { problemId: 'e47eoqxqe2--tepsi', points: 4 },
        { problemId: 'gqh5djso9w--feligazmondo', points: 4 },
        { problemId: 'o1knanzpkr--vartorony-magassag', points: 5 },
        { problemId: '9cizq5rfva--foci-nehez', points: 5 },
        { problemId: '24aqw4wwxs--gyogyszer', points: 5 },
        { problemId: '9ssm9cj8q3--racsharomszog', points: 5 },
        { problemId: 'kaf0z0l8g9--boszorkanyfutamb', points: 6 },
        { problemId: 'pj54272wp4--tunder-kotyvasztas', points: 6 },
        { problemId: '36g58hhr7i--teglalap', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 19, round: 'local', category: 'B' },
  },
};

export const problems: ProblemBank = {
  '8e95c591kn--koveka': {
    answer: 17,
    content: {
      hu: {
        problemText: "Aragorn kék és zöld kavicsokat pakolt egy $9 \\times 9$-es táblára az ábrán látható módon. Mennyivel több kék kavicsot rakott le, mint zöldet?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/19h/JiO3gsWMz3QjGfwK-kovekA.svg',
      },
    },
  },
  'rxybs1rsgr--haromjegyu': {
    answer: 3,
    content: {
      hu: {
        problemText: "A $2025$-re igaz, hogy osztható a számjegyeinek összegével. Legközelebb hány év múlva lesz újra ilyen az évszám?",
      },
    },
  },
  'dtk7spbov9--utak': {
    answer: 504,
    content: {
      hu: {
        problemText: "Peti és Anna lakhelyén az utcák négyzetrács alakban helyezkednek el, a kereszteződések között minden útszakasz ugyanolyan hosszú. A gyerekek az ábrán látható útvonalakon mennek iskolába. Peti útját kék, Annáét piros vonallal jelöltük. Hány métert tesz meg Peti az otthonuktól a boltig, ha Anna $756$ métert gyalogol az iskoláig?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/19h/99sRVkF1eNpzkccq-Utak.svg',
      },
    },
  },
  'vhnylbve2l--paszuly': {
    answer: 77,
    content: {
      hu: {
        problemText: "Jancsi vasárnap a vásárban $7$ égigérőpaszuly-magot vett. A paszulyok gyorsan nőnek, az elültetésük utáni éjszakán $1$ méter magasra nőnek, majd utána minden éjszaka további $1$ méterrel lesznek magasabbak. Jancsi a magokat a következő héten ültette el, minden nap délben pontosan egyet. Összesen hány méter volt a paszulyok magasságainak összege két héttel az első mag elültetése után hétfőn délben?",
      },
    },
  },
  'gd6s3dzl91--tojas': {
    answer: 3,
    content: {
      hu: {
        problemText: "Micimackó kamrájában $3$ tojás van, melyeket szeretne elhasználni a tavaszi nagytakarítás előtt. Micimackó kétféle süteményt tud sütni, az egyikhez $6$, a másikhoz $9$ tojásra van szüksége. Továbbá Micimackó tud venni a boltban további doboz tojásokat, dobozonként $10$ darab tojással. Miután néhány süteményt megsütött, Micimackónak nem maradt egyetlen tojása sem. Legkevesebb hány doboz tojást vett Micimackó, ha a süteményeken kívül másra nem használt el tojást?",
      },
    },
  },
  'p05fzl8uwq--tanc': {
    answer: 3,
    content: {
      hu: {
        problemText: "Roxfortban bált szerveznek, ahol a varázslók és a boszorkányok táncolhatnak egymással. A bál elején mindenkitől megkérdeztük, hogy kivel szeretne táncolni. Ez alapján Harry Ginnyvel és Choval, Neville Lunával, Draco Ginnyvel, míg Ron Hermionéval szeretne táncolni. Ezenkívül Ginny Neville-lel, Luna Harryvel és Ronnal, Hermione Ronnal és Dracoval, Cho pedig Harryvel szeretne táncolni. Legalább hány zeneszámot kell lejátszania a zenekarnak, hogy mindenki táncolhasson az összes olyan emberrel, akivel szeretne táncolni, ha egy zene alatt mindenkinek legfeljebb egy táncpartnere lehet?",
      },
    },
  },
  'v4qiopf5c4--nyelvek': {
    answer: 18,
    content: {
      hu: {
        problemText: "Középfölde Iskola 6. osztályos tanulói tündéül és mordoriul beszélnek, mindenki legalább az egyik nyelven. Tudjuk, hogy a tündéül beszélők pontosan fele beszél mordoriul, és a mordoriul beszélők pontosan harmada beszél tündéül. Hányan beszélnek mordoriul, ha az osztályba 24-en járnak?",
      },
    },
  },
  '0rgsmr3wb4--foci': {
    answer: 18,
    content: {
      hu: {
        problemText: "Tamás focicsapata idén $8$ meccset játszott a bajnokságban. Egy focimeccsen a győztes csapat $3$ pontot, a vesztes csapat $0$ pontot, míg döntetlen esetén mindkét csapat $1$ pontot kap. Tamás észrevette, hogy ha csak a csapatának $8$ forduló utáni pontszámát árulja el Marcinak, akkor Marci még nem tudja kitalálni, hogy Tamás csapata hányszor győzött idén. Legfeljebb hány pontja lehet Tamás csapatának a $8$ meccs után?",
      },
    },
  },
  '88yj4xrozh--busz': {
    answer: 130,
    content: {
      hu: {
        problemText: "Berci az egyik nap a következő módon utazott a budapesti tömegközlekedésen. Reggel felszállt a $72$-es trolibuszra, majd ezt követően mindig olyan járatra szállt fel, aminek a száma pozitív osztója az előző járat számának és különbözik az előző járat számától. Amikor már nem tudott ilyen módon következő járatra felszállni, akkor Berci hazasétált. Otthon összeadta azon járatok számát, amelyekkel aznap utazott. Legfeljebb mekkora összeget kaphatott, ha tudjuk, hogy Budapesten a $18$-as kivételével a $72$ minden osztójához van járat olyan számmal?",
      },
    },
  },
  'e47eoqxqe2--tepsi': {
    answer: 860,
    content: {
      hu: {
        problemText: "Tumnus úr sütit süt a vendégeinek. Ehhez egy téglalap alakú, $30 \\text{ cm }\\times\\text{ }48$ cm méretű tepsit használ, melynek két szemközti csúcsa $A$ és $B$. Tumnus úr elég ügyetlen a konyhában, így a tésztát téglalap helyett csak négyszög alakúra sikerült nyújtania. Mikor beletette a tepsibe, észrevette, hogy a tészta csúcsai éppen érintik a tepsi széleit. Az érintési pontok az ábrán látható módon a rövidebb oldalakon $A$-tól $18$ cm-re és $B$-től $20$ cm-re, a hosszabb oldalakon $A$-tól $5$ cm-re és $B$-től $8$ cm-re vannak. Hány négyzetcentiméter a tészta területe?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/19h/JIacw90k7Y2U4WVD-tepsi.svg',
      },
    },
  },
  'gqh5djso9w--feligazmondo': {
    answer: 3,
    content: {
      hu: {
        problemText: "A Ham Iskolába hazudozók és féligazmondók járnak. A hazudozók mindig hazudnak, míg a féligazmondók születésüktől kezdve minden második nap hazudnak, a többi nap igazat mondanak. Két egymást követő napon feltettük ugyanannak a 8 fős társaságnak a következő kérdést: „Hány hazudozó van köztetek?” Az első napon a következő válaszokat adták valamilyen sorrendben: 2, 3, 4, 5, 5, 6, 6, 8, másnap pedig ezeket: 2, 3, 3, 3, 4, 4, 5, 6. Hány féligazmondó van a 8 fő között?\n\n\\textit{A féligazmondók a születésük utáni első napon igazat mondanak.}",
      },
    },
  },
  'o1knanzpkr--vartorony-magassag': {
    answer: 47,
    content: {
      hu: {
        problemText: "Egy vár $16$ tornya egy $4 \\times 4$-es rácsban helyezkedik el. A tornyok $1, 2, \\ldots, 16$ méter magasak. A sorok elejére és az oszlopok fölé az abban a sorban, illetve oszlopban szereplő legalacsonyabb torony, a sorok végére és az oszlopok alá pedig a legmagasabb torony magasságát írtuk az ábrán látható módon. Határozzátok meg a szürkével jelölt tornyok méterben mért magasságainak összegét!\n\n\\textit{A tornyok magasságai között $1$-től $16$-ig minden szám pontosan egyszer szerepel.}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/19h/duh9scyETbnm3T4p-vartorony_magassag.svg',
      },
    },
  },
  '24aqw4wwxs--gyogyszer': {
    answer: 84,
    content: {
      hu: {
        problemText: "Dumbledore reggeli gyógyszerének egy levelén a szemek $3\\times 4$-es elrendezésben vannak. Az első nap valamelyik sarokból szeretne bevenni egy szemet. Ezután minden nap olyan szemet szeretne bevenni, aminek már hiányzik legalább az egyik oldalszomszédja. Hányféleképpen eheti meg az első négy nap a gyógyszerét, ha minden reggel pontosan egy szemet vesz be?",
      },
    },
  },
  '2iutvc8803--boszorkanyfutama': {
    answer: 33,
    content: {
      hu: {
        problemText: "Hét boszorkány egy seprűhajtó versenyen vesz részt. A verseny két futamból áll. Mindkét futamon az első helyezett 7 pontot kapott, a második 6-ot, a harmadik 5-öt, és így tovább, az utolsó helyezett 1 pontot kapott. Az első futam eredménye a következő lett, az első helyezettől az utolsóig: Abélia, Bazilia, Célia, Délia, Klotild, Hélia, Idalia.\n\nHányféleképpen alakulhatott a második futam, ha tudjuk, hogy Klotild mindenki másnál több pontot szerzett a két futam alatt összesen?\n\n\\textit{Egyik futam során sem volt holtverseny.}",
      },
    },
  },
  '9ssm9cj8q3--racsharomszog': {
    answer: 11,
    content: {
      hu: {
        problemText: "Van $16$ pont egy papírlapon $4 \\times 4$-es négyzetrács elrendezésben. Hány olyan háromszög van, melynek csúcsai a $16$ pont közül kerülnek ki, továbbá a három bekarikázott pont rajta van a háromszög kerületén?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/19h/SyFJ6UeSCFpy7avu-racsharomszog.svg',
      },
    },
  },
  'ribv7183je--kovekb': {
    answer: 21,
    content: {
      hu: {
        problemText: "Aragorn kék és zöld kavicsokat pakolt egy $11 \\times 11$-es táblára az ábrán látható módon. Mennyivel több kék kavicsot rakott le, mint zöldet?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/19h/i5FbHLT7dFKAk9IX-kovekB.svg',
      },
    },
  },
  '9cizq5rfva--foci-nehez': {
    answer: 15,
    content: {
      hu: {
        problemText: "Tamás focicsapata idén $8$ meccset játszott a bajnokságban. Egy focimeccsen a győztes csapat $3$ pontot, a vesztes csapat $0$ pontot, míg döntetlen esetén mindkét csapat $1$ pontot kap. Tamás észrevette, hogy ha csak a csapatának $8$ forduló utáni pontszámát árulja el Marcinak, akkor Marci még nem tudja kitalálni, hogy Tamás csapata hányszor győzött idén. Hányféle összpontszáma lehet ezek alapján a $8$ meccs után Tamás csapatának?",
      },
    },
  },
  'kaf0z0l8g9--boszorkanyfutamb': {
    answer: 257,
    content: {
      hu: {
        problemText: "10 boszorkány seprűhajtó versenyen vesz részt. A verseny két futamból áll. Mindkét futamon az első helyezett 10 pontot kapott, a második 9-et, a harmadik 8-at, és így tovább, az utolsó helyezett 1 pontot kapott. Az első futam eredménye a következő lett, az első helyezettől az utolsóig: Abélia, Bazilia, Célia, Délia, Emília, Fidélia, Gália, Klotild, Hélia, Idalia.\n\nHányféleképpen alakulhatott a második futam, ha Klotild mindenki másnál több pontot szerzett a két futam alatt összesen?\n\n\\textit{Egyik futam során sem volt holtverseny.}",
      },
    },
  },
  'pj54272wp4--tunder-kotyvasztas': {
    answer: 13,
    content: {
      hu: {
        problemText: "A tündérek festékből, vízből és csillámporból sminket, kenőcsöt és ruhaápolót készítenek. Az alábbi táblázatban olvasható, hogy az egyes termékek $1$ adagjának kikeveréséhez melyik alapanyagból hány bögrényi szükséges.\n\nTudjuk, hogy $73$ bögrényi festékük, $108$ bögrényi vizük és $43$ bögrényi csillámporuk van. Ha azt szeretnék, hogy semelyik alapanyagból se maradjon, akkor legfeljebb hány adag kenőcsöt készíthetnek?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/19h/6rMgeP6fOG83wwIt-tunder_kotyvasztas.svg',
      },
    },
  },
  '36g58hhr7i--teglalap': {
    answer: 70,
    content: {
      hu: {
        problemText: "Frodó és Legolas rajzoltak egy-egy téglalapot a porba. Észrevették, hogy Frodó téglalapjának a területe megegyezik Legolasénak a kerületével, valamint a kerülete megegyezik Legolas téglalapjának a területével. Legalább mennyi Legolas téglalapjának a területe, ha tudjuk, hogy a téglalapok oldalhosszai egész számok és Frodó téglalapjának az egyik oldala $1$ egység hosszú?",
      },
    },
  },
};
