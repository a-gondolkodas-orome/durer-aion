import type { CompetitionBank, ProblemBank } from '../src/sources';

// Edition 18's local round, relay only, categories A and B, as the relay
// practice site serves it: one competition per category, and the problems their
// relays use, each written once. Released, so the practice site may import it.

export const competitions: CompetitionBank = {
  'i32m668l4u--18-local-a': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: '92236y0xpg--korzet', points: 3 },
        { problemId: 'wbod68j03k--poharak', points: 3 },
        { problemId: 'fdo0n7wde3--digitalis-nehez-szamjegy', points: 3 },
        { problemId: 'o460n9lj2d--jatek', points: 3 },
        { problemId: 'pa76xb69iw--udvar', points: 4 },
        { problemId: 'nbyf4bdmf1--tangram-a', points: 4 },
        { problemId: 'kj3owe3r1y--palindrom', points: 4 },
        { problemId: '1rugr4lnat--darts', points: 4 },
        { problemId: 's9ims8xoyx--bankrablasok-hat', points: 5 },
        { problemId: '8wi71ika8j--allatkert', points: 5 },
        { problemId: 'hlu25aotzu--labirintus', points: 5 },
        { problemId: '531cqvu3dx--nyomok', points: 5 },
        { problemId: '4x1exudora--tobzoska', points: 6 },
        { problemId: 'o4zoy3n8sr--tablazat', points: 6 },
        { problemId: '7hmpeznx0y--kakukkosora', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 18, round: 'local', category: 'A' },
  },
  'ox5cf7xc84--18-local-b': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: '9zbtsot0xx--korzetb', points: 3 },
        { problemId: 'fdo0n7wde3--digitalis-nehez-szamjegy', points: 3 },
        { problemId: 'o460n9lj2d--jatek', points: 3 },
        { problemId: 'pa76xb69iw--udvar', points: 3 },
        { problemId: '1z113ywiyb--tangram-b', points: 4 },
        { problemId: 'late8jsevt--bankrablasok-ot', points: 4 },
        { problemId: 'hlu25aotzu--labirintus', points: 4 },
        { problemId: 'c1oengzd1f--vers', points: 4 },
        { problemId: '531cqvu3dx--nyomok', points: 5 },
        { problemId: '4x1exudora--tobzoska', points: 5 },
        { problemId: 'o4zoy3n8sr--tablazat', points: 5 },
        { problemId: 'homzl534vl--hetszog', points: 5 },
        { problemId: '7hmpeznx0y--kakukkosora', points: 6 },
        { problemId: 'nnje8mbw79--teglalap', points: 6 },
        { problemId: 'pcksjxjpgv--darts-nehez', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 18, round: 'local', category: 'B' },
  },
};

