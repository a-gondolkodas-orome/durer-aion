import type { CompetitionBank, ProblemBank } from '../src/sources';

// Edition 15's local round, as the relay practice site serves it: one
// competition per category, and the problems their relays use, each written
// once. Released, so the practice site may import it.
//
// The Hungarian is the relays' LaTeX source, the English the edition's English
// booklet, corrected against the Hungarian where the two disagree. Neither has
// hints.

export const competitions: CompetitionBank = {
  'trfx7pyob7--15-local-a': {
    languages: ['hu', 'en'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'mtlovr0viy--anna-panna-tablazat-szinezes', points: 3 },
        { problemId: 'k4vx800s13--dobokocka-lathato-pottyei', points: 3 },
        { problemId: 'hrlbjdyfmf--piripocsi-piac-csere', points: 3 },
        { problemId: 'zhg0dkm7mn--kacsacsalad-libasorban', points: 3 },
        { problemId: 'f8su8g0l6i--datum-negy-azonos-szamjegy', points: 4 },
        { problemId: 'mlx7luc9hq--sari-uzenete-torles', points: 4 },
        { problemId: 'loa2urn8ml--osztalykirandulas-uszas-otodik-hatodik', points: 4 },
        { problemId: 'qkbtrcp4vt--erdesz-ervin-tablai', points: 4 },
        { problemId: 'fc9u6zf9j2--kecses-vizilo-lovagok-lokotok', points: 5 },
        { problemId: 'dh46waep87--bolha-boldi-ugral', points: 5 },
        { problemId: 'ub0q2ih1ur--korok-szamok-egyenlosegek', points: 5 },
        { problemId: '4dkq76qbvk--mickey-minnie-donald-hazszama', points: 5 },
        { problemId: '3kx8mvd9lo--kacsaiskola-kituntetesek-szintjei', points: 6 },
        { problemId: 'gqs5lyscp0--sakkverseny-hat-jatekos', points: 6 },
        { problemId: '759tomy8lv--oxisz-szigetei-hajojaratok', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 15, round: 'local', category: 'A' },
  },
  'on7j0j3omo--15-local-b': {
    languages: ['hu', 'en'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: '0ho095z4uy--anna-hanna-panna-tablazat-szinezes', points: 3 },
        { problemId: 'zhg0dkm7mn--kacsacsalad-libasorban', points: 3 },
        { problemId: 'f8su8g0l6i--datum-negy-azonos-szamjegy', points: 3 },
        { problemId: 'n8trqw36h4--osztalykirandulas-uszas-hetedik-nyolcadik', points: 3 },
        { problemId: '2dynsj1j6z--rogvest-kiralylany-palotaja', points: 4 },
        { problemId: 'qkbtrcp4vt--erdesz-ervin-tablai', points: 4 },
        { problemId: 'fc9u6zf9j2--kecses-vizilo-lovagok-lokotok', points: 4 },
        { problemId: 'dh46waep87--bolha-boldi-ugral', points: 4 },
        { problemId: 'ub0q2ih1ur--korok-szamok-egyenlosegek', points: 5 },
        { problemId: '4dkq76qbvk--mickey-minnie-donald-hazszama', points: 5 },
        { problemId: '3kx8mvd9lo--kacsaiskola-kituntetesek-szintjei', points: 5 },
        { problemId: 'u0h4g20aod--sakkverseny-nyolc-jatekos', points: 5 },
        { problemId: '759tomy8lv--oxisz-szigetei-hajojaratok', points: 6 },
        { problemId: 'fpbkmd7d00--szogfelezok-parhuzamos-haromszog', points: 6 },
        { problemId: '85cwo3k80e--harom-dobokocka-osszeragasztasa', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 15, round: 'local', category: 'B' },
  },
};

