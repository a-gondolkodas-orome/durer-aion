import type { CompetitionBank, ProblemBank } from '../src/sources';

// Edition 13's local round, relay only, as the relay practice site serves it:
// one competition per category, and the problems their relays use, each written
// once. Released, so the practice site may import it.
//
// The Hungarian is the relays' LaTeX source, the answers its solution tables.
// No English booklet covers the primary school categories, and the source has
// no hints.

export const competitions: CompetitionBank = {
  'bn2y1sn4fh--13-local-a': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'vbmb7v7cpf--negylevelu-lohere-abran', points: 3 },
        { problemId: 'b7ssnqk7hj--tizenharom-lampa-utcaban', points: 3 },
        { problemId: '3a4d7ujamg--peti-horgaszas-tablazat', points: 3 },
        { problemId: 'kcbef8w1az--lampion-lada-hat-rekesz', points: 3 },
        { problemId: 'assahnk54e--kata-szuletesnap-apuka', points: 4 },
        { problemId: 'ekj2vne4b9--peti-focipalya-macskak', points: 4 },
        { problemId: 'ls5kvumrwp--akacfa-mehecskek', points: 4 },
        { problemId: '9exb18h6df--het-elembol-negy', points: 4 },
        { problemId: 'j7je40ps1w--bergengoc-merfold', points: 5 },
        { problemId: 'xolxtmzmge--szurke-teve-terulete', points: 5 },
        { problemId: '04mtn018aa--sara-julcsi-kesik-ora', points: 5 },
        { problemId: 'h98npmkvwl--timi-salata-repa', points: 5 },
        { problemId: 'k7ysdv69f8--harom-igaz-egy-hamis', points: 6 },
        { problemId: 'im0neuchvb--vidamparki-poharpiramis', points: 6 },
        { problemId: '2crq3y25g6--vetelkedo-dontoje-hatan', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 13, round: 'local', category: 'A' },
  },
  '9yzrq47wbl--13-local-b': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'zpf6xefx8l--lohere-tobb-mint-macska', points: 3 },
        { problemId: '3a4d7ujamg--peti-horgaszas-tablazat', points: 3 },
        { problemId: 'r6rsmnwubr--lampion-lada-nyolc-rekesz', points: 3 },
        { problemId: 'v9oec7m755--micimacko-tigris-mezevo', points: 3 },
        { problemId: '9exb18h6df--het-elembol-negy', points: 4 },
        { problemId: 'j7je40ps1w--bergengoc-merfold', points: 4 },
        { problemId: 'wv5umbfe1v--csokigolyo-csomagok', points: 4 },
        { problemId: '04mtn018aa--sara-julcsi-kesik-ora', points: 4 },
        { problemId: 'h98npmkvwl--timi-salata-repa', points: 5 },
        { problemId: 'k7ysdv69f8--harom-igaz-egy-hamis', points: 5 },
        { problemId: 'ib4a1pjs2m--fiuk-lanyok-szemuvegesek', points: 5 },
        { problemId: 'im0neuchvb--vidamparki-poharpiramis', points: 5 },
        { problemId: 'snfqbjhujd--peti-focipalya-macskak', points: 6 },
        { problemId: 'fr2umoblrj--parkszepito-negyzet-fak', points: 6 },
        { problemId: 'spla6m0tev--vetelkedo-dontoje-heten', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 13, round: 'local', category: 'B' },
  },
};

