import type { CompetitionBank, ProblemBank } from '../src/sources';

// Edition 14's local round, relay only, as the relay practice site serves it:
// one competition per category, and the problems their relays use, each written
// once. Released, so the practice site may import it.
//
// The Hungarian is the relays' LaTeX source, the answers its solution tables.
// No English booklet covers the primary school categories, and the source has
// no hints.

export const competitions: CompetitionBank = {
  'chxhl5cvnl--14-local-a': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 's6kqruv914--csillag-sorozat-otodik-tagja', points: 3 },
        { problemId: 'oa3qjnedrm--galoppverseny-willy-masodik', points: 3 },
        { problemId: 'qgzc4nwm42--anna-kaktusz-kerulete', points: 3 },
        { problemId: 'lakj7qb7os--durer-szamrejtveny', points: 3 },
        { problemId: 'rqnqoyboli--joe-ikertestverei-bankrablas', points: 4 },
        { problemId: '00yjzx7r1s--moho-marci-adventi-naptar', points: 4 },
        { problemId: 'z9apc10xrm--george-cellovo-verseny', points: 4 },
        { problemId: 'a0j2yqcibc--ben-marvany-medence', points: 4 },
        { problemId: '5ylpcr0rld--billy-malnaszorp-harmada', points: 5 },
        { problemId: 'dmv3w2pxoc--osi-indian-tabla', points: 5 },
        { problemId: '5p6c67u7vx--elhagyott-aranybanya-sinek', points: 5 },
        { problemId: 'dl0x6r10x0--bence-terbeli-kereszt', points: 5 },
        { problemId: '1dyvpjnzfy--ravasz-joe-buszt-lekeste', points: 6 },
        { problemId: '79azed5j01--willy-fogados-ermek', points: 6 },
        { problemId: 'm013jupiuf--telepesek-ket-parcella', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 14, round: 'local', category: 'A' },
  },
  'b9xc3mvuvz--14-local-b': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: '6frpdf8pjb--csillag-sorozat-hetedik-tagja', points: 3 },
        { problemId: 'lakj7qb7os--durer-szamrejtveny', points: 3 },
        { problemId: 'lwovnw0wm9--galoppverseny-sam-john-elott', points: 3 },
        { problemId: 'z9apc10xrm--george-cellovo-verseny', points: 3 },
        { problemId: 'a0j2yqcibc--ben-marvany-medence', points: 4 },
        { problemId: 'd31no74527--kaktusz-kerulete-terulete', points: 4 },
        { problemId: '4fzcyi28aq--billy-malnaszorp-ketotode', points: 4 },
        { problemId: 'u9s01j3yak--osi-indian-tabla', points: 4 },
        { problemId: 'v5r4eucx7l--ravasz-joe-buszt-lekeste', points: 5 },
        { problemId: 'bvbt1vs1iq--seriffcsillag-terulete', points: 5 },
        { problemId: '3rp7bmqe5x--elhagyott-aranybanya-sinek', points: 5 },
        { problemId: 'k5a5jfnk9p--telepesek-egy-parcella', points: 5 },
        { problemId: 'z0iprfdq63--seriff-bank-jatekfegyver', points: 6 },
        { problemId: 'mcmpgz865a--willy-fogados-ermek', points: 6 },
        { problemId: 'spctz8s2im--bence-ketszer-ketszer-ketto-kocka', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 14, round: 'local', category: 'B' },
  },
};

