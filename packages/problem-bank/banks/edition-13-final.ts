import type { CompetitionBank, ProblemBank } from '../src/sources';

// Edition 13's final, relay only, as the relay practice site serves it: one
// competition per category, and the problems their relays use, each written
// once. Released, so the practice site may import it.
//
// The Hungarian is the relays' LaTeX source. Categories C to E+ are in English
// too, from the edition's English booklet, which leaves the primary school
// categories out. Neither source has hints.

export const competitions: CompetitionBank = {
  'izsnwidcv0--13-final-a': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: '1hmb66fghb--peti-kirakoja', points: 3 },
        { problemId: '8rzoh07y35--tredecima-kastelya', points: 3 },
        { problemId: 'nnhksf74y3--nagymama-muffinjai', points: 3 },
        { problemId: '4opwcxuwah--szurke-alakzat-terulete', points: 3 },
        { problemId: 'g3l3zqdw1o--bela-futoedzese', points: 4 },
        { problemId: 'x9u3wrg50k--legkisebb-erdekes-szam', points: 4 },
        { problemId: '9m6xumyesz--pekseg-kerekites', points: 4 },
        { problemId: 'fmus22mn21--zsofi-zsuzsi-gyongyei', points: 4 },
        { problemId: 'uw6ng8ncwr--szulinapi-testverek', points: 5 },
        { problemId: 'bb7j7e1tzo--datum-nulla-egy-ketto', points: 5 },
        { problemId: 'vfv0mcnj6e--golyok-hat-helyre', points: 5 },
        { problemId: 'z9neynk6rq--tenger-esz-kapitanya', points: 5 },
        { problemId: '8yg2w8c4bg--satirozos-szamrejtveny', points: 6 },
        { problemId: 'extnm5lqgf--kerekasztal-ferfiak', points: 6 },
        { problemId: 'mc74hdyknf--honfoglalo-baratok', points: 6 },
        { problemId: 'e6d9l0zh9h--kirandulas-nyolc-telepules', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 13, round: 'final', category: 'A' },
  },
  'll9x1n2mo1--13-final-b': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'nnhksf74y3--nagymama-muffinjai', points: 3 },
        { problemId: '4opwcxuwah--szurke-alakzat-terulete', points: 3 },
        { problemId: 'x9u3wrg50k--legkisebb-erdekes-szam', points: 3 },
        { problemId: 'g3l3zqdw1o--bela-futoedzese', points: 3 },
        { problemId: '4k19yquaho--romai-szam-betui', points: 4 },
        { problemId: 'fmus22mn21--zsofi-zsuzsi-gyongyei', points: 4 },
        { problemId: '10phjjc3ec--egyenloszaru-haromszog-szoge', points: 4 },
        { problemId: 'qpcyvkiec9--golyok-nyolc-helyre', points: 4 },
        { problemId: '8yg2w8c4bg--satirozos-szamrejtveny', points: 5 },
        { problemId: 'extnm5lqgf--kerekasztal-ferfiak', points: 5 },
        { problemId: 'mc74hdyknf--honfoglalo-baratok', points: 5 },
        { problemId: '4zrm0bcd3h--anna-dobokockai', points: 5 },
        { problemId: 'w8m7s4hmy4--hatszog-haromszog-festek', points: 6 },
        { problemId: 'yteci0dzty--oramutatok-fedik-egymast', points: 6 },
        { problemId: 't1svyejopp--ferfi-tarsasag-tagjai', points: 6 },
        { problemId: 'nhe1l90d19--kirandulas-kilenc-telepules', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 13, round: 'final', category: 'B' },
  },
  'lboiy1isf6--13-final-c': {
    languages: ['hu', 'en'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: '3461dmqfyv--szallodaban-szobak-megszamozva', points: 3 },
        { problemId: '19uu6vfbcg--picur-kulonleges-csokoladet', points: 3 },
        { problemId: '3dt65pxvdb--nagymama-tortat-sutott', points: 3 },
        { problemId: 'yptw73kig0--osszege-megegyezik-szorzatukkal', points: 3 },
        { problemId: 'jlfm7q9yrf--negyzet-lefedese-dominoval', points: 4 },
        { problemId: '9nj6nhpcp0--haromszog-talalhato-abran', points: 4 },
        { problemId: 'abx0zcjk8m--mozi-negy-vip-szek', points: 4 },
        { problemId: 'j6lmcx5hk5--kalozkapitany-segedje-aranypenz', points: 4 },
        { problemId: 'iifp50hn1f--loverseny-negy-indulo', points: 5 },
        { problemId: 'm0qqz37bjs--tizenketto-hatvanyaval-oszthato', points: 5 },
        { problemId: '8qc8x0sezu--zsakban-piros-kek-golyok', points: 5 },
        { problemId: 'f670hwcy30--faktorialis-kulonbozo-szamok-szorzata', points: 5 },
        { problemId: 'pss92a7jfi--negyzet-szurke-resz-terulete', points: 6 },
        { problemId: 'm0ld5gpjjm--kilencezer-kilencszazkilencvenhet-paratlan-jegyek', points: 6 },
        { problemId: '3u4agk2d1z--soma-teglatorony', points: 6 },
        { problemId: 'voy9ieozhi--abc-osztja-osszeget', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 13, round: 'final', category: 'C' },
  },
  'xpdxne81bw--13-final-d': {
    languages: ['hu', 'en'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: '3461dmqfyv--szallodaban-szobak-megszamozva', points: 3 },
        { problemId: 'jlfm7q9yrf--negyzet-lefedese-dominoval', points: 3 },
        { problemId: 'cgnas12mar--szamrendszer-alapja-kerdojel', points: 3 },
        { problemId: 'zpk5qbox4i--picur-oriascsokoladet-hozott', points: 3 },
        { problemId: 'j6lmcx5hk5--kalozkapitany-segedje-aranypenz', points: 4 },
        { problemId: 'a1ysj6zqa4--szamjegyosszeg-negyvennegyszeres', points: 4 },
        { problemId: '7rpdgbjc7t--hatszog-szogei-egyenlok', points: 4 },
        { problemId: 'jefeqtttvy--negyzet-fekete-resz-terulete', points: 4 },
        { problemId: 'f670hwcy30--faktorialis-kulonbozo-szamok-szorzata', points: 5 },
        { problemId: '8lkukfreiw--loverseny-hat-indulo', points: 5 },
        { problemId: 'm0ld5gpjjm--kilencezer-kilencszazkilencvenhet-paratlan-jegyek', points: 5 },
        { problemId: '0z4rhkx6md--mikulas-marvin-ajtok', points: 5 },
        { problemId: '3u4agk2d1z--soma-teglatorony', points: 6 },
        { problemId: 'voy9ieozhi--abc-osztja-osszeget', points: 6 },
        { problemId: 'ekidcgai0j--k-szep-szamok', points: 6 },
        { problemId: 'aziyfcvrxo--mozi-hat-vip-szek', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 13, round: 'final', category: 'D' },
  },
  'hc80e4lrah--13-final-e': {
    languages: ['hu', 'en'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'jlfm7q9yrf--negyzet-lefedese-dominoval', points: 3 },
        { problemId: 'cgnas12mar--szamrendszer-alapja-kerdojel', points: 3 },
        { problemId: 'zmhaj02o93--anna-negyzetszamok-letorolt', points: 3 },
        { problemId: 'a1ysj6zqa4--szamjegyosszeg-negyvennegyszeres', points: 3 },
        { problemId: '7rpdgbjc7t--hatszog-szogei-egyenlok', points: 4 },
        { problemId: 'jpj4x2fz56--modositott-pascal-haromszog', points: 4 },
        { problemId: '0z4rhkx6md--mikulas-marvin-ajtok', points: 4 },
        { problemId: '2h72zcsjk3--negy-a-minusz-ket-b', points: 4 },
        { problemId: '6wjemut7pr--valodi-osztoja-tizennyolcnal-kisebb', points: 5 },
        { problemId: '3u4agk2d1z--soma-teglatorony', points: 5 },
        { problemId: 's3qly1wqt9--konvex-negyszog-terulete', points: 5 },
        { problemId: 'bowjhy2ndv--tablazat-szinezesi-sorrend', points: 5 },
        { problemId: 'baih1cl54n--haromszogbe-irt-negyzet', points: 6 },
        { problemId: 'ykqysj8mp6--nyolc-mezo-betuk-osszekotese', points: 6 },
        { problemId: 'aziyfcvrxo--mozi-hat-vip-szek', points: 6 },
        { problemId: 'm97gn4mlx8--dora-nyolc-rudja-trapez', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 13, round: 'final', category: 'E' },
  },
  'jub63698tz--13-final-e-plus': {
    languages: ['hu', 'en'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'a1ysj6zqa4--szamjegyosszeg-negyvennegyszeres', points: 3 },
        { problemId: '7rpdgbjc7t--hatszog-szogei-egyenlok', points: 3 },
        { problemId: 'jpj4x2fz56--modositott-pascal-haromszog', points: 3 },
        { problemId: '0z4rhkx6md--mikulas-marvin-ajtok', points: 3 },
        { problemId: '6i6v6o7cu5--valodi-osztoja-harmincnal-kisebb', points: 4 },
        { problemId: 'voy9ieozhi--abc-osztja-osszeget', points: 4 },
        { problemId: '14b384c3fd--urnaban-piros-kek-golyok', points: 4 },
        { problemId: '3u4agk2d1z--soma-teglatorony', points: 4 },
        { problemId: 's3qly1wqt9--konvex-negyszog-terulete', points: 5 },
        { problemId: 'bowjhy2ndv--tablazat-szinezesi-sorrend', points: 5 },
        { problemId: 'baih1cl54n--haromszogbe-irt-negyzet', points: 5 },
        { problemId: 'ykqysj8mp6--nyolc-mezo-betuk-osszekotese', points: 5 },
        { problemId: '7ivfnt4d5a--kockapoker-hatos-poker', points: 6 },
        { problemId: 'aziyfcvrxo--mozi-hat-vip-szek', points: 6 },
        { problemId: 'gss66v0eu4--primtenyezos-felbontas-fuggveny', points: 6 },
        { problemId: '2a43qoiwh5--dora-tiz-rudja-trapez', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 13, round: 'final', category: 'E+' },
  },
};

