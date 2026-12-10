import type { CompetitionBank, ProblemBank } from '../src/sources';

// Edition 18's final, relay only, categories A to E+, as the relay practice
// site serves it: one competition per category, and the problems their relays
// use, each written once. Released, so the practice site may import it.
//
// The Hungarian is the relays' LaTeX source, the English the E+ category's
// English relay, the only category with one. Neither has hints.
//
// B-15 had two answers accepted, 120 and 96; a problem holds one, so it holds
// the published solution's 120.

export const competitions: CompetitionBank = {
  'b4uaup3uss--18-final-a': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'ywvpjp69vo--negyzeteka', points: 3 },
        { problemId: '1f4f85s7jw--papagaj', points: 3 },
        { problemId: '49b1mus67j--aranytomb', points: 3 },
        { problemId: 'bvql3bfuol--mokusok', points: 3 },
        { problemId: 'r7myp62dzu--pipa', points: 4 },
        { problemId: 'ngz2r48avt--dominok', points: 4 },
        { problemId: 'cja5pi0zge--kartalszj', points: 4 },
        { problemId: '54l6hptis7--falanx', points: 4 },
        { problemId: '3it1geblt5--huszarok', points: 5 },
        { problemId: 'snppt0md6d--dfs', points: 5 },
        { problemId: 'qt6nu79qsy--faun', points: 5 },
        { problemId: 'ja2xhx30gx--telekhatar', points: 5 },
        { problemId: 'i65lz33547--hajtogatas', points: 6 },
        { problemId: '5v1ye5wqcd--csillag-meduza-raja', points: 6 },
        { problemId: 'cqt81wa2xc--karacsonyfa-a', points: 6 },
        { problemId: 't6cf8lnrly--spartacus-hercules2', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 18, round: 'final', category: 'A' },
  },
  'gd7zxycpra--18-final-b': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: '49b1mus67j--aranytomb', points: 3 },
        { problemId: 'fw9gkkbt71--negyzetekb', points: 3 },
        { problemId: 'bvql3bfuol--mokusok', points: 3 },
        { problemId: 'ngz2r48avt--dominok', points: 3 },
        { problemId: '54l6hptis7--falanx', points: 4 },
        { problemId: '3it1geblt5--huszarok', points: 4 },
        { problemId: 'snppt0md6d--dfs', points: 4 },
        { problemId: 'qt6nu79qsy--faun', points: 4 },
        { problemId: 'ja2xhx30gx--telekhatar', points: 5 },
        { problemId: 'xjavlcj2zh--katonak', points: 5 },
        { problemId: 'i65lz33547--hajtogatas', points: 5 },
        { problemId: '5v1ye5wqcd--csillag-meduza-raja', points: 5 },
        { problemId: 't6cf8lnrly--spartacus-hercules2', points: 6 },
        { problemId: 'dlo8d0mxwj--karacsonyfa-b', points: 6 },
        { problemId: 'su2za8yac4--derekszogu', points: 6 },
        { problemId: '6e046l65hd--kiegettszamjegyek', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 18, round: 'final', category: 'B' },
  },
  '2axbgsshhf--18-final-c': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'a6b5iu5urw--cseresznyefa', points: 3 },
        { problemId: '44naypo5hy--negyjegyu-csokkenooszto-konnyu', points: 3 },
        { problemId: 'jk3ia8vxee--ugyek', points: 3 },
        { problemId: 'hz5ade6hxz--rex-felugyelo', points: 3 },
        { problemId: 'e1wbhdysvm--prim', points: 4 },
        { problemId: 'htqw3ltoq8--csoki2', points: 4 },
        { problemId: 't0gta7bpxw--palmafa-kor', points: 4 },
        { problemId: 'x6z87agsqr--hatszog-helycsere', points: 4 },
        { problemId: 'wpaxe80hur--scooby-snack', points: 5 },
        { problemId: '6rk6md52t4--hashtag', points: 5 },
        { problemId: 'dn1sl89a4x--allatos-kartyak', points: 5 },
        { problemId: '1og9v39zeo--cd-trapez', points: 5 },
        { problemId: 'bkzurz9pqd--csiga-cd', points: 6 },
        { problemId: 't4eudl7g7z--autoszerviz', points: 6 },
        { problemId: 'qgo582d1q6--huszar-atlo', points: 6 },
        { problemId: 'smgnc4qjbs--szavazatok', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 18, round: 'final', category: 'C' },
  },
  'ahitqn9udv--18-final-d': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'jk3ia8vxee--ugyek', points: 3 },
        { problemId: 'hz5ade6hxz--rex-felugyelo', points: 3 },
        { problemId: 'htqw3ltoq8--csoki2', points: 3 },
        { problemId: 'jwowg36jce--n-n', points: 3 },
        { problemId: '24bajwif14--kilencbol-ketto', points: 4 },
        { problemId: 't0gta7bpxw--palmafa-kor', points: 4 },
        { problemId: '6rk6md52t4--hashtag', points: 4 },
        { problemId: 'dn1sl89a4x--allatos-kartyak', points: 4 },
        { problemId: '1og9v39zeo--cd-trapez', points: 5 },
        { problemId: 't4eudl7g7z--autoszerviz', points: 5 },
        { problemId: 'qgo582d1q6--huszar-atlo', points: 5 },
        { problemId: 'bkzurz9pqd--csiga-cd', points: 5 },
        { problemId: 'vxtdwael40--bastyalefedes', points: 6 },
        { problemId: 'uvblf6y43p--egesz-szogek', points: 6 },
        { problemId: 'bdl3vyzlkb--42', points: 6 },
        { problemId: 'ljsg7phnwl--haklis', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 18, round: 'final', category: 'D' },
  },
  'ek8heer7oh--18-final-e': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'c8sfrbg8p3--relativ-luca', points: 3 },
        { problemId: 't0gta7bpxw--palmafa-kor', points: 3 },
        { problemId: '6rk6md52t4--hashtag', points: 3 },
        { problemId: 'irg3qwbbcr--negyjegyu-csokkenooszto', points: 3 },
        { problemId: '9kier4q678--sulyvonalak', points: 4 },
        { problemId: 't4eudl7g7z--autoszerviz', points: 4 },
        { problemId: 'vxtdwael40--bastyalefedes', points: 4 },
        { problemId: 'uvblf6y43p--egesz-szogek', points: 4 },
        { problemId: 'qgo582d1q6--huszar-atlo', points: 5 },
        { problemId: 'ljsg7phnwl--haklis', points: 5 },
        { problemId: 'tokrl4q253--trapez-geo', points: 5 },
        { problemId: 'bdl3vyzlkb--42', points: 5 },
        { problemId: 'zfgfznin6g--primoszto', points: 6 },
        { problemId: '400q9wdy2c--rendszamok', points: 6 },
        { problemId: 'psbyjf8hur--csiga-eep', points: 6 },
        { problemId: '2zbyiigpe9--trigohatvany-e', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 18, round: 'final', category: 'E' },
  },
  'mxfsbn8sk1--18-final-e-plus': {
    languages: ['hu', 'en'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'c8sfrbg8p3--relativ-luca', points: 3 },
        { problemId: '6rk6md52t4--hashtag', points: 3 },
        { problemId: 'irg3qwbbcr--negyjegyu-csokkenooszto', points: 3 },
        { problemId: 't4eudl7g7z--autoszerviz', points: 3 },
        { problemId: 'vxtdwael40--bastyalefedes', points: 4 },
        { problemId: 'tokrl4q253--trapez-geo', points: 4 },
        { problemId: 'ljsg7phnwl--haklis', points: 4 },
        { problemId: 'bdl3vyzlkb--42', points: 4 },
        { problemId: '400q9wdy2c--rendszamok', points: 5 },
        { problemId: 'zfgfznin6g--primoszto', points: 5 },
        { problemId: 'ft0r4rszji--pontelhagyas', points: 5 },
        { problemId: 'v6kt67mo3p--tergeo', points: 5 },
        { problemId: 'psbyjf8hur--csiga-eep', points: 6 },
        { problemId: 'wrxesgu8bh--trigohatvany', points: 6 },
        { problemId: 'vm72adp5zl--kozepso-szakasz', points: 6 },
        { problemId: '96ze82sf3c--vonatkeses', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 18, round: 'final', category: 'E+' },
  },
};

