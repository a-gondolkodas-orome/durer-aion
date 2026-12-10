import type { CompetitionBank, ProblemBank } from '../src/sources';

// Edition 16's final, relay only, as the relay practice site serves it: one
// competition per category, and the problems their relays use, each written
// once. Released, so the practice site may import it.
//
// The Hungarian is the relays' LaTeX source. Categories C to E+ are in English
// too, from the edition's English booklet, corrected against the Hungarian
// where the two disagree; it leaves the primary school categories out. Neither
// source has hints.
//
// The texts are LaTeX, as latex.js renders a task from its text alone.
//
// The Hermes map's city is labelled in each language, so it has an image per
// language. The digital addition's two pictures are stacked in one image.

export const competitions: CompetitionBank = {
  'hvaf8rh6lo--16-final-a': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: '0y9jvbv0gf--ot-gyerek-labdaert', points: 3 },
        { problemId: 'etsfou47xu--balint-csokitablaja', points: 3 },
        { problemId: 'rhbt7rztao--tarsasjatekok-tornya', points: 3 },
        { problemId: '9brhbcc0me--artemisz-harfaja', points: 3 },
        { problemId: 'fcpg5qfrmv--haromgomboc-fagyikehely', points: 4 },
        { problemId: 'o1p6t7wpf8--kalandor-iranyai-szaz-meter', points: 4 },
        { problemId: 'ol9duu8xfm--lilla-szuletesnapja-osszeg', points: 4 },
        { problemId: 'nfxkwzvvzz--tizszog-atloinak-hossza', points: 4 },
        { problemId: '1pvo80ob4i--osi-tabla-aranymezoi', points: 5 },
        { problemId: 'lyx9aj4q71--kristof-vonatutja', points: 5 },
        { problemId: 'ef6m31f4ze--hangya-harom-tiltott-mezo', points: 5 },
        { problemId: 'r1ql61g529--szabalyos-huszonnegyszog-ket-pontbol', points: 5 },
        { problemId: 'pye6egz49a--ramszesz-piramisa-felulrol', points: 6 },
        { problemId: 'jz8ndf9wz1--aron-digitalis-osszeadasa', points: 6 },
        { problemId: 'mvsxeoh7pi--dionuszosz-bodzaszorpje', points: 6 },
        { problemId: '592grilzed--bolha-kilenc-ugrasa', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 16, round: 'final', category: 'A' },
  },
  '36ecmlkqg5--16-final-b': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'etsfou47xu--balint-csokitablaja', points: 3 },
        { problemId: 'rhbt7rztao--tarsasjatekok-tornya', points: 3 },
        { problemId: '9brhbcc0me--artemisz-harfaja', points: 3 },
        { problemId: 'igmv0t108t--fagyikehely-karamell-vanilia-nelkul', points: 3 },
        { problemId: 'ol9duu8xfm--lilla-szuletesnapja-osszeg', points: 4 },
        { problemId: 'nfxkwzvvzz--tizszog-atloinak-hossza', points: 4 },
        { problemId: 'lyx9aj4q71--kristof-vonatutja', points: 4 },
        { problemId: 'ef6m31f4ze--hangya-harom-tiltott-mezo', points: 4 },
        { problemId: 'r1ql61g529--szabalyos-huszonnegyszog-ket-pontbol', points: 5 },
        { problemId: 'fsb5n96kz7--kalandor-iranyai-ketszaz-meter', points: 5 },
        { problemId: '6p5htr5k2y--negy-kor-metszespontjai', points: 5 },
        { problemId: 'pye6egz49a--ramszesz-piramisa-felulrol', points: 5 },
        { problemId: 'jz8ndf9wz1--aron-digitalis-osszeadasa', points: 6 },
        { problemId: 'mvsxeoh7pi--dionuszosz-bodzaszorpje', points: 6 },
        { problemId: '592grilzed--bolha-kilenc-ugrasa', points: 6 },
        { problemId: 'vehjvmtqpi--szogfelezo-negyvenketto-fok', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 16, round: 'final', category: 'B' },
  },
  '7l10nmr7fh--16-final-c': {
    languages: ['hu', 'en'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'swnpps0kg9--benedek-bence-egresei', points: 3 },
        { problemId: 'ipmz7p9uy3--dureres-polo-decemberben', points: 3 },
        { problemId: 'lm7jrg60po--ot-barat-magassagi-sorrend', points: 3 },
        { problemId: 'lx5brrnwyz--maja-istenek-tiltasai', points: 3 },
        { problemId: 'c334f3l0iy--hermesz-het-csodaja', points: 4 },
        { problemId: '64v07uoqyo--ketjegyu-szam-oszthato-szamjegyeivel', points: 4 },
        { problemId: 'zo9xz0xv0e--lilla-megrongalt-fenykepei', points: 4 },
        { problemId: 'ozynshzkwi--timi-datumai-nulla-egy-ketto', points: 4 },
        { problemId: '5362dgr8lj--konvex-negyszog-cd-oldala', points: 5 },
        { problemId: 'ffek5jtcg7--negyszer-negyes-tablazat-szurke-mezoi', points: 5 },
        { problemId: 'qe50g82slq--teglalap-atloja-kerulete', points: 5 },
        { problemId: 'kl2kaqrz33--benedek-paros-szamjegyei', points: 5 },
        { problemId: 'qkxbbr7c70--binaris-sudoku-atloi', points: 6 },
        { problemId: 'oyy0zgs7wu--goliat-racskore', points: 6 },
        { problemId: 'qyvjlpgcnv--anett-utoleri-andrist', points: 6 },
        { problemId: 'n4qno2i1qu--huszonegy-lada-negy-taroloba', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 16, round: 'final', category: 'C' },
  },
  '5hk4mnf71q--16-final-d': {
    languages: ['hu', 'en'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'swnpps0kg9--benedek-bence-egresei', points: 3 },
        { problemId: 'lx5brrnwyz--maja-istenek-tiltasai', points: 3 },
        { problemId: 'lm7jrg60po--ot-barat-magassagi-sorrend', points: 3 },
        { problemId: 'c5hzym9y1e--het-lada-negy-taroloba', points: 3 },
        { problemId: 'dywixaujs8--negyjegyu-szam-oszthato-szamjegyeivel', points: 4 },
        { problemId: '5362dgr8lj--konvex-negyszog-cd-oldala', points: 4 },
        { problemId: 'm0nx7tzmnl--eldorado-szuletesnap-szorzat', points: 4 },
        { problemId: 'ok6p9az0jh--thalesz-korok-p-q-tavolsaga', points: 4 },
        { problemId: 'u65mz9ybye--polisz-belvarosi-kepviseloi', points: 5 },
        { problemId: '4jfre6x4nb--teglalap-koreirt-kore-kerulete', points: 5 },
        { problemId: 'ffek5jtcg7--negyszer-negyes-tablazat-szurke-mezoi', points: 5 },
        { problemId: '8hh1dw6ejb--arkhimedesz-korei', points: 5 },
        { problemId: 'qkxbbr7c70--binaris-sudoku-atloi', points: 6 },
        { problemId: 'g0o69ww4op--mnemoszune-aranyszamai', points: 6 },
        { problemId: 's091987bsb--minosz-szigetenek-felosztasa', points: 6 },
        { problemId: '016wvzcgca--tizenketszog-pizza-hat-darab', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 16, round: 'final', category: 'D' },
  },
  '3up0nr9yhs--16-final-e': {
    languages: ['hu', 'en'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'aohm70uk1w--csenge-eszter-meggyei', points: 3 },
        { problemId: 'ozynshzkwi--timi-datumai-nulla-egy-ketto', points: 3 },
        { problemId: 'dywixaujs8--negyjegyu-szam-oszthato-szamjegyeivel', points: 3 },
        { problemId: 'rm7amveq3d--benedek-szamjegyei-osszesen', points: 3 },
        { problemId: 'ok6p9az0jh--thalesz-korok-p-q-tavolsaga', points: 4 },
        { problemId: 'm0nx7tzmnl--eldorado-szuletesnap-szorzat', points: 4 },
        { problemId: '4jfre6x4nb--teglalap-koreirt-kore-kerulete', points: 4 },
        { problemId: 'ffek5jtcg7--negyszer-negyes-tablazat-szurke-mezoi', points: 4 },
        { problemId: '8hh1dw6ejb--arkhimedesz-korei', points: 5 },
        { problemId: 'g0o69ww4op--mnemoszune-aranyszamai', points: 5 },
        { problemId: 'qkxbbr7c70--binaris-sudoku-atloi', points: 5 },
        { problemId: '0hkbgx22in--marvin-palacsintai', points: 5 },
        { problemId: 'sp7y1wkw1d--repulojaratok-zsakfaluk', points: 6 },
        { problemId: '9lthvjt13l--zeusz-villama', points: 6 },
        { problemId: '016wvzcgca--tizenketszog-pizza-hat-darab', points: 6 },
        { problemId: 't85e2ttycn--hangszorok-elosztok', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 16, round: 'final', category: 'E' },
  },
  'j9utkqc0ql--16-final-e-plus': {
    languages: ['hu', 'en'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'zzhcjeg6n4--moirak-eletkora', points: 3 },
        { problemId: '4jfre6x4nb--teglalap-koreirt-kore-kerulete', points: 3 },
        { problemId: 'v935bt7uz5--hapi-nilus-aradasa', points: 3 },
        { problemId: 'm0nx7tzmnl--eldorado-szuletesnap-szorzat', points: 3 },
        { problemId: 's091987bsb--minosz-szigetenek-felosztasa', points: 4 },
        { problemId: '8hh1dw6ejb--arkhimedesz-korei', points: 4 },
        { problemId: 'g0o69ww4op--mnemoszune-aranyszamai', points: 4 },
        { problemId: 'ffek5jtcg7--negyszer-negyes-tablazat-szurke-mezoi', points: 4 },
        { problemId: 'qkxbbr7c70--binaris-sudoku-atloi', points: 5 },
        { problemId: '0hkbgx22in--marvin-palacsintai', points: 5 },
        { problemId: 'sp7y1wkw1d--repulojaratok-zsakfaluk', points: 5 },
        { problemId: '9lthvjt13l--zeusz-villama', points: 5 },
        { problemId: '016wvzcgca--tizenketszog-pizza-hat-darab', points: 6 },
        { problemId: 't85e2ttycn--hangszorok-elosztok', points: 6 },
        { problemId: 'p9ziq7rtbb--p4-q4-legnagyobb-osztoja', points: 6 },
        { problemId: 's8dkimuaji--hatvanytorony-maradeka-2023', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 16, round: 'final', category: 'E+' },
  },
};