export const problems: ProblemBank = {
  'vbmb7v7cpf--negylevelu-lohere-abran': {
    answer: 35,
    content: {
      hu: {
        problemText: "<p>Hány négylevelű lóhere látható az ábrán?</p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/13h/t4AhaEeNkf4LgPsM-loherek.svg',
      },
    },
  },
  'b7ssnqk7hj--tizenharom-lampa-utcaban': {
    answer: 3600,
    content: {
      hu: {
        problemText: "<p>Egy utcában 13 lámpa van egy egyenes mentén. Zsófi lemérte, hogy két szomszédos lámpa távolsága 30 méter. Hány deciméterre van egymástól az első és utolsó lámpa?</p>",
      },
    },
  },
  '3a4d7ujamg--peti-horgaszas-tablazat': {
    answer: 8,
    content: {
      hu: {
        problemText: "<p>Peti reggel elment horgászni, a kifogott halakat az alábbi táblázat mutatja. A tilalmak miatt az összes sügért, valamint a legfeljebb 60 cm-es harcsákat vissza kellett dobnia, a többi halat viszont hazavitte. Hány legalább 30 centiméteres halat vitt haza Peti a reggeli horgászásról?</p><table border=\"1\" cellpadding=\"4\" style=\"border-collapse:collapse;margin:auto;text-align:center\"><tr><td>Méret</td><td>60 cm felett</td><td>legalább 30 cm és legfeljebb 60 cm</td><td>30 cm alatt</td></tr><tr><td>Harcsa</td><td>2 db</td><td>3 db</td><td>1 db</td></tr><tr><td>Keszeg</td><td>0 db</td><td>2 db</td><td>5 db</td></tr><tr><td>Sügér</td><td>1 db</td><td>3 db</td><td>4 db</td></tr><tr><td>Ponty</td><td>3 db</td><td>1 db</td><td>1 db</td></tr></table>",
      },
    },
  },
  'kcbef8w1az--lampion-lada-hat-rekesz': {
    answer: 6,
    content: {
      hu: {
        problemText: "<p>Tamás szeretné elhelyezni 3 sárga, 2 fehér és 1 piros lampionját az ábrán látható láda rekeszeibe úgy, hogy minden rekeszbe 1 lampion kerüljön, és ha két rekesznek van közös oldala, akkor különböző színű lampionok kerüljenek bele. Hányféleképpen teheti ezt meg Tamás?</p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/13h/cQUpX6DtqSTExxem-toklampas-A.svg',
      },
    },
  },
  'assahnk54e--kata-szuletesnap-apuka': {
    answer: 15,
    content: {
      hu: {
        problemText: "<p>Katának éppen tegnap volt a születésnapja, amit az iskolában is megünnepelt a barátaival. Az osztálytársai észrevették, hogy ez az első olyan születésnapja, amikor az életkorának két számjegyét felcserélve éppen az apukája mostani életkorát kapjuk. Kata születésekor az apukája 36 éves volt. Hány éves most Kata?</p>",
      },
    },
  },
  'ekj2vne4b9--peti-focipalya-macskak': {
    answer: 7,
    content: {
      hu: {
        problemText: "<p>Peti szeretne eljutni az F betűvel jelölt focipályára. Az útja során csak felfele, jobbra és balra léphet, nem feltétlenül megy végig az összes mezőn, de egyik mezőre se lép egynél többször. Útja során elkerüli azokat a mezőket, ahol macskák ülnek. Hányféleképpen juthat el Peti a focipályára?</p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/13h/R10sN9F8hPgtuM31-Petifoci.svg',
      },
    },
  },
  'ls5kvumrwp--akacfa-mehecskek': {
    answer: 7,
    content: {
      hu: {
        problemText: "<p>A kerti akácfa egyik ágán 65 virág van sorban. Jön egy méhecske, és a hármas számúval kezdve beporoz minden harmadikat. Ezután jön egy újabb, és az ötödikkel kezdve beporoz minden ötödiket. Majd így tovább, jön a minden hetediket, kilencediket, ..., hatvanötödiket beporzó méhecske. Hány virág nem lesz beporozva az ágon, ha más méhecske nem jár arra?</p>",
      },
    },
  },
  '9exb18h6df--het-elembol-negy': {
    answer: 42,
    content: {
      hu: {
        problemText: "<p>Az alábbi 7 elemből négyet felhasználva készítettük a bal oldalon látható ábrát. Mennyi a felhasznált négy elem sorszámainak szorzata? (Az elemeket lehet forgatni, de tükrözni nem szabad.)</p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/13h/7zSBqiHw17ZYh6Rp-pentominok.svg',
      },
    },
  },
  'j7je40ps1w--bergengoc-merfold': {
    answer: 54,
    content: {
      hu: {
        problemText: "<p>Bergengóciában a távolságokat Bergengóc mérföldben vagy kilométerben mérik. A Piripócsot és Kukutyint összekötő út 60 Bergengóc mérföld hosszú. Az úton Piripócsról elindulva 36 kilométer megtétele után még 36 Bergengóc mérföld volt hátra Kukutyinig. Folytattuk az utunkat és már csak 24 Bergengóc mérföldre vagyunk Kukutyintól. Hány kilométerre vagyunk Piripócstól?</p>",
      },
    },
  },
  'xolxtmzmge--szurke-teve-terulete': {
    answer: 83,
    content: {
      hu: {
        problemText: "<p>Hány cm\\(^2\\) az ábrán látható szürke teve területe, ha egy kis négyzet területe 1 cm\\(^2\\)?</p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/13h/JwMrfHwA7z2pFdw3-teve.svg',
      },
    },
  },
  '04mtn018aa--sara-julcsi-kesik-ora': {
    answer: 12,
    content: {
      hu: {
        problemText: "<p>Sára átment játszani a barátnőjéhez, Julcsihoz. Amikor elindult, az otthoni órájuk 13:35-öt mutatott, Julcsiék órája pedig 14:07-et, amikor megérkezett. 1 óra 15 perc múlva hazaindult Julcsiéktól. Amikor hazaért, az otthoni órájuk 15:30-at mutatott. Hány percet késik Sáráék órája Julcsiékéhoz képest, ha tudjuk, hogy Sára ugyanannyi idő alatt tette meg a hazautat, mint az odautat?</p>",
      },
    },
  },
  'h98npmkvwl--timi-salata-repa': {
    answer: 21,
    content: {
      hu: {
        problemText: "<p>Timi \\(6 \\times 6\\)-os kertjébe salátát és répát szeretne ültetni úgy, hogy a répák és a saláták is összefüggő területet alkossanak. Ezenkívül azt se szeretné, hogy egy \\(2 \\times 2\\)-es négyzet mind a négy mezőjén ugyanaz a zöldség legyen. Az ábrán láthatóak az eddig beültetett területek. Hány mezőn lesz összesen saláta, miután Timi a szabályokat követve teleülteti a kertjét?</p><p><i>A répák akkor alkotnak összefüggő területet, ha bármely két répát tartalmazó mező között vezet olyan út, ami csak répákon halad keresztül, és mindig csak oldalszomszédos mezőre lép. (Ugyanez a szabály igaz a salátára is.)</i></p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/13h/J5I6SciDzqFTkffS-salatarepa.svg',
      },
    },
  },
  'k7ysdv69f8--harom-igaz-egy-hamis': {
    answer: 138,
    content: {
      hu: {
        problemText: "<p>Melyik az a legkisebb pozitív egész szám, amelyre az alábbi négy állítás közül 3 igaz és 1 hamis?</p><ul><li>a szám páros</li><li>a szám háromjegyű</li><li>a számjegyek összege 12</li><li>a számban van 5-ös számjegy</li></ul>",
      },
    },
  },
  'im0neuchvb--vidamparki-poharpiramis': {
    answer: 16,
    content: {
      hu: {
        problemText: "<p>Egy vidámparki bódéban egy 15 különböző pohárból álló piramist kell labdával lerombolni. András néhány dobása után 6 pohár maradt állva. Hányféleképpen nézhetnek ki az állva maradt poharak, ha egy pohár csak akkor maradhat állva, ha az alatta levő mindkét pohár állva maradt?</p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/13h/xsrmbVsZOvT3DFeg-poharpiramis.svg',
      },
    },
  },
  '2crq3y25g6--vetelkedo-dontoje-hatan': {
    answer: 20,
    content: {
      hu: {
        problemText: "<p>Egy vetélkedő döntőjébe hatan jutottak be. Az utolsó kérdés előtt Andrásnak 40, Bélának 46, Csabának 49, Dórának 55, Endrének 58, Ferencnek pedig 61 pontja volt. Az utolsó kérdésre mindenki külön-külön válaszolhatott: aki jól válaszolt, 13 pontot kapott, aki rosszul, attól 13 pontot levontak, aki pedig nem válaszolt, az 0 pontot kapott az utolsó kérdésre. Hányféle sorrendben végezhetett a hat versenyző a vetélkedő végén, ha tudjuk, hogy Béla nyerte meg a vetélkedőt?</p>",
      },
    },
  },
  'zpf6xefx8l--lohere-tobb-mint-macska': {
    answer: 8,
    content: {
      hu: {
        problemText: "<p>Mennyivel több négylevelű lóhere található az ábrán, mint macska?</p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/13h/ymnrqRHrn2iRPXAI-loherekB.svg',
      },
    },
  },
  'r6rsmnwubr--lampion-lada-nyolc-rekesz': {
    answer: 12,
    content: {
      hu: {
        problemText: "<p>Tamás szeretné elhelyezni 4 sárga, 2 fehér és 2 piros lampionját az ábrán látható láda rekeszeibe úgy, hogy minden rekeszbe 1 lampion kerüljön, és ha két rekesznek van közös oldala, akkor különböző színű lampionok kerüljenek bele. Hányféleképpen teheti ezt meg Tamás?</p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/13h/BsTqZ0k0t26cjSTg-toklampas-B.svg',
      },
    },
  },
  'v9oec7m755--micimacko-tigris-mezevo': {
    answer: 14,
    content: {
      hu: {
        problemText: "<p>Micimackó és Tigris egyhetes mézevő versenyt rendeznek. Micimackó első nap 3 csupor mézet evett meg, a többi napon pedig az előző napi csuporszám kétszeresénél eggyel kevesebbet. Tigris viszont első nap 1 csupor mézet evett meg, a többi nap pedig az előző napi csuporszám kétszeresénél eggyel többet. A hét nap alatt hány csuporral evett több mézet Micimackó, mint Tigris?</p>",
      },
    },
  },
  'wv5umbfe1v--csokigolyo-csomagok': {
    answer: 42,
    content: {
      hu: {
        problemText: "<p>Egy boltban háromféle kiszerelésben lehet csokigolyókat venni. A 2 darabos csomag 50, a 8 darabos csomag 100, a 13 darabos csomag 150 forintba kerül. Gábor 500 forinttal megy be a boltba. Legfeljebb hány csokigolyót tud venni ennyi pénzből?</p>",
      },
    },
  },
  'ib4a1pjs2m--fiuk-lanyok-szemuvegesek': {
    answer: 272,
    content: {
      hu: {
        problemText: "<p>Egy iskolába háromszor annyi fiú jár, mint lány. Ezenkívül az iskolában 46-tal kevesebb szemüveges van, mint fiú. Szőke hajú gyerekből 11-gyel kevesebb van, mint lányból. Hány gyerek jár az iskolába, ha kétszer annyi nem szemüveges gyerek van, mint ahány szőke hajú?</p>",
      },
    },
  },
  'snfqbjhujd--peti-focipalya-macskak': {
    answer: 15,
    content: {
      hu: {
        problemText: "<p>Peti szeretne eljutni az F betűvel jelölt focipályára. Az útja során csak felfele, jobbra és balra léphet, nem feltétlenül megy végig az összes mezőn, de egyik mezőre se lép egynél többször. Útja során elkerüli azokat a mezőket, ahol macskák ülnek. Hányféleképpen juthat el Peti a focipályára?</p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/13h/uP5N6nK05xqaBUXV-Petifoci-B.svg',
      },
    },
  },
  'fr2umoblrj--parkszepito-negyzet-fak': {
    answer: 16,
    content: {
      hu: {
        problemText: "<p>Egy város parkjában az alábbi 7 fa található. A parkszépítő egyesület valahányszor talál egy olyan (a park széleivel nem feltétlenül párhuzamos) négyzetet, amelynek 3 csúcsán már van fa, ültet egyet a negyedik csúcsba is. Hány fa lesz összesen, amikor már nem lehet több fát ültetni az előbbi szabályok alapján?</p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/13h/Q28zBPVXbjJAAZ24-park.svg',
      },
    },
  },
  'spla6m0tev--vetelkedo-dontoje-heten': {
    answer: 44,
    content: {
      hu: {
        problemText: "<p>Egy vetélkedő döntőjébe heten jutottak be. Az utolsó kérdés előtt Andrásnak 40, Bélának 46, Csabának 49, Dórának 52, Endrének 55, Ferencnek 58, Gézának pedig 61 pontja volt. Az utolsó kérdésre mindenki külön-külön válaszolhatott: aki jól válaszolt, 13 pontot kapott, aki rosszul, attól 13 pontot levontak, aki pedig nem válaszolt, az 0 pontot kapott az utolsó kérdésre. Hányféle sorrendben végezhetett a hét versenyző a vetélkedő végén, ha tudjuk, hogy Béla nyerte meg a vetélkedőt?</p>",
      },
    },
  },
};