export const problems: ProblemBank = {
  '92236y0xpg--korzet': {
    answer: 13,
    content: {
      hu: {
        problemText: "Egy város körzetei négyzetrács alakban helyezkednek el. Egy bűnbanda az ábrán szürkével jelölt körzeteket tartja ellenőrzése alatt. A következő éjszaka elfoglalják az összes olyan körzetet, ami még nincs elfoglalva és oldalszomszédos legalább az egyik már most is az ellenőrzésük alatt tartott körzettel. Mennyivel fog bővülni a bűnbanda körzeteinek száma az éjszaka folyamán?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/18h/7uYgMA1jERiJtZXz-korzet.svg',
      },
    },
  },
  'wbod68j03k--poharak': {
    answer: 2,
    content: {
      hu: {
        problemText: "A Vérpiros nevű bűnbandába való bekerüléshez egy \\textit{Itt a piros, hol volt a piros} nevű játékban kell nyerni. Van öt pohár az asztalon, az egyik alatt egy golyó. A bandavezér először megcseréli balról az első és a második poharat, majd a másodikat és az ötödiket, aztán az elsőt és a negyediket, végül a harmadikat és a negyediket. Ezután a bandavezér felemeli a harmadik poharat, ami alatt a golyó van. Akkor nyerünk, ha megmondjuk, hogy hányadik pohár alatt volt eredetileg a golyó. Mit kell mondanunk, ha be szeretnénk kerülni a Vérpirosba?",
      },
    },
  },
  'fdo0n7wde3--digitalis-nehez-szamjegy': {
    answer: 6,
    content: {
      hu: {
        problemText: "Egy bombán a számláló 99-től számol vissza egyesével 00-ig. Sajnálatos módon a két jegy néhány vonalkijelzője kiégett, ezek nem világítanak. A bomba kijelzőjén épp az ábrán látható vonalak világítanak. Hányféle számot jelenthet ez?\n\n\\textit{Alul látható, hogy a kijelző hibátlan állapotban milyen módon jelezné ki az egyes számjegyeket.}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/18h/uhPWKsysQjYmZASX-digitalis_nehez_szamjegy.svg',
      },
    },
  },
  'o460n9lj2d--jatek': {
    answer: 2027,
    content: {
      hu: {
        problemText: "Sherlock és Watson úgy titkosítják a beszélgetésüket, hogy minden számra, amit említenének, elvégeznek egy műveletsort, és a végeredményt mondják helyette. A műveletsor, amit használnak az, hogy a számot megszorozzák 7-tel, kivonnak ebből 21-et, majd ezt elosztják 7-tel. Sherlock azt mondta, hogy 2024-ben, a teljes napfogyatkozáskor akarnak elkapni egy vámpírt. Melyik évre tervezik valójában a vámpír elkapását?",
      },
    },
  },
  'pa76xb69iw--udvar': {
    answer: 160,
    content: {
      hu: {
        problemText: "Egy délután három rab sétál a börtönudvaron. Az ábrán látható az udvar rajza, a rabok mind az $A$-val jelölt sarokból indulnak. Az egyik rab az $A$ sarokból a $B$-t és $C$-t érintve a $D$ sarokba érkezik, közben 130 métert tesz meg. A másik rab az $A$ sarokból a $D$-be megy, onnan a $C$-be sétál, végül a $B$ sarokba érkezik. Eközben 110 métert tesz meg. Hány métert sétál a harmadik rab, ha körbesétálja az udvart?\n\n\\textit{A rabok az udvar sarkai között egyenes vonalban sétálnak.}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/18h/bWIRtNFFF00h4DH2-udvar.svg',
      },
    },
  },
  'nbyf4bdmf1--tangram-a': {
    answer: 5,
    content: {
      hu: {
        problemText: "Bogyó és Babóca az ábrán látható háromszögkirakósból egy cicát és egy teknőst készített. A játék után Bogyó szeretné leutánozni Babóca cicáját. Legkevesebb hány háromszöglapot kell átpakolnia, hogy a teknősből cicát kapjon, ha az ábrák tetszőlegesen elforgathatóak?\n\n\\textit{Az ábrán látható háromszögek azonos méretű egyenlő szárú derékszögű háromszögek.}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/18h/s7adhicmLmXKKp4Z-tangram_A.svg',
      },
    },
  },
  'kj3owe3r1y--palindrom': {
    answer: 12,
    content: {
      hu: {
        problemText: "Hány kilencjegyű palindrom szám készíthető 2 darab 2-es, 3 darab 3-as és 4 darab 4-es számjegyből?\n\n\\textit{Egy szám akkor palindrom, ha visszafelé olvasva is ugyanaz marad.}",
      },
    },
  },
  '1rugr4lnat--darts': {
    answer: 18,
    content: {
      hu: {
        problemText: "Három barát, Athos, Porthos és Aramis nyilakat lőttek egy táblára. Minden játékosnak egyféle színű nyilai vannak, melyek helyzete az ábrán látható. Egy játékosnak egy nyila annyi pontot ér, ahány olyan nyila van az ellenfeleinek összesen, ami a nyílnál messzebb van a tábla középpontjától. A játék végén mindenki összeadta a saját nyilai után kapott pontokat. Hány pontja van annak a játékosnak, aki a legtöbb pontot szerezte?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/18h/V8G0irBRRHpJ9SDa-Darts.svg',
      },
    },
  },
  's9ims8xoyx--bankrablasok-hat': {
    answer: 16,
    content: {
      hu: {
        problemText: "Benedek, a bitang bankrabló, egy délután alatt akarja kirabolni a városának mind a hat bankját. Az ábrán látható térkép mutatja, hogy melyik utcákon tud közlekedni. Ahhoz, hogy minél gyorsabb legyen, ha elhalad egy bank előtt, azt egyből kirabolja. Továbbá, hogy ne bukjon le, semelyik már kirabolt banknál nem akar még egyszer elhaladni. Hányféle sorrendben tudja kirabolni a bankokat?\n\n\\textit{Benedek szabadon dönthet arról, hogy melyik bankot rabolja ki először.}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/18h/E33m6mWOZM3wK3oM-bankrablasok_hat.svg',
      },
    },
  },
  '8wi71ika8j--allatkert': {
    answer: 5,
    content: {
      hu: {
        problemText: "Tolvaj Tomit felkérték egy különleges állatkerti rablásra. Lelkére kötötték, hogy a struccok közül pontosan tizenkettőt, a koalák közül pedig pontosan hetet hozzon el. Továbbá a meghibbant megbízónak az is fontos, hogy az ellopott állatoknak összesen 77 lába legyen. Tomi megszerzi a struccokat és a koalákat, de már kezdi feladni, hogy a lábak számáról szóló kérésnek is eleget tegyen. Ekkor meglát egy táblát, melyen az „Asterias rubens” felirat szerepel. Szerencsére Tomi tud latinul, így megnyugszik, hogy mégis sikerül teljesítenie a megbízást. Hány lába van az Asterias rubensnek, feltéve, hogy az állatkertben lévő állatoknak legalább kettő, de legfeljebb tíz lába van, és Tomi az állatkertben csak ebből a háromféle állatból lopott?\n\n\\textit{Egy struccnak kettő, egy koalának négy lába van.}",
      },
    },
  },
  'hlu25aotzu--labirintus': {
    answer: 4,
    content: {
      hu: {
        problemText: "Sherlock Holmes, Dr. Watson, Lestrade felügyelő, Mrs. Hudson, Moriarty professzor és Gruner báró egy égő házból menekülnek. Az egyetlen szűk vészkijáraton egyesével jönnek ki úgy, hogy mindenki csak az előtte menekülőket látja, de közülük mindenkit. Hányadiknak jön ki Sherlock Holmes, ha a következőket tudjuk: \\begin{itemize} \\item Lestrade felügyelő szokás szerint bakot lő, mert sem Gruner bárót, sem Moriartyt nem látja maga előtt. \\item Sherlock Holmes aggódik, mert Moriartyt és Dr. Watsont sem látja. \\item Gruner báró és Dr. Watson között pontosan három ember jön ki. \\item Moriarty nagy bánatára Sherlock Holmes és Dr. Watson közül csak az egyiküket látja. \\item Moriarty és Mrs. Hudson nem közvetlenül egymás után jönnek ki. \\end{itemize}",
      },
    },
  },
  '531cqvu3dx--nyomok': {
    answer: 94,
    content: {
      hu: {
        problemText: "Hercule Poirot egy háromszintes házban nyomokat keres. Minden szinten legalább 10, de legfeljebb 50 nyom található. A földszinten feleannyi nyom van, mint az első emeleten. Ha az első emeleten található nyomok számának számjegyeit felcseréljük, megkapjuk a második emeleten található nyomok számát. Ha a földszintről két nyomot áthelyeznénk a második emeletre, akkor a második emeleten pontosan háromszor annyi nyom lenne, mint a földszinten. Hány nyom van a házban összesen?",
      },
    },
  },
  '4x1exudora--tobzoska': {
    answer: 15,
    content: {
      hu: {
        problemText: "50 gyerek elment az állatkertbe. A tarajos sültet 45 gyerek látta, a zebrapintyet 40, a tobzoskát 35, a csillagorrú vakondot pedig 30. Egyik gyerek sem látta mind a négy állatot. Végül pontosan azok a gyerekek mentek haza boldogan, akik a tobzoskát és a csillagorrú vakondot is látták. Hány gyerek ment haza boldogan?",
      },
    },
  },
  'o4zoy3n8sr--tablazat': {
    answer: 15,
    content: {
      hu: {
        problemText: "Az ábrán egy város látható, négyzet alakú régiókra felosztva. A város néhány régióját egy-egy rablóbanda tartja rettegésben. Minden banda egy olyan régióban helyezkedik el, ami nem oldalszomszédos semelyik másik banda régiójával. A városban a számmal jelölt helyen rendőrőrsök vannak, ahol a számok azt jelölik, hogy hány rablóbanda van az adott őrssel egy sorban vagy oszlopban. A városban nincs olyan rablóbanda, ami egy rendőrőrssel van azonos régióban. Ezek alapján legfeljebb hány rablóbanda lehet a városban?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/18h/P205LWTmWeKUEnoX-tablazat.svg',
      },
    },
  },
  '7hmpeznx0y--kakukkosora': {
    answer: 15,
    content: {
      hu: {
        problemText: "Leila és Korina, a két titkosügynök minden nap egy téren találkoznak. Az egyik nap Leila valamikor reggel 6 óra után érkezik meg és leül egy padra. Valamivel ezután Korina is megérkezik és leül mellé. Miután mindent megbeszéltek, Leila elmegy. Ezután valamennyivel Korina is távozik, még aznap 12 óra előtt. A téren álló templomtorony órája minden órában üt egyet negyedkor, kettőt félkor, hármat háromnegyedkor, továbbá minden egész órakor annyit, ahány óra lett épp. Tudjuk, hogy az egyikük 41, a másikuk 49 óraütést hallott. Hány olyan ütés volt, amit mindketten hallottak, ha tudjuk hogy sem az érkezésükkor, sem a távozásukkor nem ütött épp az óra?",
      },
    },
  },
  '9zbtsot0xx--korzetb': {
    answer: 16,
    content: {
      hu: {
        problemText: "Egy város körzetei négyzetrács alakban helyezkednek el. Egy bűnbanda az ábrán szürkével jelölt körzeteket tartja ellenőrzése alatt. A következő éjszaka elfoglalják az összes olyan körzetet, ami még nincs elfoglalva és oldalszomszédos legalább az egyik már most is az ellenőrzésük alatt tartott körzettel. Mennyivel fog bővülni a bűnbanda körzeteinek száma az éjszaka folyamán?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/18h/wa8c6GRQr91H9hPv-korzetB.svg',
      },
    },
  },
  '1z113ywiyb--tangram-b': {
    answer: 6,
    content: {
      hu: {
        problemText: "Bogyó és Babóca az ábrán látható háromszögkirakósból egy-egy cicát készített. A játék után Bogyó szeretné leutánozni Babóca cicáját. Legkevesebb hány háromszöglapot kell átpakolnia, ha a cicák tetszőlegesen elforgathatóak?\n\n\\textit{Az ábrán látható háromszögek azonos méretű egyenlő szárú derékszögű háromszögek.}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/18h/3JLYSDeVhayzw3sC-tangram_B.svg',
      },
    },
  },
  'late8jsevt--bankrablasok-ot': {
    answer: 14,
    content: {
      hu: {
        problemText: "Benedek, a bitang bankrabló, egy délután alatt akarja kirabolni a városának mind az öt bankját. Az ábrán látható térkép mutatja, hogy melyik utcákon tud közlekedni. Ahhoz, hogy minél gyorsabb legyen, ha elhalad egy bank előtt, azt egyből kirabolja. Továbbá, hogy ne bukjon le, semelyik már kirabolt banknál nem akar még egyszer elhaladni. Hányféle sorrendben tudja kirabolni a bankokat?\n\n\\textit{Benedek szabadon dönthet arról, hogy melyik bankot rabolja ki elsőnek.}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/18h/G414DcrFkxvPDYfv-bankrablasok_ot.svg',
      },
    },
  },
  'c1oengzd1f--vers': {
    answer: 21,
    content: {
      hu: {
        problemText: "Miközben egy matematikus elhagyatott műhelyét derítik fel, két rendőr egy lezárt ajtón akar átjutni. Az ajtó zárját egy négyjegyű szám nyitja, melyhez a matematikus egy rejtvényt hagyott a látogatóknak:\n\n\\begin{center} \\textit{ Egy négyjegyű szám, mondom is már,\\\\ A számjegyek összege hét alatt jár,\\\\ Van egy, mi legalább háromszor tűnik fel,\\\\ Ügyes megoldás nagy jutalmat nyer.} \\end{center}\n\nHány pozitív négyjegyű szám felel meg a rejtvény feltételeinek?",
      },
    },
  },
  'homzl534vl--hetszog': {
    answer: 28,
    content: {
      hu: {
        problemText: "Hányféleképpen tudjuk az ábrán látható szabályos hétszöget az átlói mentén háromszögekre vágni úgy, hogy a keletkező háromszögek csúcsai a hétszög csúcsai közül kerüljenek ki, valamint a háromszögek közt ne legyen három egyforma?\n\n\\textit{Két felosztás akkor különböző, ha van két olyan csúcs, amik között az egyik esetben megy vágás, a másikban pedig nem. Két háromszög akkor egyforma, ha a három oldalhosszuk megegyezik.}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/18h/h5zMlxEmWT5Eqvdl-hetszog.svg',
      },
    },
  },
  'nnje8mbw79--teglalap': {
    answer: 5304,
    content: {
      hu: {
        problemText: "Anita játékkészletében olyan téglalapok vannak, melyeknek a hosszabbik oldal hossza másfélszerese a rövidebb oldal hosszának. Az egyik nap Anita három téglalap felhasználásával az ábrán látható nagyobb téglalapot rakta ki. Hány négyzetcentiméter a kirakott téglalap területe, ha azt tudjuk, hogy a kirakott téglalap hosszabb oldala 50 centiméterrel hosszabb a téglalap rövidebb oldalánál?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/18h/c2zPG3QM9Hvg0g9v-teglalap.svg',
      },
    },
  },
  'pcksjxjpgv--darts-nehez': {
    answer: 29,
    content: {
      hu: {
        problemText: "Három barát, Athos, Porthos és Aramis nyilakat lőttek egy kör alakú táblára. Mindenki 5-5 nyilat lőtt, melyek a tábla középpontjától mind különböző távolságra érkeztek. Egy játékosnak egy nyila annyi pontot ér, ahány olyan nyila van az ellenfeleinek összesen, ami a nyílnál messzebb van a tábla középpontjától. Athos 19, Porthos 27 pontot szerzett. Hány pontot szerzett a játék során Aramis?",
      },
    },
  },
};