export const problems: ProblemBank = {
  '0y9jvbv0gf--ot-gyerek-labdaert': {
    answer: 10,
    content: {
      hu: {
        problemText: "Öt gyerek labdázik az udvaron, amikor a labdájuk átpattan a szomszéd ház kertjébe. Elhatározzák, hogy ketten mennek át érte, mert egyedül senki sem szeretne. Hányféleképpen választhatják ki maguk közül ezt a két gyereket?",
      },
    },
  },
  'etsfou47xu--balint-csokitablaja': {
    answer: 7,
    content: {
      hu: {
        problemText: "Bálint a születésnapjára kapott egy tábla csokit, amely \\(3 \\times 5\\) kockából áll. Elhatározza, hogy minden nap a meglévő csokinak megeszi valamelyik szélső sorát vagy szélső oszlopát. Legfeljebb hány nap fog tudni enni a csokiból?",
      },
    },
  },
  'rhbt7rztao--tarsasjatekok-tornya': {
    answer: 5,
    content: {
      hu: {
        problemText: "Anett meghívta 8 barátját egy társasjátékpartira. A partira egyesével érkeztek meg az emberek, és mindenki az érkezéskor lerakta az általa hozott társasokat vagy a padlóra, vagy valamelyik másik társasjáték tetejére. A nyolcadik vendég megérkezése után az ábrán látható módon álltak a társasok. Hányadikként érkezett meg Benedek a partira?\\\\\n\\textit{A nevek a társasokon azt jelölik, hogy ki hozta azt a játékot. A megérkezett emberek közé Anettet nem számoljuk bele.}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/16d/PMr5y8tEoOG8JN3I-dobozoknehez_kep.svg',
      },
    },
  },
  '9brhbcc0me--artemisz-harfaja': {
    answer: 3,
    content: {
      hu: {
        problemText: "Artemisz szeretné összehasonlítani a tárgyainak a tömegét. Azt vette észre, hogy egy hárfa tömege megegyezik egy íj és egy kalapács együttes tömegével. Ezenkívül arra is rájött, hogy hét kalapács tömege megegyezik egy hárfa és két íj tömegével. Hány kalapács tömegével egyezik meg egy hárfa tömege?\\\\\n\\textit{Az azonos típusú tárgyak tömege megegyezik.}",
      },
    },
  },
  'fcpg5qfrmv--haromgomboc-fagyikehely': {
    answer: 35,
    content: {
      hu: {
        problemText: "Egy fagyizóban ötféle fagyi kapható: vanília, karamell, tutti-frutti, rumosdió és kávé. Hányféleképpen lehet összeállítani egy három gombócból álló fagyikelyhet?\\\\\n\\textit{Két kehely akkor különböző, ha van olyan ízű fagyi, amiből az egyikben több van, mint a másikban. A fagyizóban a pisztácia kifogyott, csokoládé pedig nem is volt.}",
      },
    },
  },
  'o1p6t7wpf8--kalandor-iranyai-szaz-meter': {
    answer: 5,
    content: {
      hu: {
        problemText: "Egy kalandor egy törzs főnökétől azt az útbaigazítást kapja, hogy gyalogoljon el a híres Terebélyes Törzsfáig, majd menjen 100 métert \\textit{arewa} irányba, majd 100 métert \\textit{kudu} irányba, majd 50 métert \\textit{gabas} irányba, majd 50 métert \\textit{yamma} irányba, hogy megtalálja a boldogság elixírjét. Azt tudja, hogy az \\textit{arewa}, \\textit{kudu}, \\textit{gabas} és \\textit{yamma} valamilyen sorrendben az észak, dél, kelet és nyugat irányokat jelölik, de nem tudja, milyen sorrendben. A kalandor megtippeli, hogy melyik melyik, majd megteszi az utat. Hányféle helyre érkezhet?\\\\\n\\textit{A kalandor végig teljesen sík terepen mozog.}",
      },
    },
  },
  'ol9duu8xfm--lilla-szuletesnapja-osszeg': {
    answer: 3,
    content: {
      hu: {
        problemText: "Anita megkérdezte Lillát, hogy mikor van a születésnapja, mire Lilla azt felelte, hogy ezt nem árulja el, csak azt, hogy a születésnapjában mennyi a hónap és a nap sorszámának az összege. Ebből az összegből Anita már meg tudta határozni, hogy mikor van Lilla születésnapja. Hány olyan napja van az évnek, amely ezek alapján lehet Lilla születésnapja?\\\\\n\\textit{Például május 21-e esetén az \\(5+21=26\\)-ot, október 8-a esetén a \\(10+8=18\\)-at mondaná Lilla.}",
      },
    },
  },
  'nfxkwzvvzz--tizszog-atloinak-hossza': {
    answer: 4,
    content: {
      hu: {
        problemText: "Artemisz rajzolt egy szabályos tízszöget. Apollón berajzolta ennek a tízszögnek az összes átlóját. Hány különböző hosszúságú szakaszt rajzolt be Apollón az átlók megrajzolása közben?",
      },
    },
  },
  '1pvo80ob4i--osi-tabla-aranymezoi': {
    answer: 27,
    content: {
      hu: {
        problemText: "Az ábrán egy ősi tábla látható, melyen \\(5 \\times 5\\) mező található. A tábla néhány mezője aranyra volt festve, valamint a nem aranyra festett mezőkre rá volt írva, hogy a velük szomszédos mezők közül hány darab volt aranyra festve. Sajnos az évek során a tábláról lekopott a festék, valamint néhány szám is. Mennyi volt eredetileg a táblán szereplő számok összege?\\\\\n\\textit{Két mező akkor szomszédos, ha van közös élük vagy csúcsuk.}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/16d/OgVbh40yNWW3Cqlt-aknakereso_kep.svg',
      },
    },
  },
  'lyx9aj4q71--kristof-vonatutja': {
    answer: 46,
    content: {
      hu: {
        problemText: "Kristóf Görögországban vonatozik. Amikor felszállt a vonatra, a digitális óráján az óra és a perc megegyezett egymással, és amikor leszállt, akkor is megegyezett egymással ez a két szám. Hányféle lehetett Kristóf utazásának időtartama, ha tudjuk, hogy kevesebb mint 24 óráig, de legalább egy percig tartott?\\\\\n\\textit{Kristóf órája az időt 24 órás formátumban mutatja, pl. 00:00 vagy 18:18. Az időtartam kiszámításánál a fel- és leszállás időpontját perc pontossággal nézzük.}",
      },
    },
  },
  'ef6m31f4ze--hangya-harom-tiltott-mezo': {
    answer: 2,
    content: {
      hu: {
        problemText: "Egy hangya egy \\(5 \\times 5\\) mezőből álló táblázat bal alsó sarkából a jobb felsőbe akar eljutni úgy, hogy csak felfelé és jobbra léphet. Három mező ki van színezve, amire nem léphet a hangya. Legkevesebb hányféleképpen teheti meg az utat, ha tudjuk, hogy legalább egyféle útvonal létezik?\\\\\n\\textit{A bal alsó és jobb felső sarok nincs kiszínezve.}",
      },
    },
  },
  'r1ql61g529--szabalyos-huszonnegyszog-ket-pontbol': {
    answer: 23,
    content: {
      hu: {
        problemText: "Zsombor rajzolt két pontot a papírlapjára, majd odaadta a lapot Orsinak. Orsi szeretné kiegészíteni a rajzot egy szabályos 24-szöggé, amelynek csúcsai között szerepel a Zsombor által rajzolt két pont. Hányféleképpen teheti ezt meg Orsi?\\\\\n\\textit{A papír elég nagy ahhoz, hogy minden lehetséges sokszög ráférjen.}",
      },
    },
  },
  'pye6egz49a--ramszesz-piramisa-felulrol': {
    answer: 1105,
    content: {
      hu: {
        problemText: "Ramszesz fáraó építtetett alattvalóival egy piramist. A piramist \\(5\\) méter oldalhosszúságú kocka alakú kövekből építették. A kockák minden szinten négyzet alakban lettek lerakva úgy, hogy minden szinten eggyel több kőből állt a négyzet oldala, mint a felette lévő szinten. A piramis az ábrán látható módon nézett ki oldalról, mind a négy irányból. Hány olyan kő van, ami legalább részben látható felülnézetből, ha a piramis magassága 120 méter?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/16d/Rboep6qbYaSoQ4tu-piramis2_kep.svg',
      },
    },
  },
  'jz8ndf9wz1--aron-digitalis-osszeadasa': {
    answer: 239,
    content: {
      hu: {
        problemText: "Áron az iskolai táblán digitális számjegyeket használva összeadott két háromjegyű számot, eredményként egy újabb háromjegyű számot kapott. Az órák után a takarítónő letörölte a számolás egy részét a tábláról. Emiatt a következő reggel Áron már csak az ábrán felül látható részletét látta a számolásnak. Mennyi volt Áron két összeadott száma közül a kisebbik?\\\\\n\\textit{Az ábra alján látható, hogy a lehetséges digitális számjegyek pontosan hogyan néznek ki 0-tól 9-ig.}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/16d/s02cAPiijvp6ujdb-digitalisosszeadas_kep.svg',
      },
    },
  },
  'mvsxeoh7pi--dionuszosz-bodzaszorpje': {
    answer: 870,
    content: {
      hu: {
        problemText: "Dionüszosz szereti a bodzaszörpöt magában és hígítva is. Naponta azonban csak 1 decilitert képes meginni belőle (úgy, hogy ez az 1 dl szörp még tetszőleges mennyiségű vízzel hígítva lehet). A kedvenc 6 deciliteres üvegét teletöltötte tömény szörppel. Minden nap megiszik az üvegből annyi folyadékot, amennyit csak tud, majd felönti vízzel, hogy tele legyen, ezután alaposan elkeveri. Miután kiürült az üveg, már nem tölti újra. Összesen hány milliliter vizet ivott meg az üvegből Dionüszosz?",
      },
    },
  },
  '592grilzed--bolha-kilenc-ugrasa': {
    answer: 8,
    content: {
      hu: {
        problemText: "Egy bolha csücsül a számegyenes 0 pontjában. Az első lépésben a bolha egyet ugrik jobbra vagy balra, a második lépésben kettőt ugrik jobbra vagy balra, és így tovább, mindig ahányadik lépés jön, annyit ugrik jobbra vagy balra. Hányféleképpen juthat el 9 ugrással a 27-es számra?",
      },
    },
  },
  'igmv0t108t--fagyikehely-karamell-vanilia-nelkul': {
    answer: 30,
    content: {
      hu: {
        problemText: "Egy fagyizóban ötféle fagyi kapható: vanília, karamell, tutti-frutti, rumosdió és kávé. Hányféleképpen lehet összeállítani egy három gombócból álló fagyikelyhet, ha nem akarunk egyszerre karamell és vanília fagyit is kérni?\\\\\n\\textit{Két kehely akkor különböző, ha van olyan ízű fagyi, amiből az egyikben több van, mint a másikban. A fagyizóban a pisztácia kifogyott, csokoládé pedig nem is volt.}",
      },
    },
  },
  'fsb5n96kz7--kalandor-iranyai-ketszaz-meter': {
    answer: 16,
    content: {
      hu: {
        problemText: "Egy kalandor egy törzs főnökétől azt az útbaigazítást kapja, hogy gyalogoljon el a híres Terebélyes Törzsfáig, majd menjen 200 métert \\textit{arewa} irányba, majd 150 métert \\textit{kudu} irányba, majd 100 métert \\textit{gabas} irányba, majd 50 métert \\textit{yamma} irányba, hogy megtalálja a boldogság elixírjét. Azt tudja, hogy az \\textit{arewa}, \\textit{kudu}, \\textit{gabas} és \\textit{yamma} valamilyen sorrendben az észak, dél, kelet és nyugat irányokat jelölik, de nem tudja, milyen sorrendben. A kalandor megtippeli, hogy melyik melyik, majd megteszi az utat. Hányféle helyre érkezhet?\\\\\n\\textit{A kalandor végig teljesen sík terepen mozog.}",
      },
    },
  },
  '6p5htr5k2y--negy-kor-metszespontjai': {
    answer: 576,
    content: {
      hu: {
        problemText: "Adott négy kör, melyek mind \\(12\\) egység sugarúak, a középpontjaik egy négyzetet alkotnak, valamint mind áthaladnak az \\(X\\) ponton. A szomszédos középpontú körök \\(X\\)-en kívül is metszik egymást, ez a négy metszéspont \\(A\\), \\(B\\), \\(C\\) és \\(D\\). Mennyi az \\(ABCD\\) négyszög területe?",
      },
    },
  },
  'vehjvmtqpi--szogfelezo-negyvenketto-fok': {
    answer: 69,
    content: {
      hu: {
        problemText: "Adott az \\(ABC\\) háromszög, melynek az \\(A\\)-ból induló belső szögfelezője a \\(BC\\) oldalt a \\(D\\) pontban metszi. Legyen \\(F\\) az \\(AD\\) szakasz felezőpontja. Tudjuk, hogy a \\(CAD\\) szög \\(42^{\\circ}\\), továbbá hogy a \\(BAD\\) szög belső szögfelezője és az \\(F\\)-en keresztül \\(AB\\)-vel húzott párhuzamos a \\(BC\\) egyenesen metszik egymást. Hány fokos az \\(ABC\\) szög?",
      },
    },
  },
  'swnpps0kg9--benedek-bence-egresei': {
    answer: 28,
    content: {
      hu: {
        problemText: "Reggel Benedek s Bence megevett egy rekesz egrest. Eme egresek negyedét ette meg Bence, felét s még hetet Benedek. Mely egész szem egres lehetett e rekeszben?",
      },
      en: {
        problemText: "Benedek and Bence ate a box of gooseberries. A quarter of the fruit was eaten by Bence, half of the fruit plus seven by Benedek. How many gooseberries were in the box, provided it was a whole number?",
      },
    },
  },
  'ipmz7p9uy3--dureres-polo-decemberben': {
    answer: 17,
    content: {
      hu: {
        problemText: "Egy évben december elseje szerdára esik. Sárának és Lilinek is van egy köcsögös düreres pólója, és elhatározták, hogy bizonyos napokon abban fognak iskolába menni. Sára minden harmadik hétköznapon megy benne, Lili pedig minden negyedik hétköznapon. Ha december 1-jén mindketten a düreres pólójukban mentek, legközelebb december hányadikán mennek mindketten ebben a pólójukban?",
      },
      en: {
        problemText: "One year, the first of December falls on a Wednesday. Sára and Lili both have a Dürer T-shirt, and they have decided that on certain days they will go to school in it. Sára wears it every third weekday, and Lili wears it every fourth weekday. If they both wore their Dürer T-shirts on December 1st, on what day of December will they both wear these T-shirts again?",
      },
    },
  },
  'lm7jrg60po--ot-barat-magassagi-sorrend': {
    answer: 4,
    content: {
      hu: {
        problemText: "Öt barát, Lili, Dalma, Eszti, Balázs és Áron, magassági sorrendbe állnak. A magasságaik csökkenő sorrendben 173 cm, 171 cm, 166 cm, 165 cm és 162 cm. Mindenki a nála alacsonyabbakat és a saját szomszédait látja. Tudjuk, hogy:\n\\begin{itemize} \\item Áronnak csak egy szomszédja van. \\item Balázs csak lányokat lát. \\item Eszti a legmagasabb lány. \\item Lili nem látja Dalmát. \\end{itemize}\nHány centiméter különbség van Lili és Dalma magassága között?",
      },
      en: {
        problemText: "Five friends, Lili, Dalma, Eszti, Balázs and Áron, are lining up in order of height. Their heights in descending order are 173 cm, 171 cm, 166 cm, 165 cm and 162 cm. Everyone sees those shorter than them and their own neighbours. We know that:\n\\begin{itemize} \\item Áron has only one neighbour. \\item Balázs only sees girls. \\item Eszti is the tallest girl. \\item Lili does not see Dalma. \\end{itemize}\nHow many centimetres is the difference between the heights of Lili and Dalma?",
      },
    },
  },
  'lx5brrnwyz--maja-istenek-tiltasai': {
    answer: 1,
    content: {
      hu: {
        problemText: "A számok használatának szigorításáról tárgyal négy, a matematikát nem kedvelő maja isten. Chaac ki nem állhatja a prímeket, így ő betiltaná a prímszámok használatát. Itzamna azokat a számokat nem szereti, amik felírhatók két páros szám szorzataként. Pawahtun a hárommal oszthatóakat tiltaná be. Yum Kaax pedig azon számokat nem szereti, amik felírhatók két különböző pozitív prímszám összegeként. Hány számot lehetne használni az \\(1, 2, \\ldots, 20\\) számok közül, ha mind a négy tiltás érvénybe lépne?",
      },
      en: {
        problemText: "Four Mayan gods who don’t like maths are planning to tighten the use of numbers. Chaac can’t stand primes, so he would ban the use of prime numbers. Itzamna doesn’t like numbers that can be written as the product of two even numbers. Pawahtun would ban numbers that are divisible by three. And Yum Kaax doesn’t like numbers that can be written as the sum of two different positive prime numbers. How many numbers could be used among the numbers \\(1, 2, \\ldots, 20\\) if all four prohibitions were to apply?",
      },
    },
  },
  'c334f3l0iy--hermesz-het-csodaja': {
    answer: 25,
    content: {
      hu: {
        problemText: "Hermész be szeretné járni a világ \\(7\\) csodáját úgy, hogy Babilonból indul és oda is érkezik vissza, közben pedig minden más csodát pontosan egyszer látogat meg. Az ábrán látható vonalakon utazhat, mindegyik annyi óráig tart, amennyi rá van írva. Legkevesebb hány óra alatt fejezheti be az útját?\\\\\n\\textit{A pöttyök a csodákat jelölik. Feltételezzük, hogy Hermész azonnal továbbindul minden csoda után.}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/16d/glDQpQk1KobBLe1I-hermesz_ut_hu.svg',
      },
      en: {
        problemText: "Hermes wants to visit the 7 wonders of the world by starting from Babylon and ending up there, visiting every other wonder exactly once. He can travel on the lines in the figure, each one taking as many hours as is written on it. In how many hours at least can he complete his journey?\\\\\n\\textit{The dots represent the wonders. Assume that Hermes moves on immediately after each wonder.}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/16d/6UhzMhBkur7qIsD1-hermesz_ut_en.svg',
      },
    },
  },
  '64v07uoqyo--ketjegyu-szam-oszthato-szamjegyeivel': {
    answer: 14,
    content: {
      hu: {
        problemText: "Hány olyan kétjegyű szám van, mely osztható mindkét számjegyével?",
      },
      en: {
        problemText: "How many two-digit numbers are there which have both of their digits among their divisors?",
      },
    },
  },
  'zo9xz0xv0e--lilla-megrongalt-fenykepei': {
    answer: 76,
    content: {
      hu: {
        problemText: "Lilla beírta egy \\(3\\times 3\\)-as négyzetrácsba a 11, 12, 13, 21, 22, 23, 31, 32, 33 számokat valamilyen sorrendben. Készített róla 4 fényképet, hogy ne felejtse el a kitöltést. Sajnos a négyzetrács elveszett, és a képek is megrongálódtak, csak az alábbi ábrán látható részletek maradtak belőlük. Mi volt az alsó sorba írt három szám összege?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/16d/xI1YQRuG3VlkS0zj-Logeo_v1_kep.svg',
      },
      en: {
        problemText: "Lilla has written the numbers 11, 12, 13, 21, 22, 23, 31, 32, 33 in a \\(3 \\times 3\\) table in some order. She took 4 photos of it so she wouldn’t forget how she filled it in. Unfortunately, the grid was lost and the pictures were damaged, leaving only the details shown in the figure below. What was the sum of the three numbers in the bottom row?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/16d/xI1YQRuG3VlkS0zj-Logeo_v1_kep.svg',
      },
    },
  },
  'ozynshzkwi--timi-datumai-nulla-egy-ketto': {
    answer: 360,
    content: {
      hu: {
        problemText: "Timi 1999-ben született. Születése óta eddig hányszor fordult elő, hogy az aznapi dátumot le lehetett írni csak a 0, 1 és 2 számjegyek segítségével?\\\\\n\\textit{Például a 2022.02.21. ilyen dátum.}",
      },
      en: {
        problemText: "Timi was born in 1999. Ever since her birth, how many times has it happened that the date of the day could be written using only the digits 0, 1 and 2?\\\\\n\\textit{For example, 2022.02.21. is such a date.}",
      },
    },
  },
  '5362dgr8lj--konvex-negyszog-cd-oldala': {
    answer: 12,
    content: {
      hu: {
        problemText: "Az \\(ABCD\\) konvex négyszög \\(AB\\) oldala \\(18~\\text{cm}\\) hosszú. Az \\(ABC\\) és \\(ABD\\) háromszögek területe \\(63~\\text{cm}^2\\), a \\(BCD\\) háromszög területe pedig \\(42~\\text{cm}^2\\). Hány centiméter hosszú a \\(CD\\) oldal?",
      },
      en: {
        problemText: "The side \\(AB\\) of the convex quadrilateral \\(ABCD\\) is \\(18~\\text{cm}\\) long. The area of each of the triangles \\(ABC\\) and \\(ABD\\) is \\(63~\\text{cm}^2\\), and the area of triangle \\(BCD\\) is \\(42~\\text{cm}^2\\). How many centimetres long is the side \\(CD\\)?",
      },
    },
  },
  'ffek5jtcg7--negyszer-negyes-tablazat-szurke-mezoi': {
    answer: 17,
    content: {
      hu: {
        problemText: "Zoli az alábbi \\(4\\times 4\\)-es táblázatot szeretné kitölteni az \\(1\\), \\(2\\), \\(3\\) és \\(4\\) számjegyekkel úgy, hogy minden sorban, oszlopban, valamint a bal felső mezőtől a jobb alsóig haladó átlóban minden számjegy pontosan egyszer szerepeljen. Legfeljebb mennyi lehet a hat szürke mezőbe írt szám összege?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/16d/Bicp3jYH2iQogBuf-4x4_tablazat_kep.svg',
      },
      en: {
        problemText: "Zoli wants to fill the given \\(4\\times 4\\) table with the digits \\(1\\), \\(2\\), \\(3\\) and \\(4\\), such that in every row and column, and also in the diagonal going from the top left cell to the bottom right, each digit appears exactly once. What is the highest possible value of the sum of the digits in the six grey cells?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/16d/Bicp3jYH2iQogBuf-4x4_tablazat_kep.svg',
      },
    },
  },
  'qe50g82slq--teglalap-atloja-kerulete': {
    answer: 36,
    content: {
      hu: {
        problemText: "Egy téglalap átlója \\(14~\\text{cm}\\) hosszú, területe pedig \\(64~\\text{cm}^2\\). Hány centiméter a téglalap kerülete?",
      },
      en: {
        problemText: "The diagonal of a rectangle is \\(14~\\text{cm}\\) long, and its area is \\(64~\\text{cm}^2\\). How many centimetres is the perimeter of the rectangle?",
      },
    },
  },
  'kl2kaqrz33--benedek-paros-szamjegyei': {
    answer: 1340,
    content: {
      hu: {
        problemText: "Benedek leírta az alábbi számokat egy lapra: 1 db 1-est, 2 db 2-est, 3 db 3-ast, \\(\\ldots,\\) 50 db 50-est. Hány páros számjegyet írt le Benedek összesen?",
      },
      en: {
        problemText: "Benedek wrote down the following numbers: one 1, two 2s, three 3s, \\(\\ldots,\\) fifty 50s. How many even digits did Benedek write down?",
      },
    },
  },
  'qkxbbr7c70--binaris-sudoku-atloi': {
    answer: 5,
    content: {
      hu: {
        problemText: "A \\textit{bináris sudoku} egy olyan rejtvény, amiben úgy kell kitölteni egy táblázatot 0 és 1 számjegyekkel, hogy minden sorban és minden oszlopban ugyanannyi 0 legyen, mint 1, és ne legyen három cella egymás mellett egy sorban vagy egy oszlopban, melyben ugyanaz a számjegy szerepel. Az alábbi bináris sudoku feladványt megoldva mi lesz a két átlóban szereplő számjegyek összege?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/16d/RFu5SE3A5c7SazX6-Binaris_Sudoku_kep.svg',
      },
      en: {
        problemText: "The \\textit{binary sudoku} is a puzzle in which a table should be filled with digits \\(0\\) and \\(1\\) such that in each row and column, the number of \\(0\\)s is equal to the number of \\(1\\)s. Furthermore, there cannot exist three adjacent cells in a row or in a column such that they have the same digit written in them. Solving the given binary sudoku, what is the sum of the numbers in the two diagonals?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/16d/RFu5SE3A5c7SazX6-Binaris_Sudoku_kep.svg',
      },
    },
  },
  'oyy0zgs7wu--goliat-racskore': {
    answer: 4440,
    content: {
      hu: {
        problemText: "Góliát az óriási kockás füzetébe szerkesztett egy \\(555~\\text{cm}\\) sugarú kört, aminek a középpontja éppen egy rácsnégyzet közepében van. Hány rácsnégyzetnek metsz bele a körvonal a belsejébe, ha a rácsnégyzetek oldalhossza \\(1~\\text{cm}\\)?",
      },
      en: {
        problemText: "In his giant squared notebook, Goliath constructed a circle of radius \\(555~\\text{cm}\\) centred at the centre of one of the squares. How many squares’ interiors does the circle pass through, if the sides of the squares are \\(1~\\text{cm}\\) long?",
      },
    },
  },
  'qyvjlpgcnv--anett-utoleri-andrist': {
    answer: 69,
    content: {
      hu: {
        problemText: "Andris elindult hazafelé az iskolából, de otthagyta az egyik füzetét. Anett utána akar szaladni vele. Az iskola kijáratától 3 egyenes út indul ki. Anett nem tudja, hogy Andris melyik irányba ment, de azt tudja, hogy végig egyenesen sétál \\(6~\\text{km}/\\text{h}\\) sebességgel. Legkevesebb hány perc múlva tudja Anett biztosan utolérni Andrist, ha ő \\(12~\\text{km}/\\text{h}\\)-val tud futni, \\(100\\) méterre lát az utcákon, és tudja, hogy Andris pontosan \\(5\\) perce indult?\\\\\n\\textit{Anett csak úgy tud áttérni egy másik útra, ha visszamegy az iskolához.}",
      },
      en: {
        problemText: "Andris was on his way home from school, but he left one of his exercise books there. Anett wants to run after him with it. Three straight roads start from the exit of the school. Anett doesn’t know which way Andris went, but she knows that he walks straight on at \\(6~\\text{km}/\\text{h}\\). At least how many minutes will it take for Anett to be sure to catch up with Andris, if she can run at \\(12~\\text{km}/\\text{h}\\), can see \\(100\\) metres ahead on the roads, and knows that Andris left exactly \\(5\\) minutes ago?\\\\\n\\textit{The only way Anett can switch to another road is to go back to the school.}",
      },
    },
  },
  'n4qno2i1qu--huszonegy-lada-negy-taroloba': {
    answer: 330,
    content: {
      hu: {
        problemText: "Odüsszeusz szeretne bepakolni 21 ládát a hajója 4 tárolójába, melyek 1-től 4-ig vannak számozva. Ahhoz, hogy a hajó súlyeloszlása jó legyen, a 2-es tárolóba legalább annyi ládának kell kerülnie, mint az 1-esbe, és a 3-as tárolóba legalább annyinak, mint a 4-esbe. Hányféleképpen tudja elhelyezni a ládákat, ha minden tárolóba legalább egyet tesz?\\\\\n\\textit{A ládák nincsenek megkülönböztetve, és egy tárolóba akármennyi láda belefér.}",
      },
      en: {
        problemText: "Odysseus wants to put 21 chests into the 4 storages of his ship, numbered from 1 to 4. For the ship to have a good weight distribution, there have to be at least as many chests in storage 2 as in storage 1, and at least as many in storage 3 as in storage 4. In how many ways can he place the chests if he puts at least one into each storage?\\\\\n\\textit{The chests are indistinguishable, and a storage can hold any number of chests.}",
      },
    },
  },
  'c5hzym9y1e--het-lada-negy-taroloba': {
    answer: 8,
    content: {
      hu: {
        problemText: "Odüsszeusz szeretne bepakolni 7 ládát a hajója 4 tárolójába, melyek 1-től 4-ig vannak számozva. Ahhoz, hogy a hajó súlyeloszlása jó legyen, a 2-es tárolóba legalább annyi ládának kell kerülnie, mint az 1-esbe, és a 3-as tárolóba legalább annyinak, mint a 4-esbe. Hányféleképpen tudja elhelyezni a ládákat, ha minden tárolóba legalább egyet tesz?\\\\\n\\textit{A ládák nincsenek megkülönböztetve, és egy tárolóba akármennyi láda belefér.}",
      },
      en: {
        problemText: "Odysseus wants to pack 7 chests into the 4 storages of his ship, numbered from 1 to 4. For the weight distribution of the ship to be right, storage 2 must have at least as many chests as storage 1, and storage 3 must have at least as many as storage 4. In how many ways can he arrange the chests if he puts at least one into each storage?\\\\\n\\textit{The chests are indistinguishable, and a storage can hold any number of chests.}",
      },
    },
  },
  'dywixaujs8--negyjegyu-szam-oszthato-szamjegyeivel': {
    answer: 9864,
    content: {
      hu: {
        problemText: "Melyik a legnagyobb olyan négyjegyű szám, mely osztható mind a négy számjegyével, és számjegyei mind különbözőek?",
      },
      en: {
        problemText: "Which is the largest four-digit number that has all four of its digits among its divisors, and whose digits are all different?",
      },
    },
  },
  'm0nx7tzmnl--eldorado-szuletesnap-szorzat': {
    answer: 13,
    content: {
      hu: {
        problemText: "Eldorádóban egy év 20 hónapból és minden hónap 20 napból áll. Egy nap Brigi megkérdezte az Eldorádóban lakó Adélt, hogy mikor van a születésnapja. Adél azt felelte, hogy csak azt árulja el, hogy a születésnapjában mennyi a hónap és a nap számának a szorzata (például ha a 4. hónap 19. napján született, akkor \\(4\\cdot 19=76\\)-ot mondott). Ebből Brigi már meg tudta határozni, hogy mikor van Adél születésnapja. Ezen információk alapján hány olyan napja van az évnek, amelyen Adél születhetett?",
      },
      en: {
        problemText: "In Eldorado a year has 20 months, and each month has 20 days. One day Brigi asked Adél, who lives in Eldorado, what day her birthday is. Adél answered that she is only going to tell her the product of the month and the day of her birthday. (For example, if she was born on the 19th day of the 4th month, she would say \\(4\\cdot 19=76\\).) From this, Brigi was able to tell Adél’s birthday. Based on this information, how many days of the year can be Adél’s birthday?",
      },
    },
  },
  'ok6p9az0jh--thalesz-korok-p-q-tavolsaga': {
    answer: 0,
    content: {
      hu: {
        problemText: "Adott az \\(ABC\\) háromszög és két kör (\\(k_1\\) és \\(k_2\\)) úgy, hogy a \\(k_1\\) kör átmérője \\(AB\\) és a \\(k_2\\) kör átmérője \\(AC\\). Legyen a \\(BC\\) szakasz és a \\(k_1\\) kör \\(B\\)-től különböző metszéspontja \\(P\\), valamint a \\(BC\\) szakasz és a \\(k_2\\) kör \\(C\\)-től különböző metszéspontja \\(Q\\). Tudjuk, hogy \\(AB=3003\\), \\(AC=4004\\) és \\(BC=5005\\). Mennyi a \\(P\\) és \\(Q\\) pontok távolsága?",
      },
      en: {
        problemText: "We are given a triangle \\(ABC\\) and two circles, \\(k_1\\) and \\(k_2\\), such that the diameter of \\(k_1\\) is \\(AB\\) and the diameter of \\(k_2\\) is \\(AC\\). Let the intersection of the segment \\(BC\\) and \\(k_1\\) other than \\(B\\) be \\(P\\), and the intersection of the segment \\(BC\\) and \\(k_2\\) other than \\(C\\) be \\(Q\\). We know that \\(AB=3003\\), \\(AC=4004\\) and \\(BC=5005\\). What is the distance between \\(P\\) and \\(Q\\)?",
      },
    },
  },
  'u65mz9ybye--polisz-belvarosi-kepviseloi': {
    answer: 19,
    content: {
      hu: {
        problemText: "Egy polisz \\(90\\) db négyzet alapú házból áll (lásd az alábbi térképet). A polisznak két része van: a szürke rész a belváros, mely \\(40\\) házból áll, a maradék rész pedig a külváros, mely \\(50\\)-ből. A várost \\(30\\) db, három házból álló összefüggő körzetre osztják. Minden körzetnek lesz egy képviselője, azon részből, amelyhez a benne lévő házak többsége tartozik. Mi a belvárosi képviselők lehető legnagyobb száma?\\\\\n\\textit{Egy három házból álló körzet akkor összefüggő, ha van olyan ház a három közül, melynek mindkét másikkal van közös oldala.}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/16d/c9vfIDNKEBiwfne1-polisz_kepviselok_kep.svg',
      },
      en: {
        problemText: "A city consists of \\(90\\) square-based houses (as shown in the figure). The grey area marks the downtown, which has \\(40\\) houses, while the remaining part is the suburb, which has \\(50\\) houses. The city is divided into thirty connected districts of 3 houses each. Each district will have one representative, from the part to which the majority of its houses belong. How many representatives can belong to the downtown at most?\\\\\n\\textit{A district of three houses is connected if one of its houses shares a side with both of the other houses.}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/16d/c9vfIDNKEBiwfne1-polisz_kepviselok_kep.svg',
      },
    },
  },
  '4jfre6x4nb--teglalap-koreirt-kore-kerulete': {
    answer: 36,
    content: {
      hu: {
        problemText: "Egy téglalap köréírt körének sugara \\(7~\\text{cm}\\), területe pedig \\(64~\\text{cm}^2\\). Hány centiméter a téglalap kerülete?",
      },
      en: {
        problemText: "The area of a rectangle is \\(64~\\text{cm}^2\\), and the radius of its circumscribed circle is \\(7~\\text{cm}\\). What is the perimeter of the rectangle in centimetres?",
      },
    },
  },
  '8hh1dw6ejb--arkhimedesz-korei': {
    answer: 1296,
    content: {
      hu: {
        problemText: "Arkhimédész rajzolt a homokba egy \\(36~\\text{cm}\\) oldalú négyzetet, majd annak minden csúcsa köré egy \\(36~\\text{cm}\\) sugarú kört is. Ha a szürke részek összterülete \\(n\\cdot \\pi~\\text{cm}^2\\), mennyi \\(n\\) értéke?\\\\\n\\textit{Ne zavard a köreimet!}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/16d/v4gPLMv5GUvU8A3E-korok_megzavarasa_3_kep.svg',
      },
      en: {
        problemText: "Archimedes drew a square with side length \\(36~\\text{cm}\\) into the sand, and he also drew a circle of radius \\(36~\\text{cm}\\) around each vertex of the square. If the total area of the grey parts is \\(n\\cdot \\pi~\\text{cm}^2\\), what is the value of \\(n\\)?\\\\\n\\textit{Do not disturb my circles!}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/16d/v4gPLMv5GUvU8A3E-korok_megzavarasa_3_kep.svg',
      },
    },
  },
  'g0o69ww4op--mnemoszune-aranyszamai': {
    answer: 1000,
    content: {
      hu: {
        problemText: "Mnémoszüné az egyik nap úgy döntött, hogy kiszínezi az összes természetes számot növekvő sorrendben. A 0-t, az 1-et és a 2-t barnára színezte, a kedvenc számát, a 3-at viszont aranyszínűre. Innentől minden olyan számot, amiben (tízes számrendszerben) a számjegyek összege egy nála kisebb aranyszínű szám, aranyszínűre színezett, a többit barnára. Hány négyjegyű számot színezett aranyszínűre Mnémoszüné?",
      },
      en: {
        problemText: "One day Mnemosyne decided to colour all natural numbers in increasing order. She coloured \\(0\\), \\(1\\) and \\(2\\) brown, and her favourite number, \\(3\\), gold. From then on, any number whose sum of digits (in the decimal system) was a golden number less than the number itself she coloured gold, and the rest of the numbers brown. How many four-digit numbers did Mnemosyne colour gold?\\\\\n\\textit{The set of natural numbers includes 0.}",
      },
    },
  },
  's091987bsb--minosz-szigetenek-felosztasa': {
    answer: 50,
    content: {
      hu: {
        problemText: "Minósz király a 3 fia között a téglalap alakú, Kréta nevű szigetét a következőképpen osztotta fel: felhúzatott egy falat a sziget egyik átlójában, és a sziget egyik felét odaadta a legnagyobb fiának. Majd a maradék háromszög alakú területen a fal nélküli csúcsból építtetett egy merőleges falat a másik falra. Az így kapott két területből a nagyobbat a középső, a kisebbet a legkisebb fia kapta. Mindhárom fiú a saját területére megépíttette a lehető legnagyobb alapterületű négyzet alakú palotát. Hányszor nagyobb a legnagyobb fiú palotájának a területe a legkisebb fiúénál, ha a sziget oldalai \\(30~\\text{m}\\) és \\(210~\\text{m}\\) hosszúak?",
      },
      en: {
        problemText: "King Minos divided his rectangular island of Crete between his 3 sons as follows: he built a wall along one diagonal of the island and gave one half of the island to his eldest son. Then, in the remaining triangular area, from the right-angled vertex he built a wall perpendicular to the other wall. Of the two areas thus obtained, the larger was given to the middle son and the smaller to the youngest. Each of the three sons had the largest possible square palace built on his own land. How many times is the area of the eldest son’s palace larger than the area of the youngest son’s palace if the side lengths of the island are \\(30~\\text{m}\\) and \\(210~\\text{m}\\)?",
      },
    },
  },
  '016wvzcgca--tizenketszog-pizza-hat-darab': {
    answer: 6732,
    content: {
      hu: {
        problemText: "Csongi vett egy 12 oldalú konvex sokszög alapú pizzát, melynek belsejében nincs olyan pont, amin 3 átló menne át. Áron fel szeretné vágni a pizzát 3 átló mentén úgy, hogy pontosan 6 pizzadarab keletkezzen. Hányféle módon teheti ezt meg?\\\\\n\\textit{Két felvágási mód különböző, ha valamelyikben van olyan vágásvonal, ami a másikban nincs.}",
      },
      en: {
        problemText: "Csongi bought a pizza shaped like a 12-sided convex polygon. The pizza has no interior point through which three diagonals pass. Áron wants to cut the pizza along 3 diagonals so that exactly 6 pieces of pizza are created. In how many ways can he do this?\\\\\n\\textit{Two ways of slicing are different if one of them has a cut line that the other does not have.}",
      },
    },
  },
  'aohm70uk1w--csenge-eszter-meggyei': {
    answer: 224,
    content: {
      hu: {
        problemText: "Reggel Csenge s egy feneketlen beles remete, Eszter egy rekesz meggyet ettek meg. Eme meggyek egynegyedét ette meg Csenge, négyhetedét s még negyvenet Eszter. Mely egész szem meggy lehetett e rekeszben?",
      },
      en: {
        problemText: "Csenge and Eszter ate a whole basket of cherries. Csenge ate a quarter of all the cherries, while Eszter ate four-sevenths of all the cherries and forty more. How many cherries were in the basket in total?",
      },
    },
  },
  'rm7amveq3d--benedek-szamjegyei-osszesen': {
    answer: 2505,
    content: {
      hu: {
        problemText: "Benedek leírta az alábbi számokat egy lapra: 1 db 1-est, 2 db 2-est, 3 db 3-ast, \\(\\ldots,\\) 50 db 50-est. Hány számjegyet írt le Benedek összesen?",
      },
      en: {
        problemText: "Benedek wrote down the following numbers: one 1, two 2s, three 3s, \\(\\ldots,\\) fifty 50s. How many digits did Benedek write down in total?",
      },
    },
  },
  '0hkbgx22in--marvin-palacsintai': {
    answer: 12,
    content: {
      hu: {
        problemText: "Marvin nagyon szereti a palacsintát, ezért megkéri a nagymamáját, hogy időnként készítsen neki. Nagymama a palacsintákat 32 darabos adagokban küldi. Marvin amikor megkívánja a palacsintát, megeszi a nála lévő palacsinták felét. A mai ebédre Marvin 157 palacsintát evett meg. Legalább hány alkalommal küldött eddig nagymama palacsintát Marvinnak?\\\\\n\\textit{Marvin egy alkalommal nem feltétlenül egész mennyiségű palacsintát eszik és egy nap legfeljebb egyszer kívánja meg a palacsintát.}",
      },
      en: {
        problemText: "Marvin really likes pancakes, so he asks his grandma to make some for him from time to time. Every time Grandma sends pancakes, she sends a package of 32. When Marvin is in the mood for pancakes, he eats half of the pancakes he has. Marvin ate 157 pancakes for lunch today. At least how many times has Grandma sent pancakes to Marvin so far?\\\\\n\\textit{Marvin does not necessarily eat a whole number of pancakes at once, and he is in the mood for pancakes at most once a day.}",
      },
    },
  },
  'sp7y1wkw1d--repulojaratok-zsakfaluk': {
    answer: 1349,
    content: {
      hu: {
        problemText: "Egy ország 2023 városa közt repülőjáratok vannak. Minden repülőjárat két várost köt össze, mindkét irányban. Tudjuk, hogy bármely városból el lehet jutni bármelyik másikba ezekkel a repülőjáratokkal, valamint minden városból legfeljebb 4 másik városba indul repülőjárat. Legfeljebb hány olyan város lehet az országban, ahonnan csak 1 városba van repülőjárat?",
      },
      en: {
        problemText: "A country has 2023 cities, and there are flights between these cities. Each flight connects two cities, in both directions. We know that you can get from any city to any other using these flights, and from each city there are flights to at most 4 other cities. What is the maximum possible number of cities in the country from which there is a flight to only one city?",
      },
    },
  },
  '9lthvjt13l--zeusz-villama': {
    answer: 900,
    content: {
      hu: {
        problemText: "Zeusz villámát egy 60 egység hosszú rézrúdból készítik úgy, hogy 4-szer meghajlítják váltakozó irányban olyan módon, hogy két szomszédos rész által bezárt szög mindig \\(60^{\\circ}\\) legyen. Az így kovácsolt villámnak legkevesebb mennyi lesz a két végpontjának a távolságának a négyzete?\\\\\n\\textit{A villám mind az öt szakasza azonos síkban van.}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/16d/72vfA3cn8e7UwLHD-villam_kep.svg',
      },
      en: {
        problemText: "Zeus’s lightning bolt is made of a copper rod of length 60 by bending it 4 times in alternating directions so that the angle between two adjacent parts is always \\(60^{\\circ}\\). What is the minimum value of the square of the distance between the two endpoints of the lightning bolt?\\\\\n\\textit{All five segments of the lightning bolt lie in the same plane.}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/16d/72vfA3cn8e7UwLHD-villam_kep.svg',
      },
    },
  },
  't85e2ttycn--hangszorok-elosztok': {
    answer: 4,
    content: {
      hu: {
        problemText: "A Dürer döntő eredményhirdetésén a terem kihangosításához négy hangszórót szeretnének használni. Azonban a falban csak két konnektor van, amiből jön áram. A probléma megoldásához Ádám szerzett két hosszabbítót és két elosztót. A hosszabbítókba 1-1, az elosztókba 2-2 dugaszt lehet bedugni. Gábor az eredményhirdetés előtti sietségben gyorsan bedugja a 8 dugaszt a 8 lyukba. A bedugások minden lehetséges módjának ugyanakkora az esélye, az is lehetséges, hogy Gábor valamit önmagába dug be. Mekkora annak a valószínűsége, hogy az eredményhirdetésen mind a 4 hangszóró szólni fog?\\\\\n\\textit{A megoldáshoz az egyszerűsített alakban a számláló és a nevező összegét adjátok meg. Egy hangszóró akkor szól, ha közvetlenül vagy közvetetten be van dugva a falba.}",
      },
      en: {
        problemText: "At the Dürer final’s results announcement, four loudspeakers are to provide sound in the hall. However, there are only two sockets in the wall from which the power comes. To solve the problem, Ádám got two extension cords and two power strips. One plug can be plugged into an extension cord, and two plugs into a power strip. Gábor, in his haste before the announcement, quickly plugs the 8 plugs into the 8 holes. Every possible way of plugging has the same probability, and it is also possible for Gábor to plug something into itself. What is the probability that all 4 speakers will sound at the results announcement?\\\\\n\\textit{As the answer, give the sum of the numerator and the denominator of the probability in its simplest form. A speaker sounds when it is plugged directly or indirectly into the wall.}",
      },
    },
  },
  'zzhcjeg6n4--moirak-eletkora': {
    answer: 3,
    content: {
      hu: {
        problemText: "Nüxnek három moira lánya van, akiknek az életkora három különböző prímszám, és ezek négyzetösszege is prímszám. Hány éves a legfiatalabb moira?",
      },
      en: {
        problemText: "Nyx has three Moirai daughters, whose ages are three distinct prime numbers, and the sum of their squares is also a prime number. How old is the youngest Moira?",
      },
    },
  },
  'v935bt7uz5--hapi-nilus-aradasa': {
    answer: 40,
    content: {
      hu: {
        problemText: "Hápi, a Nílus éves áradásának istene épp készül az idei áradásra. A Nílus medrének alakját az \\(y = \\frac{-1000}{x^2+100}\\) függvény írja le, ahol az \\(x\\) és \\(y\\) koordináták méterben értendőek. A folyó vízmélysége jelenleg \\(5\\) méter, és Hápi \\(3\\) méterrel tervezi megnövelni a vízszintet. Hány méter széles lesz a folyó az áradás után?\\\\\n\\textit{A folyó mélységét mindig a meder legmélyebb pontjánál mérjük.}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/16d/nqsyZ0G5JemUdYmW-fuggveny_folyo_kep.svg',
      },
      en: {
        problemText: "Hapi, the god of the annual flooding of the Nile, is preparing for this year’s flood. The shape of the channel of the Nile can be described by the function \\(y = \\frac{-1000}{x^2+100}\\), where the \\(x\\) and \\(y\\) coordinates are in metres. The depth of the river is \\(5\\) metres now. Hapi plans to raise the water level by \\(3\\) metres. How many metres wide will the river be after the flood?\\\\\n\\textit{The depth of the river is always measured at its deepest point.}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/16d/nqsyZ0G5JemUdYmW-fuggveny_folyo_kep.svg',
      },
    },
  },
  'p9ziq7rtbb--p4-q4-legnagyobb-osztoja': {
    answer: 240,
    content: {
      hu: {
        problemText: "Melyik az a legnagyobb pozitív egész szám, mely mindenképpen osztja \\(p^4-q^4\\)-t, ahol \\(p\\) és \\(q\\) 10-nél nagyobb prímszámok?",
      },
      en: {
        problemText: "What is the largest positive integer which divides \\(p^4-q^4\\) for all primes \\(p\\) and \\(q\\) greater than 10?",
      },
    },
  },
  's8dkimuaji--hatvanytorony-maradeka-2023': {
    answer: 1514,
    content: {
      hu: {
        problemText: "Mennyi a \\(2025^\\wedge(2024^\\wedge(2022^\\wedge(2021^\\wedge(2020^\\wedge\\ldots^\\wedge(2^\\wedge1)\\ldots))))\\) értékének \\(2023\\)-as maradéka?\\\\\n\\textit{A \\(^\\wedge\\) jel a hatványozást jelenti, például \\(2^\\wedge(3^\\wedge 2)=2^\\wedge9=512\\). A hatványtoronyban \\(2025\\)-től \\(1\\)-ig szerepelnek az egész számok, melyek közül csak a \\(2023\\) marad ki.}",
      },
      en: {
        problemText: "What is the remainder of \\(2025^\\wedge(2024^\\wedge(2022^\\wedge(2021^\\wedge(2020^\\wedge\\ldots^\\wedge(2^\\wedge1)\\ldots))))\\) when divided by \\(2023\\)?\\\\\n\\textit{Here \\(^\\wedge\\) denotes exponentiation, for example \\(2^\\wedge(3^\\wedge 2)=2^\\wedge9=512\\). The power tower contains the integers from \\(2025\\) down to \\(1\\) exactly once each, except that \\(2023\\) is missing.}",
      },
    },
  },
};
