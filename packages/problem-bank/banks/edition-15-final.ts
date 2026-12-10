import type { CompetitionBank, ProblemBank } from '../src/sources';

// Edition 15's final, relay only, as the relay practice site serves it: one
// competition per category, and the problems their relays use, each written
// once. Released, so the practice site may import it.
//
// The Hungarian is the relays' LaTeX source, the English the edition's English
// booklet, corrected against the Hungarian where the two disagree. Neither has
// hints.
//
// The floor plan's, the duck school's and the concentric circles' figures
// carry words, so each language has its own; the other figures serve both.

export const competitions: CompetitionBank = {
  'ze4cuu92ca--15-final-a': {
    languages: ['hu', 'en'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'wx2k46qvcf--csongi-kacsa-kopasz-kukac', points: 3 },
        { problemId: 'qnt5ew89g7--kacsak-fejfedoje-tollak', points: 3 },
        { problemId: 'rd9qgjgmi8--tombolasorsolas-nyertesek-listaja', points: 3 },
        { problemId: 'o5xbwd3jsb--seriff-kisfia-botjai', points: 3 },
        { problemId: 'codzp0x1hi--totyogi-uszas-ket-het', points: 4 },
        { problemId: 'ibbgizunpf--kavicsok-kacsazas-toparton', points: 4 },
        { problemId: 'gqprytval7--negyjegyu-szamok-15-tel', points: 4 },
        { problemId: 'dw6w0at32b--lyukas-csokolade-teglalap', points: 4 },
        { problemId: 'grdvyh6iwz--funyiras-rozsak-kozott', points: 5 },
        { problemId: 'd4whby785p--tornaverseny-elso-vagy-utolso', points: 5 },
        { problemId: '34dstp7acq--barkochba-egy-hazugsaggal', points: 5 },
        { problemId: '7d4ilz368z--kockatorony-epitesi-sorrend', points: 5 },
        { problemId: 'o76sn3kqr1--kacsaegyhaza-visszafordulo-vonat', points: 6 },
        { problemId: '6c3da3e3rb--diakcsemege-kesudio-kaloria', points: 6 },
        { problemId: 'pvv1pr8azo--kameleonok-faagon-37-szin', points: 6 },
        { problemId: 'fbkavctnn5--haz-felosztasa-lakasokra', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 15, round: 'final', category: 'A' },
  },
  'hak80w0sqn--15-final-b': {
    languages: ['hu', 'en'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'wx2k46qvcf--csongi-kacsa-kopasz-kukac', points: 3 },
        { problemId: 'rd9qgjgmi8--tombolasorsolas-nyertesek-listaja', points: 3 },
        { problemId: 'o5xbwd3jsb--seriff-kisfia-botjai', points: 3 },
        { problemId: 'codzp0x1hi--totyogi-uszas-ket-het', points: 3 },
        { problemId: 'r4umhfb00r--pokhalo-vastag-utvonal', points: 4 },
        { problemId: '5gzn0fq3zd--esofelho-hazaindulas-biciklivel', points: 4 },
        { problemId: 'dw6w0at32b--lyukas-csokolade-teglalap', points: 4 },
        { problemId: 'grdvyh6iwz--funyiras-rozsak-kozott', points: 4 },
        { problemId: 'd4whby785p--tornaverseny-elso-vagy-utolso', points: 5 },
        { problemId: '7d4ilz368z--kockatorony-epitesi-sorrend', points: 5 },
        { problemId: 'o76sn3kqr1--kacsaegyhaza-visszafordulo-vonat', points: 5 },
        { problemId: '6c3da3e3rb--diakcsemege-kesudio-kaloria', points: 5 },
        { problemId: 'pvv1pr8azo--kameleonok-faagon-37-szin', points: 6 },
        { problemId: 'fbkavctnn5--haz-felosztasa-lakasokra', points: 6 },
        { problemId: 'dq4ibajf25--regeny-oldalszamai-harom-szinnel', points: 6 },
        { problemId: 'zyw3urv0bh--keksz-virag-forgatassal', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 15, round: 'final', category: 'B' },
  },
  '9cy2q016wf--15-final-c': {
    languages: ['hu', 'en'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: '1u7q25ic91--harminchar-perc-masodperc', points: 3 },
        { problemId: 'warnw4nby7--kozepkoru-primek-osszege', points: 3 },
        { problemId: 'kgn49iu344--szabalyos-tizenketszog-ket-atlo', points: 3 },
        { problemId: '5dwyupwdj8--csaba-nem-mehet-falhoz', points: 3 },
        { problemId: '0iaf1edkhp--kacsanyelv-negybetus-szavak', points: 4 },
        { problemId: 'tquhcr4ltb--kacsapapa-tippje-fiu-kiskacsak', points: 4 },
        { problemId: 'asr5zflipl--kartal-evszam-mondata', points: 4 },
        { problemId: 'bsvo1xd0ck--szinkronuszo-kacsak-hattyu-birak', points: 4 },
        { problemId: 'l882tm3mt0--kacsatanoda-ket-ajtosor', points: 5 },
        { problemId: 'gkmg2veme5--koncentrikus-korgyuruk-egesz-sugar', points: 5 },
        { problemId: 'pyd61nbki8--kacsalabon-forgo-palotak', points: 5 },
        { problemId: '45nt20jff8--haromszog-szoge-masik-ketto-osszege', points: 5 },
        { problemId: 'qjc7nnpgkq--focibajnoksag-hatodik-csapat', points: 6 },
        { problemId: 'z7e1gi3u06--tablazat-szomszedos-szamok', points: 6 },
        { problemId: 'pzjp9uzlmj--kacsahajtogatas-hajtasvonalak', points: 6 },
        { problemId: 't9vq6mp62b--albrecht-harom-kedvenc-szama', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 15, round: 'final', category: 'C' },
  },
  'eub9nzc0d1--15-final-d': {
    languages: ['hu', 'en'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'kgn49iu344--szabalyos-tizenketszog-ket-atlo', points: 3 },
        { problemId: 'warnw4nby7--kozepkoru-primek-osszege', points: 3 },
        { problemId: '5dwyupwdj8--csaba-nem-mehet-falhoz', points: 3 },
        { problemId: 'of7efibshs--szamjegysorozat-1111222334', points: 3 },
        { problemId: 'bsvo1xd0ck--szinkronuszo-kacsak-hattyu-birak', points: 4 },
        { problemId: 'pyd61nbki8--kacsalabon-forgo-palotak', points: 4 },
        { problemId: 'gkmg2veme5--koncentrikus-korgyuruk-egesz-sugar', points: 4 },
        { problemId: 'qjc7nnpgkq--focibajnoksag-hatodik-csapat', points: 4 },
        { problemId: 'b8njg0zsnb--reszletosszeg-2022', points: 5 },
        { problemId: '3092yy282o--kacsatanoda-harom-ajtosor', points: 5 },
        { problemId: 'maot16k0sj--kacs-aladar-utca-hazszamai', points: 5 },
        { problemId: 'pzjp9uzlmj--kacsahajtogatas-hajtasvonalak', points: 5 },
        { problemId: 'z7e1gi3u06--tablazat-szomszedos-szamok', points: 6 },
        { problemId: '2mlembocvi--derekszogu-haromszog-legkisebb-kerulet', points: 6 },
        { problemId: 'js0svr666y--legtobb-kozos-oszto-szorzat', points: 6 },
        { problemId: '9bdqwj57um--doofy-mandarin-cikkelyek', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 15, round: 'final', category: 'D' },
  },
  '8xgwbw9xqc--15-final-e': {
    languages: ['hu', 'en'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: '0iaf1edkhp--kacsanyelv-negybetus-szavak', points: 3 },
        { problemId: '5dwyupwdj8--csaba-nem-mehet-falhoz', points: 3 },
        { problemId: 'pyd61nbki8--kacsalabon-forgo-palotak', points: 3 },
        { problemId: 'zpun4bg3yc--haromszogracs-lefedese-haromszogekkel', points: 3 },
        { problemId: 'gkmg2veme5--koncentrikus-korgyuruk-egesz-sugar', points: 4 },
        { problemId: 'maot16k0sj--kacs-aladar-utca-hazszamai', points: 4 },
        { problemId: 'b8njg0zsnb--reszletosszeg-2022', points: 4 },
        { problemId: 't9vq6mp62b--albrecht-harom-kedvenc-szama', points: 4 },
        { problemId: '2mlembocvi--derekszogu-haromszog-legkisebb-kerulet', points: 5 },
        { problemId: 'js0svr666y--legtobb-kozos-oszto-szorzat', points: 5 },
        { problemId: 'yr1k5s290l--teglalap-szogfelezoi-es-atloi', points: 5 },
        { problemId: 'pzjp9uzlmj--kacsahajtogatas-hajtasvonalak', points: 5 },
        { problemId: 'z7e1gi3u06--tablazat-szomszedos-szamok', points: 6 },
        { problemId: '342jxcphdr--kacsatanoda-hat-ajtosor', points: 6 },
        { problemId: '9bdqwj57um--doofy-mandarin-cikkelyek', points: 6 },
        { problemId: 'a4fqiv7sk0--hatvan-helyett-osztoi', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 15, round: 'final', category: 'E' },
  },
  '850ik7yaty--15-final-e-plus': {
    languages: ['hu', 'en'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'of7efibshs--szamjegysorozat-1111222334', points: 3 },
        { problemId: 'zpun4bg3yc--haromszogracs-lefedese-haromszogekkel', points: 3 },
        { problemId: 'pyd61nbki8--kacsalabon-forgo-palotak', points: 3 },
        { problemId: 'maot16k0sj--kacs-aladar-utca-hazszamai', points: 3 },
        { problemId: 'tofzkfxiup--kor-negy-pontja-szogek-aranya', points: 4 },
        { problemId: '2mlembocvi--derekszogu-haromszog-legkisebb-kerulet', points: 4 },
        { problemId: 'js0svr666y--legtobb-kozos-oszto-szorzat', points: 4 },
        { problemId: 'yr1k5s290l--teglalap-szogfelezoi-es-atloi', points: 4 },
        { problemId: 'pzjp9uzlmj--kacsahajtogatas-hajtasvonalak', points: 5 },
        { problemId: 'z7e1gi3u06--tablazat-szomszedos-szamok', points: 5 },
        { problemId: '342jxcphdr--kacsatanoda-hat-ajtosor', points: 5 },
        { problemId: '9bdqwj57um--doofy-mandarin-cikkelyek', points: 5 },
        { problemId: 'mi8aj3u0hv--erinto-korok-egyenesen', points: 6 },
        { problemId: 'fec380j3jp--hatvanyok-osszege-35-maradek', points: 6 },
        { problemId: 'x0cqqg98mz--hangya-bolyong-racson', points: 6 },
        { problemId: 'a4fqiv7sk0--hatvan-helyett-osztoi', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 15, round: 'final', category: 'E+' },
  },
};

