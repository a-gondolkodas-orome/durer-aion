import type { CompetitionBank, ProblemBank } from '../src/sources';

// Edition 7's final, relay only, as the relay practice site serves it: one
// competition per category, and the problems their relays use, each written
// once. Released, so the practice site may import it.

export const competitions: CompetitionBank = {
  'pyy0ajnbqk--07-final-a': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: '57e6xqa61x--albertnek-lany-fiu', points: 3 },
        { problemId: 'vgop66u1l2--albert-letra-kozepso', points: 3 },
        { problemId: 'ng1p9zahvb--albert-aki-altalanos', points: 3 },
        { problemId: 'dxokk7ilmz--szobaban-ketfele-szek', points: 3 },
        { problemId: 'ijq23p8bnh--nagyapa-szolt-unokaihoz', points: 4 },
        { problemId: '7xaln2ewq5--anti-hangya-lathato', points: 4 },
        { problemId: 'j24w5y4n5i--nehany-tojassal-kimentem', points: 4 },
        { problemId: '1ed4hpb6ki--albertfalva-ajtos-vezeto', points: 4 },
        { problemId: '7ldsi627t5--szamokat-beirni-feher', points: 5 },
        { problemId: '1t6cjkvk46--kifejezes-erteke', points: 5 },
        { problemId: 'i4ns1ho4oh--toltsuk-tablazat-ures', points: 5 },
        { problemId: 'ycbobpdoyg--szamitogep-kinyomtatta-novekvo', points: 5 },
        { problemId: 'lpq5vpdxx4--hurkolt-sokszoget-kesziteni', points: 6 },
        { problemId: 'fnatnfi6li--kaput-furcsa-zar', points: 6 },
        { problemId: '86awe37hxl--mal-oszthato-szam', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 7, round: 'final', category: 'A' },
  },
  'hv9jl6i3ym--07-final-b': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: '5kbagwurbw--futopalya-menten-egyenlo', points: 3 },
        { problemId: 'dtvlro93lp--kifejezes-erteke', points: 3 },
        { problemId: '8ny7ggwk9y--sikban-pont-egymastol', points: 3 },
        { problemId: 'n8fnyrzc0k--nehany-tojassal-kimentem', points: 3 },
        { problemId: 'hkqcptfzy1--altalatok-valasztott-szamjegy', points: 4 },
        { problemId: 'nb795ljtsu--albertfalva-ajtos-vezeto', points: 4 },
        { problemId: '2jzedzxxo3--ovodasok-meter-hosszu', points: 4 },
        { problemId: 'qee2fnht7c--teglatest-felszine-oldallapjainak', points: 4 },
        { problemId: 'ebooz2cfun--legkisebb-primszam-amelyik', points: 4 },
        { problemId: 'pdkcfm2ocl--szamitogep-kinyomtatta-novekvo', points: 5 },
        { problemId: 'yak7ztqhu3--haromszogben-jelolje-oldal', points: 5 },
        { problemId: 'tte7zf8vw1--hurkolt-sokszoget-kesziteni', points: 5 },
        { problemId: 'qla32mhjrr--kaput-furcsa-zar', points: 6 },
        { problemId: 'omb53my7vo--paratlan-egeszek-novekvo', points: 6 },
        { problemId: 'dklxb62k5n--tel-oszthato-hetjegyu', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 7, round: 'final', category: 'B' },
  },
  'r0ztthwwxb--07-final-c': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: '5kbagwurbw--futopalya-menten-egyenlo', points: 3 },
        { problemId: '8ny7ggwk9y--sikban-pont-egymastol', points: 3 },
        { problemId: 'f9okngas5m--biciklista-kiszamolta-teker', points: 3 },
        { problemId: 'lxzqmdumvy--tanar-kijavitotta-matekdolgozatokat', points: 3 },
        { problemId: 'ib0cnx5h8p--kerdesbol-allo-teszt', points: 4 },
        { problemId: 'g5i8bzcu3o--durer-egyenes-folyo', points: 4 },
        { problemId: 'yf3fp7egys--konvex-negyszog-oldalanak', points: 4 },
        { problemId: 'tfhpzmb3ak--szabalyos-agu-csillag', points: 4 },
        { problemId: '6kyoikfh0k--sorozat-elso-eleme', points: 4 },
        { problemId: 'dklxb62k5n--tel-oszthato-hetjegyu', points: 5 },
        { problemId: 'l7id1ad0z4--lathato-kor-atmeroje', points: 5 },
        { problemId: '1mtcl2yl61--erteket-kaphatunk-kulonbozo', points: 5 },
        { problemId: 'ba3v9q1w3y--valos-szamokrol-kovetkezoket', points: 6 },
        { problemId: 'n3if5q5ee2--feher-fekete-szinu', points: 6 },
        { problemId: '0sn5uoi8mq--szamokat-sorba-rakni', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 7, round: 'final', category: 'C' },
  },
  '8figo15x7j--07-final-d': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'qwj77nzxku--lista-atlaga-legnagyobb', points: 3 },
        { problemId: 'zln3pqy63d--szabalyos-sokszog-kulso-szoge', points: 3 },
        { problemId: '7tzixzlvva--negyjegyu-kilencszerese-forditva', points: 3 },
        { problemId: 'u94g4e3z1i--negyzet-kob-negyedik-hatvany', points: 4 },
        { problemId: 'nfp5801bn1--binomialis-legnagyobb-ketjegyu-prim', points: 4 },
        { problemId: 'llvfm8m3ne--fuggveny-ezer-alatt', points: 4 },
        { problemId: 'kvn5tnpatd--szamjegyek-396-tal-oszthato', points: 4 },
        { problemId: 'qqoa6suwj1--focimeccs-valoszinusege', points: 4 },
        { problemId: 'bcz4ori0k1--ket-kerekparos-tavja', points: 5 },
        { problemId: 'c0w9l4tt1z--ketvaltozos-muvelet-haromszog', points: 5 },
        { problemId: '6s9t3kdyh3--alternalo-osszegek-osszege', points: 5 },
        { problemId: 'bhmhf2bwcb--penzerme-dobassorozat', points: 5 },
        { problemId: 'olyi2tndym--szamtani-sorozat-nelkul', points: 6 },
        { problemId: 'dhtwdjhq8s--sulypont-tavolsagnegyzetei', points: 6 },
        { problemId: '74mwfq2a10--titkarno-levelei', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 7, round: 'final', category: 'D' },
  },
};