export const problems: ProblemBank = {
  'ywvpjp69vo--negyzeteka': {
    answer: 41,
    content: {
      hu: {
        problemText: "Columbo hétfőn rajzolt egy egységnégyzetet a füzetébe. Ezután keddtől kezdve minden nap délben hozzárajzolja az összes olyan egységnégyzetet, amelynek valamelyik oldala egybeesik az addigi ábra egyik oldalával. Hány egységnégyzetből áll Columbo ábrája péntek este?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/18d/S4wqMmFf1Jue24AX-negyzetekA.svg',
      },
    },
  },
  '1f4f85s7jw--papagaj': {
    answer: 12,
    content: {
      hu: {
        problemText: "Pannának van egy kék és egy piros papagája. A kék papagáj minden nap éjjel fél 2-kor, a piros papagáj pedig éjjel fél 3-kor szólal meg először. Ezután a kék papagáj pontosan 3 óránként, a piros papagáj pontosan 4 óránként ad ki valamilyen hangot. Hány olyan óra van egy nap, amiben valamelyik papagáj megszólal?",
      },
    },
  },
  '49b1mus67j--aranytomb': {
    answer: 46,
    content: {
      hu: {
        problemText: "Egy rablóbanda bankokat és pénzszállítókat rabolt ki. Minden bank kirablásánál 11 zsák pénzt és 7 aranytömböt, minden pénzszállító kirablásánál pedig 6 zsák pénzt és 3 aranytömböt szereztek. Az eddigi akcióik során összesen 26 aranytömböt sikerült szerezniük. Hány zsák pénzt szereztek eddig a rablásaikból?",
      },
    },
  },
  'bvql3bfuol--mokusok': {
    answer: 48,
    content: {
      hu: {
        problemText: "Négy mókus -- Lili, Mónika, Nándor és Tamás -- négy különböző fán él: fenyőfán, tiszafán, tölgyfán és nyárfán. Mindannyian gyűjtöttek diót: 18, 21, 22, illetve 27 darabot. Ha az alábbi adatokat tudjuk, akkor hány diót gyűjtött Tamás és Mónika összesen? \\begin{itemize} \\item Mónika fenyőn lakik, Lili nem a tölgyfába költözött be. \\item A tölgyfa lakója eggyel kevesebb diót gyűjtött, mint a tiszafán lakó mókus. \\item Nándor gyűjtötte a legkevesebb diót. \\end{itemize}",
      },
    },
  },
  'r7myp62dzu--pipa': {
    answer: 228,
    content: {
      hu: {
        problemText: "Sherlock Holmes a délutánt pipázással tölti. Egy órakor teletömi a pipáját 10 gramm dohánnyal és meggyújtja. Ezután 2-től kezdve minden egész órában még 3-3 gramm dohányt hozzátesz a pipában lévőhöz, egészen addig, amíg kifogy a dohány a pipából. Hány percig tart a délutáni pipázása, ha a teletömött pipából 2 óra alatt fogy el a dohány?\n\n\\textit{A pipába töltött dohány mennyisége egyenletesen csökken a használat során.}",
      },
    },
  },
  'ngz2r48avt--dominok': {
    answer: 18,
    content: {
      hu: {
        problemText: "Orsi farmján kilencféle állat él, mind külön karámban. A kilenc négyzet alakú karám $3\\times 3$-as alakzatban helyezkedik el. Egy nap Orsi a karámok közti kerítésekből néhányat lebontott, így négy $1\\times 2$-es és egy $1\\times 1$-es karámot hozott létre. Hányféleképpen tehette meg ezt?\n\n\\textit{Két lebontás akkor számít különbözőnek, ha van olyan kerítés, amit az egyik esetben lebontott, a másikban pedig nem.}",
      },
    },
  },
  'cja5pi0zge--kartalszj': {
    answer: 888,
    content: {
      hu: {
        problemText: "Melyik a legnagyobb háromjegyű szám, melyben a számjegyek összege, a számjegyek szorzata és maga a szám is osztható 4-gyel?",
      },
    },
  },
  '54l6hptis7--falanx': {
    answer: 54,
    content: {
      hu: {
        problemText: "Egy görög falanx 60 emberből áll, akik egy 10 sorból és 6 oszlopból álló téglalapban helyezkednek el. Tudjuk, hogy mindegyikük igazmondó vagy hazug. Mindegyikük ezt állítja: „A velem egy sorban vagy oszlopban lévő társaim mindegyike hazug.” Hány hazug van a 60 ember között?\n\n\\textit{Az igazmondók mindig igazat mondanak, a hazugok pedig mindig hazudnak.}",
      },
    },
  },
  '3it1geblt5--huszarok': {
    answer: 14,
    content: {
      hu: {
        problemText: "Egy $8\\times 8$-as sakktáblának a jobb felső sarkában egy fehér huszár, míg a bal alsó sarkában egy fekete huszár található. Leila a fehér huszárral, Korina a feketével lépett pontosan háromszor, így végül ugyanarra a mezőre érkeztek. Hányféle lehet az a mező, ahova végül a huszárok érkeztek?\n\n\\textit{Az ábrán a szürke mezők mutatják, hogy hova tud egy huszár egy lépésben eljutni.}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/18d/LulVcOUJIxJ8FcQl-huszarok.svg',
      },
    },
  },
  'snppt0md6d--dfs': {
    answer: 5,
    content: {
      hu: {
        problemText: "Az ábrán látható egy ország térképe, melyen 30 város és a köztük futó repülőjáratok szerepelnek. A nyilak jelölik, hogy milyen irányba jár repülő az adott két város között. A Gombóc Artúr Csokigyár szeretne minden városba küldeni a termékükből. Ehhez néhány városban bérelnek raktárat és onnan repülőkkel hordják szét a termékeket. Legalább hány városban kell raktárat bérelniük, hogy azokból minden városba tudjanak szállítani csokikat?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/18d/NnqQuEZnZ8T91TaM-Dfs.svg',
      },
    },
  },
  'qt6nu79qsy--faun': {
    answer: 1560,
    content: {
      hu: {
        problemText: "Kansas City-t és Denvert egy 1001 km hosszú egyenes út köti össze. Az út mellett fogadók találhatók, Kansas City-től kilométerben mérve 1001-nek minden pozitív osztójánál van egy. Ádám el szeretne jutni az 1. km-nél lévő fogadóból az 1001. km-nél lévőbe úgy, hogy közben minden más fogadóba pontosan egyszer tér be. Legfeljebb hány kilométert tehet meg Ádám az út során, ha ő dönti el, hogy milyen sorrendben látogatja meg a fogadókat, és a meglátogatott fogadók közt végig egyenes úton halad?\n\n\\textit{Az 1. és 1001. km-nél lévő fogadókba csak az út elején, illetve végén tér be.}",
      },
    },
  },
  'ja2xhx30gx--telekhatar': {
    answer: 16,
    content: {
      hu: {
        problemText: "Egy faluban 35 darab négyzet alakú telek található $7 \\times 5$-ös elrendezésben. A telkek közötti kereszteződések már le vannak aszfaltozva, de a köztes útszakaszok még földutak. Legalább hány útszakaszt kell leaszfaltozni, hogy bármelyik telekről el tudjunk sétálni bármelyik másik telekre csupán aszfaltozott úton járva?\n\n\\textit{Egy útkereszteződésről egy telekre akkor tudunk rálépni, ha a telek egyik sarka érinti az útkereszteződést.}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/18d/W5Zi3V3jMCHvBW2e-telekhatar.svg',
      },
    },
  },
  'i65lz33547--hajtogatas': {
    answer: 1274,
    content: {
      hu: {
        problemText: "Hajtsátok össze a lenti keretben lévő lapot a szaggatott vonalak mentén úgy, hogy az egyes részekre írt számok azt jelöljék, hogy az adott darab felülről számolva hányadik réteg. Ezután a kérdőjelekre írjátok rá, hogy azok felülről nézve hányadik rétegben szerepelnek a hajtogatásban. Adjátok meg, hogy milyen négyjegyű szám lesz kiolvasható a négy kérdőjel helyén.",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/18d/XwXpT8ttdqkwMsux-hajtogatas.svg',
      },
    },
  },
  '5v1ye5wqcd--csillag-meduza-raja': {
    answer: 525,
    content: {
      hu: {
        problemText: "Egy kutatócsoport tanulmányozni szeretné a medúzákat, rájákat, angolnákat és teknősöket. Összesen 600 darab állatot fogtak be ebből a négy állatból. Tudjuk, hogy rájából prímszámnyi darabot fogtak be, az angolnák száma harmincötszöröse a medúzák számának, teknősből pedig nyolccal többet fogtak be, mint medúzából. Hány angolnát fogtak be összesen?",
      },
    },
  },
  'cqt81wa2xc--karacsonyfa-a': {
    answer: 128,
    content: {
      hu: {
        problemText: "Viki a zselés, Kitti a marcipános szaloncukrot szereti, ezekkel díszítik fel a fát. Azt a feltételt találják ki, hogy bárhol is vágnának el egy ágat, a leeső részen a kétféle ízű szaloncukor számának különbsége legfeljebb 1 lehet. Hányféle módon díszíthetik fel a fát, ha a szaloncukrokat a feketével jelölt pontokra helyezik és mindegyik pontra pontosan egyet tesznek?\n\n\\textit{A vágás egy ágra merőlegesen történik, és nem érint egy elágazást sem.}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/18d/85wdF3TpMsvbU1iJ-karacsonyfa_A.svg',
      },
    },
  },
  't6cf8lnrly--spartacus-hercules2': {
    answer: 12,
    content: {
      hu: {
        problemText: "Herkulesnek három hétfejű sárkány állja útját, melyeket le kell győznie. Herkules egy körben legfeljebb három fejet képes levágni, ám minden kör végén minden sárkánynak visszanő egy feje. Ráadásul ha Herkules két egymás utáni körben sem vágja le valamelyik sárkánynak egyik fejét sem, akkor az a sárkány halálos tüzet okád rá. Legalább hány kör kell ahhoz, hogy Herkules legyőzze a sárkányokat?\n\n\\textit{Herkules akkor győz le egy sárkányt, ha annak az összes fejét levágja. Ezután ennek a sárkánynak már nem nő vissza feje, és nem is okád tüzet. Ha egy sárkánynak hét feje van, akkor neki nem nő vissza újabb.}",
      },
    },
  },
  'fw9gkkbt71--negyzetekb': {
    answer: 85,
    content: {
      hu: {
        problemText: "Columbo hétfőn rajzolt egy egységnégyzetet a füzetébe. Ezután keddtől kezdve minden nap délben hozzárajzolja az összes olyan egységnégyzetet, amelynek valamelyik oldala egybeesik az addigi ábra egyik oldalával. Hány egységnégyzetből áll Columbo ábrája vasárnap este?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/18d/muYpR9KVBI2rVfE7-negyzetekB.svg',
      },
    },
  },
  'xjavlcj2zh--katonak': {
    answer: 240,
    content: {
      hu: {
        problemText: "Salamon király hírt kapott, hogy éjszaka megtámadják a várát, így elrendelte, hogy a bástyákon erősítsék meg az őrséget. A várnak két bástyája van (egy az északi oldalon és egy a délin), mindkettő ötszintes, minden szinten egy őrszobával. A király mind az $55$ katonáját beosztja valamelyik szobába úgy, hogy az alábbi feltételek teljesüljenek: \\begin{itemize} \\item Minden szobában kell legalább egy katonának lennie, és bármely két szobában különböző számú katona legyen.\n\n\\item Szintenként ugyanannyi legyen a katonák száma (a két bástyában összesen).\n\n\\item Az északi bástyába összesen eggyel több katona kerüljön, mint a délibe.\n\n\\end{itemize} Hányféleképpen rendezheti el katonáit a $10$ őrszobába Salamon király?\n\n\\textit{Két elrendezést különbözőnek tekintünk, ha van olyan szoba, melybe nem ugyanannyi katona kerül.}",
      },
    },
  },
  'dlo8d0mxwj--karacsonyfa-b': {
    answer: 768,
    content: {
      hu: {
        problemText: "Viki a zselés, Kitti a marcipános szaloncukrot szereti, ezekkel díszítik fel a fát. Azt a feltételt találják ki, hogy bárhol is vágnának el egy ágat, a leeső részen a kétféle ízű szaloncukor számának különbsége legfeljebb 1 lehet. Hányféle módon díszíthetik fel a fát, ha a szaloncukrokat a feketével jelölt pontokra helyezik és mindegyik pontra pontosan egyet tesznek?\n\n\\textit{A vágás egy ágra merőlegesen történik, és nem érint egy elágazást sem.}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/18d/sQIwp36i41bzfUOU-karacsonyfa_B.svg',
      },
    },
  },
  'su2za8yac4--derekszogu': {
    answer: 120,
    content: {
      hu: {
        problemText: "Bontsatok fel egy $4$ egység oldalú négyzetet négy derékszögű háromszögre úgy, hogy a háromszögek területei különböző egész számok legyenek. Mennyi a négy háromszög területének szorzata?",
      },
    },
  },
  '6e046l65hd--kiegettszamjegyek': {
    answer: 19,
    content: {
      hu: {
        problemText: "Egy bombán a számláló másodpercenként számol vissza egyesével 99-től 00-ig. Sajnálatos módon a két jegy néhány vonalkijelzője kiégett, ezek nem világítanak. A bomba kijelzőjén épp az ábrán látható vonalak világítanak. Hányféleképpen világíthatnak ez alapján a vonalkijelzők a bombán 1 másodperc múlva?\n\n\\textit{Alul látható, hogy a kijelző hibátlan állapotban milyen módon jelezné ki az egyes számjegyeket.}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/18d/YhwmsJKIgZmAJwLf-kiegettszamjegyek.svg',
      },
    },
  },
  'a6b5iu5urw--cseresznyefa': {
    answer: 9300,
    content: {
      hu: {
        problemText: "Egy mesebeli cseresznyefának $25$ ága van, minden ágból $93$ gally ágazik el és minden gallyon $4$ cseresznye található. Hány cseresznye van a fán?",
      },
    },
  },
  '44naypo5hy--negyjegyu-csokkenooszto-konnyu': {
    answer: 9632,
    content: {
      hu: {
        problemText: "Melyik az a legnagyobb négyjegyű szám, melynek minden számjegye különböző, a számjegyei csökkenő sorrendben állnak, továbbá az első és utolsó számjegyének szorzata megegyezik a két középső számjegyének szorzatával?",
      },
    },
  },
  'jk3ia8vxee--ugyek': {
    answer: 53,
    content: {
      hu: {
        problemText: "Maigret felügyelő $2025$ januárjában összesen négy ügyet oldott meg, ezeket különböző napokon tette. Az év első napján, szerdán oldotta meg az elsőt. A másodikként megoldott ügy megoldásának dátumában a napnak $6$ pozitív osztója van. A harmadik és a negyedik ügy megoldása $12$ nap eltéréssel történt. Az utolsó ügyet vasárnap oldotta meg. Mi a négy ügy megoldásának dátumaiban a napok összege?\n\n\\textit{Januárban 31 nap van.}",
      },
    },
  },
  'hz5ade6hxz--rex-felugyelo': {
    answer: 8,
    content: {
      hu: {
        problemText: "Rex felügyelő, a kutya, bárányokkal és kétfejű nyulakkal álmodott, összesen $60$ lábat és $20$ fejet számolt. Hány báránnyal álmodott Rex, ha a saját lábait is beleszámolta, de a fejét nem?\n\n\\textit{Minden állatnak 4 lába volt az álmában, továbbá Rex a saját fején kívül minden testrészt megszámolt, ami a szövegben szerepel.}",
      },
    },
  },
  'e1wbhdysvm--prim': {
    answer: 103,
    content: {
      hu: {
        problemText: "Péter nyomozó a $0$, $1$, $2$, $3$ számkártyákból kirakott egy prímet, mindegyik kártyából legfeljebb egyet használva. Mi a legnagyobb prím, amit kirakhatott?",
      },
    },
  },
  'htqw3ltoq8--csoki2': {
    answer: 8,
    content: {
      hu: {
        problemText: "Egy $6\\times 4$-es táblázat néhány mezőjébe csokit tettünk, majd minden mezőre ráírtuk, hogy a vele szomszédos mezők közül hányban van csoki. Két mező szomszédos, ha van közös oldaluk vagy csúcsuk. Legfeljebb hány csoki lehet a táblázatban, ha minden mezőre legfeljebb 2-es számot írtunk?\n\n\\textit{A csokit tartalmazó mezőkre is írtunk számot. Semelyik mező sem szomszédos önmagával.}",
      },
    },
  },
  't0gta7bpxw--palmafa-kor': {
    answer: 61,
    content: {
      hu: {
        problemText: "Mennyi a legkisebb olyan körlap sugarának a négyzete, amely teljesen lefedi az ábrázolt pálmafát, és a sugarának négyzete egész szám?\n\n\\textit{Az ábrán a kis négyzetek oldalainak hossza 1.}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/18d/d65i1i7UKvsRKosh-palmafa_kor.svg',
      },
    },
  },
  'x6z87agsqr--hatszog-helycsere': {
    answer: 7,
    content: {
      hu: {
        problemText: "Egy városban van hat kritikus pont, melyek egy szabályos hatszög csúcsaiban helyezkednek el. Egy szökött fegyencet üldöznek, ezért hogy lerázza az őt követő kutyákat, tett egy sétát a városban a hat kritikus pont között. Végül a kiindulási helyére tért vissza, de ezenkívül semelyik másik kritikus pontban nem járt egynél többször. Mindig egyenesen ment egy kritikus pontból a következőbe úgy, hogy összesen minél több pontban messe a saját útját. Legfeljebb hány metszéspontot hozhatott létre?\n\n\\textit{Ha egy metszésponton kettőnél többször haladt át, az továbbra is csak egy metszéspontnak számít. A kritikus pontok nem számítanak metszéspontnak.}",
      },
    },
  },
  'wpaxe80hur--scooby-snack': {
    answer: 21,
    content: {
      hu: {
        problemText: "Scooby-Doo otthoni készletében 32 doboz mogyoróvajas, 19 doboz juharszirupos és 34 doboz mályvacukros Scooby Snack van. Ahhoz, hogy egy nap jóllakjon, az alábbi lehetőségek valamelyikét kell elfogyasztania: \\begin{itemize} \\item 3 doboz mogyoróvajas, 1 doboz juharszirupos és 1 doboz mályvacukros Scooby Snack, \\item 1 doboz juharszirupos és 2 doboz mályvacukros Scooby Snack, \\item 4 doboz mogyoróvajas és 2 doboz mályvacukros Scooby Snack. \\end{itemize} Legfeljebb hány napon lakhat jól Scooby-Doo, ha csak az otthoni készletét fogyaszthatja?",
      },
    },
  },
  '6rk6md52t4--hashtag': {
    answer: 256,
    content: {
      hu: {
        problemText: "Molli és Tamás meglátogattak 4-4 várost úgy, hogy köztük csak utak mentén közlekedtek. Az ábrán pontok jelölik városokat, ahol járhattak, és szakaszok a köztük haladó utakat. Tudjuk, hogy minden városban legfeljebb az egyikük járt, valamint minden városban legfeljebb egyszer jártak. Hányféleképpen tehették ezt meg?\n\n\\textit{Két esetet akkor tekintünk különbözőnek, ha Molli és Tamás közül legalább az egyikük más városokat látogatott meg, vagy ugyanazokat más sorrendben.}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/18d/wuhKQOpvdIX2KO3N-hashtag.svg',
      },
      en: {
        problemText: "Molli and Tamás are organizing a trip to the country of Hashtagonia which consists of 12 cities and 12 roads, shown as dots and segments in the figure. They both want to visit four cities, such that each city will be visited by at most one of them, and both Molli and Tamás will only visit each city at most once. How many ways are there to organize such a trip?\n\n\\textit{Two trips are considered to be different if at least one of Molli and Tamás visited different cities or the same cities but in a different order.}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/18d/wuhKQOpvdIX2KO3N-hashtag.svg',
      },
    },
  },
  'dn1sl89a4x--allatos-kartyak': {
    answer: 288,
    content: {
      hu: {
        problemText: "Egy kártyapakli $16$ lapból áll, piros, sárga, zöld és kék színben van 1-1 kutya, macska, ló és hal. Alex kirakott négy lapot az asztalra a pakliból. Ezután Béla az egyik lapon megváltoztatta vagy a színt, vagy az állatot. Ekkor azt vette észre, hogy az így kapott négy kártyán mind a négy szín és mind a négy állat pontosan egyszer fordul elő. Hányféle lehetett az Alex által kirakott négy lap, ha a kirakott lapok sorrendje nem számít?",
      },
    },
  },
  '1og9v39zeo--cd-trapez': {
    answer: 91,
    content: {
      hu: {
        problemText: "Adott egy $ABCD$ trapéz, melynek az $AB$ és $CD$ oldalai párhuzamosak. A $B$ és $C$ csúcsok belső szögfelezőinek metszéspontja legyen $M$. Az $M$ pontnak a $BC$ oldalra vett tükörképe legyen $P$. A $BC$ oldal hossza $6$ egység, a $D$ és $P$ pontok távolsága $8$ egység, továbbá $CBP \\sphericalangle = 30^{\\circ}$. Mennyi a $DB$ szakasz egységekben kifejezett hosszának négyzete?",
      },
    },
  },
  'bkzurz9pqd--csiga-cd': {
    answer: 3072,
    content: {
      hu: {
        problemText: "Csabinak, a kis csigának a háza a bal oldali ábrán látható módon $8 \\times 8$ négyzetből áll. Csabi most tanulja a számokat, egyelőre még csak $4$-ig tud számolni. Csabi bátyja úgy akarja segíteni a tanulását, hogy néhány négyzetbe beír egy számot az $1,2,3,4$ közül. Szeretné, hogy a csigavonal mentén kívülről befelé haladva a nemüres négyzetekben az $1, 2, 3, 4, 1, 2, 3, 4, 1, 2, \\ldots, 4$ számok szerepeljenek ebben a sorrendben. Továbbá, hogy Csabi fel ne boruljon, arra is szeretne figyelni, hogy minden sorban és oszlopban mind a négy számjegy pontosan egyszer szerepeljen. Eddig a jobb oldali ábrán látható jegyeket írta be, segíts neki befejezni a kitöltést! Mennyi lesz végül azon szürke mezőkben lévő számok szorzata, melyek nem maradnak üresen? \\hspace{3cm}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/18d/mUv6hiZHXeWC9nfT-csiga_CD.svg',
      },
    },
  },
  't4eudl7g7z--autoszerviz': {
    answer: 113,
    content: {
      hu: {
        problemText: "Scooby-Dooék a következő $30$ évben minden januárban döntenek, hogy vagy lecserélik a járgányukat egy újra $9$ Dürer dollárért, vagy megszervizeltetik az aktuális járgányukat annyi Dürer dollárért, ahány éves. Legalább hány Dürer dollárt kell Scooby-Dooéknak a járgányaikra költeniük a következő $30$ évben összesen, ha már eldöntötték, hogy első alkalommal új járgányt fognak venni?",
      },
      en: {
        problemText: "In each January of the next $30$ years, Scooby-Doo decides whether he should buy a new van for $9$ Dürer dollars or get the current van serviced for $x$ Dürer dollars where $x$ denotes the number of years he has owned it. What is the minimal amount of Dürer dollars Scooby-Doo needs to spend on vans in the next $30$ years if he has already decided to buy a new van next January?",
      },
    },
  },
  'qgo582d1q6--huszar-atlo': {
    answer: 18,
    content: {
      hu: {
        problemText: "Hányféleképpen juthatunk el egy huszárral a $8\\times 8$-as sakktábla bal alsó sarkából a jobb felső sarkába, ha nem léphetünk balra?\n\n\\textit{Az ábrán a szürke mezők mutatják, hogy hová tud egy huszár egy lépésben eljutni úgy, hogy nem lép balra. A huszárral nem léphetünk le a sakktábláról.}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/18d/4LNYWEO9K7moSZlt-huszar_atlo.svg',
      },
    },
  },
  'smgnc4qjbs--szavazatok': {
    answer: 448,
    content: {
      hu: {
        problemText: "Egy kitalált választás szabályai a következők: minden szavazó felállít egy sorrendet a jelöltek között. A választás győztese több körben dől el. Minden körben minden szavazat ahhoz a jelölthöz kerül, aki a sorrendben legelöl van a még versenyben lévő jelöltek közül. Akihez egy körben a legkevesebb szavazat tartozik, végleg kiesik. Ha több ilyen is van, sorsolás dönt köztük a kieső jelöltről. Néhány kör után már csak egy jelölt marad, a győztes. A legutóbbi kitalált választáson négy jelölt indult, $A$, $B$, $C$ és $D$. Tudjuk, hogy $200$ szavazó $ABCD$ sorrendbe tette a jelölteket, $150$-en a $BCDA$, $201$-en pedig a $CDAB$ sorrendet választották. Ezenkívül előfordult $x$ választónál ($x \\ge 1$) a $DBCA$ sorrend is, de az eddig felsoroltakon kívül más sorrend nem volt. Hányféle lehet $x$, ha a választást $C$ nyerte és egy sorsolás sem volt?",
      },
    },
  },
  'jwowg36jce--n-n': {
    answer: 9,
    content: {
      hu: {
        problemText: "Összeadtuk a pozitív egész számokat $1$-től $10^{10}$-ig. Melyik az a legnagyobb $k$ egész szám, amelyre $2^k$ osztja az összeget?",
      },
    },
  },
  '24bajwif14--kilencbol-ketto': {
    answer: 7,
    content: {
      hu: {
        problemText: "Van egy dobozban 9 golyó, 1-től 9-ig számozva. Ezek közül véletlenszerűen kihúzunk két különböző golyót egyszerre. Mekkora annak a valószínűsége, hogy a kihúzott golyókon szereplő számok legnagyobb közös osztója $1$? \\textbf{Válaszként a tört egyszerűsített alakjában a számláló és a nevező összegét adjátok meg!}\n\n\\textit{Bármely két golyópár kihúzásának azonos a valószínűsége.}",
      },
    },
  },
  'vxtdwael40--bastyalefedes': {
    answer: 6130,
    content: {
      hu: {
        problemText: "Hányféleképpen lehet lehelyezni $5$ bástyát egy $5\\times 5$-ös sakktáblára úgy, hogy minden olyan mezőnek, amin nincs bástya, legyen a sorában vagy oszlopában bástya?\n\n\\textit{Két esetet különbözőnek tekintünk, ha van olyan mező, amelyiken az egyik esetben van bástya, a másikban nincs.}",
      },
      en: {
        problemText: "How many ways are there to place $5$ rooks on a $5\\times 5$ chessboard such that for all empty squares there exists a rook in its column or row?\n\n\\textit{Two cases are considered to be different if there exists a square which contains a rook in one case, but not in the other.}",
      },
    },
  },
  'uvblf6y43p--egesz-szogek': {
    answer: 8400,
    content: {
      hu: {
        problemText: "Adott a síkon $600$ pont, melyek egy szabályos $600$-szög csúcsait alkotják. Megrajzoltuk az összes olyan szabályos sokszöget, amelynek csúcsai a pontok közül kerülnek ki és a szögeik fokban mérve egészek. Mennyi a megrajzolt sokszögek oldalszámainak összege?",
      },
    },
  },
  'bdl3vyzlkb--42': {
    answer: 12,
    content: {
      hu: {
        problemText: "Egy táblán szerepel két szám. Dani egy lépésben mindig letörli az egyik számot, és felírja helyette a két szám összegét. Ezt addig csinálja, amíg a táblán először megjelenik a $42$. Hányféleképpen juthat el ehhez a számhoz, ha kezdetben két darab $1$-es szerepel a táblán?\n\n\\textit{Két eljutás megegyezik, ha Dani a két eljutás minden lépésében megegyező értékű számot töröl le.}",
      },
      en: {
        problemText: "There are two integers written on the board. In each step, Dani deletes one of the numbers and replaces it with the sum of the two numbers. He continues this until the number $42$ appears on the board for the first time. How many different ways could Dani obtain $42$, if initially the board contains the number $1$ twice?\n\n\\textit{Two ways of obtaining $42$ are considered the same if in each step Dani deletes the same value. For example, deleting $1$ in the first step counts as one way, no matter which $1$ he deletes.}",
      },
    },
  },
  'ljsg7phnwl--haklis': {
    answer: 60,
    content: {
      hu: {
        problemText: "A rendőrségen $16$ gyanúsított áll sorban, kihallgatásra várva. A háklis rendőr egy lépésben megcserélhet két szomszédos gyanúsítottat egymással. Legalább hány lépésre van szüksége ahhoz, hogy biztosan el tudja érni, hogy egyik gyanúsított se álljon két nála alacsonyabb vagy két nála magasabb ember között?\n\n\\textit{Minden gyanúsított különböző magasságú.}",
      },
      en: {
        problemText: "The police have captured $16$ suspects and placed them in a straight line. In each step, the police captain is allowed to swap two consecutive suspects. Find the least positive integer $k$ such that no matter how the suspects are arranged initially, the captain can reach an order in at most $k$ steps where no suspect stands directly between two taller or two shorter suspects.\n\n\\textit{All suspects have different heights.}",
      },
    },
  },
  'c8sfrbg8p3--relativ-luca': {
    answer: 16,
    content: {
      hu: {
        problemText: "Hányféleképpen lehet felírni a 13860-at két relatív prím, pozitív egész szám szorzataként?\n\n\\textit{Két felbontást nem tekintünk különbözőnek, ha a két szám ugyanaz, csak más sorrendben.}",
      },
      en: {
        problemText: "How many ways are there to express $13860$ as the product of two coprime positive integers?\n\n\\textit{Two expressions are not considered different if they consist of the same two numbers but in different order.}",
      },
    },
  },
  'irg3qwbbcr--negyjegyu-csokkenooszto': {
    answer: 5,
    content: {
      hu: {
        problemText: "Hány olyan négyjegyű szám van, melynek minden számjegye különböző, a számjegyei csökkenő sorrendben állnak, továbbá az első és utolsó számjegyének szorzata megegyezik a két középső számjegyének szorzatával?",
      },
      en: {
        problemText: "How many positive four-digit integers are there that consist of four different digits in descending order (from left to right), and the product of the outside two digits equals the product of the middle two?",
      },
    },
  },
  '9kier4q678--sulyvonalak': {
    answer: 133,
    content: {
      hu: {
        problemText: "Az $ABC$ háromszög $AB$, $BC$ és $CA$ oldalai rendre $5$, $3$ és $4$ hosszúak. Legyen $D$ az $AB$ oldal $A$-hoz közelebbi harmadolópontja. Húzzunk párhuzamost $AC$-vel $D$-n keresztül, ennek a $BC$-vel vett metszéspontja legyen $E$. Legyen $d$ a $BDE$ és az $ABC$ háromszög súlypontjainak távolsága. Mennyi $d^2$ értéke? \\textbf{Válaszként a tört egyszerűsített alakjában a számláló és a nevező összegét adjátok meg!}",
      },
    },
  },
  'tokrl4q253--trapez-geo': {
    answer: 19,
    content: {
      hu: {
        problemText: "Adott egy $ABCD$ trapéz, melynek az $AB$ és $CD$ oldalai párhuzamosak. Az $AB,BC,CD,DA$ oldalak rendre $128$, $106$, $5$, és $65$ egység hosszúak. Az $A$ és $D$ csúcsok belső szögfelezőinek metszéspontja legyen $X$, a $B$ és $C$ csúcsok belső szögfelezőinek metszéspontja legyen $Y$. Hány egység hosszú az $XY$ szakasz?",
      },
      en: {
        problemText: "Let $ABCD$ be a trapezoid whose sides $AB$ and $CD$ are parallel. The sides $AB$, $BC$, $CD$ and $DA$ have lengths $128$, $106$, $5$, and $65$, respectively. Let $X$ be the intersection of the internal angle bisectors at $A$ and $D$, and let $Y$ be the intersection of the internal angle bisectors at $B$ and $C$. What is the length of segment $XY$?",
      },
    },
  },
  'zfgfznin6g--primoszto': {
    answer: 17,
    content: {
      hu: {
        problemText: "Benedek egy kétsoros táblázat felső sorába néhány egymást követő 1-nél nagyobb természetes számot írt növekvő sorrendben egymás mellé, majd mindegyik alá a második sorba leírta a legkisebb prímosztóját. Ezután kitörölte az eredeti számokat. Ekkor a táblázatban szereplő számok mindegyikére teljesült, hogy tőle az egyik irányban (balra vagy jobbra) legalább annyi szám volt, mint maga a szám. Legalább hány számot írt be eredetileg Benedek a táblázat felső sorába?",
      },
      en: {
        problemText: "In the top row of a two-row table, Benedek wrote several consecutive natural numbers greater than $1$ next to each other, in increasing order. Then, he wrote the smallest prime factor of each number in the cell below. Afterwards, he erased the original numbers. Then for each number remaining in the table, it was true that to either its left or its right there were at least as many numbers in the table as the value of the number itself. At least how many numbers did Benedek write in the top row to begin with?",
      },
    },
  },
  '400q9wdy2c--rendszamok': {
    answer: 641,
    content: {
      hu: {
        problemText: "Anett és Andris egy olyan országban laknak, ahol az autók rendszáma $3$ számjegyből áll (000-tól 999-ig) és minden autónak különböző rendszáma van. Az autópályán mennek, és a következő játékot játsszák: Andris gondol egy számra 000 és 999 között, és amikor egy autó megelőzi őket, akkor ennek a kocsinak a rendszámának minden helyiértékéről elárulja, hogy a következő három állítás közül melyik teljesül rá:\n\n\\begin{itemize}\n\n\\item A rendszám adott helyiértéken lévő számjegye megegyezik a gondolt szám adott helyiértékén lévő számjegyével.\n\n\\item A rendszám adott helyiértéken lévő számjegye szerepel a gondolt számban, de csak valamelyik másik helyiértéken.\n\n\\item A rendszám adott helyiértéken lévő számjegye egyáltalán nem szerepel az Andris által gondolt számban. \\end{itemize}\n\nAndris ezenkívül azt is megmondta Anettnek, hogy nincs két egyforma számjegy az általa gondolt számban. Legalább hány különböző autónak kell megelőznie őket ahhoz, hogy Anett biztosan ki tudja találni a gondolt számot?",
      },
      en: {
        problemText: "Anett and Andris live in a country where the registration number of each car is a $3$-digit number (between $000$ and $999$), and each car has a different registration number. While travelling on the highway, they play the following game: Andris thinks of a secret number between $000$ and $999$, and every time a car passes them, for each digit in that car's registration number, he tells Anett which one of the following three statements is true:\n\n\\begin{itemize} \\item The digit of the registration number is equal to the secret number's digit in the same position. \\item The digit of the registration number appears in the secret number, but not in the same position. \\item The digit of the registration number does not appear in the secret number. \\end{itemize}\n\nAndris has also told Anett that all three digits of the secret number are distinct. At least how many different cars must pass them so that Anett can surely determine the secret number?",
      },
    },
  },
  'psbyjf8hur--csiga-eep': {
    answer: 3072,
    content: {
      hu: {
        problemText: "Csabinak, a kis csigának a háza a bal oldali ábrán látható módon $8 \\times 8$ négyzetből áll. Csabi most tanulja a számokat, egyelőre még csak $4$-ig tud számolni. Csabi bátyja úgy akarja segíteni a tanulását, hogy néhány négyzetbe beír egy számot az $1,2,3,4$ közül. Szeretné, hogy a csigavonal mentén kívülről befelé haladva a nemüres négyzetekben az $1, 2, 3, 4, 1, 2, 3, 4, 1, 2, \\ldots, 4$ számok szerepeljenek ebben a sorrendben. Továbbá, hogy Csabi fel ne boruljon, arra is szeretne figyelni, hogy minden sorban és oszlopban mind a négy szám pontosan egyszer szerepeljen. Eddig a jobb oldali ábrán látható jegyeket írta be, segíts neki befejezni a kitöltést! Mennyi lesz végül azon szürke mezőkben lévő számok szorzata, melyek nem maradnak üresen? \\hspace{3cm}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/18d/Bxur0lKMw58L8UVN-csiga_EEp.svg',
      },
      en: {
        problemText: "Csabi, the snail, has a house which consists of $8\\times 8$ squares, just like the figure on the left. Csabi is learning the positive integers at the moment; he only knows them up to $4$. His brother is helping with his studies by placing the integers $1,2,3,4$ into some of the squares in Csabi's house. He would like to this so that when reading the numbers in the non-empty squares in the spiral starting at the entrance of the house, the numbers appear in the order $1, 2, 3, 4, 1, 2, 3, 4, 1, 2, \\ldots, 4$. Furthermore, to keep Csabi's house balanced, he wants to place each one of $1,2,3,4$ exactly once in each column and each row. So far, he has already placed the integers shown on the figure on the right, help him finish the job! Once he has finished, what will be the product of the numbers in the non-empty gray squares?\n\n\\hspace{3cm}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/18d/Bxur0lKMw58L8UVN-csiga_EEp.svg',
      },
    },
  },
  '2zbyiigpe9--trigohatvany-e': {
    answer: 67,
    content: {
      hu: {
        problemText: "Legyen $a$ és $b$ két olyan valós szám, melyekre $a^2 + b^2 = 1$ és $a^{10} + b^{10} = \\frac{11}{36}$. Mennyi $a^{12} + b^{12}$? \\textbf{Válaszként a tört egyszerűsített alakjában a számláló és a nevező összegét adjátok meg!}",
      },
    },
  },
  'ft0r4rszji--pontelhagyas': {
    answer: 80,
    content: {
      hu: {
        problemText: "Vegyük a síkbeli koordináta-rendszer azon pontjait, melyeknek mindkét koordinátája 46-nál kisebb pozitív egész szám. Nevezzünk egy rácsnégyzetet szépnek, ha a csúcsai ezek közül a pontok közül kerülnek ki, az oldalai pedig párhuzamosak valamelyik koordinátatengellyel. Hány olyan rácspont van, melyre azon szép rácsnégyzetek száma, melyeknek nem csúcsa ez a rácspont, osztható 13-mal?",
      },
      en: {
        problemText: "In the coordinate system of the plane, consider the set points for which both coordinates are positive integers less than $46$. Call a square beautiful if all of its vertices belong to this set, and its sides are parallel to the axes. How many grid points are there for which the number of beautiful squares that do not have this point as a vertex is divisible by $13$?",
      },
    },
  },
  'v6kt67mo3p--tergeo': {
    answer: 272,
    content: {
      hu: {
        problemText: "Adott a négy különböző $A$, $B$, $C$ és $D$ pont a térben. Tudjuk, hogy közülük semelyik három sincs egy egyenesen, továbbá végtelen sok olyan gömb létezik, amely érinti az $AB$, $BC$, $CD$ és $DA$ szakaszokat egy belső pontjukban. Jelölje ezen szakaszoknak a hosszait rendre $a$, $b$, $c$ és $d$. Ezekről tudjuk, hogy különböző egyjegyű pozitív egész számok. Hányféle lehet ezek alapján az $(a,b,c,d)$ rendezett négyes?",
      },
      en: {
        problemText: "Let $A$, $B$, $C$ and $D$ be four distinct points in three-dimensional space. It is known that no three of the points lie on the same line, and there exist infinitely many spheres tangent to all four segments $AB$, $BC$, $CD$ and $DA$ at an internal point. Let the lengths of these four segments be $a$, $b$, $c$, and $d$, respectively. It is known that they are distinct one-digit positive integers. How many possibilities are there for the ordered quadruple $(a,b,c,d)$?",
      },
    },
  },
  'wrxesgu8bh--trigohatvany': {
    answer: 67,
    content: {
      hu: {
        problemText: "Legyen $x$ olyan valós szám, melyre $\\sin^{10}(x) + \\cos^{10}(x) = \\frac{11}{36}$. Mennyi $\\sin^{12}(x) + \\cos^{12}(x)$? \\textbf{Válaszként a tört egyszerűsített alakjában a számláló és a nevező összegét adjátok meg!}",
      },
      en: {
        problemText: "Let $x$ be a real number satisfying $\\sin^{10}(x) + \\cos^{10}(x) = \\frac{11}{36}$. What is the value of $\\sin^{12}(x) + \\cos^{12}(x)$? \\textbf{Please submit the sum of the numerator and the denominator in the simplified form of the fraction.}",
      },
    },
  },
  'vm72adp5zl--kozepso-szakasz': {
    answer: 23,
    content: {
      hu: {
        problemText: "Csongi a kockás füzetébe szakaszokat rajzolgat úgy, hogy minden szakasznak az egyik végpontja az origó, a másik pedig az első síknegyednek (ahol mindkét koordináta nemnegatív) egy rácspontja. Az első szakasz a $(0,1)$ pontba, a második pedig az $(1,1)$ pontba megy. Innentől kezdve az új szakaszt mindig úgy rajzolja be, hogy az $x$ tengellyel bezárt szöge szigorúan az előző két szakasz $x$ tengellyel bezárt szöge közé essen, valamint ezek közül minimális legyen a hossza. Mennyi a $666$. berajzolt szakasz hossznégyzetének a $66$-os maradéka?\n\n\\textit{Minden lépésben pontosan egy szakasz van, ami megfelel a feltételeknek.}",
      },
      en: {
        problemText: "Csongi is drawing line segments one by one into his squared notebook, with one endpoint at the origin and the other endpoint at a grid point in the first quadrant (where both coordinates are non-negative). The first segment goes to $(0,1)$, and the second one goes to $(1,1)$. Let us denote the angle of segment $s$ with the $x$ axis by $\\varphi(s)$. If the first $n\\ge 2$ segments are $s_1,\\ldots ,s_n$, Csongi then picks $s_{n+1}$ as the shortest segment $t$ for which $\\varphi(t)$ is strictly between $\\varphi(s_n)$ and $\\varphi(s_{n-1})$. What is the remainder of the square of the length of the $666^{\\text{th}}$ line segment when divided by $66$?\n\n\\textit{In each step there is a unique segment with minimal length.}",
      },
    },
  },
  '96ze82sf3c--vonatkeses': {
    answer: 1350,
    content: {
      hu: {
        problemText: "A Baker Street-i végállomásra menetrend szerint 10 percenként érkezik villamos és egyenletes valószínűséggel késik legalább $0$, de legfeljebb $t$ percet, ahol $t$ egy $10$-nél kisebb pozitív valós szám. A késések egymástól függetlenek. A villamosmegállóban mindig ki van írva, hogy a legközelebbi villamos, ami még nem érkezett meg, mennyit fog késni (a kiíráson tökéletes pontossággal szerepel a következő villamos késése és ez a járat megérkezéséig nem változik). Áron 12:00 és 13:00 között a villamosok késésétől függetlenül, egyenletes valószínűséggel ér ki a megállóba. Így az érkezésekor a megállóban látható késés várható értéke $4$ perc. Mennyi $t$ értéke? \\textbf{Tudjuk, hogy $t$ egyértelműen írható $a + \\sqrt{b}$ alakba, ahol $a$ és $b$ egészek. Válaszként $a+b$ értékét adjátok meg!}",
      },
      en: {
        problemText: "The Baker Street tram station has a strict schedule of trams arriving exactly every 10 minutes. Unfortunately, the trams are often late; the delay is uniformly distributed between $0$ and $t$ minutes, where $t\\lt 10$ is some unknown fixed constant. The delays of different trams are independent of each other, and there is a precise screen at the station that always displays the delay of the next arriving tram (hence this is unchanged until the next tram arrives, and at that point, it switches to the delay of the following tram). Áron - independently of any delays of trams - arrives at the station at random with uniform distribution between 12:00 and 13:00. The expected value of the delay displayed when he arrives is exactly $4$ minutes. What is the value of $t$? \\textbf{It is given that $t$ can be uniquely written as $a+\\sqrt{b}$, where $a$ and $b$ are integers and $b$ is positive. You need to give $a+b$ as your answer!}",
      },
    },
  },
};