export const problems: ProblemBank = {
  'wx2k46qvcf--csongi-kacsa-kopasz-kukac': {
    answer: 13,
    content: {
      hu: {
        problemText: "<p>Csongi kacsa egy nagytucat kopasz kukacot meg még egy tucat kopasz kukacot vacsorázott. Hány tucat kopasz kukacot vacsorázott Csongi kacsa?<br><i>Az egy tucat kifejezés 12 darabot jelent, a nagytucat pedig egy tucat tucatot.</i></p>",
      },
      en: {
        problemText: "<p>Csongi duck dined on a gross of lawn larvae and yet another dozen. How many dozen lawn larvae did Csongi duck devour?<br><i>A dozen means 12 pieces, and a gross is a dozen dozens.</i></p>",
      },
    },
  },
  'qnt5ew89g7--kacsak-fejfedoje-tollak': {
    answer: 7,
    content: {
      hu: {
        problemText: "<p>Három kacsa, Niki, Tiki és Viki fejfedőit tollak díszítik. Niki fejfedőjén annyi toll van, mint Tiki és Viki fejfedőjén összesen. Tiki fejfedőjén pedig 4-gyel több toll van, mint Viki fejfedőjén. Hány toll van Tiki fejfedőjén, ha Niki fejfedőjét 10 toll díszíti?</p>",
      },
      en: {
        problemText: "<p>Three ducks, Huey, Dewey and Louie, have feathers decorating their hats. There are as many feathers on Huey’s hat as on Dewey’s and Louie’s together. On Dewey’s hat there are 4 more feathers than on Louie’s. How many feathers are there on Dewey’s hat, if 10 feathers decorate Huey’s hat?</p>",
      },
    },
  },
  'rd9qgjgmi8--tombolasorsolas-nyertesek-listaja': {
    answer: 19,
    content: {
      hu: {
        problemText: "<p>Áron, Csenge, Luca, Tomi, Orsi és Zsombor tombolasorsoláson vesznek részt. A gyerekek közül néhányan nyertek ajándékot, néhányan nem. Azt tudjuk, hogy a hat gyerek közül ugyanannyi lány nyert ajándékot, mint ahány fiú. A végén felírják egy listára azok nevét, akik nyertek ajándékot. Hányféleképpen nézhet ki a nyertesek listája a hat gyerek között, ha tudjuk, hogy közülük legalább az egyik gyerek nyert ajándékot?<br><i>A listán a gyerekek sorrendje nem számít.</i></p>",
      },
      en: {
        problemText: "<p>Three girls and three boys take part in a raffle. Some of the children win a present, some do not. We know that among the six children, as many girls won a present as boys. At the end they write the names of those who won a present on a list. How many different lists of winners could there be, if we know that at least one of the children won a present?<br><i>The order of the children on the list does not matter.</i></p>",
      },
    },
  },
  'o5xbwd3jsb--seriff-kisfia-botjai': {
    answer: 5,
    content: {
      hu: {
        problemText: "<p>A seriff kisfia botokat gyűjtött a kaktusz elleni párbajhoz. A párbaj során valahányszor egy botot nekiütött a kaktusznak, a bot négyfelé tört. Hányféle lehet a kisfiú által eredetileg gyűjtött botok száma, ha a végén 17 botja lett?<br><i>A kisfiú a harc során legalább egyszer megütötte a kaktuszt. A botokat széttörés után is botnak tekintjük.</i></p>",
      },
      en: {
        problemText: "<p>The sheriff’s son collected sticks to duel a cactus. During the duel, whenever he hit the cactus with a stick, the stick broke into four pieces. How many possibilities are there for the number of sticks the boy collected originally, if after the duel he had 17?<br><i>The boy hit the cactus at least once during the duel. The broken pieces of sticks are still considered sticks.</i></p>",
      },
    },
  },
  'codzp0x1hi--totyogi-uszas-ket-het': {
    answer: 31,
    content: {
      hu: {
        problemText: "<p>Totyogit, a ravasz kacsát a szülei megkérik, hogy a következő két hétben gyakorolja sokat az úszást. Ehhez képest Totyogi hétfőn, az első napon mindössze 1 métert úszik. Mivel a szülei mérgesek rá, ezért a következő ígéretet teszi: ugyan a hétvégi napokon ő nem fog úszni egy métert se, de a többi napon mindig az előző napi mennyiség kétszeresét fogja úszni. Hány métert úszik Totyogi a két hét alatt összesen, ha betartja az ígéretét?</p>",
      },
      en: {
        problemText: "<p>Waddles, the clever duck, is asked by his parents to practise swimming a lot over the following two weeks. Even so, on the first day, Monday, Waddles swims only 1 metre. As his parents are angry with him, he makes the following promise: although he will not swim a single metre on weekends, on every other day he will always swim twice the previous day’s distance. How many metres does Waddles swim over the two weeks in total, if he keeps his promise?</p>",
      },
    },
  },
  'ibbgizunpf--kavicsok-kacsazas-toparton': {
    answer: 25,
    content: {
      hu: {
        problemText: "<p>Öt barát: Andris, Anett, Kartal, Kristóf és Zsófi egy vödörbe lapos kavicsokat gyűjtöttek, majd ezekkel kacsázni kezdtek a tóparton. Először Andris dobott a vízbe 7 kavicsot, utána Anett bedobálta a maradék kavicsok harmadát. Ezután Kartal 4 dobása következett, majd jött Kristóf, és eldobott annyi kavicsot, hogy csak a negyede maradt meg a dobása előtti mennyiségnek. Így Zsófinak már csak 2 kavics maradt. Hány lapos kavicsa volt eredetileg a barátoknak?</p>",
      },
      en: {
        problemText: "<p>Five friends, Andris, Anett, Kartal, Kristóf and Zsófi, collected some flat pebbles in a bucket, then started skipping stones with them at a lake. First Andris threw 7 pebbles into the water, then Anett threw in a third of the remaining ones. Then came Kartal’s 4 throws, and afterwards Kristóf threw so many pebbles that only a quarter of what had been there before his throw remained. Thus there were only 2 pebbles left for Zsófi. How many flat pebbles did the friends have at the start?</p>",
      },
    },
  },
  'gqprytval7--negyjegyu-szamok-15-tel': {
    answer: 279,
    content: {
      hu: {
        problemText: "<p>Gábor kigyűjtötte az olyan négyjegyű számokat, amikben szerepel a 15. Hány számot gyűjtött ki Gábor?<br><i>Egy számban akkor szerepel a 15, ha van olyan 1-es számjegy, amit közvetlen utána egy 5-ös számjegy követ. Például a 9152-ben szerepel a 15, de az 1354-ben nem.</i></p>",
      },
      en: {
        problemText: "<p>Gábor collected all four-digit numbers in which 15 appears. How many numbers did Gábor collect?<br><i>15 appears in a number if it has a digit 1 followed directly by a digit 5. For example, 15 appears in 9152, but not in 1354.</i></p>",
      },
    },
  },
  'dw6w0at32b--lyukas-csokolade-teglalap': {
    answer: 16,
    content: {
      hu: {
        problemText: "<p>Gombóc Artúr egyik kedvenc csokija a lyukas csokoládé. A csokoládét úgy készítik, hogy egy \\(12\\) cm \\(\\times\\) \\(40\\) cm-es téglalap alakú tábla csokoládéból kivágnak egy másik kisebb téglalapot, aminek az oldalai centiméterben mérve egészek. Azt tudjuk, hogy a nagy téglalap kerülete kétszerese, a területe pedig háromszorosa a kisebb téglalapénak. Hány centiméter hosszú a kisebb téglalap \\(x\\)-szel jelölt oldala?<br><i>A kivágott téglalap oldalai párhuzamosak a nagy téglalap oldalaival. Az ábra nem méretarányos.</i></p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/15d/teglalapok.svg',
      },
      en: {
        problemText: "<p>Mister Hamster’s favourite chocolate is the one with a hole in it. It is made by cutting a smaller rectangle, whose sides are whole numbers of centimetres, out of a \\(12\\) cm \\(\\times\\) \\(40\\) cm rectangular bar of chocolate. We know that the perimeter of the large rectangle is twice, and its area three times, that of the smaller one. How many centimetres long is the side of the smaller rectangle marked \\(x\\)?<br><i>The sides of the removed rectangle are parallel to those of the large one. The figure is not to scale.</i></p>",
      },
    },
  },
  'grdvyh6iwz--funyiras-rozsak-kozott': {
    answer: 14,
    content: {
      hu: {
        problemText: "<p>Ádám füvet nyír az udvarában. Az udvart az ábrán látható \\(7 \\times 7\\)-es táblázat ábrázolja. A fehér mezőkön kell lenyírni a füvet, a feketével jelölt mezőkön a rózsái nőnek, így azokat a helyeket elkerüli. A nyilak jelzik, hogy Ádám hol kezdi és hol fejezi be a fűnyírást. Annak érdekében, hogy minél gyorsabban végezzen, úgy akar végigmenni a kerten, hogy minden mezőben pontosan egyszer járjon. Hányadik lépésben nyírja le a füvet az \\(x\\)-szel jelölt mezőről?<br><i>Egy lépésben mindig egy mezőről nyírja le a füvet, majd aztán átmegy egy oldalszomszédos mezőre, és a következő lépésben ott folytatja a munkát.</i></p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/15d/piac.svg',
      },
      en: {
        problemText: "<p>Ádám mows the lawn in his garden. The garden is the \\(7 \\times 7\\) table in the figure. The grass needs mowing on the white squares; his roses grow on the black ones, so he avoids those. The arrows show where Ádám starts and finishes mowing. To finish as soon as possible, he wants to go through the garden visiting every square exactly once. In which step does he mow the square marked with \\(x\\)?<br><i>In each step he mows the grass on one square, then moves on to an edge-adjacent square and carries on there in the next step.</i></p>",
      },
    },
  },
  'd4whby785p--tornaverseny-elso-vagy-utolso': {
    answer: 16,
    content: {
      hu: {
        problemText: "<p>Ádám, Benedek, Csongor, Dani és Hanga egy tornaversenyen vesznek részt. Mindenki egy gyakorlatot mutat be a fenti sorrendnek megfelelően. Miután egy versenyző bemutatja a gyakorlatát, a zsűri lepontozza azt. A verseny végén észrevették, hogy minden versenyző a saját gyakorlatának bemutatása után első vagy utolsó helyre került. Hányféle sorrendben végezhetett az öt versenyző a verseny végén?<br><i>A verseny végén nem volt a versenyzők közt holtverseny.</i></p>",
      },
      en: {
        problemText: "<p>Ádám, Benedek, Csongor, Dani and Hanga take part in a gymnastics competition. Each of them performs an exercise, in the order above. After a competitor has performed, the jury scores the exercise. At the end of the competition they noticed that every competitor was in first or last place right after their own performance. In how many different orders could the five competitors have finished?<br><i>At the end of the competition there were no ties between the competitors.</i></p>",
      },
    },
  },
  '34dstp7acq--barkochba-egy-hazugsaggal': {
    answer: 37,
    content: {
      hu: {
        problemText: "<p>Tapsi Hapsi gondolt egy 20-nál kisebb pozitív egész számra, amit Dodó kacsa ki szeretne találni minél kevesebb kérdéssel. Egy kérdésben Dodó kacsa rákérdezhet egy adott számra, hogy Tapsi Hapsi arra gondolt-e. Például: „A 13-as számra gondoltál?”. Tapsi Hapsi minden kérdésre igennel vagy nemmel válaszol. Legalább hány kérdésre van szüksége Dodó kacsának, hogy biztosan meg tudja mondani a gondolt számot, ha Tapsi Hapsi legfeljebb egyszer hazudhat?</p>",
      },
      en: {
        problemText: "<p>Bugs Bunny thought of a positive integer less than 20, which Dodo duck wants to find out with as few questions as possible. In one question, Dodo duck may ask whether Bugs Bunny thought of a given number, for example: “Did you think of 13?”. Bugs Bunny answers every question with yes or no. At least how many questions does Dodo duck need to be certain of the number, if Bugs Bunny may lie at most once?</p>",
      },
    },
  },
  '7d4ilz368z--kockatorony-epitesi-sorrend': {
    answer: 60,
    content: {
      hu: {
        problemText: "<p>Luca az ábrán látható kockatornyot készítette 6 egyforma kiskockából. Hányféle sorrendben építhette meg a kockatornyot?<br><i>Az ábra oldalnézetből mutatja a tornyot. Luca a kockákat egyesével helyezte le.</i></p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/15d/kockatorony.svg',
      },
      en: {
        problemText: "<p>Luca built the tower of cubes in the figure from 6 identical small cubes. In how many different orders could she have built it?<br><i>The figure shows the tower from the side. Luca put the cubes down one at a time.</i></p>",
      },
    },
  },
  'o76sn3kqr1--kacsaegyhaza-visszafordulo-vonat': {
    answer: 90,
    content: {
      hu: {
        problemText: "<p>A Kacsaújváros–Kacsvárda vasútvonalon folyamatosan ingáznak a vonatok, a vonatok mindkét városból óránként indulnak. Tóni elindult Kacsaújvárosból, de rájött, hogy ottfelejtett valamit, ezért leszállt Kacsaegyházán, majd visszament a másik irányú vonattal. Hasonló történt Tóbiással is, aki Kacsvárdáról indult, majd Kacsaegyházán visszafordult, mert ő is ottfelejtett valamit. Az egyik utazás 100 percig, a másik 140 percig tartott. Hány perc alatt jut el egy vonat Kacsaújvárosból Kacsvárdára?<br><i>Mindketten az első visszafele menő vonatra szálltak fel Kacsaegyházán. Kacsaegyházán soha nem áll meg a két ellentétes irányú vonat egyszerre. A vonatok azonos sebességgel haladnak.</i></p>",
      },
      en: {
        problemText: "<p>Trains shuttle continuously on the railway between Duckton and Duckaster, leaving both towns every hour. Tony set off from Duckton, but realised he had left something there, so he got off at Duckchurch and went back on a train going the other way. The same happened to Toby, who set off from Duckaster and turned back at Duckchurch, since he had left something behind too. One of the journeys took 100 minutes, the other 140 minutes. How many minutes does a train take from Duckton to Duckaster?<br><i>Both of them took the first train back from Duckchurch. Two trains going in opposite directions never stop at Duckchurch at the same time. The trains travel at the same speed.</i></p>",
      },
    },
  },
  '6c3da3e3rb--diakcsemege-kesudio-kaloria': {
    answer: 8,
    content: {
      hu: {
        problemText: "<p>Egy csomag 500 kalóriatartalmú diákcsemegének háromféle összetevője van: 51 szem földimogyoró, 33 szem mazsola és 16 darab kesudió. Hány kalóriát tartalmaz egy szem kesudió, ha egy szem kesudióban pontosan ugyanannyi kalória van, mint egy szem földimogyoróban és egy szem mazsolában összesen?<br><i>Az azonos típusú összetevőkből minden szem kalóriatartalma azonos pozitív egész szám.</i></p>",
      },
      en: {
        problemText: "<p>A 500-calorie packet of trail mix has three ingredients: 51 peanuts, 33 raisins and 16 cashews. How many calories does one cashew contain, if a cashew contains exactly as many calories as a peanut and a raisin together?<br><i>Every piece of the same ingredient contains the same number of calories, a positive integer.</i></p>",
      },
    },
  },
  'pvv1pr8azo--kameleonok-faagon-37-szin': {
    answer: 82,
    content: {
      hu: {
        problemText: "<p>100 kaméleon ül sorban egy hosszú faágon, mindegyikük az ág két vége közül az egyik fele néz, és csak az arca előtt álló társát látja. Kezdetben minden kaméleonnak van egy színe, de valahányszor egy madár átrepül a fa felett, a kaméleonok mindegyike felveszi annak a kaméleonnak a színét, akit a madár érkezése előtt nézett. Miután 100 madár átrepült az ág felett, a 100 kaméleon összesen 37 színben pompázott. Legfeljebb hány kaméleon néz jobbra?<br><i>Ha az ág valamely végén olyan kaméleon ül, aki nem lát senkit, akkor az ő színe természetesen nem változik.</i></p>",
      },
      en: {
        problemText: "<p>100 chameleons sit in a row on a long branch, each facing one of the two ends of the branch, and each sees only the chameleon right in front of it. At first every chameleon has a colour, but every time a bird flies over the tree, each chameleon takes on the colour of the chameleon it was looking at before the bird came. After 100 birds have flown over the branch, the 100 chameleons show 37 colours in total. At most how many chameleons are facing right?<br><i>If a chameleon at one end of the branch sees no one, its colour naturally does not change.</i></p>",
      },
    },
  },
  'fbkavctnn5--haz-felosztasa-lakasokra': {
    answer: 96,
    content: {
      hu: {
        problemText: "<p>Egy ház alaprajza egy \\(2 \\times 9\\)-es téglalap, ahol a négyzetek egy-egy szobát jelentenek. A téglalap egyik oldalán van a folyosó. A házat 2 és 3 szobás lakásokra szeretnék felosztani. A lakások szobáinak összefüggőnek kell lennie, és minden lakásból ki kell tudnunk jutni a folyosóra. Hányféle különböző felosztás lehetséges?<br><i>Az alábbi ábra egy lehetséges felosztását mutatja a szobáknak. Két felosztás különböző, ha van két szomszédos szoba, amik az egyik felosztásban egy lakáshoz tartoznak, a másikban pedig nem.</i></p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/15d/lakasok.svg',
      },
      en: {
        problemText: "<p>The floor plan of a house is a \\(2 \\times 9\\) rectangle, where each square is a room. The corridor runs along one side of the rectangle. The house is to be divided into flats of 2 and 3 rooms. The rooms of a flat must be connected, and every flat must have a way out to the corridor. How many different divisions are possible?<br><i>The figure below shows one possible division of the rooms. Two divisions are different if there are two neighbouring rooms that belong to the same flat in one division but not in the other.</i></p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/15d/lakasok_en.svg',
      },
    },
  },
  'r4umhfb00r--pokhalo-vastag-utvonal': {
    answer: 72,
    content: {
      hu: {
        problemText: "<p>Hány centiméter a vastaggal jelölt útvonal hossza, ha az út végére 12 centiméterre távolodott el a pókháló közepéről a pók?<br><i>Az ábrán minden háromszög szabályos.</i></p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/15d/pokhalo.svg',
      },
      en: {
        problemText: "<p>How many centimetres long is the path drawn in bold, if by the end of it the spider has got 12 centimetres away from the centre of the web?<br><i>Every triangle in the figure is equilateral.</i></p>",
      },
    },
  },
  '5gzn0fq3zd--esofelho-hazaindulas-biciklivel': {
    answer: 20,
    content: {
      hu: {
        problemText: "<p>Esőfalva, Felhőszállás és Viharháza \\(3\\) falu egy egyenes mentén, ebben a sorrendben. Felhőszállás Esőfalvától és Viharházától is \\(10\\) kilométerre van. Anna Esőfalván lakik, de meglátogatta barátnőjét Felhőszálláson. Éppen társasoztak, mikor Anna megnézte az időjárás-előrejelzést, és azt látta, hogy Viharházára épp akkor ért oda egy esőfelhő, ami \\(20\\) km/h-val közelít Felhőszállás és Esőfalva felé. Hány perce van Annának hazaindulni, ha \\(15\\) km/h-val tud biciklizni, és még az eső előtt haza szeretne érni?</p>",
      },
      en: {
        problemText: "<p>Rainville, Cloudford and Stormland are \\(3\\) villages along a straight line, in this order. Cloudford is \\(10\\) kilometres from both Rainville and Stormland. Ann lives in Rainville, but she is visiting a friend in Cloudford. They were playing a board game when Ann checked the weather forecast, and saw that a rain cloud had just reached Stormland, moving towards Cloudford and Rainville at \\(20\\) km/h. How many minutes does Ann have to set off for home, if she can cycle at \\(15\\) km/h and wants to get home before the rain?</p>",
      },
    },
  },
  'dq4ibajf25--regeny-oldalszamai-harom-szinnel': {
    answer: 1429,
    content: {
      hu: {
        problemText: "<p>Anettnek van egy 1000 oldalas regénye, amit a nyári szünetben olvas el. Anett az alábbi elfoglaltságot találja ki: miután elolvasott egy oldalt, az oldal számát bekarikázza</p><ul><li>pirossal, ha 7-tel osztható,</li><li>sárgával, ha tartalmaz 7-es számjegyet,</li><li>zölddel, ha 11-gyel osztható,</li><li>kékkel, ha tartalmaz 1-es számjegyet.</li></ul><p>Ha több is teljesül a négy feltétel közül, akkor az összes megfelelő színnel bekarikázza a számot. Miután Anett elolvasta a könyvet, Andris felnyitotta valahol, és azt látta, hogy mindkét oldal sorszáma 3-3 színnel van bekarikázva. Mennyi ezen két oldalszám összege?<br><i>A könyvet kinyitva mindig bal oldalon találhatóak a páros, jobb oldalon a páratlan oldalszámok.</i></p>",
      },
      en: {
        problemText: "<p>Anett has a 1000-page novel to read over the summer holidays. She comes up with the following pastime: after reading a page, she circles the page number</p><ul><li>in red if it is divisible by 7,</li><li>in yellow if it contains a digit 7,</li><li>in green if it is divisible by 11,</li><li>in blue if it contains a digit 1.</li></ul><p>If more than one of the four conditions holds, she circles the number in every matching colour. After Anett had finished the book, Andris opened it somewhere and saw that both page numbers were circled in 3 colours each. What is the sum of these two page numbers?<br><i>When the book is open, the even page numbers are always on the left and the odd ones on the right.</i></p>",
      },
    },
  },
  'zyw3urv0bh--keksz-virag-forgatassal': {
    answer: 945,
    content: {
      hu: {
        problemText: "<p>Van három nagy doboz kekszünk: egy csokis, egy mézes és egy epres ízesítésű, mindegyik doboz 20 darab kekszet tartalmaz. Kiveszünk belőlük összesen 8 darabot, és virágalakba rendezzük őket: egyet középre rakunk, a többit pedig köré körben. Hányféle virágot kaphatunk így, ha a forgatással egymásba vihetőeket nem tekintjük különbözőnek?</p>",
      },
      en: {
        problemText: "<p>We have three large boxes of biscuits: one chocolate, one honey and one strawberry flavoured, each containing 20 biscuits. We take out 8 biscuits in total and arrange them in the shape of a flower: one in the middle and the rest in a circle around it. How many different flowers can we get this way, if flowers that can be rotated into each other are not considered different?</p>",
      },
    },
  },
  '1u7q25ic91--harminchar-perc-masodperc': {
    answer: 2022,
    content: {
      hu: {
        problemText: "<p>Harminchárom perc, harminchárom másodperc és még háromszor három másodperc az összesen hány másodperc?</p>",
      },
      en: {
        problemText: "<p>Thirty-three minutes, thirty-three seconds and three times three seconds more: how many seconds is that in total?</p>",
      },
    },
  },
  'warnw4nby7--kozepkoru-primek-osszege': {
    answer: 7,
    content: {
      hu: {
        problemText: "<p>Egy prímszámot <i>középkorúnak</i> nevezünk, ha a nála 4-gyel kisebb és a nála 4-gyel nagyobb szám is prímszám. Mi a 60-nál kisebb középkorú prímek összege?</p>",
      },
      en: {
        problemText: "<p>A prime number is called <i>middle-aged</i> if the numbers 4 less and 4 greater than it are also primes. What is the sum of the middle-aged primes less than 60?</p>",
      },
    },
  },
  'kgn49iu344--szabalyos-tizenketszog-ket-atlo': {
    answer: 15,
    content: {
      hu: {
        problemText: "<p>Az ábrán egy szabályos tizenkétszög látható, melynek be van húzva két átlója. Hány fokos a kérdőjellel jelölt szög?</p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/15d/tizenketszog.svg',
      },
      en: {
        problemText: "<p>The figure shows a regular 12-gon with two of its diagonals drawn. How many degrees is the angle marked with a question mark?</p>",
      },
    },
  },
  '5dwyupwdj8--csaba-nem-mehet-falhoz': {
    answer: 3,
    content: {
      hu: {
        problemText: "<p>Csaba egy \\(15~\\mathrm{m} \\times 15~\\mathrm{m}\\)-es négyzet alakú terem közepén áll egy olyan munkahelyen, ahol mindenki gondosan betartja azt a járványügyi előírást, hogy semelyik két ember sem mehet \\(1{,}5~\\mathrm{m}\\)-nél közelebb egymáshoz. Legkevesebb hányan vannak még Csabán kívül a teremben, ha Csaba nem tud egyik falhoz sem eljutni anélkül, hogy a többiek megmozdulnának?<br><i>Az embereket pontszerűnek tekintjük.</i></p>",
      },
      en: {
        problemText: "<p>Csaba stands in the middle of a \\(15~\\mathrm{m} \\times 15~\\mathrm{m}\\) square room at a workplace where everyone strictly keeps to the rule that no two people may come closer than \\(1.5~\\mathrm{m}\\) to each other. At least how many people other than Csaba are in the room, if Csaba cannot reach any of the walls without the others moving?<br><i>People are considered to be points.</i></p>",
      },
    },
  },
  '0iaf1edkhp--kacsanyelv-negybetus-szavak': {
    answer: 21,
    content: {
      hu: {
        problemText: "<p>A kacsanyelvben csak <b>h</b>, <b>á</b> és <b>p</b> betűket használnak. A kacsanyelvben nincs olyan szó, melyben két mássalhangzó szerepel egymás után, mert azokat a kacsák nem tudják kiejteni. Azonban a négybetűs szavak közül az összes többi szónak van értelme a kacsanyelvben. Hány értelmes négybetűs szó van a kacsanyelvben?<br><i>Az <b>á</b> betű magánhangzónak, a <b>h</b> és <b>p</b> mássalhangzónak számít a kacsanyelvben is.</i></p>",
      },
      en: {
        problemText: "<p>In duck language only the letters <b>q</b>, <b>a</b> and <b>k</b> are used. There is no word in duck language with two consonants one after the other, because ducks cannot pronounce them. However, every other four-letter word has a meaning in duck language. How many meaningful four-letter words are there in duck language?<br><i>In duck language, too, <b>a</b> is a vowel, and <b>q</b> and <b>k</b> are consonants.</i></p>",
      },
    },
  },
  'tquhcr4ltb--kacsapapa-tippje-fiu-kiskacsak': {
    answer: 23,
    content: {
      hu: {
        problemText: "<p>Kacsamama idén 50 tojást tojt, Kacsapapa pedig megtippelte, hogy ebből hány darab lesz fiú kiskacsa és hány darab lány. Miután kikelt az 50 kiskacsa, kiderült, hogy 10%-kal kevesebb lány kiskacsa, és 15%-kal több fiú kiskacsa kelt ki, mint Kacsapapa eredetileg tippelte. Hány fiú kiskacsa kelt ki?<br><i>Kacsapapának a fiú és lány kacsákra adott tippjeinek összege 50.</i></p>",
      },
      en: {
        problemText: "<p>Mummy Duck laid 50 eggs this year, and Daddy Duck guessed how many of them would be boy ducklings and how many girls. After the 50 ducklings had hatched, it turned out that 10% fewer girl ducklings and 15% more boy ducklings hatched than Daddy Duck had guessed. How many boy ducklings hatched?<br><i>Daddy Duck’s guesses for the boys and the girls add up to 50.</i></p>",
      },
    },
  },
  'asr5zflipl--kartal-evszam-mondata': {
    answer: 180,
    content: {
      hu: {
        problemText: "<p>Kartal minden év elején felírja egy mondatban, hogy az adott évszámban melyik számjegy hányszor szerepel. Tavaly (2021-ben) például azt írta fel, hogy</p><p style=\\\"text-align: center\\\"><i>Az idei évszámban 2 darab 2-es, 1 darab 1-es és 1 darab 0-s van.</i></p><p>Idén (2022-ben) Kartal mondata így hangzik:</p><p style=\\\"text-align: center\\\"><i>Az idei évszámban 3 darab 2-es és 1 darab 0-s van.</i></p><p>Kartalnak feltűnt, hogy az ebben a mondatban szereplő négy számjegy mind különböző. Legközelebb hány év múlva lesz újra olyan a mondat, hogy a benne szereplő számjegyek mind különbözők?</p>",
      },
      en: {
        problemText: "<p>At the beginning of every year Kartal writes a sentence saying how many times each digit occurs in the year’s number. Last year (in 2021), for example, he wrote</p><p style=\\\"text-align: center\\\"><i>This year’s number has 2 digits 2, 1 digit 1 and 1 digit 0.</i></p><p>This year (in 2022), Kartal’s sentence is:</p><p style=\\\"text-align: center\\\"><i>This year’s number has 3 digits 2 and 1 digit 0.</i></p><p>Kartal noticed that the four digits in this sentence are all different. In how many years’ time will the sentence next have all of its digits different?</p>",
      },
    },
  },
  'bsvo1xd0ck--szinkronuszo-kacsak-hattyu-birak': {
    answer: 13,
    content: {
      hu: {
        problemText: "<p>A vízimadarak olimpiáján 7 kacsa szinkronúszó gyakorlatot mutat be. Közülük hatan egy 1 m oldalú szabályos hatszög hat csúcsában helyezkednek el, a hetedik pedig a hatszög középpontjában (lásd ábra). A versenybíró hattyúk a vízszint felett 3 m magasságból nézik a gyakorlatot. Hogy mindegyikük jól tudja értékelni a mutatvány összhangját, úgy szeretnének elhelyezkedni, hogy minden hattyúhoz legyen legalább három kacsa, akik azonos távolságra vannak tőle. Legfeljebb hány hattyú bíró lehet?</p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/15d/szinkronuszas.svg',
      },
      en: {
        problemText: "<p>At the water bird Olympics, 7 ducks perform a synchronised swimming routine. Six of them are at the six vertices of a regular hexagon of side 1 m, and the seventh is at the centre of the hexagon (see the figure). The swan judges watch the routine from 3 m above the water. So that each of them can judge the harmony of the routine well, they want to position themselves so that for every swan there are at least three ducks at equal distance from it. At most how many swan judges can there be?</p>",
      },
    },
  },
  'l882tm3mt0--kacsatanoda-ket-ajtosor': {
    answer: 72,
    content: {
      hu: {
        problemText: "<p>Dürer kacsatanodájába az ábrán látható módon két ajtósor vezet; mindkét sor három ajtóból áll. Dodó kacsa úgy szeretne bemenni az utcáról a tanodába, hogy mind a hat ajtót pontosan egyszer használja. (Az útja során újra kimehet az utcára, illetve a tanodából is kijöhet, csak az számít, hogy az útja végén a tanodába érkezzen.) Hányféleképpen teheti ezt meg?<br><i>Két útvonalat különbözőnek tekintünk, ha az ajtókat nem ugyanabban a sorrendben járja végig Dodó.</i></p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/15d/kacsatanoda_2.svg',
      },
      en: {
        problemText: "<p>Two rows of doors lead into Dürer’s duck school, as shown in the figure; both rows consist of three doors. Dodo duck wants to go from the street into the school using each of the six doors exactly once. (On the way she may go back out to the street, or come out of the school, as long as she ends up in the school.) In how many ways can she do this?<br><i>Two routes are different if Dodo goes through the doors in a different order.</i></p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/15d/kacsatanoda_2_en.svg',
      },
    },
  },
  'gkmg2veme5--koncentrikus-korgyuruk-egesz-sugar': {
    answer: 8,
    content: {
      hu: {
        problemText: "<p>Benedek koncentrikus köröket rajzol az alábbi módon. Az első kör, amit felrajzol, 1 sugarú. Ezután rajzol egy 2. kört úgy, hogy az 1. és 2. körök közötti körgyűrű területe kétszerese legyen az 1. kör területének. Majd rajzol egy 3. kört úgy, hogy a 2. és 3. körök közötti körgyűrű területe háromszorosa legyen az 1. kör területének. És így tovább (lásd ábra). Melyik az a legkisebb \\(n\\), melyre az \\(n\\)-edik kör sugara 1-nél nagyobb egész szám lesz?</p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/15d/korgyuruk.svg',
      },
      en: {
        problemText: "<p>Benedek draws concentric circles as follows. The first circle he draws has radius 1. Then he draws a 2nd circle so that the area of the ring between the 1st and 2nd circles is twice the area of the 1st circle. Then he draws a 3rd circle so that the area of the ring between the 2nd and 3rd circles is three times the area of the 1st circle. And so on (see the figure). What is the smallest \\(n\\) for which the radius of the \\(n\\)th circle is an integer greater than 1?</p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/15d/korgyuruk_en.svg',
      },
    },
  },
  'pyd61nbki8--kacsalabon-forgo-palotak': {
    answer: 525,
    content: {
      hu: {
        problemText: "<p>Három kacsalábon forgó palota egyenletesen forog; az első 30, a második 50, a harmadik pedig 70 nap alatt fordul körbe. Ma délben mindhárom palota északra néz. Legközelebb hány nap múlva néznek mind egyszerre délre?</p>",
      },
      en: {
        problemText: "<p>Three palaces, each turning on a duck’s leg, rotate at a steady rate: the first makes a full turn in 30 days, the second in 50 and the third in 70. Today at noon all three palaces face north. In how many days will they next all face south at the same time?</p>",
      },
    },
  },
  '45nt20jff8--haromszog-szoge-masik-ketto-osszege': {
    answer: 42,
    content: {
      hu: {
        problemText: "<p>Egy háromszög egyik szöge ugyanakkora, mint a másik kettő összege, valamint a leghosszabb oldal hosszának négyzete \\(168~\\mathrm{cm}^2\\)-rel kisebb a két rövidebb oldal összegének a négyzeténél. Hány \\(\\mathrm{cm}^2\\) a háromszög területe?</p>",
      },
      en: {
        problemText: "<p>One angle of a triangle is equal to the sum of the other two, and the square of the length of the longest side is \\(168~\\mathrm{cm}^2\\) less than the square of the sum of the two shorter sides. How many \\(\\mathrm{cm}^2\\) is the area of the triangle?</p>",
      },
    },
  },
  'qjc7nnpgkq--focibajnoksag-hatodik-csapat': {
    answer: 4,
    content: {
      hu: {
        problemText: "<p>Egy focibajnokságban 6 csapat vett részt, és mindegyik csapat mindegyik másikkal pontosan egyszer játszott. Minden győzelemért 3 pont, minden döntetlenért 1 pont és minden vereségért 0 pont járt. Ha a csapatok közül ötnek a végső pontszámai 13, 11, 8, 5 és 0, akkor mennyi lett a hatodik csapat pontszáma?</p>",
      },
      en: {
        problemText: "<p>6 teams took part in a football championship, and every team played every other team exactly once. A win was worth 3 points, a draw 1 point and a loss 0 points. If the final scores of five of the teams were 13, 11, 8, 5 and 0, what was the score of the sixth team?</p>",
      },
    },
  },
  'z7e1gi3u06--tablazat-szomszedos-szamok': {
    answer: 46,
    content: {
      hu: {
        problemText: "<p>Írjatok néhány pozitív egész számot az alábbi táblázatba úgy, hogy:</p><ul><li>minden szám pontosan annyi legyen, mint ahány vele oldalszomszédos mezőben szerepel szám,</li><li>semelyik két oldalszomszédos mezőben nem szerepel azonos szám (oldalszomszédos üres mezők lehetnek).</li></ul><p>Mennyi az ezeknek a feltételeknek megfelelő táblázatban a számok összege?<br><i>Minden mezőben legfeljebb 1 szám szerepelhet.</i></p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/15d/infection_vegleges.png',
      },
      en: {
        problemText: "<p>Write some positive integers in the table below so that</p><ul><li>every number is equal to the number of edge-adjacent squares that contain a number,</li><li>no two edge-adjacent squares contain the same number (edge-adjacent squares may both be empty).</li></ul><p>What is the sum of the numbers in a table meeting these conditions?<br><i>Every square may contain at most 1 number.</i></p>",
      },
    },
  },
  'pzjp9uzlmj--kacsahajtogatas-hajtasvonalak': {
    answer: 24,
    content: {
      hu: {
        problemText: "<p>Csongi megtanította Benedeket, hogyan kell kacsát hajtogatni 8 lépésben egy \\(24~\\mathrm{cm}\\times 24~\\mathrm{cm}\\)-es papírból. Az ábrákon látható szaggatott egyenes mentén kell a papír egyik felét a másikra hajtani, a nyíl irányában. Miután Benedek meghajtogatta a kacsát, visszacsinált minden lépést, és az így kapott négyzet alakú papírján hajtásvonalakat talált. A lap egyik oldalán kék ceruzával berajzolta azokat a hajtásokat, amik Benedek felé nyíltak, és pirossal azokat, amik az asztal felé nyíltak. Hány cm a különbség a kék vonalak összhossza és a piros vonalak összhossza között?</p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/15d/kacsahajtogatas_uj.png',
      },
      en: {
        problemText: "<p>Csongi taught Benedek how to fold a duck in 8 steps from a \\(24~\\mathrm{cm}\\times 24~\\mathrm{cm}\\) sheet of paper. One part of the paper is to be folded onto the other along the dashed line in the figures, in the direction of the arrow. After Benedek had folded the duck, he undid every step and found crease lines on the square sheet. On one side of the sheet he drew in blue pencil the folds that opened towards him, and in red those that opened towards the table. How many cm is the difference between the total length of the blue lines and that of the red lines?</p>",
      },
    },
  },
  't9vq6mp62b--albrecht-harom-kedvenc-szama': {
    answer: 1018,
    content: {
      hu: {
        problemText: "<p>Albrecht három kedvenc számának a szorzata 2022, és ha mindhárom számhoz hozzáadunk egyet, akkor a szorzatuk 1514 lesz. Mennyi a három szám négyzeteinek összege, ha a három szám összege 0?</p>",
      },
      en: {
        problemText: "<p>The product of Albrecht’s three favourite numbers is 2022, and if we add one to each of them, their product becomes 1514. What is the sum of the squares of the three numbers, if their sum is 0?</p>",
      },
    },
  },
  'of7efibshs--szamjegysorozat-1111222334': {
    answer: 12,
    content: {
      hu: {
        problemText: "<p>Hány olyan tízjegyű számjegysorozat van, ami 1 db 4-es, 2 db 3-as, 3 db 2-es és 4 db 1-es számjegyből áll, továbbá bármely két 1-es között van egy 2-es, bármely két 2-es között van egy 3-as, és a két 3-as között van egy 4-es?</p>",
      },
      en: {
        problemText: "<p>How many ten-digit sequences of digits are there that consist of one 4, two 3s, three 2s and four 1s, and in which there is a 2 between any two 1s, a 3 between any two 2s, and a 4 between the two 3s?</p>",
      },
    },
  },
  'b8njg0zsnb--reszletosszeg-2022': {
    answer: 1490,
    content: {
      hu: {
        problemText: "<p>Egy pozitív egész szám <i>részleteinek</i> nevezzük a néhány (egy vagy több) egymás utáni számjegy összeolvasásával kapható számokat. Egy szám részletösszegét úgy kapjuk, hogy a benne előforduló összes részletet összeadjuk, beleértve magát a számot is. Például a \\(2022\\) részletösszege \\(2022+202+022+20+02+22+2+0+2+2=2296\\). Van egy másik négyjegyű szám is, aminek ugyanennyi a részletösszege. Melyik ez?<br><i>Mint a példában is látható: ha egy részlet többször is előfordul a számban, akkor az összegbe minden egyes előfordulása beleszámít, továbbá a 0-val kezdődő részletek is számítanak (a \\(022\\) például \\(22\\)-t ér).</i></p>",
      },
      en: {
        problemText: "<p>The <i>fragments</i> of a positive integer are the numbers obtained by reading some (one or more) consecutive digits of it. The fragment sum of a number is the sum of all of its fragments, the number itself included. For example, the fragment sum of \\(2022\\) is \\(2022+202+022+20+02+22+2+0+2+2=2296\\). There is another four-digit number with the same fragment sum. Which is it?<br><i>As the example shows, a fragment that occurs more than once counts in the sum at each occurrence, and fragments starting with 0 count too (\\(022\\), for example, is worth \\(22\\)).</i></p>",
      },
    },
  },
  '3092yy282o--kacsatanoda-harom-ajtosor': {
    answer: 864,
    content: {
      hu: {
        problemText: "<p>Dürer kacsatanodájába az ábrán látható módon három ajtósor vezet; minden sor három ajtóból áll. Dodó kacsa úgy szeretne bemenni az utcáról a tanodába, hogy mind a kilenc ajtót pontosan egyszer használja. (Az útja során újra kimehet az utcára, illetve a tanodából is kijöhet, csak az számít, hogy az útja végén a tanodába érkezzen.) Hányféleképpen teheti ezt meg?<br><i>Két útvonalat különbözőnek tekintünk, ha az ajtókat nem ugyanabban a sorrendben járja végig Dodó.</i></p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/15d/kacsatanoda_3.svg',
      },
      en: {
        problemText: "<p>Three rows of doors lead into Dürer’s duck school, as shown in the figure; each row consists of three doors. Dodo duck wants to go from the street into the school using each of the nine doors exactly once. (On the way she may go back out to the street, or come out of the school, as long as she ends up in the school.) In how many ways can she do this?<br><i>Two routes are different if Dodo goes through the doors in a different order.</i></p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/15d/kacsatanoda_3_en.svg',
      },
    },
  },
  'maot16k0sj--kacs-aladar-utca-hazszamai': {
    answer: 113,
    content: {
      hu: {
        problemText: "<p>A Kacs Aladár utcában csak az út egyik oldalán találhatóak házak, így az utcán sétálva csak páratlan házszámokat olvashatunk. Az utca páratlan sok telekből áll. A középső három telek Dagobert bácsié, így a három telket elfoglaló villájára a lehetséges három házszám közül csak a legkisebbet rakatta ki. A többi ház számozása hagyományos, és a számozás az 1-estől kezdődik. Mennyi a legnagyobb házszám az utcában, ha a kiírt házszámok összege 3133?</p>",
      },
      en: {
        problemText: "<p>In Kacs Aladár Street there are houses on one side of the road only, so walking along the street one sees only odd house numbers. The street consists of an odd number of plots. The middle three plots belong to Scrooge McDuck, so on his villa, which takes up the three plots, he put up only the smallest of the three possible house numbers. The other houses are numbered in the usual way, starting from 1. What is the largest house number in the street, if the house numbers put up add up to 3133?</p>",
      },
    },
  },
  '2mlembocvi--derekszogu-haromszog-legkisebb-kerulet': {
    answer: 252,
    content: {
      hu: {
        problemText: "<p>Egy derékszögű háromszög minden oldala cm-ben mérve egész szám, és az átfogó és az egyik befogó hosszának különbsége \\(75~\\mathrm{cm}\\). Legalább hány cm a háromszög kerülete?</p>",
      },
      en: {
        problemText: "<p>Every side of a right-angled triangle is a whole number of centimetres, and the hypotenuse is \\(75~\\mathrm{cm}\\) longer than one of the legs. At least how many cm is the perimeter of the triangle?</p>",
      },
    },
  },
  'js0svr666y--legtobb-kozos-oszto-szorzat': {
    answer: 6912,
    content: {
      hu: {
        problemText: "<p>A pozitív egészekből álló \\((a,b)\\) számpárra teljesül, hogy \\(a\\) és \\(b\\) egyike sem osztja a másikat, mindkét szám legfeljebb 100, és az ezen feltételeket teljesítő számpárok közül a lehető legtöbb közös osztójuk van. Ekkor legfeljebb mennyi \\(a\\cdot b\\) értéke?</p>",
      },
      en: {
        problemText: "<p>The pair \\((a,b)\\) of positive integers is such that neither of \\(a\\) and \\(b\\) divides the other, both numbers are at most 100, and of all the pairs meeting these conditions, they have the most common divisors. What is the largest possible value of \\(a\\cdot b\\)?</p>",
      },
    },
  },
  '9bdqwj57um--doofy-mandarin-cikkelyek': {
    answer: 41,
    content: {
      hu: {
        problemText: "<p>Doofy kacsa mandarinokat vesz a boltban. Mindegyik mandarin ugyanakkora tömegű, és 9, 10, 11, 12 vagy 13 egyenlő tömegű cikkelyre van felosztva, ám a cikkelyek száma megpucolás előtt nem látszik. Legalább hány mandarint kell megvennie Doofy kacsának, hogy biztosan meg tudjon enni pontosan egy mandarinnyi mandarint úgy, hogy csak teljes cikkelyeket eszik, és mindegyik cikkely különböző mandarinból legyen?<br><i>Doofy kacsa csak otthon pucolja meg a megvett mandarinokat.</i></p>",
      },
      en: {
        problemText: "<p>Doofy duck buys tangerines in the shop. Every tangerine weighs the same, and is divided into 9, 10, 11, 12 or 13 segments of equal weight, but the number of segments cannot be seen before peeling. At least how many tangerines does Doofy duck need to buy to be sure to be able to eat exactly one tangerine’s worth, eating whole segments only, each from a different tangerine?<br><i>Doofy duck peels the tangerines only at home.</i></p>",
      },
    },
  },
  'zpun4bg3yc--haromszogracs-lefedese-haromszogekkel': {
    answer: 5,
    content: {
      hu: {
        problemText: "<p>Legkevesebb hány szabályos háromszöggel fedhetőek le az alábbi ábra vonalai? (A háromszögeknek csak a kerületét használjuk a fedéshez, és nem muszáj a teljes kerületüknek az ábrára illeszkednie.)</p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/15d/haromszogracs_fedes.svg',
      },
      en: {
        problemText: "<p>At least how many equilateral triangles are needed to cover the lines of the figure below? (Only the perimeters of the triangles are used for the covering, and their whole perimeter need not lie on the figure.)</p>",
      },
    },
  },
  'yr1k5s290l--teglalap-szogfelezoi-es-atloi': {
    answer: 7,
    content: {
      hu: {
        problemText: "<p>Az \\(ABCD\\) téglalapban az \\(AC\\) átlót a \\(B\\)-ből induló szögfelező \\(B'\\)-ben, a \\(D\\)-ből induló szögfelező \\(D'\\)-ben, míg a \\(BD\\) átlót az \\(A\\)-ból induló szögfelező \\(A'\\)-ben, a \\(C\\)-ből induló szögfelező \\(C'\\)-ben metszi. Az \\(A'B'C'D'\\) négyszög területe az \\(ABCD\\) téglalap területének \\(\\frac{9}{16}\\)-a. Hányszor hosszabb az \\(ABCD\\) téglalap hosszabb oldala a rövidebb oldalánál?</p>",
      },
      en: {
        problemText: "<p>In rectangle \\(ABCD\\), diagonal \\(AC\\) meets the angle bisector from \\(B\\) at \\(B'\\) and the angle bisector from \\(D\\) at \\(D'\\), and diagonal \\(BD\\) meets the angle bisector from \\(A\\) at \\(A'\\) and the angle bisector from \\(C\\) at \\(C'\\). The area of quadrilateral \\(A'B'C'D'\\) is \\(\\frac{9}{16}\\) of the area of rectangle \\(ABCD\\). How many times longer is the longer side of rectangle \\(ABCD\\) than the shorter one?</p>",
      },
    },
  },
  '342jxcphdr--kacsatanoda-hat-ajtosor': {
    answer: 2992,
    content: {
      hu: {
        problemText: "<p>Dürer kacsatanodájába az ábrán látható módon hat ajtósor vezet; minden sor három ajtóból áll. Dodó kacsa úgy szeretne bemenni az utcáról a tanodába, hogy mind a 18 ajtót pontosan egyszer használja. (Az útja során újra kimehet az utcára, illetve a tanodából is kijöhet, csak az számít, hogy az útja végén a tanodába érkezzen.) Hányféleképpen teheti ezt meg? <b>Válaszként a lehetséges útvonalak számának utolsó 4 jegyét adjátok meg.</b><br><i>Két útvonalat különbözőnek tekintünk, ha az ajtókat nem ugyanabban a sorrendben járja végig Dodó.</i></p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/15d/kacsatanoda_6.svg',
      },
      en: {
        problemText: "<p>Six rows of doors lead into Dürer’s duck school, as shown in the figure; each row consists of three doors. Dodo duck wants to go from the street into the school using each of the 18 doors exactly once. (On the way she may go back out to the street, or come out of the school, as long as she ends up in the school.) In how many ways can she do this? <b>Give the last 4 digits of the number of possible routes as your answer.</b><br><i>Two routes are different if Dodo goes through the doors in a different order.</i></p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/15d/kacsatanoda_6_en.svg',
      },
    },
  },
  'a4fqiv7sk0--hatvan-helyett-osztoi': {
    answer: 5500,
    content: {
      hu: {
        problemText: "<p>Egy táblán a \\(60\\)-as szám szerepel. Minden lépésben Andris egyesével letörli a lépés elején a táblán lévő számokat, és mindegyiknek a helyére felírja az összes osztóját (beleértve önmagát is). 10 ilyen lépés után hányszor fog szerepelni az \\(1\\)-es szám a táblán?</p>",
      },
      en: {
        problemText: "<p>The number \\(60\\) is written on a board. In every step, Andris rubs out the numbers on the board at the start of the step one by one, and in place of each he writes all of its divisors (itself included). After 10 such steps, how many times will the number \\(1\\) appear on the board?</p>",
      },
    },
  },
  'tofzkfxiup--kor-negy-pontja-szogek-aranya': {
    answer: 33,
    content: {
      hu: {
        problemText: "<p>Egy \\(k\\) körön kijelöltünk négy pontot (\\(A\\), \\(B\\), \\(C\\), \\(D\\)) és berajzoltuk az őket páronként összekötő szakaszokat. A szögeket az ábrán látható módon jelöltük. Tudjuk, hogy \\(\\alpha_1:\\alpha_2=2:5\\), valamint \\(\\beta_1:\\beta_2=7:11\\) és \\(\\gamma_1:\\gamma_2=10:3\\). Ha \\(\\delta_1:\\delta_2=p:q\\), ahol \\(p\\) és \\(q\\) relatív prím pozitív egészek, akkor mennyi \\(p\\) értéke?</p>",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/15d/hurnegyszog.png',
      },
      en: {
        problemText: "<p>We marked four points (\\(A\\), \\(B\\), \\(C\\), \\(D\\)) on a circle \\(k\\) and drew the segments joining each pair of them. The angles are labelled as in the figure. We know that \\(\\alpha_1:\\alpha_2=2:5\\), \\(\\beta_1:\\beta_2=7:11\\) and \\(\\gamma_1:\\gamma_2=10:3\\). If \\(\\delta_1:\\delta_2=p:q\\), where \\(p\\) and \\(q\\) are coprime positive integers, what is \\(p\\)?</p>",
      },
    },
  },
  'mi8aj3u0hv--erinto-korok-egyenesen': {
    answer: 42,
    content: {
      hu: {
        problemText: "<p>Adott egy 10 sugarú \\(k_1\\) kör, mely kívülről érinti a 18 sugarú \\(k_2\\) kört. A \\(k_3\\) kör mindkét kört érinti, továbbá érinti a középpontjaik által meghatározott \\(e\\) egyenest. Legyen \\(k_4\\) az a (\\(k_1\\)-től különböző) kör, melynek középpontja illeszkedik az \\(e\\) egyenesre és kívülről érinti a \\(k_2\\) és \\(k_3\\) köröket. Hány egység a \\(k_4\\) kör sugara?</p>",
      },
      en: {
        problemText: "<p>Circle \\(k_1\\) of radius 10 touches circle \\(k_2\\) of radius 18 externally. Circle \\(k_3\\) touches both circles, and also the line \\(e\\) through their centres. Let \\(k_4\\) be the circle (other than \\(k_1\\)) whose centre lies on line \\(e\\) and which touches circles \\(k_2\\) and \\(k_3\\) externally. How many units is the radius of \\(k_4\\)?</p>",
      },
    },
  },
  'fec380j3jp--hatvanyok-osszege-35-maradek': {
    answer: 5,
    content: {
      hu: {
        problemText: "<p>Benedek írt egy programot, amely kiszámolta az alábbi összeget: \\(1^1+2^2+3^3+\\ldots +2021^{2021}\\). Mennyi az összeg \\(35\\)-tel való osztási maradéka?</p>",
      },
      en: {
        problemText: "<p>Benedek wrote a program that calculated the following sum: \\(1^1+2^2+3^3+\\ldots +2021^{2021}\\). What is the remainder of the sum when divided by \\(35\\)?</p>",
      },
    },
  },
  'x0cqqg98mz--hangya-bolyong-racson': {
    answer: 35,
    content: {
      hu: {
        problemText: "<p>Egy végtelen kockás füzet rácsvonalain sétál egy hangya. Az egyik rácspont pirossal van megjelölve, ez a kiindulópontja. Minden egyes alkalommal, amikor a hangya elér egy rácspontot, \\(\\frac13\\) eséllyel egyenesen előre, \\(\\frac13\\) eséllyel balra és \\(\\frac13\\) eséllyel jobbra halad tovább. Mekkora annak a valószínűsége, hogy a hangya a \\(3\\). kanyarodása után, de a \\(4\\). kanyarodásánál nem később visszaér a piros pontba?</p><p>Írjátok fel a keresett valószínűséget \\(\\frac{p}{q}\\) alakban, ahol \\(p\\) és \\(q\\) relatív prím pozitív egészek, és válaszként \\(p+q\\) értékét adjátok meg.<br><i>A hangya egyes lépései függetlenek egymástól.</i></p>",
      },
      en: {
        problemText: "<p>An ant walks along the grid lines of an infinite squared notebook. One grid point is marked in red: this is where it starts. Every time the ant reaches a grid point, it carries on straight ahead with probability \\(\\frac13\\), to the left with probability \\(\\frac13\\) and to the right with probability \\(\\frac13\\). What is the probability that the ant gets back to the red point after its \\(3\\)rd turn, but no later than its \\(4\\)th turn?</p><p>Write the probability as \\(\\frac{p}{q}\\), where \\(p\\) and \\(q\\) are coprime positive integers, and give \\(p+q\\) as your answer.<br><i>The ant’s steps are independent of each other.</i></p>",
      },
    },
  },
};