export const problems: ProblemBank = {
  '57e6xqa61x--albertnek-lany-fiu': {
    answer: 23,
    content: {
      hu: {
        problemText: "Albertnek 12 lány és 10 fiú osztálytársa van. Hány tanuló jár ebbe az osztályba?",
        help1: "Albert is az osztály tagja.",
        help2: "Albert nem számolta magát, amikor az osztálytársait számolta.",
      },
    },
  },
  'vgop66u1l2--albert-letra-kozepso': {
    answer: 11,
    content: {
      hu: {
        problemText: "Albert egy létra középső fokán áll. Lefele mászik három fokot, majd felfele öt fokot, végül lefelé hét fokot. Ekkor éppen a legalsó létrafokon áll. Hány foka van a létrának összesen?",
        help1: "Gondolkodjatok visszafelé!",
        help2: "Például amikor végül lefelé hét lépcsőfokot mászott, és az első lépcsőfokra jutott, akkor a nyolcadik lépcsőfokról jött.",
      },
    },
  },
  'ng1p9zahvb--albert-aki-altalanos': {
    answer: 9,
    content: {
      hu: {
        problemText: "Albert, aki általános iskolás, érdekes felfedezést tesz a születésnapján: \\textit{„Édesapám életkorát ma ugyanazzal a két számjeggyel lehet leírni, mint születésemkor.” } Hány éves Albert?",
        help1: "Próbáljátok ki az apuka egy életkorát, például mi történne, ha az apuka 32 éves volt, amikor Albert született? És ha 35? (Vigyázat: Figyelmesen olvassátok el a kérdést!)",
        help2: "Cseréljétek fel minél több kétjegyű szám számjegyeit, a különbség mindig osztható egy bizonyos számmal, de vajon melyik ez?",
      },
    },
  },
  'dxokk7ilmz--szobaban-ketfele-szek': {
    answer: 6,
    content: {
      hu: {
        problemText: "Egy szobában kétféle szék van: háromlábú suszterszék és négylábú karosszék. Minden széken ül egy gyerek. Így összesen 34 lábat tudunk megszámolni. Hány gyerek van a szobában?",
        help1: "Hány láb tartozik egy székhez, amelyiken egy gyerek is ül?",
        help2: "Mi történne, ha csak háromlábú suszterszék lenne a szobában, és ha kicserélnénk néhányat négylábú karosszékre?",
      },
    },
  },
  'ijq23p8bnh--nagyapa-szolt-unokaihoz': {
    answer: 28,
    content: {
      hu: {
        problemText: "Nagyapa így szólt unokáihoz: \\textit{„Ha minden unokámnak hét aranyat adnék, 24 aranyam maradna, de 32 arany hiányzik ahhoz, hogy mindegyiknek kilencet tudjak adni.”} Hány unokája van a nagyapának?",
        help1: "Ha nagyapa először mindenkinek odaadja a 7 aranyat, majd szerez 32 aranyat, akkor a maradék aranyát hogy oszthatja szét?",
        help2: "MIndenkinek két aranyat ad a maradék 24-ből és a szerzett 32-ből.",
      },
    },
  },
  '7xaln2ewq5--anti-hangya-lathato': {
    answer: 8,
    content: {
      hu: {
        problemText: "Anti, a hangya, az ábrán látható kocka A-val jelölt csúcsában lakik. Anti csak a kocka élein hajlandó közlekedni: egy élen pont egy óra alatt tud végigmenni. Szeretne körutazást tenni a kockán, melynek során az összes csúcsot bejárja. Legalább hány óra szükséges egy ilyen körutazáshoz (a végén vissza is kell érnie a lakhelyére)?",
        imageUrl: "https://durerimages.s3.eu-north-1.amazonaws.com/7d/7_D_A_6.svg",
        help1: "Minden csúcsba legalább egyszer eljut, megteheti-e ezt úgy, hogy csak az A csúcsban jár kétszer?",
        help2: "Az felső lap bejárása után hogyan járja be az alsó lapot?",
      },
    },
  },
  'j24w5y4n5i--nehany-tojassal-kimentem': {
    answer: 7,
    content: {
      hu: {
        problemText: "Néhány tojással kimentem a piacra. Először eladtam egy idős hölgynek a tojásaim felét meg még fél tojást. Aztán jött egy úriember, aki megvette a megmaradt tojásaim felét és még egy fél tojást. Végül egy kislány vette meg a maradék felét és még fél tojást. A kislány vásárlása után nem maradt tojásom. Hány tojással indultam el reggel a piacra?\\\\\n\\textit{Egyetlen tojást sem törtem el a nap folyamán.}",
        help1: "Gondolkozzatok visszafelé!",
        help2: "Próbáljátok ki konkrét számokkal, ha 12 tojásom lett volna kezdetben, mi történt volna, és ha 11?",
      },
    },
  },
  '1ed4hpb6ki--albertfalva-ajtos-vezeto': {
    answer: 49,
    content: {
      hu: {
        problemText: "Az Albertfalva és Ajtós között vezető országút mentén kilométerenként egy-egy oszlopot helyeztek el. Minden oszlopon két egész szám áll, ezek az oszlopnak Albertfalvától illetve Ajtóstól mért távolságát mutatják, kilométerben. Mindegyik oszlopra igaz, hogy a rajta szereplő számjegyek összege 13. Hány kilométerre van egymástól Albertfalva és Ajtós?",
        help1: "Mikor romolhat el a számjegyek összege?",
        help2: "Mi történik, amikor az egyik szám a tízes helyiértéken is változik? Hogyan lehetne ezt kijavítani?",
      },
    },
  },
  '7ldsi627t5--szamokat-beirni-feher': {
    answer: 16,
    content: {
      hu: {
        problemText: "Hányféleképpen lehet az 1, 2, 3, 4, 5 számokat beírni a fehér négyzetek helyére, ha mindegyik számot fel kell használnunk?\n\n\\begin{center} □ > □ < □ > □ < □\n\\end{center}",
        help1: "Hová kerülhet az egyes?",
        help2: "A szimmetria segíti a számolást.",
      },
    },
  },
  '1t6cjkvk46--kifejezes-erteke': {
    answer: 1007,
    content: {
      hu: {
        problemText: "Mennyi az alábbi kifejezés értéke?\n\n\\begin{center}\n\\((2+4+6+\\dots+2012+2014)-(1+3+5+\\dots+2011+2013)\\)\n\\end{center}",
        help1: "Csoportosítsátok ügyesen a kifejezés tagjait.",
        help2: "Például: 2-1=1, 4-3=1 stb.",
      },
    },
  },
  'i4ns1ho4oh--toltsuk-tablazat-ures': {
    answer: 54,
    content: {
      hu: {
        problemText: "Töltsük ki a táblázat üres mezőit pozitív egész számokkal úgy, hogy teljesüljön a következő állítás: akárhogyan is választunk ki a táblázatból három számot úgy, hogy mindegyik oszlopból és mindegyik sorból csak egyet válasszunk, a szorzat mindig ugyanaz lesz. \\\\ Mennyi a beírandó négy szám összege?",
        imageUrl: "https://durerinfo.hu/wp-content/uploads/2019/07/7_D_A_11.png",
        help1: "Mik lehetnek a szorzat prímosztói?",
        help2: "Például a 21 osztható héttel, így a szorzatoknak is azoknak kell lenniük. Hogyan lehetne ezt elérni?",
      },
    },
  },
  'ycbobpdoyg--szamitogep-kinyomtatta-novekvo': {
    answer: 3371,
    content: {
      hu: {
        problemText: "Egy számítógép kinyomtatta növekvő sorrendben az összes olyan négyjegyű számot, aminek mindegyik számjegye különböző. Hányadik a sorban a 7614?",
        help1: "Érdemes esetekre bontani, például 7000-ig hány ilyen szám van?",
        help2: "Majd 7000 és 7600 között érdemese vizsgálódni. (Például olyan háromjegyű szám, amelyik 4-essel kezdődik és minden számjegye különböző: 9&sdot;8 van, mert a tízesek helyén nem állhat négyes, az egyesek helyén nem állhat négyes és a tízes helyiértéken levő számjegy.)",
      },
    },
  },
  'lpq5vpdxx4--hurkolt-sokszoget-kesziteni': {
    answer: 6,
    content: {
      hu: {
        problemText: "Egy olyan hurkolt sokszöget szeretnénk készíteni, amelynek mindegyik oldala pontosan egy másik oldalát metszi; és egyetlen oldala sem megy át a végeitől különböző csúcson. Legkevesebb hány oldala kell legyen egy ilyen hurkolt sokszögnek?\\\\\n\\textit{Az alábbi ábra egy olyan hurkolt hétszöget mutat be, ami sajnos nem felel meg a feltételeknek, mert van egy oldala – a legalsó – amely egyetlen másik oldalt sem metsz.}",
        imageUrl: "https://durerimages.s3.eu-north-1.amazonaws.com/7d/7_D_A_13.svg",
        help1: "Az oldalak száma lehet-e páratlan?",
        help2: "Elég-e négy oldal?",
      },
    },
  },
  'fnatnfi6li--kaput-furcsa-zar': {
    answer: 144,
    content: {
      hu: {
        problemText: "Egy kaput furcsa zár őriz. Annak, aki be akar jutni, a mellékelt rajz vonalain kell végigvezetni mutatóujját úgy, hogy a hét csomópont közti tíz szakasz mindegyikét pontosan egyszer járja végig egyetlen folytonos vonalban, tehát az ujj elemelése nélkül. A sok lehetőség közül csak az egyik nyitja az ajtót. Ha mindenképpen be szeretnénk menni, legrosszabb esetben hányszor kell próbálkoznunk?",
        imageUrl: "https://durerimages.s3.eu-north-1.amazonaws.com/7d/7_D_A_14.svg",
        help1: "Melyik csomópontból indulhat és melyikbe érkezhet a mutatóujja?",
        help2: "A szimmetria segít az esetek leszámolásában.",
      },
    },
  },
  '86awe37hxl--mal-oszthato-szam': {
    answer: 335,
    content: {
      hu: {
        problemText: "Hány 13-mal osztható szám van a 7, 77, 777, 7777, \\(\\ldots\\) számsorozat első 2014 tagja között?",
        help1: "Bontsátok prímtényezőkre az 1001-et.",
        help2: "Ha egy szám nem osztható 13-mal és hozzáadunk egy 13-mal oszthatót, akkor az eredmény osztható lesz-e 13-mal?",
      },
    },
  },
  '5kbagwurbw--futopalya-menten-egyenlo': {
    answer: 33,
    content: {
      hu: {
        problemText: "Egy futópálya mentén egyenlő távolságokra 12 zászlót tűztek le. A verseny az első zászlótól indul, a cél a 12. zászlónál van. Az egyik futó a 6. zászlót 15 másodperc alatt érte el. Hány másodperc alatt futotta végig a pályát, ha végig egyenletes sebességgel haladt?",
        help1: "A pályát a zászlók egyenlő részekre osztják, hány részt tett meg a hatodik zászlóig?",
        help2: "Mennyii idő alatt jut el egyik zászlótól a következőig? Összesen hány szakaszból áll a pálya?",
      },
    },
  },
  'dtvlro93lp--kifejezes-erteke': {
    answer: 1008,
    content: {
      hu: {
        problemText: "Mennyi az alábbi kifejezés értéke?\n\n\\begin{center}\n\\(2-4+6-8+10-\\dots2010-2012+2014\\)\n\\end{center}",
        help1: "Csoportosítsátok megfelelően az összeadandó számokat.",
        help2: "Párosítva az egymás utáni számokat, kényelmesen számolható. Kezdhetjük az összeadást akár 0-val is.",
      },
    },
  },
  '8ny7ggwk9y--sikban-pont-egymastol': {
    answer: 4,
    content: {
      hu: {
        problemText: "Adott a síkban két pont, \\(A\\) és \\(B\\), egymástól 6 egység távolságra. Hány olyan egyenes van a síkban, amely az \\(A\\) ponttól 2, a \\(B\\) ponttól pedig 3 egység távolságra van?",
        help1: "Hány olyan egyenes van amelyik metszi a szakaszt és jó?",
        help2: "Ezek az egyenesek valamilyen köröket érintenek, de melyek ezek a körök?",
      },
    },
  },
  'n8fnyrzc0k--nehany-tojassal-kimentem': {
    answer: 7,
    content: {
      hu: {
        problemText: "Néhány tojással kimentem a piacra. Először eladtam egy idős hölgynek a tojásaim felét meg még fél tojást. Aztán jött egy úriember, aki megvette a megmaradt tojásaim felét és még egy fél tojást. Végül egy kislány vette meg a maradék felét és még fél tojást. A kislány vásárlása után nem maradt tojásom. Hány tojással indultam el reggel a piacra?\n\n\\textit{Egyetlen tojást sem törtem el a nap folyamán.}",
        help1: "Gondolkozzatok visszafelé!",
        help2: "Próbáljátok ki konkrét számokkal, ha 12 tojásom lett volna kezdetben, mi történt volna, és ha 11?",
      },
    },
  },
  'hkqcptfzy1--altalatok-valasztott-szamjegy': {
    answer: 6193,
    content: {
      hu: {
        problemText: "1, 3, 4, 7 és egy általatok választott számjegy felhasználásával írjátok fel a lehető legnagyobb, 12-vel osztható ötjegyű számot. A kapott számot osszátok is el 12-vel. Mi lesz a hányados?",
        help1: "Az utolsó néhány számjegyet nem tudjátok meghatározni? Mit érdemes előre írni?",
        help2: "A további jegyek kitalálásában szintén az oszthatóság segít, 12-vel melyek azok a számok, amelyek oszthatók?",
      },
    },
  },
  'nb795ljtsu--albertfalva-ajtos-vezeto': {
    answer: 49,
    content: {
      hu: {
        problemText: "Albertfalva és Ajtós között vezető országút mentén kilométerenként egy-egy oszlopot helyeztek el. Minden oszlopon két szám áll, ezek az oszlopnak Albertfalvától illetve Ajtóstól való távolságát mutatják, kilométerben. Mindegyik oszlopra igaz, hogy a rajta szereplő számjegyek összege 13. Hány kilométerre van egymástól Albertfalva és Ajtós?",
        help1: "Mikor romolhat el a számjegyek összege?",
        help2: "Mi történik, amikor az egyik szám a tízes helyiértéken is változik? Hogyan lehetne ezt kijavítani?",
      },
    },
  },
  '2jzedzxxo3--ovodasok-meter-hosszu': {
    answer: 9,
    content: {
      hu: {
        problemText: "Óvodások 12 méter hosszú sorban sétálnak az utcán. A sor végén haladó óvónő egyszer csak előreszaladt, de ahogy a sor elejéhez ért, egyből sarkon fordult, és visszafutott a sor végére. Tudjuk, hogy az óvónő éppen háromszor olyan gyorsan futott, mint amilyen gyorsan a sor sétált. Hány méterrel jutott előrébb a sor az alatt az idő alatt, amíg az óvónő nem volt hátul?",
        help1: "A sor és az óvónő egymáshoz viszonyított sebességét érdemes figyelni.",
        help2: "Amikor előre megy a tanárnő, akkor a sorral együtt  halad, így lassabban ér előre. Visszafelé gyorsabban, de hányszor lassabb vagy gyorsabb a két szakaszon?",
      },
    },
  },
  'qee2fnht7c--teglatest-felszine-oldallapjainak': {
    answer: 300,
    content: {
      hu: {
        problemText: "Egy téglatest felszíne 280 \\(cm^{2}\\) , oldallapjainak területe úgy aránylik egymáshoz, mint \\(3 : 5 : 6\\). Hány \\(cm^{3}\\) a térfogata?",
        help1: "Hogyan lehet megkapni az oldalak területéből a térfogatot?",
        help2: "Három különböző területű oldal szorzata mit ad?",
      },
    },
  },
  'ebooz2cfun--legkisebb-primszam-amelyik': {
    answer: 43,
    content: {
      hu: {
        problemText: "Melyik a legkisebb prímszám, amelyik előáll két különböző prím összegeként is, három különböző prím összegeként is, négy különböző prím összegeként is, sőt még öt különböző prím összegeként is?",
        help1: "Hogyan lehet egy prím két másik prím összege?",
        help2: "Öt különböző prím összegénél a legkisebb öt prím összege nem nagyobb.",
      },
    },
  },
  'pdkcfm2ocl--szamitogep-kinyomtatta-novekvo': {
    answer: 3478,
    content: {
      hu: {
        problemText: "Egy számítógép kinyomtatta növekvő sorrendben az összes olyan négyjegyű számot, aminek mindegyik számjegye különböző. Hányadik a sorban a 7906?",
        help1: "Érdemes esetekre bontani, például 7000-ig hány ilyen szám van?",
        help2: "Majd 7000 és 7900 között érdemese vizsgálódni.",
      },
    },
  },
  'yak7ztqhu3--haromszogben-jelolje-oldal': {
    answer: 300,
    content: {
      hu: {
        problemText: "Az \\(ABC\\) háromszögben jelölje \\(D\\) az \\(AC\\) oldal felezőpontját és \\(E\\) a \\(BC\\) oldal \\(B\\)-hez közelebbi harmadolópontját. Az \\(AE\\) és a \\(BD\\) egyenesek metszéspontját jelölje \\(F\\). Ha a \\(BEF\\) háromszög területe 60 területegység, akkor mennyi a \\(CDFE\\) négyszög területe?",
        help1: "A háromszög területe hogyan változik, ha az alapja kétszeresére, vagy háromszorosára nő?",
        help2: "Mekkora az AEB háromszög területe, ez hányad része az egész háromszög területének?",
      },
    },
  },
  'tte7zf8vw1--hurkolt-sokszoget-kesziteni': {
    answer: 6,
    content: {
      hu: {
        problemText: "Egy olyan hurkolt sokszöget szeretnénk készíteni, amelynek mindegyik oldala pontosan egy másik oldalát metszi; és egyetlen oldala sem megy át a végeitől különböző csúcson. Legkevesebb hány oldala kell legyen egy ilyen hurkolt sokszögnek?\\\\\n\\textit{Az alábbi ábra egy olyan hurkolt hétszöget mutat be, ami sajnos nem felel meg a feltételeknek, mert van egy oldala – a legalsó – amely egyetlen másik oldalt sem metsz.}",
        imageUrl: "https://durerimages.s3.eu-north-1.amazonaws.com/7d/7_D_B_12.svg",
        help1: "Az oldalak száma lehet-e páratlan?",
        help2: "Elég-e négy oldal?",
      },
    },
  },
  'qla32mhjrr--kaput-furcsa-zar': {
    answer: 144,
    content: {
      hu: {
        problemText: "Egy kaput furcsa zár őriz. Annak, aki be akar jutni, a mellékelt rajz vonalain kell végigvezetni mutatóujját úgy, hogy a hét csomópont közti tíz szakasz mindegyikét pontosan egyszer járja végig egyetlen folytonos vonalban, tehát az ujj elemelése nélkül. A sok lehetőség közül csak az egyik nyitja az ajtót. Ha mindenképpen be szeretnénk menni, legrosszabb esetben hányszor kell próbálkoznunk?",
        imageUrl: "https://durerimages.s3.eu-north-1.amazonaws.com/7d/7_D_B_13.svg",
        help1: "Melyik csomópontból indulhat és melyikbe érkezhet a mutatóujja?",
        help2: "A szimmetria segít az esetek leszámolásában.",
      },
    },
  },
  'omb53my7vo--paratlan-egeszek-novekvo': {
    answer: 811,
    content: {
      hu: {
        problemText: "A páratlan egészek növekvő méretű halmazokba vannak osztva az alábbi módon:\n\n\\begin{center}\n\\{1\\}, \\{3, 5\\}, \\{7, 9, 11\\}\\ \\{13, 15, 17, 19\\}, \\(\\ldots\\)\n\\end{center}\n\nMi a legnagyobb eleme annak a halmaznak, amely a 777-et tartalmazza?",
        help1: "Hányadik páratlan szám a 777?",
        help2: "Mennyi az első néhány szám összege? Például: 1+2+3+4=(1+4)+(2+3)=5+5=10",
      },
    },
  },
  'dklxb62k5n--tel-oszthato-hetjegyu': {
    answer: 32,
    content: {
      hu: {
        problemText: "Hány olyan 7-tel osztható hétjegyű szám van, amiből kitörölve bármelyik számjegyét egy 7-tel osztható hatjegyű számot kapunk?",
        help1: "Érdemes először kevesebb jegyű számokkal végiggondolni.",
        help2: "Mi történik, ha az első számjegyet töröljük? Ebből mire következtethetünk?",
      },
    },
  },
  'f9okngas5m--biciklista-kiszamolta-teker': {
    answer: 24,
    content: {
      hu: {
        problemText: "Egy biciklista kiszámolta, hogy ha 30 km/h-val teker, akkor 11-re, ha 20 km/h-val, akkor délután 1-re ér célba. Mennyivel kell tekernie, ha pontosan délben szeretne befutni?",
        help1: "Hány óra hosszat biciklizett volna, ha 11-re ér oda?",
        help2: "Írjatok fel két egyenletet a sebességre, ebből kiszámolható a menetidő és a távolság.",
      },
    },
  },
  'lxzqmdumvy--tanar-kijavitotta-matekdolgozatokat': {
    answer: 80,
    content: {
      hu: {
        problemText: "Egy tanár kijavította a matekdolgozatokat, az eredmények 71, 76, 80, 82, 91 lettek. Valamilyen sorrendben számítógépbe írta a pontszámokat, és megfigyelte, hogy az első néhány pontszám átlaga mindig egész volt. Melyik pontszámot írta be utoljára?",
        help1: "Számoljatok maradékokkal!",
        help2: "Hátulról érdemes kezdeni.",
      },
    },
  },
  'ib0cnx5h8p--kerdesbol-allo-teszt': {
    answer: 22,
    content: {
      hu: {
        problemText: "Van egy 10 kérdésből álló teszt, ahol minden kérdésre igennel vagy nemmel lehet válaszolni. Akármilyen sorrendben adunk 5 igen és 5 nem választ, legalább 4 találatunk lesz. Hányféle lehet a teszt megoldókulcsa?",
        help1: "Hány igaz lehet a helyes megoldások között?",
        help2: "Lehet-e például 6 igaz és 4 hamis? Próbáljátok minél rosszabb tesztet írni.",
      },
    },
  },
  'g5i8bzcu3o--durer-egyenes-folyo': {
    answer: 50,
    content: {
      hu: {
        problemText: "Dürer egy egyenes folyó partján háromszög alakú telket szeretne bekeríteni. A feladat elvégzéséhez 20 méter kerítése van. A folyó felőli részhez nem kell kerítést felhasználnia, a folyó kellő védelmet nyújt. Hány négyzetméter lehet maximálisan a bekerített rész területe?",
        help1: "A két kerítéses oldalt és a bezárt szögüket érdemes vizsgálni.",
        help2: "Adott két oldalhossz, mekkora bezárt szög esetén lesz a terület a legnagyobb?",
      },
    },
  },
  'yf3fp7egys--konvex-negyszog-oldalanak': {
    answer: 79,
    content: {
      hu: {
        problemText: "Egy konvex négyszög három oldalának hossza 1, 4 és 8 egység, és a negyedik, leghosszabb oldal hosszát jelöljük \\(x\\)-szel. Mennyi \\(x^2\\), ha a négyszög átlói merőlegesek egymásra?",
        help1: "Ha az átlók merőlegesek, akkor derékszögű háromszögeket kapunk.",
        help2: "Pitagorasz-tételt kell elég sokszor használni.",
      },
    },
  },
  'tfhpzmb3ak--szabalyos-agu-csillag': {
    answer: 60,
    content: {
      hu: {
        problemText: "Mekkora a szabályos 9 ágú csillag ábrán jelölt külső szöge?",
        imageUrl: "https://durerimages.s3.eu-north-1.amazonaws.com/7d/7_D_C_8.svg",
        help1: "Rajzoljatok egy egyszerűbb ábrát, amin csak néhány oldal szerepel.",
        help2: "Kerületi szögekkel számoljatok.",
      },
    },
  },
  '6kyoikfh0k--sorozat-elso-eleme': {
    answer: 11,
    content: {
      hu: {
        problemText: "Egy sorozat első két eleme \\(a_1=1\\) és \\(a_2=2\\). A további elemeket mindig a két megelőző elemből számoljuk a következő módon: \\(a_{n+2}=\\)\\textbf{szjö}\\((3\\cdot a_n+a_{n+1})\\), ahol \\textbf{szjö}\\((x)\\) az \\(x\\) számjegyeinek összege. Például \\(a_3\\) értéke \\(3\\cdot a_1+a_2\\) számjegyeinek összege, vagyis 5. Mennyi \\(a_{2014}\\) értéke?",
        help1: "Számoljátok ki az első néhány értéket!",
        help2: "Észrevettétek a mintázatot?",
      },
    },
  },
  'l7id1ad0z4--lathato-kor-atmeroje': {
    answer: 540,
    content: {
      hu: {
        problemText: "Legyen \\(AB=30\\) az ábrán látható kör átmérője. Ha \\(CE=3EB\\), és \\(DC=2DA\\), akkor mennyi az \\(ABC\\) háromszög területe?",
        imageUrl: "https://durerimages.s3.eu-north-1.amazonaws.com/7d/7_D_C_11.svg",
        help1: "Hogyan szerkesztenétek meg a C pontot?",
        help2: "Nagyítsátok a kört megfelelően.",
      },
    },
  },
  '1mtcl2yl61--erteket-kaphatunk-kulonbozo': {
    answer: 32,
    content: {
      hu: {
        problemText: "Hányféle értéket kaphatunk az \\(1 : 2 : 3 : 5 : 7 : 11 : 13\\) különböző (értelmes) zárójelezéseivel?\\\\\n\\textit{Egy zárójelezésben minden formulabeli osztáshoz egy zárójelpár tartozik; a nyitó zárójel és a kettőspont közötti érték az osztandó, a kettőspont és a záró zárójel közötti rész az osztó. Például \\((((1 : 2) : ((3 : 5) : 7)) : (11 : 13))\\) egy megfelelő zárójelezés.}",
        help1: "Próbáljátok ki kisebb értékekre, például 1:2:3-ra vagy 1:2:3:5-re.",
        help2: "Az osztásokat elvégezve egy törtet kapunk, van-e olyan tényező, ami nem kerülhet a nevezőben? És olyan, ami a számlálóba?",
      },
    },
  },
  'ba3v9q1w3y--valos-szamokrol-kovetkezoket': {
    answer: 300,
    content: {
      hu: {
        problemText: "Az \\(a\\), \\(b\\), \\(x\\), \\(y\\) \\(\\geq\\)0 valós számokról a következőket tudjuk:\n\n\\noindent \\(ax\\leq 100\\)\\\\\n\\(ay\\leq 100\\)\\\\\n\\(bx\\leq 100\\)\\\\\n\\(by\\leq50\\)\n\nMennyi lehet legfeljebb \\(ax+ay+bx+by\\) értéke?",
        help1: "<em>a</em> és <em>b</em>-t megszorozhatjuk bármilyen pozitív <em>s</em> számmal, <em>x</em> és <em>y</em>-ot pedig <em>1/s</em>-el, és ugyanolyan megoldást kapunk, így az általánosság megszorítása nélkül feltehetjük <em>b</em> értékét.",
        help2: "Tegyük fel, hogy <em>b=1</em>, és vizsgáljunk meg két esetet, ha <em>a<=2</em> és ha <em>a>=2</em>.",
      },
    },
  },
  'n3if5q5ee2--feher-fekete-szinu': {
    answer: 3472,
    content: {
      hu: {
        problemText: "Egy fehér és egy fekete színű futót hányféleképpen helyezhetünk el a \\(8\\times8\\)-as sakktáblán, hogy ne üssék egymást?\\\\\n\\textit{A tábla elforgatásával egymásba vihető állások különbözőnek számítanak.}",
        help1: "Nézzetek eseteket az egyik futó elhelyezkedése szerint.",
        help2: "Érdemes a rossz elhelyezéseket számolni. Egy középen álló futó 14 helyet zár el a másik elől, egy szélen álló csak 8-at, mi a helyzet a többivel?",
      },
    },
  },
  '0sn5uoi8mq--szamokat-sorba-rakni': {
    answer: 1013,
    content: {
      hu: {
        problemText: "Az 1, 2, 3, \\(\\ldots\\), 10 számokat hányféleképpen lehet sorba rakni úgy, hogy pontosan egyszer forduljon elő olyan, amikor egy szám után közvetlenül egy nála kisebb következik? \\\\\n\\textit{Például: 2, 5, 6, 9, 10, 1, 3, 4, 7, 8 egy lehetséges sorbarendezés.}",
        help1: "A jó sorozatok két hasonló részből állnak.",
        help2: "Az első növő szakasz elemeinek kiválasztása meghatározza az egész sorozatot.",
      },
    },
  },
  'qwj77nzxku--lista-atlaga-legnagyobb': {
    answer: 649,
    content: {
      hu: {
        problemText: "Legyen $S$ pozitív egész számok egy listája (egy szám szerepelhet többször is). Köztük van a 68, átlaguk 56. A 68-at kivéve a maradék átlaga 55. Legfeljebb mekkora lehet a legnagyobb $S$-beli szám?",
      },
    },
  },
  'zln3pqy63d--szabalyos-sokszog-kulso-szoge': {
    answer: 24,
    content: {
      hu: {
        problemText: "Hány oldalú az a szabályos sokszög, aminek a külső szöge fokban mérve 9-cel kisebb az oldalainak számánál?",
      },
    },
  },
  '7tzixzlvva--negyjegyu-kilencszerese-forditva': {
    answer: 1089,
    content: {
      hu: {
        problemText: "Egy négyjegyű szám jegyeit fordított sorrendben leírva éppen a szám kilencszeresét kaptuk. Mi lehetett ez a szám?",
      },
    },
  },
  'u94g4e3z1i--negyzet-kob-negyedik-hatvany': {
    answer: 273,
    content: {
      hu: {
        problemText: "Tudjuk, hogy az $x, y, z$ számokra teljesül, hogy $x + y + z = 3$, $x^2 + y^2 + z^2 = 21$ és $x^3 + y^3 + z^3 = 57$. Mennyi $x^4 + y^4 + z^4$?",
      },
    },
  },
  'nfp5801bn1--binomialis-legnagyobb-ketjegyu-prim': {
    answer: 61,
    content: {
      hu: {
        problemText: "Melyik az a legnagyobb 2-jegyű prímszám, ami osztja $\\binom{200}{100}$-at?",
      },
    },
  },
  'llvfm8m3ne--fuggveny-ezer-alatt': {
    answer: 997,
    content: {
      hu: {
        problemText: "Az $f$ függvény az egész számokhoz egészeket rendel, az alábbi szabály szerint: $$ f(n) = \\begin{cases} n - 3, & \\text{ha } n \\ge 1000, \\\\ f(f(n + 5)), & \\text{ha } n \\lt 1000. \\end{cases} $$ Mennyi $f(84)$?",
      },
    },
  },
  'kvn5tnpatd--szamjegyek-396-tal-oszthato': {
    answer: 4,
    content: {
      hu: {
        problemText: "0-9-ig úgy akarjuk beírni a számjegyeket az $1\\_2\\_3\\_4\\_5\\_6\\_7\\_8\\_9\\_\\, \\_$ hiányzó helyeire, hogy a végeredmény 396-tal osztható legyen. Hányféle lehet ilyen kitöltések esetén az utolsó két jegyből álló szám?",
      },
    },
  },
  'qqoa6suwj1--focimeccs-valoszinusege': {
    answer: 5521,
    content: {
      hu: {
        problemText: "Az $A$ és a $B$ csapat focizik egymással, $A$ vezet 8-5-re. Tudjuk, hogy ha gól születik, $A$ $2/5$, $B$ pedig $3/5$ valószínűséggel rúgja azt. Számoljuk ki annak a valószínűségét, hogy $A$ nyer, ha addig játszanak, amíg az egyik csapat eléri a 10-et. Az eredményt hozzuk a legegyszerűbb törtalakra, mennyi ekkor a számláló és a nevező összege?",
      },
    },
  },
  'bcz4ori0k1--ket-kerekparos-tavja': {
    answer: 180,
    content: {
      hu: {
        problemText: "Két kerékpáros, $A$ és $B$ egyidejűleg indul el $P$-be $M$-ből illetve $N$-ből. $|NP| = 30\\text{ km} + |MP|$. Mindketten 10 óra alatt teszik meg a távot. Mekkora $|MP|$, ha $B$-nek $42$ km megtevésére 20 perccel kevesebb időre van szüksége, mint $A$-nak?",
      },
    },
  },
  'c0w9l4tt1z--ketvaltozos-muvelet-haromszog': {
    answer: 2007,
    content: {
      hu: {
        problemText: "A $\\triangle$ kétváltozós műveletre a következők teljesülnek: \\begin{itemize} \\item $x \\triangle x = 0$ \\item $x \\triangle (y \\triangle z )= x \\triangle y + z$. \\end{itemize} Mennyi $2014 \\triangle 7$?",
      },
    },
  },
  '6s9t3kdyh3--alternalo-osszegek-osszege': {
    answer: 448,
    content: {
      hu: {
        problemText: "Az $\\{ 1, 2, \\dots, 7\\}$ halmazhoz, és minden nemüres részhalmazához tekintsük a következő alternáló összeget: rendezzük a részhalmaz elemeit csökkenő sorrendbe, és a legnagyobbtól kezdve váltakozva adjuk hozzá illetve vonjuk ki a soron következő számot. (Például az $\\{1, 2, 5, 6\\}$ részhalmazhoz tartozó alternáló összeg: $6 - 5 + 2 - 1 = 2$.) Mennyi az összege az összes ilyen alternáló összegnek?",
      },
    },
  },
  'bhmhf2bwcb--penzerme-dobassorozat': {
    answer: 560,
    content: {
      hu: {
        problemText: "Egy pénzérmét dobálunk, és számoljuk, hogy hányszor követ egy fej dobást azonnal ismét egy fej dobás ($FF$), hányszor követ egy fej dobást egy írás ($FI$), valamint ezt írás kezdéssel hasonlóan ($IF$ illetve $II$). Például a $FFIIFFFFIFFIIII$ sorozatban öt $FF$, három $FI$, kettő $IF$ és négy $II$ fordul elő. Hány olyan 15 dobásból álló sorozat van, ami pontosan két $FF$, három $FI$, négy $IF$ és öt $II$ részsorozatot tartalmaz?",
      },
    },
  },
  'olyi2tndym--szamtani-sorozat-nelkul': {
    answer: 8,
    content: {
      hu: {
        problemText: "Hány számot lehet legfeljebb kiválasztani az $1, 2, \\dots, 14$ számok közül úgy, hogy ne tartalmazzon 3 hosszú számtani sorozatot?",
      },
    },
  },
  'dhtwdjhq8s--sulypont-tavolsagnegyzetei': {
    answer: 5,
    content: {
      hu: {
        problemText: "Az $ABC$ háromszögben $C$-nél derékszög, $A$-nál $72^\\circ$-os szög van. Legyen $S$ a háromszög súlypontja. Hányszor nagyobb $|SA|^2 + |SB|^2$, mint $|SC|^2$?",
      },
    },
  },
  '74mwfq2a10--titkarno-levelei': {
    answer: 42,
    content: {
      hu: {
        problemText: "Egy irodában a főnök változó időközönként egy begépelendő levelet tesz a titkárnője íróasztalára. Minden alkalommal az aktuális levelet a titkárnő begépelendő leveleinek fenntartott kupac tetejére rakja. Amikor a titkárnőnek van ideje, akkor elveszi a kupac tetején lévő levelet, és begépeli. Egy nap a főnök összesen öt begépelendő levelet rakott titkárnője asztalára 1, 2, 3, 4, 5 sorrendben. Hányféle sorrendben gépelhette be a titkárnő a leveleket?",
      },
    },
  },
};