export const problems: ProblemBank = {
  's6kqruv914--csillag-sorozat-otodik-tagja': {
    answer: 14,
    content: {
      hu: {
        problemText: "<p>Hány oldala van a sorozat ötödik tagjának?</p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/14h/Zgleuet1o9MeQUig-csillagok.svg',
      },
    },
  },
  'oa3qjnedrm--galoppverseny-willy-masodik': {
    answer: 3,
    content: {
      hu: {
        problemText: "<p>Egy galoppversenyen Sam, John, Billy és Willy indult. Hányféle sorrendben érhettek célba, ha Sam megelőzte Billyt, Willy pedig a második helyen végzett? A versenyzők közt nem alakult ki holtverseny.</p>",
      },
    },
  },
  'qgzc4nwm42--anna-kaktusz-kerulete': {
    answer: 144,
    content: {
      hu: {
        problemText: "<p>Anna az alábbi kaktuszt rajzolta le. Hány centiméter a rajz kerülete, ha egy kis négyzet területe \\(9\\) cm\\(^2\\)?</p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/14h/qFSm6DPRd2nySXb9-kaktusz.svg',
      },
    },
  },
  'lakj7qb7os--durer-szamrejtveny': {
    answer: 20,
    content: {
      hu: {
        problemText: "<p>Az alábbi összeadásban az azonos betűk azonos, a különböző betűk különböző számjegyeket jelölnek.</p><table cellpadding=\"4\" style=\"border-collapse:collapse;margin:auto;text-align:center\"><tr><td></td><td>D</td><td>Ü</td><td>R</td><td>E</td><td>R</td></tr><tr><td>+</td><td></td><td>R</td><td>A</td><td>1</td><td>4</td></tr><tr style=\"border-top:1px solid\"><td></td><td>A</td><td>2</td><td>0</td><td>2</td><td>0</td></tr></table><p>Mennyi a D+Ü+R+E+R értéke?</p>",
      },
    },
  },
  'rqnqoyboli--joe-ikertestverei-bankrablas': {
    answer: 160,
    content: {
      hu: {
        problemText: "<p>Joe úgy dönt, hogy 6 ikertestvérével (Jon, Johan, Johnnie, Jones, Johnson, Jonathan) közösen kirabolják Brastow bankját. Az akció sikeres volt, 1440 aranyrudat zsákmányoltak. Hány aranyrudat kap ebből Jonathan, ha úgy döntöttek, hogy egyenlő összeget kap mindenki, kivéve Joe és Johnson, mert nekik a rablás kiterveléséért dupla részesedés jár?</p>",
      },
    },
  },
  '00yjzx7r1s--moho-marci-adventi-naptar': {
    answer: 11,
    content: {
      hu: {
        problemText: "<p>Mohó Marci Mikuláskor kapott egy december 6-ától 24-éig tartó adventi naptárat, melyben minden naphoz tartozik egy csoki. Azonban Marci igen mohó, és egy napon nemcsak az aznapi csokit eszi meg, hanem a nap sorszámának többszöröseihez tartozó csokikat is, amennyiben nem ette még meg őket korábban. Hány napon evett csokit a naptárból Marci?</p><p><i>Egy szám többszörösei azok a pozitív egész számok, melyek maradék nélkül oszthatóak ezzel a bizonyos számmal. Például Marci 6-án a 6-ához, a 12-éhez, a 18-ához és a 24-éhez tartozó csokikat fogja megenni.</i></p>",
      },
    },
  },
  'z9apc10xrm--george-cellovo-verseny': {
    answer: 5,
    content: {
      hu: {
        problemText: "<p>Egy céllövő versenyen George lett az első, összesen 32 pontot szerzett. Hányféleképpen szerezhette meg a 32 pontot, ha 10-nél kevesebb golyót lőtt ki?</p><p><i>George minden lövése eltalálta a táblának pontosan az egyik mezőjét. Minden lövés annyi pontot ér, ahányas számú mezőbe beletalált, vagyis minden lövése 2, 5 vagy 8 pontot ért. Két eset csak akkor számít különbözőnek, ha van olyan pontszám, amiből különböző számút szerzett.</i></p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/14h/0CK0DV88x9AtK8As-celtabla.svg',
      },
    },
  },
  'a0j2yqcibc--ben-marvany-medence': {
    answer: 9,
    content: {
      hu: {
        problemText: "<p>Ben egy medencét szeretne magának a sivatag közepére, aminek megépítéséhez 1 méter oldalhosszúságú márványkockákat használ. Első lépésben az ábrán látható helyeken rak egymásra 5-5 márványkockát úgy, hogy azok egy tornyot alkossanak. Ezután minden torony tetejéről elvesz annyi kockát, ahány másik toronnyal oldalszomszédos. Hány köbméter vizet tud legfeljebb tárolni Ben medencéje?</p><p><i>Egy részben csak akkor marad meg a víz, ha minden oldalról márvány veszi körül, különben kifolyik.</i></p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/14h/MtWmQelNpoCgaPGQ-medence.svg',
      },
    },
  },
  '5ylpcr0rld--billy-malnaszorp-harmada': {
    answer: 160,
    content: {
      hu: {
        problemText: "<p>Billy a fogadójában málnaszörpöt árul. A szörpöt úgy készíti, hogy egy adag málnakoncentrátumba annyi vizet önt, hogy a málnakoncentrátum a teljes készítmény fele legyen. Az így kapott készítmény 40 literes, és egy literjét 9 dollárért árulja. A legutóbbi készítéskor azonban több vizet öntött az egy adag málnakoncentrátumba, így az csak a teljes készítmény harmadát tette ki. Hány dollárral keres többet így Billy a teljes készítmény eladásával, ha a hígabb szörp literjét is 9 dollárért adja el, egy liter víz ára pedig 1 dollár?</p>",
      },
    },
  },
  'dmv3w2pxoc--osi-indian-tabla': {
    answer: 8,
    content: {
      hu: {
        problemText: "<p>Az alábbi ősi indián tábla úgy volt kitöltve számokkal, hogy bármely 5 egymás utáni szám összege 22. Sajnos az idők során néhány szám lekopott a tábláról. Mennyi volt a kérdőjelek helyén lévő számok összege?</p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/14h/AA5Uis9NI7YoB81K-indiantablaA.svg',
      },
    },
  },
  '5p6c67u7vx--elhagyott-aranybanya-sinek': {
    answer: 26,
    content: {
      hu: {
        problemText: "<p>Az alábbi ábra egy elhagyott aranybányát mutat, ami fel van osztva \\(7 \\times 7\\) részre. A bányában csak az ábrán látható helyeken maradt meg a sín. Töltsétek ki az üres részeket sínekkel úgy, hogy ha a kitöltés után a bal alsó bejáraton elindulunk és végig a sínek mentén haladunk, akkor a bánya összes mezőjén végig fogunk menni úgy, hogy végül a felette lévő kijáraton távozunk, és közben nem hagyjuk el a bánya területét. A kitöltéshez a jobb oldalt látható hétféle elem használható. Összesen hány részben lesz kanyar a kitöltés után?</p><p><i>A kitöltéshez egy elemet többször is felhasználhattok, és nem muszáj az összes elemet felhasználni.</i></p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/14h/hg6bAIqrG7UN6DF2-banyavasutA.svg',
      },
    },
  },
  'dl0x6r10x0--bence-terbeli-kereszt': {
    answer: 18,
    content: {
      hu: {
        problemText: "<p>Bence egyforma méretű piros, kék és sárga építőkockákkal játszik. Először fog egy piros kockát és mind a hat lapjához hozzáragaszt egy kéket, majd a kapott térbeli kereszt minden lapjához odaragaszt egy sárga kockát. Hány sárga kockára volt szüksége ehhez?</p>",
      },
    },
  },
  '1dyvpjnzfy--ravasz-joe-buszt-lekeste': {
    answer: 160,
    content: {
      hu: {
        problemText: "<p>Az alábbi térképen New York egy részlete látható, ahol a fekete vonalak az utcákat jelölik. Ravasz Joe utazni akart kedvenc buszával, de mire odaért a megállóba, a buszt 4 perccel lekéste. Azt viszont tudta, hogy a busz útja kanyargós, így egy későbbi megállóban még utolérheti. Ha Joe az A vagy B megállóba sietne, akkor éppen a busszal egyidőben érne oda. Hány másodpercet kellene várnia a buszra, ha a C buszmegállóba sietne el?</p><p><i>A busz útját a vastag vonal jelöli. Joe és a busz is végig állandó sebességgel halad.</i></p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/14h/ESfnSwwSc75fCfRB-buszA.svg',
      },
    },
  },
  '79azed5j01--willy-fogados-ermek': {
    answer: 79,
    content: {
      hu: {
        problemText: "<p>Egy vadnyugati városban a következő érmék vannak forgalomban: 1, 2, 5, 10, 20, 50, 100. Willy, a fogadós csak akkor fogadja el a fizetést, ha legfeljebb 3 különböző típusú érmét adunk, és összesen maximum 7 darabot. Melyik a legkisebb összeg, amelyet nem lehet Willynek pontosan kifizetni csak érmékkel?</p>",
      },
    },
  },
  'm013jupiuf--telepesek-ket-parcella': {
    answer: 32,
    content: {
      hu: {
        problemText: "<p>A telepesek az új földet egységnégyzet alakú parcellákra osztották úgy, hogy a parcellák négyzetrácsot határoztak meg. Egy gazdaság az első évben két szomszédos parcellát vásárolt meg, majd ezután a profitból minden évben úgy terjeszkedtek, hogy az aktuális birtokukkal oldalszomszédos parcellákat is megvették. Hányadik éve ez a gazdaságnak, ha tudjuk, hogy idén van az első év, hogy több, mint 2020 egységnégyzetből áll a birtok?</p><p><i>A terjeszkedés során a gazdaság nem érte el a négyzetrács szélét egyik irányban sem.</i></p>",
      },
    },
  },
  '6frpdf8pjb--csillag-sorozat-hetedik-tagja': {
    answer: 18,
    content: {
      hu: {
        problemText: "<p>Hány oldala van a sorozat hetedik tagjának?</p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/14h/Zgleuet1o9MeQUig-csillagok.svg',
      },
    },
  },
  'lwovnw0wm9--galoppverseny-sam-john-elott': {
    answer: 6,
    content: {
      hu: {
        problemText: "<p>Egy galoppversenyen Sam, John, Billy és Willy indult. Hányféle sorrendben érhettek célba, ha tudjuk, hogy Sam megelőzte Johnt, Billy pedig Willyt? A versenyzők közt nem alakult ki holtverseny.</p>",
      },
    },
  },
  'd31no74527--kaktusz-kerulete-terulete': {
    answer: 92,
    content: {
      hu: {
        problemText: "<p>Anna egy kaktuszt rajzolt egy négyzetrácsra. Lemérte a négyzetrács egy oldalát, és kiszámolta ebből a kaktusz kerületét és területét. Ekkor észrevette, hogy a kerület cm-ben mérve pontosan ugyanakkora, mint a terület cm\\(^2\\)-ben. Mekkora a kaktusz területe cm\\(^2\\)-ben?</p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/14h/A2LPSXusowfGO3en-keruletterulet.svg',
      },
    },
  },
  '4fzcyi28aq--billy-malnaszorp-ketotode': {
    answer: 165,
    content: {
      hu: {
        problemText: "<p>Billy a fogadójában málnaszörpöt árul. A szörpöt úgy készíti, hogy egy adag málnakoncentrátumba annyi vizet önt, hogy a málnakoncentrátum a teljes készítmény fele legyen. Az így kapott készítmény 60 literes, és egy literjét 13 dollárért árulja. A legutóbbi készítéskor azonban több vizet öntött az egy adag málnakoncentrátumba, így az csak a teljes készítmény \\(\\frac{2}{5}\\)-ét tette ki. Hány dollárral keres többet így Billy a teljes készítmény eladásával, ha a hígabb szörp literjét is 13 dollárért adja el, egy liter víz ára pedig 2 dollár?</p>",
      },
    },
  },
  'u9s01j3yak--osi-indian-tabla': {
    answer: 23,
    content: {
      hu: {
        problemText: "<p>Az alábbi ősi indián tábla úgy volt kitöltve számokkal, hogy bármely 5 egymás utáni szám összege 25. Sajnos az idők során néhány szám lekopott a tábláról. Mennyi volt a kérdőjelek helyén lévő számok összege?</p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/14h/TKAbIEMHnnKUGhT9-indiantablaB.svg',
      },
    },
  },
  'v5r4eucx7l--ravasz-joe-buszt-lekeste': {
    answer: 96,
    content: {
      hu: {
        problemText: "<p>Az alábbi térképen New York egy részlete látható, ahol a fekete vonalak az utcákat jelölik. Ravasz Joe utazni akart kedvenc buszával, de mire odaért a megállóba, a buszt 4 perccel lekéste. Azt viszont tudta, hogy a busz útja kanyargós, így egy későbbi megállóban még utolérheti. Ha Joe az A vagy B megállóba siet, akkor éppen a busszal egyidőben érne oda. Hány másodpercet kellene várnia a buszra, ha a C buszmegállóba sietne el?</p><p><i>A busz útját a vastag vonal jelöli. Joe és a busz is végig állandó sebességgel halad.</i></p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/14h/BXX0PfS75Wc4xmUv-buszB.svg',
      },
    },
  },
  'bvbt1vs1iq--seriffcsillag-terulete': {
    answer: 100,
    content: {
      hu: {
        problemText: "<p>Két szabályos háromszöglapból és hat körlapból az alábbi alakzatot ragasztottuk össze a következő módon: a két háromszöglapot egymásra helyeztük úgy, hogy azok egy szabályos hatszögben fedik egymást, majd a hat körlapot ráraktuk úgy, hogy a körök középpontja a háromszögek csúcsaiban legyen. Egy háromszöglap területe 60 egység, egy körlap területe pedig 4 egység. Hány egység az így kapott alakzat területe?</p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/14h/AZuUhGTLcVIlb1de-seriffcsillag.svg',
      },
    },
  },
  '3rp7bmqe5x--elhagyott-aranybanya-sinek': {
    answer: 20,
    content: {
      hu: {
        problemText: "<p>Az alábbi ábra egy elhagyott aranybányát mutat, ami fel van osztva \\(7 \\times 7\\) részre. A bányában csak az ábrán látható helyeken maradt meg a sín. Töltsétek ki az üres részeket sínekkel úgy, hogy ha a kitöltés után a bal alsó bejáraton elindulunk és végig a sínek mentén haladunk, akkor a bánya összes mezőjén végig fogunk menni úgy, hogy végül a felette lévő kijáraton távozunk, és közben nem hagyjuk el a bánya területét. A kitöltéshez a jobb oldalt látható hétféle elem használható. Összesen hány részben lesz kanyar a kitöltés után?</p><p><i>A kitöltéshez egy elemet többször is felhasználhattok, és nem muszáj az összes elemet felhasználni.</i></p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/14h/A3FmIpFuumLlSvAM-banyavasutB.svg',
      },
    },
  },
  'k5a5jfnk9p--telepesek-egy-parcella': {
    answer: 33,
    content: {
      hu: {
        problemText: "<p>A telepesek az új földet egységnégyzet alakú parcellákra osztották úgy, hogy a parcellák négyzetrácsot határoztak meg. Egy gazdaságnak az első évében egy egység birtoka volt. Ezután a profitból minden évben úgy terjeszkedtek, hogy az aktuális birtokukkal oldalszomszédos parcellákat is megvették. Hányadik éve ez a gazdaságnak, ha tudjuk, hogy idén van az első év, hogy több, mint 2020 egységnégyzetből áll a birtok?</p><p><i>A terjeszkedés során a gazdaság nem érte el a négyzetrács szélét egyik irányban sem.</i></p>",
      },
    },
  },
  'z0iprfdq63--seriff-bank-jatekfegyver': {
    answer: 3360,
    content: {
      hu: {
        problemText: "<p>Egy város seriffje betesz 6300 dollárt a bankba fia születése előtti napon, hogy később majd ebből vegyen neki ajándékokat. A bank a bent lévő pénzt egy év után mindig megduplázza. A seriff a fia első születésnapján meg is veszi ebből az első játékfegyverét. A második születésnapján két játékfegyvert, a harmadikon hármat, és így tovább. Miután a hatodik születésnapján kivette a pénzt a 6 játékfegyverre, a bankban már nem maradt több pénze. Mennyibe kerül egy játékfegyver, ha mindegyik ugyanannyiba került?</p>",
      },
    },
  },
  'mcmpgz865a--willy-fogados-ermek': {
    answer: 139,
    content: {
      hu: {
        problemText: "<p>Egy vadnyugati városban a következő érmék vannak forgalomban: 1, 2, 5, 10, 20, 50, 100. Willy, a fogadós csak akkor fogadja el a fizetést, ha legfeljebb 3 különböző típusú érmét adunk, és összesen maximum 9 darabot. Melyik a legkisebb összeg, amelyet nem lehet Willynek pontosan kifizetni csak érmékkel?</p>",
      },
    },
  },
  'spctz8s2im--bence-ketszer-ketszer-ketto-kocka': {
    answer: 384,
    content: {
      hu: {
        problemText: "<p>Bencének 8 egyforma méretű kockája van, amelyből 2 piros, 2 sárga, 2 kék, 2 pedig zöld. Bence úgy szeretne összerakni egy \\(2 \\times 2 \\times 2\\)-es kockát, hogy az azonos színű kockapárok ne legyenek lapszomszédosak. Hányféleképpen tudja ezt megtenni, ha a forgatással és tükrözéssel kapott eseteket megkülönböztetjük egymástól?</p>",
      },
    },
  },
};