export const problems: ProblemBank = {
  '1hmb66fghb--peti-kirakoja': {
    answer: 4,
    content: {
      hu: {
        problemText: "<p>Peti kapott egy kirakót, ami a dobozának felirata szerint 200 db-os – ám az egyik kirakás után észrevette, hogy a kirakó 12 sorból és 17 oszlopból áll. Hány darabbal tér el a kirakó valódi darabszáma a dobozra ráírt darabszámtól?</p>",
      },
    },
  },
  '8rzoh07y35--tredecima-kastelya': {
    answer: 77,
    content: {
      hu: {
        problemText: "<p>Tredecima hercegnő egy saját kastélyt kapott a tizenharmadik születésnapjára, melynek alaprajza az ábrán látható. Tredecima úgy szeretné felfedezni a kastélyt, hogy a 13-as számú szobából indul, és minden ajtón pontosan egyszer megy át. Hányas számú szobában fog véget érni a sétája?</p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/13d/siT28tpI0mwBks8T-Euler.svg',
      },
    },
  },
  'nnhksf74y3--nagymama-muffinjai': {
    answer: 36,
    content: {
      hu: {
        problemText: "<p>Nagymama teadélutánhoz terít hét unokájának és saját magának. Mindenkinek a tányérjára 3 db muffint tesz, és minden muffinra 3 db fél szem meggyet. Hány szem meggyet használt fel összesen nagymama?</p>",
      },
    },
  },
  '4opwcxuwah--szurke-alakzat-terulete': {
    answer: 410,
    content: {
      hu: {
        problemText: "<p>Ha a bal oldali ábrán szürkével jelölt terület \\(123\\) négyzetcentiméter területű, akkor hány négyzetcentiméter a jobb oldali ábrán szürkével jelölt alakzat területe?</p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/13d/O0Y3Qjz3nCIJha7x-tizenharmak.svg',
      },
    },
  },
  'g3l3zqdw1o--bela-futoedzese': {
    answer: 16,
    content: {
      hu: {
        problemText: "<p>Béla két és fél órás futóedzése abból szokott állni, hogy otthonról elfut az iskolájához, azt néhányszor megkerüli, majd végül hazafut. Hányszor szokta ezalatt Béla megkerülni az iskoláját, ha egy kört az iskola körül 150 másodperc alatt fut le, az iskola és az otthona közti távot pedig 55 perc alatt teszi meg?</p>",
      },
    },
  },
  'x9u3wrg50k--legkisebb-erdekes-szam': {
    answer: 18,
    content: {
      hu: {
        problemText: "<p>Egy számot érdekesnek nevezünk, ha a számjegyeinek összege ugyanannyi, mint a szám háromszorosának a számjegyeinek összege. Melyik a legkisebb kétjegyű érdekes szám?</p>",
      },
    },
  },
  '9m6xumyesz--pekseg-kerekites': {
    answer: 1680,
    content: {
      hu: {
        problemText: "<p>Négy barát vásárolni indul egy pékségbe, ahol fizetésnél a fizetendő összeget 10-esekre kerekítik. Külön-külön 588 Ft-ba, 416 Ft-ba, 335 Ft-ba, illetve 349 Ft-ba kerül a négy barát által választott pékáru. Mielőtt fizetnének, rájönnek, hogy nem akkor fizetik a legkevesebb pénzt összesen, ha egyben fizetik ki a négy terméket. Mennyi a legkisebb összeg, amiért meg tudják vásárolni a négy pékárut?</p>",
      },
    },
  },
  'fmus22mn21--zsofi-zsuzsi-gyongyei': {
    answer: 120,
    content: {
      hu: {
        problemText: "<p>Zsófinak és Zsuzsinak kék és sárga gyöngyeik vannak. Összesen 180 darab gyöngyük van, és ennek pontosan a negyede kék színű. Zsófi gyöngyeinek fele kék, míg Zsuzsi gyöngyeinek csak az ötöde kék. Mennyivel több gyöngye van Zsuzsinak, mint Zsófinak?</p>",
      },
    },
  },
  'uw6ng8ncwr--szulinapi-testverek': {
    answer: 11,
    content: {
      hu: {
        problemText: "<p>Egy szülinapi zsúron megkérdeztünk néhány gyereket, hogy hány édestestvérük van még jelen az ünnepségen. A válaszaik a következők voltak: 3, 3, 2, 1, 1, 1. Legalább hány gyerek vett részt a szülinapon, ha minden gyereknek legfeljebb egyszer tettük fel a kérdést?</p>",
      },
    },
  },
  'bb7j7e1tzo--datum-nulla-egy-ketto': {
    answer: 37,
    content: {
      hu: {
        problemText: "<p>A mai nap dátuma (2020. 01. 11.) a 0, 1, 2 számjegyekből áll. Összesen hány olyan nap van idén, amelynek dátumában csak a 0, 1, 2 számjegyek szerepelnek, és ezen számjegyek mindegyikét tartalmazza is a dátum?</p>",
      },
    },
  },
  'vfv0mcnj6e--golyok-hat-helyre': {
    answer: 144,
    content: {
      hu: {
        problemText: "<p>Hányféleképpen lehet 6 helyre egy sorba piros, sárga és kék színű golyókat rakni, hogy ne legyen három egymás utáni azonos színű, és ne legyen három egymás utáni különböző színű sem?</p>",
      },
    },
  },
  'z9neynk6rq--tenger-esz-kapitanya': {
    answer: 69,
    content: {
      hu: {
        problemText: "<p>A Tenger Ész nevű hajón mindig a legidősebb ember a kapitány. A hajón tartózkodó egyik tengerészt Róbertnek, egy másikat Rajmundnak hívnak. Mindkettejük fia is a hajón tartózkodik, és érdekes módon mindketten éppen 26 évvel idősebbek a saját fiuknál. Az eddig említett apákon és fiúkon kívül más ember nincs a hajón. A hajón tartózkodó emberek életkorának összege 129 év. Hány éves a kapitány? (Az életkort egész számokban mérjük.)</p>",
      },
    },
  },
  '8yg2w8c4bg--satirozos-szamrejtveny': {
    answer: 17,
    content: {
      hu: {
        problemText: "<p>Satírozzatok be néhány mezőt úgy, hogy a be nem satírozott számok összege minden sorban és oszlopban a sor- és oszlopok végén szereplő szám legyen! Hány mezőt satíroztatok be?</p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/13d/QFd1bOY0fKrGl3JY-szamrejtveny.svg',
      },
    },
  },
  'extnm5lqgf--kerekasztal-ferfiak': {
    answer: 10,
    content: {
      hu: {
        problemText: "<p>Egy kerekasztal körül 30 ember ül. Tudjuk, hogy a társaság minden tagja mellett közvetlen ül legalább egy nő, valamint minden tagjának a másodszomszédai közül legalább az egyik nő. Legfeljebb hány férfi lehet ebben a társaságban?</p>",
      },
    },
  },
  'mc74hdyknf--honfoglalo-baratok': {
    answer: 14,
    content: {
      hu: {
        problemText: "<p>Négy különböző országban élő jóbarát szeretne egymással honfoglalózni. Azt tudjuk, hogy amikor Miskolcon dél van, akkor Sydneyben este 9, Los Angelesben hajnali 3 és Pekingben este 7 óra van. Az alábbi táblázatban látható, hogy 4 jó barát melyik városban él és mettől meddig alszik. A nap 24 órája folyamán összesen hány órán keresztül vannak pontosan hárman ébren?</p><table border=\"1\" cellpadding=\"4\" style=\"border-collapse:collapse;margin:auto\"><tr><td>Név</td><td>Város</td><td>Mikor alszik?</td></tr><tr><td>Miklós</td><td>Miskolc</td><td>22:00-6:00</td></tr><tr><td>Szilvi</td><td>Sydney</td><td>23:00-6:00</td></tr><tr><td>Peti</td><td>Peking</td><td>23:00-8:00</td></tr><tr><td>Lóránt</td><td>Los Angeles</td><td>22:00-4:00</td></tr></table>",
      },
    },
  },
  'e6d9l0zh9h--kirandulas-nyolc-telepules': {
    answer: 441,
    content: {
      hu: {
        problemText: "<p>Egy osztály a kirándulása során 8 települést látogatott meg (mindegyiket egyszer). A kirándulás után megkérdeztünk 4 gyereket, akik a következőkre emlékeztek:</p><ul> <li>Andráshidát Ferencfalva után, de Csenger előtt látogattuk meg.</li><li>Nem Gézaházán voltunk utoljára.</li><li>Bélafalván előbb voltunk, mint Esztáron.</li><li>Csengert Dávodnál előbb, viszont Hencsénél később látogattuk meg.</li></ul><p>Hányféle sorrendben mehettek át a 8 településen, ha az állítások mindegyike igaz?</p>",
      },
    },
  },
  '4k19yquaho--romai-szam-betui': {
    answer: 1221,
    content: {
      hu: {
        problemText: "<p>Antonius leírt egy ezernél kisebb számot római számként. Ezután jött Eseminus, aki megcserélgette a római szám betűit úgy, hogy az továbbra is értelmes legyen. Legfeljebb mekkora számot kaphatott Eseminus?</p>",
      },
    },
  },
  '10phjjc3ec--egyenloszaru-haromszog-szoge': {
    answer: 140,
    content: {
      hu: {
        problemText: "<p>Az \\(ABC\\) háromszögben \\(AC=BC\\). Az AB oldalon felvesszük a \\(D\\) és az \\(E\\) pontokat úgy, hogy a \\(D\\) pont az \\(E\\) és az \\(A\\) pont közé essen, ezenkívül \\(AD=DC\\), \\(DE=EC\\) és \\(EB=BC\\). Hány fokos az ACB szög?</p>",
      },
    },
  },
  'qpcyvkiec9--golyok-nyolc-helyre': {
    answer: 576,
    content: {
      hu: {
        problemText: "<p>Hányféleképpen lehet 8 helyre egy sorba piros, sárga és kék színű golyókat rakni úgy, hogy ne legyen három egymás utáni azonos színű, és ne legyen három egymás utáni különböző színű sem?</p>",
      },
    },
  },
  '4zrm0bcd3h--anna-dobokockai': {
    answer: 7,
    content: {
      hu: {
        problemText: "<p>Anna egyszerre dobott néhány kockával, és azt kapta, hogy a dobott számok összege 27, szorzata pedig 3600 lett. Hányféleképpen dobhatta ezeket az értékeket, ha a kockákat egyformáknak tekintjük? (A kockák oldalain az 1, 2, 3, 4, 5 és 6 számok szerepelnek.)</p>",
      },
    },
  },
  'w8m7s4hmy4--hatszog-haromszog-festek': {
    answer: 36,
    content: {
      hu: {
        problemText: "<p>Egy 60 cm oldalú szabályos hatszög kifestéséhez pontosan 150 milliliter festék kell. Hány milliliter festék kell egy 72 cm oldalú szabályos háromszög kifestéséhez, ha azt is ugyanolyan vastagon szeretnénk lefesteni, mint a hatszöget?</p>",
      },
    },
  },
  'yteci0dzty--oramutatok-fedik-egymast': {
    answer: 237,
    content: {
      hu: {
        problemText: "<p>Hányszor fordult elő a tegnapi verseny alatt (10:30-12:30), hogy az óra három mutatója közül legalább 2 egymást fedi? (A mutatók mozgása folytonos.)</p>",
      },
    },
  },
  't1svyejopp--ferfi-tarsasag-tagjai': {
    answer: 22,
    content: {
      hu: {
        problemText: "<p>Egy férfi társaság tagjaira igazak a következő tulajdonságok:</p><ul> <li>Minden tagnak az apja és a fia közül legalább az egyik szintén tagja a társaságnak.</li><li>A társaságban minden apa és fia közt a korkülönbség 26 év.</li><li>A társaságban 13 olyan ember van, akinek az apja is tagja a társaságnak.</li><li>A társaság legidősebb tagja 70 éves.</li><li>A tagok életkorainak összege 1001 év.</li><li>Mindenkinek legfeljebb egy fia szerepel a társaságban.</li></ul><p>Legalább hány tagja van a társaságnak?</p>",
      },
    },
  },
  'nhe1l90d19--kirandulas-kilenc-telepules': {
    answer: 3136,
    content: {
      hu: {
        problemText: "<p>Egy osztály a kirándulása során 9 települést látogatott meg (mindegyiket egyszer). A kirándulás után megkérdeztünk 5 gyereket, akik a következőkre emlékeztek:</p><ul> <li>Gézaházát és Andráshidát is Ferencfalva után látogattuk meg.</li><li>Nem Iborfián voltunk utoljára.</li><li>Andráshidát Csenger előtt látogattuk meg.</li><li>Bélafalván előbb voltunk, mint Esztáron.</li><li>Csengert Dávodnál előbb, viszont Hencsénél később látogattuk meg.</li></ul><p>Hányféle sorrendben mehettek át a 9 településen, ha az állítások mindegyike igaz?</p>",
      },
    },
  },
  '3461dmqfyv--szallodaban-szobak-megszamozva': {
    answer: 13,
    content: {
      hu: {
        problemText: "<p>Egy szállodában a szobák \\(2\\)-től \\(27\\)-ig vannak megszámozva, azonban a babona miatt egyik szoba száma sem tartalmazhat számjegyet a \\(13\\)-as számból. Hány szoba van a szállodában?</p>",
      },
      en: {
        problemText: "<p>In a hotel, the rooms are numbered from \\(2\\) to \\(27\\); however, because of the well-known superstition, no room number can contain a digit that appears in the number \\(13\\). How many rooms are there in the hotel?</p>",
      },
    },
  },
  '19uu6vfbcg--picur-kulonleges-csokoladet': {
    answer: 51,
    content: {
      hu: {
        problemText: "<p>Picur egy különleges alakú csokoládét akart készíteni a barátjának, Gombóc Artúrnak: egy \\(27\\) kis csokikockából álló nagy csokikockát. Sajnos azonban mikor elkezdte megépíteni a nagy kockát, észrevette, hogy csak \\(26\\) kis csokikockája van, így a nagy kocka egyik lapjának a közepére nem került kis kocka. Gombóc Artúr így is nagyon örült az ajándéknak, és elhatározta, hogy annyi napig fogja fogyasztani a csokitömböt, ahány csúcsa, éle és lapja van összesen ennek a furcsa alakú testnek. Hány napig fogyasztja Gombóc Artúr a csokit?</p>",
      },
      en: {
        problemText: "<p>Picur wanted to make a strangely shaped piece of chocolate for her friend, Arthur Dumpling. She planned to make a big chocolate cube made out of \\(27\\) small cubes. However, when she started building the big cube, she noticed that she only had \\(26\\) small chocolate cubes, so she could not place a small cube in the middle of one of the faces of the big cube. Arthur still received this gift very happily, and decided that he will eat it for as many days as there are vertices, edges and faces of this strangely shaped gift in total. For how many days will he eat the gift?</p>",
      },
    },
  },
  '3dt65pxvdb--nagymama-tortat-sutott': {
    answer: 8,
    content: {
      hu: {
        problemText: "<p>Nagymamának négy unokája van: Anna, Bea, Csaba és Dénes. Egy délután a nagymama tortát sütött az unokáinak. Úgy szeletelték fel a tortát, hogy először kettévágták, majd a keletkezett darabokat is kettévágták, és így folytatták egy darabig. Tudjuk, hogy Anna három szeletet evett, Csaba pedig kétszer annyi szeletet evett, mint Bea. Dénes kétszer annyi szeletet evett, mint Csaba, és még a nagymamának is jutott egy szelet a tortából. Hány szeletet evett Csaba, ha a tortát a lehető legkevesebb részre vágták úgy, hogy a fenti feltételek teljesülnek, mindenki evett a tortából, és az egész tortát elfogyasztották?</p>",
      },
      en: {
        problemText: "<p>Grandma has four grandchildren: Andrew, Billy, Charles and Daniel. One afternoon, Grandma baked a cake for her grandchildren. They sliced up the cake in the following way: first they cut it in half, then they cut all the resulting pieces in half, and they repeated this a few times. It is known that Andrew ate three slices. Charles ate twice as many slices as Billy. Daniel ate twice as many slices as Charles, and one slice remained for Grandma. How many slices did Charles eat, if they sliced up the cake into the smallest possible number of slices such that the conditions above are fulfilled, everybody ate at least one slice from the cake and together they ate up all of the cake?</p>",
      },
    },
  },
  'yptw73kig0--osszege-megegyezik-szorzatukkal': {
    answer: 22,
    content: {
      hu: {
        problemText: "<p>András felírt egy lapra \\(4\\) pozitív egész számot, melyek összege megegyezik a szorzatukkal. Mennyi a \\(4\\) szám négyzetösszege?</p>",
      },
      en: {
        problemText: "<p>Andrew has written down \\(4\\) positive integers whose sum and product are the same. What is the sum of squares of the \\(4\\) numbers?</p>",
      },
    },
  },
  'jlfm7q9yrf--negyzet-lefedese-dominoval': {
    answer: 18,
    content: {
      hu: {
        problemText: "<p>Hányféleképpen fedhető le egy \\(3\\times3\\)-as négyzet \\(4\\) darab \\(1\\times2\\)-es és egy darab \\(1\\times1\\)-es dominóval?</p><p><i>A négyzet forgatásával egymásba vihető lefedések is különbözőnek számítanak. Az azonos alakú dominók teljesen egyformák.</i></p>",
      },
      en: {
        problemText: "<p>How many ways are there to tile a \\(3\\times3\\) square with \\(4\\) dominoes of size \\(1\\times2\\) and \\(1\\) domino of size \\(1\\times1\\)?</p><p><i>Tilings that can be obtained from each other by rotating the square are considered different. Dominoes of the same size are completely identical.</i></p>",
      },
    },
  },
  '9nj6nhpcp0--haromszog-talalhato-abran': {
    answer: 18,
    content: {
      hu: {
        problemText: "<p>Hány háromszög található az ábrán?</p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/13d/3AV1akcWbRdlw9S2-haromszogek_kep.svg',
      },
      en: {
        problemText: "<p>How many triangles are there in the figure?</p>",
      },
    },
  },
  'abx0zcjk8m--mozi-negy-vip-szek': {
    answer: 18,
    content: {
      hu: {
        problemText: "<p>Egy moziteremben 4 VIP szék van egymás mellett, 1-től 4-ig megszámozva. Blokknak nevezünk néhány egymás melletti szabad széket. Az online VIP helyfoglalás folyamán a néző kiválaszthatja, hogy melyik blokkban foglal helyet, és hogy annak az első, utolsó vagy középső székét foglalja le (páros sok székből álló blokk esetén a kisebb sorszámú középsőt). Egy vetítésre mind a 4 VIP helyet lefoglalták. Hányféle foglalási sorrendben történhetett ez meg?</p><p><i>Például ha csak a 2-es szék lenne lefoglalva, az első blokk az 1-es, a második blokk pedig a 3-as és 4-es székek lennének. Két foglalási sorrend különböző, ha van olyan szék, amit nem ugyanannyiadikként foglaltak le.</i></p>",
      },
      en: {
        problemText: "<p>In a movie theatre there are 4 VIP chairs labelled from 1 to 4. We call a few consecutive vacant chairs a block. In the online VIP seat reservation process the guest can choose in which block she wants to sit, and whether she wants the first, last or middle seat of it (in case of a block of even size this means the middle chair with the smaller number). At some screening all VIP seats were reserved. In how many ways could the reservation order have happened?</p><p><i>For instance, if seat 2 is reserved, then there are two blocks, one of them consists of seat 1, the other one consists of seats 3 and 4. Two reservation orders are different if there is a seat that was reserved at a different moment in the two orders.</i></p>",
      },
    },
  },
  'j6lmcx5hk5--kalozkapitany-segedje-aranypenz': {
    answer: 39,
    content: {
      hu: {
        problemText: "<p>A kalózkapitány és segédje sikeresen elrabolt 96 aranypénzt. Az osztozkodás törvényei alapján a kalózkapitánynak több aranyat kell kapnia, mint a segédjének, de mivel a kalózkapitány jószívű, úgy osztja szét az aranyakat, hogy a kapott aranyak számjegyeinek összege ugyanannyi legyen. Hány aranyat kap a segédje?</p>",
      },
      en: {
        problemText: "<p>A pirate captain and his assistant have successfully stolen 96 gold coins. In the pirate laws it is written that the captain has to receive more coins than the assistant, but as the captain is selfless, he divides the coins such that the numbers of coins received by the two of them have the same sum of digits. How many coins does the assistant get?</p>",
      },
    },
  },
  'iifp50hn1f--loverseny-negy-indulo': {
    answer: 76,
    content: {
      hu: {
        problemText: "<p>Egy lóversenyen 4 induló volt. A futam előtt mindenki megtippelte a 4 ló beérkezési sorrendjét. A végén a díjakat így számolták ki: 2 dollárt ért minden ló, akinek a helyezését pontosan eltalálták, és 1-et, ha egy helyezés volt a különbség a tippelt és az elért eredmény közt. A versenyre 23 tipp érkezett, melyek mindegyike különböző volt, és egyik se találta el a pontos eredményt. Hány dollárt fizettek ki a tippelők közt?</p>",
      },
      en: {
        problemText: "<p>4 horses ran a race. Before the race, everybody made a guess on the finishing order of the 4 horses. There were no ties in the race, and at the end everybody got 2 dollars for each horse whose position they predicted correctly, and 1 dollar for each horse whose position they predicted wrongly by 1. In total there were 23 guessers. All of their guesses were different, and none of them predicted the full result correctly. How many dollars were paid to the guessers in total?</p>",
      },
    },
  },
  'm0qqz37bjs--tizenketto-hatvanyaval-oszthato': {
    answer: 3600,
    content: {
      hu: {
        problemText: "<p>A \\(12\\) legfeljebb hányadik hatványával lehet osztható egy \\(4200\\)-jegyű szám számjegyeinek szorzata, ha a szám egyik számjegye sem \\(0\\)?</p>",
      },
      en: {
        problemText: "<p>What is the largest possible \\(k\\) such that the product of all digits of a \\(4200\\)-digit integer can be divisible by \\(12^k\\), where the number cannot contain a digit \\(0\\)?</p>",
      },
    },
  },
  '8qc8x0sezu--zsakban-piros-kek-golyok': {
    answer: 665,
    content: {
      hu: {
        problemText: "<p>Egy zsákban piros és kék golyók vannak, összesen \\(729\\). Egy körben kihúzunk a zsákból három golyót, és az asztalra helyezünk egy golyót abból a színből, amiből többet húztunk ki, a másik két golyót pedig kidobjuk. Miután kiürül a zsák, az asztalon lévő golyókat visszarakjuk a zsákba, és újrakezdjük a folyamatot. A zsák hatodik kiürülése után 1 piros golyó maradt csak az asztalon. Legfeljebb hány kék golyó lehetett kezdetben?</p>",
      },
      en: {
        problemText: "<p>There are red and blue balls in a bag, \\(729\\) in total. In one round we do the following: we draw the balls from the bag three by three. For every three balls drawn, we place one of the balls belonging to the majority colour (out of the 3 drawn) down on the table and we throw away the other two balls. After the bag is emptied, we put all balls on the table back into the bag, and continue with the next round. After six rounds, a single ball remains on the table, which is red.</p><p>What is the maximal number of blue balls that might have been in the bag at the very beginning?</p>",
      },
    },
  },
  'f670hwcy30--faktorialis-kulonbozo-szamok-szorzata': {
    answer: 30,
    content: {
      hu: {
        problemText: "<p>A \\(25!\\)-t felírtuk különböző egész számok szorzataként. Legfeljebb hány számot írhattunk fel?</p>",
      },
      en: {
        problemText: "<p>We have written \\(25!\\) as a product of distinct integers. What is the maximal number of factors in the product?</p>",
      },
    },
  },
  'pss92a7jfi--negyzet-szurke-resz-terulete': {
    answer: 1944,
    content: {
      hu: {
        problemText: "<p>Hány \\(\\text{cm}^2\\) a szürke rész területe, ha \\(ABCD\\) egy \\(108~\\text{cm}\\) oldalhosszúságú négyzet, és az \\(E\\) pont az \\(AD\\) oldal felezőpontja?</p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/13d/doe08iC8QJk9U2FT-szurkeresz_kep.svg',
      },
      en: {
        problemText: "<p>\\(ABCD\\) is a square of side length \\(108~\\text{cm}\\), and \\(E\\) is the midpoint of side \\(AD\\). Find the area of the grey region in square centimetres.</p>",
      },
    },
  },
  'm0ld5gpjjm--kilencezer-kilencszazkilencvenhet-paratlan-jegyek': {
    answer: 3335,
    content: {
      hu: {
        problemText: "<p>Melyik az a legkisebb egynél nagyobb \\(k\\) egész szám, amelyre \\(k\\times9997\\) csak páratlan számjegyeket tartalmaz?</p>",
      },
      en: {
        problemText: "<p>What is the smallest integer \\(k\\) greater than 1 such that \\(k\\times9997\\) contains odd digits only?</p>",
      },
    },
  },
  '3u4agk2d1z--soma-teglatorony': {
    answer: 4976,
    content: {
      hu: {
        problemText: "<p>Somának van egy \\(6\\) szintes, \\(63\\) téglából álló tornya, amely egyre szélesebb téglákból áll. Felülről a \\(k\\)-adik szinten \\(2^{k-1}\\) darab tégla van (\\(k=1,2,3,4,5,6\\)), és minden tégla, ami nem a legalsó szinten van, pontosan 2 darab, egy szinttel alatta lévő téglán helyezkedik el (lásd az ábrán). Soma egyesével elvesz 7 téglát a tornyából úgy, hogy csak olyan téglát vehet el, amin már nincs más tégla. Hányféleképpen teheti ezt meg, ha az elvétel sorrendje is számít?</p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/13d/B8F9fs1JRZXwfDai-teglak_kep.svg',
      },
      en: {
        problemText: "<p>Soma has a tower of \\(63\\) bricks, consisting of \\(6\\) levels. On the \\(k\\)-th level from the top, there are \\(2^{k-1}\\) bricks (where \\(k=1,2,3,4,5,6\\)), and every brick which is not on the lowest level lies on precisely 2 smaller bricks (which lie one level below) – see the figure. Soma takes away 7 bricks from the tower, one by one. He can only remove a brick if there is no brick lying on it. In how many ways can he do this, if the order of removals is considered as well?</p>",
      },
    },
  },
  'voy9ieozhi--abc-osztja-osszeget': {
    answer: 9084,
    content: {
      hu: {
        problemText: "<p>Az \\(a\\), \\(b\\), \\(c\\) pozitív egészek kisebbek, mint \\(2020\\). Tudjuk, hogy \\(a\\) osztja \\(b+c\\)-t, \\(b\\) osztja \\(a+c\\)-t és \\(c\\) osztja \\(a+b\\)-t. Hány ilyen rendezett számhármas van?</p><p><i>Megjegyzés: Egy rendezett számhármasban számít a számok sorrendje, tehát a \\((0,1,2)\\) rendezett számhármas nem ugyanaz, mint a \\((2,0,1)\\) rendezett számhármas.</i></p>",
      },
      en: {
        problemText: "<p>Positive integers \\(a\\), \\(b\\) and \\(c\\) are all less than \\(2020\\). We know that \\(a\\) divides \\(b+c\\), \\(b\\) divides \\(a+c\\) and \\(c\\) divides \\(a+b\\). How many such ordered triples \\((a, b, c)\\) are there?</p><p><i>Note: In an ordered triple, the order of the numbers matters, so the ordered triple \\((0,1,2)\\) is not the same as the ordered triple \\((2,0,1)\\).</i></p>",
      },
    },
  },
  'cgnas12mar--szamrendszer-alapja-kerdojel': {
    answer: 15,
    content: {
      hu: {
        problemText: "<p>Milyen számot írhatunk a \\(?\\) helyére, hogy igaz legyen a következő állítás? \\[11001_{?}=54001_{10}\\]</p><p><i>Az alsó indexbe írt szám a számrendszer alapját jelöli.</i></p>",
      },
      en: {
        problemText: "<p>What number should we put in place of the question mark such that the following statement becomes true? \\[11001_{?}=54001_{10}\\]</p><p><i>A number written in the subscript means which base the number is in.</i></p>",
      },
    },
  },
  'zpk5qbox4i--picur-oriascsokoladet-hozott': {
    answer: 69,
    content: {
      hu: {
        problemText: "<p>Picur a nyaralásról visszatérve olyan különleges alakú óriás csokoládét hozott barátjának, Gombóc Artúrnak, amilyennel még ő sem találkozott soha: a csokoládé egy 3 dm oldalhosszúságú kocka, melynek egyik lapjának közepén, és az azzal szemközti lapjának egyik sarkán is egy \\(1~\\text{dm}\\) oldalhosszúságú kocka alakú lyuk található. Gombóc Artúr elhatározta, hogy annyi napig fogja fogyasztani a csokitömböt, ahány csúcsa, éle és lapja van összesen ennek a furcsa alakú testnek. Hány napig fogyasztja Gombóc Artúr a csokit?</p>",
      },
      en: {
        problemText: "<p>When returning from her holidays, Picur brought a strangely shaped piece of chocolate for her friend, Arthur Dumpling, the like of which he had never seen before: the chocolate was a cube of side 3 dm that contained two holes, each a cube of side \\(1~\\text{dm}\\): one of them in the middle of one of the faces of the big cube, the other one at a corner of the opposite face. Arthur decided that he will eat it for as many days as there are vertices, edges and faces of this strangely shaped gift in total. For how many days will he eat the gift?</p>",
      },
    },
  },
  'a1ysj6zqa4--szamjegyosszeg-negyvennegyszeres': {
    answer: 300,
    content: {
      hu: {
        problemText: "<p>Tudjuk, hogy \\(n\\) egy pozitív egész, melynek számjegyösszege \\(100\\). Ha \\(44n\\) számjegyeinek az összege \\(800\\), mennyi \\(3n\\) számjegyeinek az összege?</p>",
      },
      en: {
        problemText: "<p>We have a positive integer \\(n\\), whose sum of digits is \\(100\\). If the sum of digits of \\(44n\\) is \\(800\\), then what is the sum of digits of \\(3n\\)?</p>",
      },
    },
  },
  '7rpdgbjc7t--hatszog-szogei-egyenlok': {
    answer: 9,
    content: {
      hu: {
        problemText: "<p>Egy hatszög minden szöge azonos nagyságú, és négy egymást követő oldala \\(7, 6, 3\\), valamint \\(5\\) egység hosszú. Hány egység a hatszög két kimaradó oldalának hosszának összege?</p>",
      },
      en: {
        problemText: "<p>The hexagon \\(ABCDEF\\) has all angles equal. We know that four consecutive sides of the hexagon have lengths \\(7, 6, 3\\) and \\(5\\) in this order. What is the sum of the lengths of the two remaining sides?</p>",
      },
    },
  },
  'jefeqtttvy--negyzet-fekete-resz-terulete': {
    answer: 2028,
    content: {
      hu: {
        problemText: "<p>Mekkora a fekete rész területe, ha a négyzet oldalhossza 78, és az ábrán szereplő szakaszok végpontjai a négyzet csúcsai, illetve oldalfelező pontjai?</p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/13d/OfVpkAzNXH0k0tkb-feketeresz_kep.svg',
      },
      en: {
        problemText: "<p>The square in the diagram has side length 78. Some line segments have been drawn, with all endpoints being vertices or midpoints of sides of the square. Find the area of the black region.</p>",
      },
    },
  },
  '8lkukfreiw--loverseny-hat-indulo': {
    answer: 2628,
    content: {
      hu: {
        problemText: "<p>Egy lóversenyen 6 induló volt. A futam előtt mindenki megtippelte a 6 ló beérkezési sorrendjét. A verseny végén a díjakat a következőképpen számolták ki: 2 dollárt ért minden ló, akinek a helyezését pontosan eltalálták, és 1-et, ha egy helyezés volt a különbség a tippelt és az elért eredmény közt. A versenyre 719 tipp érkezett, melyek mindegyike különböző volt, és egyik se találta el a pontos eredményt. Hány dollárt fizettek ki a tippelők közt?</p>",
      },
      en: {
        problemText: "<p>6 horses ran a race. Before the race, everybody made a guess on the finishing order of the 6 horses. There were no ties in the race, and at the end everybody got 2 dollars for each horse whose position they predicted correctly, and 1 dollar for each horse whose position they predicted wrongly by 1. In total there were 719 guessers. All of their guesses were different, and none of them predicted the full result correctly. How many dollars were paid to the guessers in total?</p>",
      },
    },
  },
  '0z4rhkx6md--mikulas-marvin-ajtok': {
    answer: 12,
    content: {
      hu: {
        problemText: "<p>A Mikulás kitalálós játékot játszik Marvinnal, mielőtt odaadná neki az ajándékát, amit 100 ajtó egyike mögött rejtett el (az ajtók 1-től 100-ig vannak megszámozva). Marvin rákérdezhet egy ajtóra, és a Mikulás a következőképpen válaszol rá: ha a kérdezett ajtó mögött van az ajándék, azt mondja: <i>forró</i>, ha az ajándék ajtajának száma és a kérdezett ajtó száma legfeljebb 5-tel különbözik, azt mondja: <i>meleg</i>, ha pedig többel különbözik, akkor azt mondja: <i>hideg</i>. Legalább hány kérdés kell Marvinnak ahhoz, hogy biztosan tudhassa, melyik ajtó mögött van az ajándéka?</p>",
      },
      en: {
        problemText: "<p>Santa Claus plays a guessing game with Marvin before giving him his present. He hides the present behind one of 100 doors, numbered from 1 to 100. Marvin can point at a door, and then Santa Claus will reply with one of the following words:</p><ul><li>\"hot\" if the present lies behind the guessed door,</li><li>\"warm\" if the guess is not exact but the number of the guessed door differs from that of the present’s door by at most 5,</li><li>\"cold\" if the numbers of the two doors differ by more than 5.</li></ul><p>At least how many such guesses does Marvin need, so that he can be certain about where his present is?</p><p><i>Marvin does not necessarily need to make a \"hot\" guess, just to know the correct door with 100% certainty.</i></p>",
      },
    },
  },
  'ekidcgai0j--k-szep-szamok': {
    answer: 472,
    content: {
      hu: {
        problemText: "<p>Legyen az \\(n\\) szám \\(k\\)-szép, ha osztható \\(k\\)-val és a pozitív osztóinak a száma \\(k\\). Jelölje \\(S\\) a 2020-nál nem nagyobb \\(20\\)-szép pozitív számok összegét. Mennyi \\(\\frac{S}{20}\\)?</p>",
      },
      en: {
        problemText: "<p>An integer \\(n\\) is called \\(k\\)-nice if it is divisible by \\(k\\) and the number of its positive divisors is \\(k\\). Let \\(S\\) be the sum of all \\(20\\)-nice positive integers which are not greater than 2020. What is \\(\\frac{S}{20}\\)?</p>",
      },
    },
  },
  'aziyfcvrxo--mozi-hat-vip-szek': {
    answer: 4824,
    content: {
      hu: {
        problemText: "<p>Egy moziteremben 6 VIP szék van egymás mellett, 1-től 6-ig megszámozva. Blokknak nevezünk néhány egymás melletti szabad széket. Az online foglalás során egy hely lefoglalása két lépésből áll: az első lépésben ki kell választani, hogy melyik blokkban akarunk helyet foglalni, majd a második lépésben azt, hogy annak a blokknak az első, utolsó vagy középső székét foglaljuk le (páros sok székből álló blokk esetén a kisebb sorszámú középsőt). (Második lépésben a rendszer mindig felajánlja mind a három lehetőséget, még akkor is ha ezek nem jelentenek különböző székeket.) Benedek az egyik előadásra mind a 6 VIP helyet lefoglalta. Hányféleképpen tehette ezt meg Benedek, ha két esetet akkor nevezünk különbözőnek, ha van olyan lépés, amiben Benedek más opciót választott?</p><p><i>Például ha a 2-es és a 6-os VIP szék lenne lefoglalva, az első blokk az 1-es, a második blokk pedig a 3-as, 4-es és 5-ös székek lennének. Két foglalási sorrendet különbözőnek tekintünk, ha a sorszámok foglalási sorrendje nem azonos, vagy ha van olyan szék, amelyet a két foglalási sorrendben különböző elhelyezkedéssel (első/utolsó/középső székként a blokkban) foglaltak le. Tehát ha 2 VIP szék lenne, 9 lenne a válasz.</i></p>",
      },
      en: {
        problemText: "<p>In a movie theatre there are 6 VIP chairs labelled from 1 to 6. We call a few consecutive vacant chairs a block. In the online VIP seat reservation process the reservation of a seat consists of two steps: in the first step we choose the block, in the second step we reserve the first, last or middle seat (in case of a block of even size this means the middle chair with the smaller number) of that block. (In the second step the online system offers the three possibilities even though they might mean the same seat.) Benedek reserved all seats at some screening. In how many ways could he do it if we distinguish two reservations if there was a step when Benedek chose a different option?</p><p><i>For instance, if the seats 2 and 6 are reserved, then there are two blocks, the first one consists of the seat 1, the second block consists of the seats 3, 4 and 5. Two reservation orders are different if there is a chair that was reserved in a different step, or there is a chair that was reserved with a different option (first, last or middle). So if there were 2 VIP chairs, then the answer would have been 9.</i></p>",
      },
    },
  },
  'zmhaj02o93--anna-negyzetszamok-letorolt': {
    answer: 27,
    content: {
      hu: {
        problemText: "<p>Anna leírta a négyzetszámokat egytől egymillióig egy sorba. Éjszaka azonban a gonosz manó letörölte az egyik számot, így reggel Anna már csak azt látta, hogy a 760384 és a 763876 szám között van egy lyuk. Mennyi a letörölt szám számjegyeinek összege?</p>",
      },
      en: {
        problemText: "<p>Ann wrote down all the perfect squares from one to one million (all in a single line). However, at night, an evil elf erased one of the numbers. So the next day, Ann saw an empty space between the numbers 760384 and 763876. What is the sum of the digits of the erased number?</p>",
      },
    },
  },
  'jpj4x2fz56--modositott-pascal-haromszog': {
    answer: 1650,
    content: {
      hu: {
        problemText: "<p>A Pascal háromszög egy módosítását úgy kapjuk meg, hogy a legelső sorba egy 2-est és egy 3-ast írunk, a többi sorban pedig minden szám a felette lévő két szám összege (a sor elején és végén pedig 2 illetve 3 áll). Mennyi lesz a 13-adik sorban balról az ötödik helyen álló szám?</p><p>\\[\\begin{array}{ccccccc} & & 2 & & 3 & & \\\\ & 2 & & 5 & & 3 & \\\\ 2 & & 7 & & 8 & & 3 \\\\ & & & \\cdots & & & \\end{array}\\]</p>",
      },
      en: {
        problemText: "<p>We build a modified version of Pascal’s triangle as follows: in the first row we write a 2 and a 3, and in the further rows, every number is the sum of the two numbers directly above it (and rows always begin with a 2 and end with a 3). In the 13th row, what is the 5th number from the left?</p><p>\\[\\begin{array}{ccccccc} & & 2 & & 3 & & \\\\ & 2 & & 5 & & 3 & \\\\ 2 & & 7 & & 8 & & 3 \\\\ & & & \\cdots & & & \\end{array}\\]</p>",
      },
    },
  },
  '2h72zcsjk3--negy-a-minusz-ket-b': {
    answer: 6,
    content: {
      hu: {
        problemText: "<p>Felírjuk egy lapra az egész számokat \\(1\\)-től \\(6\\)-ig. Egy lépésben kiválasztunk két számot, \\(a\\)-t és \\(b\\)-t, úgy, hogy \\(4a-2b\\) nemnegatív, majd letöröljük a két számot és felírjuk helyettük \\(4a-2b\\)-t. Ezt így folytatjuk addig, amíg csak egy szám marad a táblán. Mi a legkisebb pozitív szám, ami utolsóként fent maradhat a táblán?</p>",
      },
      en: {
        problemText: "<p>The integers \\(1\\), \\(2\\), \\(3\\), \\(4\\), \\(5\\) and \\(6\\) are written on a board. You can perform the following kind of move: select two of the numbers, say \\(a\\) and \\(b\\), such that \\(4a-2b\\) is nonnegative; erase \\(a\\) and \\(b\\), then write down \\(4a-2b\\) on the board (hence replacing two of the numbers by just one). Continue performing such moves until only one number remains on the board. What is the smallest possible positive value of this last remaining number?</p>",
      },
    },
  },
  '6wjemut7pr--valodi-osztoja-tizennyolcnal-kisebb': {
    answer: 1384,
    content: {
      hu: {
        problemText: "<p>Felírtuk egy lapra azon pozitív egész számokat, melyeknek minden valódi osztója \\(18\\)-nál kisebb. Ha tudjuk, hogy a lapon szereplő, pontosan egy valódi osztóval rendelkező számok összege \\(666\\), akkor mennyi az összege a lapon szereplő, pontosan két valódi osztóval rendelkező számoknak?</p><p><i>Egy pozitív egész \\(n\\) számnak \\(k\\) szám akkor valódi osztója, ha \\(k\\mid n\\) és \\(1\\lt k\\lt n\\).</i></p>",
      },
      en: {
        problemText: "<p>On a piece of paper, we write down all positive integers \\(n\\) such that all proper divisors of \\(n\\) are less than \\(18\\). We know that the sum of all numbers on the paper having exactly one proper divisor is \\(666\\). What is the sum of all numbers on the paper having exactly two proper divisors?</p><p><i>We say that \\(k\\) is a proper divisor of the positive integer \\(n\\) if \\(k\\mid n\\) and \\(1\\lt k\\lt n\\).</i></p>",
      },
    },
  },
  's3qly1wqt9--konvex-negyszog-terulete': {
    answer: 420,
    content: {
      hu: {
        problemText: "<p>Az \\(ABCD\\) konvex négyszögről tudjuk, hogy \\(|AB| = 8\\), \\(|BC| = 29\\), \\(|CD| = 24\\), és \\(|DA| = 53\\). Mekkora a négyszög területe, ha \\(ABC\\angle + BCD\\angle = 270^{\\circ}\\)?</p>",
      },
      en: {
        problemText: "<p>The convex quadrilateral \\(ABCD\\) has \\(|AB| = 8\\), \\(|BC| = 29\\), \\(|CD| = 24\\) and \\(|DA| = 53\\). What is the area of the quadrilateral if \\(\\angle ABC + \\angle BCD = 270^{\\circ}\\)?</p>",
      },
    },
  },
  'bowjhy2ndv--tablazat-szinezesi-sorrend': {
    answer: 1920,
    content: {
      hu: {
        problemText: "<p>Egy \\(2\\times5\\)-ös táblázat első oszlopában lévő alsó mezőt kiszínezzük, majd utána egyesével a táblázat többi mezőjét is úgy, hogy csak színes mező (közös éllel rendelkező) szomszédját színezhetjük ki. Hányféle sorrendben színezhetjük ki a teljes táblázatot?</p>",
      },
      en: {
        problemText: "<p>We have a white table with \\(2\\) rows and \\(5\\) columns, and would like to colour all cells of the table according to the following rules:</p><ul><li>We must colour the cell in the bottom left corner first.</li><li>After that, we can only colour a cell if some adjacent cell has already been coloured. (Two cells are adjacent if they share an edge.)</li></ul><p>How many different orders are there for colouring all 10 cells (following these rules)?</p>",
      },
    },
  },
  'baih1cl54n--haromszogbe-irt-negyzet': {
    answer: 42,
    content: {
      hu: {
        problemText: "<p>Az \\(ABC\\triangle\\)-be egy négyzetet írunk úgy, hogy a négyzet egyik oldala az \\(AC\\) oldalra esik, és a másik két csúcs az \\(AB\\) és \\(BC\\) oldalakra esik. Ezenkívül tudjuk, hogy \\(AC=5\\), \\(BC=4\\), \\(AB=3\\). A négyzet a háromszögből három kisebb háromszöget vág le. Ha \\(p\\) és \\(q\\) relatív prímek, és \\(\\frac{p}q\\) az ezen kisebb háromszögek beírt köreinek sugarainak reciprokösszege, akkor mennyi \\(p+q\\)?</p>",
      },
      en: {
        problemText: "<p>In triangle \\(ABC\\) we inscribe a square such that one of the sides of the square lies on the side \\(AC\\), and the other two vertices lie on sides \\(AB\\) and \\(BC\\). Furthermore we know that \\(AC=5\\), \\(BC=4\\) and \\(AB=3\\). This square cuts out three smaller triangles from \\(ABC\\triangle\\). Express the sum of reciprocals of the inradii of these three small triangles as a fraction \\(\\frac{p}{q}\\) in lowest terms (i.e. with \\(p\\) and \\(q\\) coprime). What is \\(p+q\\)?</p>",
      },
    },
  },
  'ykqysj8mp6--nyolc-mezo-betuk-osszekotese': {
    answer: 1560,
    content: {
      hu: {
        problemText: "<p>Az ábrán lévő 8 mezőbe szeretnénk beleírni két-két \\(A\\), \\(B\\), \\(C\\), illetve \\(D\\) betűt úgy, hogy az azonos betűvel rendelkező mezőket össze lehessen kötni a téglalapon belül egy-egy folytonos vonallal, egymást nem metszve. Hányféle ilyen kitöltés létezik?</p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/13d/P9ZH11kzoezk1Tvg-8mezo_kep.svg',
      },
      en: {
        problemText: "<p>How many ways are there to fill in the 8 spots in the picture with letters \\(A\\), \\(B\\), \\(C\\) and \\(D\\), using two copies of each letter, such that the spots with identical letters can be connected with a continuous line that stays within the box, without these four lines crossing each other or going through other spots? The lines do not have to be straight.</p>",
      },
    },
  },
  'm97gn4mlx8--dora-nyolc-rudja-trapez': {
    answer: 145,
    content: {
      hu: {
        problemText: "<p>Dórának van 8 rúdja, melyek hosszai \\(1, 2, 3, 4, 5, 6, 7\\) és \\(8\\) cm. Dóra kiválaszt ezekből négyet, majd egy trapézt rak össze belőlük (mint oldalakból). Hányféle különböző trapézt kaphat?</p><p><i>Két trapéz különböző, ha nem egybevágó.</i></p>",
      },
      en: {
        problemText: "<p>Dora has 8 rods with lengths \\(1, 2, 3, 4, 5, 6, 7\\) and \\(8\\) cm. Dora chooses 4 of the rods and uses them to assemble a trapezoid (the 4 chosen rods must be the 4 sides). How many different trapezoids can she obtain in this way?</p><p><i>Two trapezoids are considered different if they are not congruent.</i></p>",
      },
    },
  },
  '6i6v6o7cu5--valodi-osztoja-harmincnal-kisebb': {
    answer: 7282,
    content: {
      hu: {
        problemText: "<p>Felírtuk egy lapra azon pozitív egész számokat, melyeknek minden valódi osztója \\(30\\)-nál kisebb. Ha tudjuk, hogy a lapon szereplő, pontosan egy valódi osztóval rendelkező számok összege \\(2397\\), akkor mennyi az összege a lapon szereplő, pontosan két valódi osztóval rendelkező számoknak?</p><p><i>Egy pozitív egész \\(n\\) számnak \\(k\\) szám akkor valódi osztója, ha \\(k\\mid n\\) és \\(1\\lt k\\lt n\\).</i></p>",
      },
      en: {
        problemText: "<p>On a piece of paper, we write down all positive integers \\(n\\) such that all proper divisors of \\(n\\) are less than \\(30\\). We know that the sum of all numbers on the paper having exactly one proper divisor is \\(2397\\). What is the sum of all numbers on the paper having exactly two proper divisors?</p><p><i>We say that \\(k\\) is a proper divisor of the positive integer \\(n\\) if \\(k\\mid n\\) and \\(1\\lt k\\lt n\\).</i></p>",
      },
    },
  },
  '14b384c3fd--urnaban-piros-kek-golyok': {
    answer: 880,
    content: {
      hu: {
        problemText: "<p>Egy urnában piros és kék golyók vannak, összesen 1024. Egy körben páronként kihúzzuk őket, majd miután mindet kihúztuk, minden golyópár helyére egy golyót teszünk a következő szabály szerint: ha két pirosat húzunk ki, akkor pirosat, ha két kéket, akkor kéket, ha egy pirosat és egy kéket, akkor feketét, ha egy pirosat és egy feketét, akkor pirosat, ha egy kéket és feketét, akkor kéket, ha két feketét, akkor egy fekete golyót rakunk vissza a következő körre. A 10. kör után egy piros golyó marad. Legfeljebb hány kék golyó lehetett kezdetben?</p>",
      },
      en: {
        problemText: "<p>There are red and blue balls in an urn: 1024 in total. In one round, we do the following: we draw the balls from the urn two by two. After all balls have been drawn, we put a new ball back into the urn for each pair of drawn balls: the colour of the new ball depends on that of the drawn pair. For two red balls drawn, we put back a red ball. For two blue balls, we put back a blue ball. For a red and a blue ball, we put back a black ball. For a red and a black ball, we put back a red ball. For a blue and a black ball, we put back a blue ball. Finally, for two black balls we put back a black ball.</p><p>Then the next round begins. After 10 rounds, a single ball remains in the urn, which is red. What is the maximal number of blue balls that might have been in the urn at the very beginning?</p>",
      },
    },
  },
  '7ivfnt4d5a--kockapoker-hatos-poker': {
    answer: 259,
    content: {
      hu: {
        problemText: "<p>A kockapókerben 5 kockával kell különböző kombinációkat kidobni. Egy körben háromszor lehet dobni, és a második illetve harmadik dobásnál a játékos döntheti el, hogy melyik kockákat dobja újra. Mekkora az esélye, hogy valaki hatos pókert (azaz legalább 4 darab hatost) dobjon egy körben, ha optimális stratégiával játszik?</p><p><i>A választ írjátok fel \\(\\frac{p}{q}\\) alakban, ahol \\((p,q)=1\\), és a megoldás a \\(p\\) prímtényezőinek összege multiplicitással számolva. Például \\(\\frac pq=\\frac{3^4\\cdot11}{2^5\\cdot5}\\)-re a válasz \\(4\\cdot3+11=23\\) lenne.</i></p>",
      },
      en: {
        problemText: "<p>In the game of Yahtzee, players have to achieve various combinations of values with 5 dice. In a round, a player can roll the dice three times. At the second and third rolls, he can choose which dice to re-roll and which to keep. What is the probability that a player achieves at least four 6’s in a round, given that he plays with the optimal strategy to maximise this probability?</p><p><i>Writing the answer as \\(\\frac{p}{q}\\) where \\(p\\) and \\(q\\) are coprime, you should submit the sum of all prime factors of \\(p\\), counted with multiplicity. So for example if you obtained \\(\\frac pq=\\frac{3^4\\cdot11}{2^5\\cdot5}\\), then the submitted answer should be \\(4\\cdot3+11=23\\).</i></p>",
      },
    },
  },
  'gss66v0eu4--primtenyezos-felbontas-fuggveny': {
    answer: 283,
    content: {
      hu: {
        problemText: "<p>Az \\(f\\) függvény a pozitív egészeken van értelmezve, és ha \\(n\\) prímtényezős felbontása \\(p_1^{k_1}p_2^{k_2}\\cdot\\ldots\\cdot p_t^{k_t}\\), akkor \\(f(n)=(p_1-1)^{k_1+1}(p_2-1)^{k_2+1}\\cdot\\ldots\\cdot (p_t-1)^{k_t+1}\\). Ezt a függvényt egymás után alkalmazva, tetszőleges számról indulva egy idő után eljutunk az 1-be. Melyik az a legkisebb szám, amelyre ehhez pontosan 6 lépés szükséges?</p>",
      },
      en: {
        problemText: "<p>The function \\(f\\) is defined on positive integers: if \\(n\\) has prime factorization \\(p_1^{k_1}p_2^{k_2}\\cdot\\ldots\\cdot p_t^{k_t}\\), then \\(f(n)=(p_1-1)^{k_1+1}(p_2-1)^{k_2+1}\\cdot\\ldots\\cdot (p_t-1)^{k_t+1}\\). If we keep using this function repeatedly, starting from any positive integer \\(n\\), we will always get to 1 after some number of steps. What is the smallest integer \\(n\\) for which we need exactly 6 steps to get to 1?</p>",
      },
    },
  },
  '2a43qoiwh5--dora-tiz-rudja-trapez': {
    answer: 455,
    content: {
      hu: {
        problemText: "<p>Dórának van 10 rúdja, melyek hosszai \\(1, 2, 3, 4, 5, 6, 7, 8, 9\\) és \\(10\\) cm. Dóra kiválaszt ezekből négyet, majd egy trapézt rak össze belőlük (mint oldalakból). Hányféle különböző trapézt kaphat?</p><p><i>Két trapéz különböző, ha nem egybevágó.</i></p>",
      },
      en: {
        problemText: "<p>Dora has 10 rods with lengths \\(1, 2, 3, 4, 5, 6, 7, 8, 9\\) and \\(10\\) cm. Dora chooses 4 of the rods and uses them to assemble a trapezoid (the 4 chosen rods must be the 4 sides). How many different trapezoids can she obtain in this way?</p><p><i>Two trapezoids are considered different if they are not congruent.</i></p>",
      },
    },
  },
};