export const problems: ProblemBank = {
  'mtlovr0viy--anna-panna-tablazat-szinezes': {
    answer: 9,
    content: {
      hu: {
        problemText: "<p>Anna és Panna kitalálták, hogy beszínezik az alábbi táblázat néhány mezőjét. Anna beszínezett minden páratlanadik sort, Panna pedig minden párosadik oszlopot. Hány olyan mező van, amit egyik lány se színezett be?</p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/15h/tablazat.svg',
      },
      en: {
        problemText: "<p>Anna and Panna decided to colour some squares of the table below. Anna coloured every odd-numbered row, and Panna every even-numbered column. How many squares are there that neither girl coloured?</p>",
      },
    },
  },
  'k4vx800s13--dobokocka-lathato-pottyei': {
    answer: 19,
    content: {
      hu: {
        problemText: "<p>Bogi asztalán áll egy szabályos dobókocka. Bogi megszámolta, hogy a látható, azaz a négy oldalsó és a felső lapon levő pöttyök száma 16. Hány pötty látszódna a négy oldalsó és a felső lapon összesen, ha megfordítanánk a kockát?<br><i>(Megfordításkor az eddigi felső lap lesz az alsó. A szabályos dobókockán a szemben lévő számok összege 7.)</i></p>",
      },
      en: {
        problemText: "<p>A standard die stands on Bogi’s desk. Bogi counted that the number of visible dots, that is, those on the four side faces and the top face, is 16. How many dots would be visible on the four side faces and the top face together, if we turned the die over?<br><i>(When the die is turned over, the top face becomes the bottom one. On a standard die, opposite faces add up to 7.)</i></p>",
      },
    },
  },
  'hrlbjdyfmf--piripocsi-piac-csere': {
    answer: 16,
    content: {
      hu: {
        problemText: "<p>A piripócsi piacon még él a cserebere hagyománya. Három csibéért egy libát lehet kapni. Egy libáért és két csibéért egy kacsát tudunk cserélni. A cserék visszafele is érvényesek. Kati néni szeretne csibéket nevelni, viszont jelenleg csak két kacsája és két libája van. Legfeljebb hány csibét tud szerezni Kati néni a cserékkel?</p>",
      },
      en: {
        problemText: "<p>At the market of Piripócs the tradition of bartering lives on. For three chicks you can get a goose. A goose and two chicks can be exchanged for a duck. The exchanges work the other way round too. Aunt Kati would like to raise chicks, but at the moment she has only two ducks and two geese. At most how many chicks can Aunt Kati get by exchanges?</p>",
      },
    },
  },
  'zhg0dkm7mn--kacsacsalad-libasorban': {
    answer: 6,
    content: {
      hu: {
        problemText: "<p>Egy hatfős kacsacsalád, azaz az anya, az apa és a négy fióka libasorban totyog a víz felé. Karcsi megfigyelte, hogy a két felnőtt kacsa megy a sor elején és végén, a négy kiskacsa közül a fekete kiskacsa megelőzi a szürkét, a fehér kiskacsa pedig közvetlen a sárga után megy. Hányféle sorrendben haladhat a víz felé a kacsacsalád?</p>",
      },
      en: {
        problemText: "<p>A duck family of six, the mother, the father and the four ducklings, is waddling in single file towards the water. Karcsi noticed that the two adult ducks are at the front and the back of the line, and of the four ducklings, the black one is ahead of the grey one, and the white one walks directly behind the yellow one. In how many different orders can the duck family be walking to the water?</p>",
      },
    },
  },
  'f8su8g0l6i--datum-negy-azonos-szamjegy': {
    answer: 357,
    content: {
      hu: {
        problemText: "<p>A mai dátum leírásában (2021.11.19.) az a különleges, hogy egymás után szerepel benne négy azonos számjegy. Hasonló módon írva a dátumokat hány nap múlva fordul elő újra az, hogy négy azonos számjegy szerepeljen egymás után a dátumban?<br><i>(A hónap és a nap sorszámát mindig két számjeggyel írjuk.)</i></p>",
      },
      en: {
        problemText: "<p>What is special about today’s date written as 2021.11.19. is that it has four identical digits in a row. Writing the dates the same way, in how many days will a date next have four identical digits in a row?<br><i>(The month and the day are always written with two digits.)</i></p>",
      },
    },
  },
  'mlx7luc9hq--sari-uzenete-torles': {
    answer: 22,
    content: {
      hu: {
        problemText: "<p>Sári üzenetet ír a barátnőjének. A barátnője látja, hogy Sári pontosan 1 percig gépelt, mielőtt elküldte a 76 karakteres üzenetet. Hányszor nyomta meg a ’törlés’ gombot Sári, ha tudjuk, hogy minden másodpercben 2 billentyűt ütött le?<br><i>Sári a ’törlés’ gombbal mindig pontosan egy karaktert törölt ki.</i></p>",
      },
      en: {
        problemText: "<p>Sári is writing a message to her friend. Her friend sees that Sári typed for exactly 1 minute before sending the 76-character message. How many times did Sári press the ’backspace’ key, if we know that she pressed 2 keys every second?<br><i>With the ’backspace’ key Sári always deleted exactly one character.</i></p>",
      },
    },
  },
  'loa2urn8ml--osztalykirandulas-uszas-otodik-hatodik': {
    answer: 50,
    content: {
      hu: {
        problemText: "<p>A hápfalvi általános iskola ötödik és hatodik osztálya közös osztálykirándulásra megy Récefalvára. A 60 gyerek közül 30-an inkább úszni, 30-an pedig inkább fagyizni szeretnének délután. A gyerekek ötfős szobákba vannak osztva, és minden szoba azt a délutáni programot választja a két lehetőség közül, amelyiket a szoba lakói közül többen szeretnének csinálni. Legfeljebb hány gyerek megy majd úszni délután az osztálykirándulók közül?</p>",
      },
      en: {
        problemText: "<p>The fifth and sixth grades of Quackton primary school go on a joint class trip to Mallardville. Of the 60 children, 30 would rather go swimming in the afternoon and 30 would rather have ice cream. The children are divided into rooms of five, and each room chooses the afternoon programme that more of the room’s children would like to do. At most how many of the children on the trip will go swimming in the afternoon?</p>",
      },
    },
  },
  'qkbtrcp4vt--erdesz-ervin-tablai': {
    answer: 5,
    content: {
      hu: {
        problemText: "<p>Andris és Anett elmentek kirándulni egy 10 kilométer hosszú túrára. Erdész Ervin, a barátjuk, a túraútvonal mellett néhány különböző helyre táblákat helyezett el. A táblákon pozitív egész számok vannak, melyek azt hivatottak jelezni, hogy milyen messze van még a túra vége. Erdész Ervin összesen hat táblát rakott le, azonban figyelmetlen volt, és bár minden táblát egész számnyi kilométerre helyezett el a céltól, három táblára mégis helytelen számot festett. Andrisék a túra során a következő sorrendben látták a feliratokat: 8, 6, 2, 7, 3, 4. Hány kilométerre voltak valójában a céltól a harmadik táblánál?</p>",
      },
      en: {
        problemText: "<p>Andris and Anett went on a 10-kilometre hike. Their friend Ervin Forrest put up signs at a few different places along the route. The signs show positive integers, meant to say how far the end of the hike still is. Ervin Forrest put up six signs in all, but he was careless: although he placed every sign a whole number of kilometres from the finish, he painted the wrong number on three of them. During the hike, Andris and Anett saw the numbers in the following order: 8, 6, 2, 7, 3, 4. How many kilometres from the finish were they really at the third sign?</p>",
      },
    },
  },
  'fc9u6zf9j2--kecses-vizilo-lovagok-lokotok': {
    answer: 11,
    content: {
      hu: {
        problemText: "<p>A Kecses Víziló nevű hajón csak lovagok és lókötők tartózkodnak, összesen 21-en. A lovagok mindig igazat mondanak, a lókötők pedig mindig hazudnak. Amikor a Kecses Víziló háromhónapos útja végén kikötött Óxisz szigetén, a hajót egyesével hagyták el a legénység tagjai, úgy, hogy az utolsó a kapitány volt. A kapitányt leszámítva mindenki ezt mondta távozáskor: „A hajón maradók között több lókötő van, mint lovag.” Hány lókötő szolgál a Kecses Víziló fedélzetén?</p>",
      },
      en: {
        problemText: "<p>There are only knights and knaves on board the ship Graceful Hippo, 21 in all. Knights always tell the truth, and knaves always lie. When the Graceful Hippo docked at the island of Oxis at the end of its three-month voyage, the crew left the ship one by one, the captain last. Everyone but the captain said on leaving: “There are more knaves than knights among those staying on board.” How many knaves serve on the Graceful Hippo?</p>",
      },
    },
  },
  'dh46waep87--bolha-boldi-ugral': {
    answer: 7,
    content: {
      hu: {
        problemText: "<p>Bolha Boldi szeret ugrándozni a síkon. Egyik délután úgy kezdte az ugrálást, hogy 1 métert ugrott jobbra, majd 2 métert felfele. Ezután úgy folytatta az ugrálást, hogy minden ugrása 1 méterrel hosszabb volt az előzőnél. Legalább hányat kellett ugrania a délután folyamán, hogy visszajusson a kiindulóhelyre, ha minden ugrását balra, jobbra, felfele vagy lefele tette meg?</p>",
      },
      en: {
        problemText: "<p>Flea Florence likes hopping around the plane. One afternoon she started by hopping 1 metre to the right, then 2 metres up. She went on hopping so that each hop was 1 metre longer than the one before. At least how many hops did she have to make that afternoon to get back to where she started, if every hop was to the left, to the right, up or down?</p>",
      },
    },
  },
  'ub0q2ih1ur--korok-szamok-egyenlosegek': {
    answer: 23,
    content: {
      hu: {
        problemText: "<p>Írjátok be a körökbe a számokat 1-től 10-ig úgy, hogy igazak legyenek az egyenlőségek. Mennyi a szürke körökbe írt számok összege?<br><i>Minden számot pontosan egyszer használhattok fel, és minden körbe egy számot kell írni.</i></p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/15h/szamrejtveny.svg',
      },
      en: {
        problemText: "<p>Write the numbers from 1 to 10 in the circles so that the equations are true. What is the sum of the numbers written in the grey circles?<br><i>Every number may be used exactly once, and every circle must contain one number.</i></p>",
      },
    },
  },
  '4dkq76qbvk--mickey-minnie-donald-hazszama': {
    answer: 9,
    content: {
      hu: {
        problemText: "<p>Mickey Egér, Minnie Egér és Donald Kacsa egy utca azonos oldalán laknak. Mickey a 35-ös, Minnie pedig az 59-es szám alatt lakik. Tudjuk, hogy Mickey és Donald között éppen feleannyi ház található, mint Donald és Minnie közt. Hányas szám alatt lakik Donald Kacsa?<br><i>(Szokás szerint az utca egyik oldalán a páratlan, a másik oldalán a páros házszámú házak vannak.)</i></p>",
      },
      en: {
        problemText: "<p>Mickey Mouse, Minnie Mouse and Donald Duck live on the same side of a street. Mickey lives at number 35 and Minnie at number 59. We know that there are exactly half as many houses between Mickey and Donald as between Donald and Minnie. At what number does Donald Duck live?<br><i>(As usual, the houses on one side of the street have odd numbers and those on the other side even numbers.)</i></p>",
      },
    },
  },
  '3kx8mvd9lo--kacsaiskola-kituntetesek-szintjei': {
    answer: 56,
    content: {
      hu: {
        problemText: "<p>A kacsaiskolában három kategóriában lehet szinteket szerezni: hápogás, tojásrakás és repülés. Ezek segítségével kitüntetéseket lehet szerezni. Egy kitüntetést akkor kap meg valaki, ha a háromféle kategória közül legalább kettőben eléri (vagy meghaladja) a megfelelő szintet. Ezeket a szinteket az alábbi táblázat tartalmazza. Donald kacsa eddig a három kategóriában szerzett szintjeinek összege 16, amivel már háromféle kitüntetést összegyűjtött az alábbi négyből. Mennyi Donald kacsának az egyes kategóriákban szerzett szintjeinek szorzata?<br><i>Az egyes kategóriák szintjei csak növekedni tudnak, és kezdetben Donald kacsa mindenből 0. szinten áll.</i></p><table border=\"1\" cellpadding=\"4\" style=\"border-collapse:collapse;margin:auto\"><tr><td>Kategóriák</td><td>Hápogás</td><td>Tojásrakás</td><td>Repülés</td></tr><tr><td>Kék kitüntetés</td><td>6. szint</td><td>6. szint</td><td>7. szint</td></tr><tr><td>Piros kitüntetés</td><td>11. szint</td><td>1. szint</td><td>8. szint</td></tr><tr><td>Sárga kitüntetés</td><td>3. szint</td><td>3. szint</td><td>11. szint</td></tr><tr><td>Zöld kitüntetés</td><td>7. szint</td><td>10. szint</td><td>4. szint</td></tr></table>",
      },
      en: {
        problemText: "<p>At the duck school, levels can be earned in three categories: quacking, egg laying and flying. With them, one can earn awards. Someone gets an award if they reach (or exceed) the required level in at least two of the three categories. The levels are given in the table below. The levels Donald Duck has earned so far in the three categories add up to 16, and with them he has already collected three of the four awards below. What is the product of Donald Duck’s levels in the three categories?<br><i>The levels in each category can only increase, and Donald Duck started at level 0 in each.</i></p><table border=\"1\" cellpadding=\"4\" style=\"border-collapse:collapse;margin:auto\"><tr><td>Categories</td><td>Quacking</td><td>Egg laying</td><td>Flying</td></tr><tr><td>Blue award</td><td>level 6</td><td>level 6</td><td>level 7</td></tr><tr><td>Red award</td><td>level 11</td><td>level 1</td><td>level 8</td></tr><tr><td>Yellow award</td><td>level 3</td><td>level 3</td><td>level 11</td></tr><tr><td>Green award</td><td>level 7</td><td>level 10</td><td>level 4</td></tr></table>",
      },
    },
  },
  'gqs5lyscp0--sakkverseny-hat-jatekos': {
    answer: 21,
    content: {
      hu: {
        problemText: "<p>Egy sakkversenyen 6-an vettek részt, mindenki mindenkivel pontosan egyszer játszott. A győzelem 2, a döntetlen 1, a vereség 0 pontot ért. A versenyen Niki második, Tiki harmadik, Viki negyedik helyezést ért el. Legfeljebb hány pontot szerezhettek ők hárman összesen?<br><i>(A helyezések pontszám szerint csökkenő sorrendben vannak, azonos pontszámok esetén sorsolással döntötték el a helyezéseket.)</i></p>",
      },
      en: {
        problemText: "<p>6 players took part in a chess tournament, and everyone played everyone else exactly once. A win was worth 2 points, a draw 1 and a loss 0. In the tournament Niki finished second, Tiki third and Viki fourth. At most how many points could the three of them have scored together?<br><i>(The places are in decreasing order of points; between equal scores the places were decided by drawing lots.)</i></p>",
      },
    },
  },
  '759tomy8lv--oxisz-szigetei-hajojaratok': {
    answer: 15,
    content: {
      hu: {
        problemText: "<p>Az ábrán Óxisz országának 8 szigete látható, melyek közt a nyilak irányában hajójáratok közlekednek, az év minden napján. Lord Kalandor az X-szel jelölt szigeten él, és az a terve, hogy a következő 100 nap mindegyikén felszáll majd egy olyan hajójáratra, ami az aktuális tartózkodási szigetéről indul, és az éjszakát azon a szigeten tölti, ahova a hajó vitte. A terv hallatán Lord Kalandor felesége azonnal összeírta, hogy a következő 100 nap közül melyek azok, amiken a férje biztosan nem a saját szigetükön fogja tölteni az éjszakát. Hány napot írt fel magának?<br><i>(Lord Kalandor az első napon az X-szel jelölt szigetről indul, azt viszont nem tudjuk, hogy a 100. napon hova fog megérkezni.)</i></p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/15h/szigetek.svg',
      },
      en: {
        problemText: "<p>The figure shows the 8 islands of the country of Oxis, between which ships sail in the direction of the arrows every day of the year. Lord Adventurer lives on the island marked X, and he plans to board, on each of the next 100 days, a ship leaving the island he is on, and to spend the night on the island the ship takes him to. On hearing the plan, Lord Adventurer’s wife at once listed the days among the next 100 on which her husband will certainly not spend the night on their own island. How many days did she write down?<br><i>(On the first day Lord Adventurer sets off from the island marked X, but we do not know where he will arrive on the 100th day.)</i></p>",
      },
    },
  },
  '0ho095z4uy--anna-hanna-panna-tablazat-szinezes': {
    answer: 6,
    content: {
      hu: {
        problemText: "<p>Anna, Hanna és Panna kitalálták, hogy beszínezik az alábbi táblázat néhány mezőjét. Anna beszínezte a táblázat minden páratlanadik sorát, Hanna minden párosadik oszlopát, Panna pedig a két átlón levő mezőket. Hány olyan mező van, amit egyik lány se színezett be?</p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/15h/tablazat.svg',
      },
      en: {
        problemText: "<p>Anna, Hanna and Panna decided to colour some squares of the table below. Anna coloured every odd-numbered row of the table, Hanna every even-numbered column, and Panna the squares on the two diagonals. How many squares are there that none of the girls coloured?</p>",
      },
    },
  },
  'n8trqw36h4--osztalykirandulas-uszas-hetedik-nyolcadik': {
    answer: 50,
    content: {
      hu: {
        problemText: "<p>A hápfalvi általános iskola hetedik és nyolcadik osztálya közös osztálykirándulásra megy Récefalvára. A 60 gyerek közül 30-an inkább úszni, 30-an pedig inkább fagyizni szeretnének délután. A gyerekek ötfős szobákba vannak osztva, és minden szoba azt a délutáni programot választja a két lehetőség közül, amelyiket a szoba lakói közül többen szeretnének csinálni. Legfeljebb hány gyerek megy majd úszni délután az osztálykirándulók közül?</p>",
      },
      en: {
        problemText: "<p>The seventh and eighth grades of Quackton primary school go on a joint class trip to Mallardville. Of the 60 children, 30 would rather go swimming in the afternoon and 30 would rather have ice cream. The children are divided into rooms of five, and each room chooses the afternoon programme that more of the room’s children would like to do. At most how many of the children on the trip will go swimming in the afternoon?</p>",
      },
    },
  },
  '2dynsj1j6z--rogvest-kiralylany-palotaja': {
    answer: 4,
    content: {
      hu: {
        problemText: "<p>Rögvest Királylány egy kacsalábon forgó palotát szeretne építeni. A palota megépítéséhez először a szükséges kőmennyiséget kell odaszállítani. Az első nap a szükséges kövek harmadát viszik oda, ám az éjszaka folyamán a gonosz manóhad elhordja az odaszállított kövek felét. Minden további nap a munkások odavisznek a reggel ott található kövek kétszeresének megfelelő mennyiséget, de minden éjszaka jön a manóhad, és eltünteti az ott található mennyiség felét. Hány napot kell várnia Rögvest Királylánynak, mire összegyűlik a helyszínen a palotához szükséges kőmennyiség?<br><i>Miután a szükséges kőmennyiséget odavitték, a manóhad nem hord el több követ éjszakánként.</i></p>",
      },
      en: {
        problemText: "<p>Princess Atonce wants to build a palace turning on a duck’s leg. To build it, the stone it needs must first be carried to the site. On the first day a third of the stone needed is brought there, but during the night the wicked goblin army carries off half of the stone delivered. On every following day the workers bring twice as much stone as is there in the morning, but every night the goblin army comes and takes away half of what is there. How many days does Princess Atonce have to wait until all the stone needed for the palace is on the site?<br><i>Once all the stone needed has been delivered, the goblin army carries off no more stone at night.</i></p>",
      },
    },
  },
  'u0h4g20aod--sakkverseny-nyolc-jatekos': {
    answer: 30,
    content: {
      hu: {
        problemText: "<p>Egy sakkversenyen 8-an vettek részt, mindenki mindenkivel pontosan egyszer játszott. A győzelem 2, a döntetlen 1, a vereség 0 pontot ért. A versenyen Niki harmadik, Tiki negyedik, Viki ötödik helyezést ért el. Legfeljebb hány pontot szerezhettek ők hárman összesen?<br><i>(A helyezések pontszám szerint csökkenő sorrendben vannak, azonos pontszámok esetén sorsolással döntötték el a helyezéseket.)</i></p>",
      },
      en: {
        problemText: "<p>8 players took part in a chess tournament, and everyone played everyone else exactly once. A win was worth 2 points, a draw 1 and a loss 0. In the tournament Niki finished third, Tiki fourth and Viki fifth. At most how many points could the three of them have scored together?<br><i>(The places are in decreasing order of points; between equal scores the places were decided by drawing lots.)</i></p>",
      },
    },
  },
  'fpbkmd7d00--szogfelezok-parhuzamos-haromszog': {
    answer: 72,
    content: {
      hu: {
        problemText: "<p>Az \\(ABC\\) háromszögben a \\(B\\) csúcsból induló szögfelező az \\(AC\\) oldalt \\(D\\)-ben metszi. Az \\(ABD\\) háromszögben a \\(D\\) csúcsból induló szögfelező az \\(AB\\) oldalt \\(E\\)-ben metszi. Hány fokos a \\(CAB\\) szög, ha a \\(DE\\) szakasz párhuzamos a \\(BC\\) szakasszal, valamint az \\(AD\\) szakasz hossza megegyezik a \\(BE\\) szakasz hosszával?</p>",
      },
      en: {
        problemText: "<p>In triangle \\(ABC\\), the angle bisector from vertex \\(B\\) meets side \\(AC\\) at \\(D\\). In triangle \\(ABD\\), the angle bisector from vertex \\(D\\) meets side \\(AB\\) at \\(E\\). How many degrees is angle \\(CAB\\), if segment \\(DE\\) is parallel to segment \\(BC\\), and segment \\(AD\\) is as long as segment \\(BE\\)?</p>",
      },
    },
  },
  '85cwo3k80e--harom-dobokocka-osszeragasztasa': {
    answer: 240,
    content: {
      hu: {
        problemText: "<p>Zsófi 3 teljesen egyforma szabályos dobókockát ragasztott össze. A ragasztásnál 2 kockát mindig csak teljes lapjával ragasztott össze, és csak akkor, ha a két összeragasztott lapon ugyanannyi pötty volt. Hányféleképpen ragaszthatta össze Zsófi a 3 kockát?<br><i>Két ragasztás megegyezik, ha forgatással egymásba vihetők úgy, hogy minden kocka minden látható lapját egy vele azonos pöttyszámú lapba viszünk.</i></p>",
      },
      en: {
        problemText: "<p>Zsófi glued together 3 identical standard dice. She always glued 2 dice together along whole faces, and only if the two faces glued together had the same number of dots. In how many ways could Zsófi have glued the 3 dice together?<br><i>Two ways of gluing are the same if one can be rotated into the other so that every visible face of every die goes to a face with the same number of dots.</i></p>",
      },
    },
  },
};
