import type { CompetitionBank, ProblemBank } from '../src/sources';

// Edition 17's local round, relay only, as the relay practice site serves it: one
// competition per category, and the problems their relays use, each written
// once. Released, so the practice site may import it.
//
// The treasure table of `kincsek-a-csonakba` is in its figure, not its text.
//
// Three figures are PNGs, for want of a source to convert: the shell note is
// the source's PDF rendered, the ship and the cubes the source's own images,
// the ship scaled down from 3072 pixels wide.

export const competitions: CompetitionBank = {
  '2zjm1jq8qz--17-local-a': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: '2n4tb054jz--hajozas-kincshez-harom-hajo', points: 3 },
        { problemId: 'ph53dg08fj--szazlabu-zoknijai', points: 3 },
        { problemId: 'jttbi7cw9n--hanga-negy-kedvenc-szama', points: 3 },
        { problemId: 'xfpgkew9c5--elmosodott-kagylos-lap', points: 3 },
        { problemId: 'zyddt3ijz1--kincs-teglalap-szigeten', points: 4 },
        { problemId: 'u1y00ln8wn--tengereszsapkak', points: 4 },
        { problemId: '980jwrae5i--halaszok-zsakmanya', points: 4 },
        { problemId: '2b1hgxd646--liza-szuletesnapi-tortaja', points: 4 },
        { problemId: 'jx8lsdf6h1--fekete-szakall-szakalla', points: 5 },
        { problemId: 'g9yrdf2lqz--babuk-harom-lepese', points: 5 },
        { problemId: 'y2bvapxhor--matrozok-a-letran', points: 5 },
        { problemId: '2xmrjew8zf--szamparok-szamjegyekbol', points: 5 },
        { problemId: '8j1rzkux73--sziren-sziklai', points: 6 },
        { problemId: 'wbrv47j34a--vitorlas-szurke-terulete', points: 6 },
        { problemId: 'u3l2iu4vws--narancs-citrom-nyaklanc-harom', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 17, round: 'local', category: 'A' },
  },
  'hhlqbv9crp--17-local-b': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'ph53dg08fj--szazlabu-zoknijai', points: 3 },
        { problemId: 'pfhujta1be--hajozas-kincshez-ot-hajo', points: 3 },
        { problemId: 'xfpgkew9c5--elmosodott-kagylos-lap', points: 3 },
        { problemId: 'u2i3zfrc6u--hanga-ot-kedvenc-szama', points: 3 },
        { problemId: 'u1y00ln8wn--tengereszsapkak', points: 4 },
        { problemId: 'jx8lsdf6h1--fekete-szakall-szakalla', points: 4 },
        { problemId: 'g9yrdf2lqz--babuk-harom-lepese', points: 4 },
        { problemId: 'y2bvapxhor--matrozok-a-letran', points: 4 },
        { problemId: '2xmrjew8zf--szamparok-szamjegyekbol', points: 5 },
        { problemId: 'zj1zwvoln8--kockak-a-kockaban', points: 5 },
        { problemId: '8j1rzkux73--sziren-sziklai', points: 5 },
        { problemId: 'wbrv47j34a--vitorlas-szurke-terulete', points: 5 },
        { problemId: 'kky7xswrme--kincsek-a-csonakba', points: 6 },
        { problemId: 'wwa7yrqyns--papagajok-az-arbocokon', points: 6 },
        { problemId: 'w639k1qfjl--narancs-citrom-nyaklanc-negy', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 17, round: 'local', category: 'B' },
  },
};

export const problems: ProblemBank = {
  '2n4tb054jz--hajozas-kincshez-harom-hajo': {
    answer: 1,
    content: {
      hu: {
        problemText: "Három hajó el akar jutni az ábrán látható útvonalakon az X pontba, ahol a kincs található. Hányas számú hajó ér oda először, ha a hajók egyszerre indulnak, és ugyanolyan gyorsak?",
        imageUrl: "https://durerimages.s3.eu-north-1.amazonaws.com/17h/1805Maifkfjx1OXh-hajozasakincshezA.svg",
      },
    },
  },
  'ph53dg08fj--szazlabu-zoknijai': {
    answer: 3300,
    content: {
      hu: {
        problemText: "Szása egy százlábú, aki édesanyjával, édesapjával és két testvérével él. A család tagjai a héten minden reggel minden lábukra tiszta zoknit vesznek, kivéve Szása, aki szerdán és szombaton nem hord zoknit. Hány zoknit kell varrnia Szásának, hogy mindenkinek legyen egy hétre elegendő zoknija?\n\n\\textit{Egy százlábúnak száz lába van.}",
      },
    },
  },
  'jttbi7cw9n--hanga-negy-kedvenc-szama': {
    answer: 8,
    content: {
      hu: {
        problemText: "Hanga 7 perc alatt ér be az iskolába, ami közben zenét szokott hallgatni. Nem szereti félbeszakítani a számokat, ezért mindig úgy választja meg a lejátszási listáját, hogy a zene pont akkor érjen véget, amikor megérkezik az iskolába. Hangának 4 kedvenc száma van, ezek 1 perc, 2 perc, 3 perc illetve 4 perc hosszúak. Hányféleképpen tudja Hanga összeállítani a lejátszási listáját az útra, ha a dalok sorrendje is számít?\n\n\\textit{Az első számot induláskor indítja, a zeneszámok közt nem tart szünetet és egyik számot sem szeretné kétszer meghallgatni az útja során.}",
      },
    },
  },
  'xfpgkew9c5--elmosodott-kagylos-lap': {
    answer: 115,
    content: {
      hu: {
        problemText: "Anita kisgyerekként az egyik nap kiment a tengerpartra kagylókat gyűjteni. Kétféle kagylót gyűjtött: szürkét és rózsaszínt. Sikeres kalandja után felírta magának egy lapra, hogy a kétféle kagylóból külön-külön hányat gyűjtött és azt is, hogy összesen hány kagylót talált. Anita néhány évvel később megtalálta a lapot, amin már elmosódott néhány számjegy, így csak ez olvasható:\n\nMennyivel több rózsaszín kagylót gyűjtött, mint szürkét?",
        imageUrl: "https://durerimages.s3.eu-north-1.amazonaws.com/17h/AY9Bpi0Q9sFtIIYy-kagylok.png",
      },
    },
  },
  'zyddt3ijz1--kincs-teglalap-szigeten': {
    answer: 9,
    content: {
      hu: {
        problemText: "Horgony Nélküli Jack, a kalóz, egy téglalap alakú szigeten ásta el a kincsét. A sziget északi partja 8, a keleti partja pedig 10 kilométer hosszú. A kincs helyéről annyit árult el, hogy az északi parttól legalább 4 kilométerre, a déli parttól legalább 3 kilométerre, a keleti parttól legfeljebb 6 kilométerre, a nyugati parttól pedig legfeljebb 5 kilométerre van. Ezek alapján hány négyzetkilométeres az a terület, ahol el lehet rejtve a kincs?",
      },
    },
  },
  'u1y00ln8wn--tengereszsapkak': {
    answer: 8,
    content: {
      hu: {
        problemText: "5 gyerek tengerészeset szeretne játszani, de nem tudnak megegyezni, hogy kinek milyen szerepe legyen. Ezért felállnak egymás mögé egy sorba úgy, hogy mindenki csak az előtte állókat látja, majd egy felnőtt mindenkinek a fejére feltesz egy sapkát az alábbiakból: 1 kapitányi, 1 elsőtiszti, 1 kormányos, 2 altiszti sapka. Ezután a sor elejétől hátrafelé haladva mindenki mond egy mondatot arról, hogy mit tud a szerepéről: \\begin{enumerate} \\item Sajnos nem tudok semmit róla. \\item Mind a 4-féle tisztséget betölthetem. \\item Nem én vagyok a kapitány. \\item Nem vagyok altiszt. \\item Én vagyok a kormányos. \\end{enumerate} Mennyi az elsőtiszt és a kapitány sorszámának a szorzata?\n\n\\textit{Feltételezzük, hogy mindannyian helyesen okoskodtak és igazat mondtak.}",
      },
    },
  },
  '980jwrae5i--halaszok-zsakmanya': {
    answer: 55,
    content: {
      hu: {
        problemText: "A halászok a napi halászatuk után szeretnék elosztani egymás között a fogott zsákmányt. Megállapították, hogy ha öt halat visszadobnak, akkor a maradékot egyenlően el tudják osztani a legénység $10$ tagja között. Ha pedig hatot dobnak vissza, akkor a hajó $7$ tisztje között lehet egyenlően elosztani a zsákmányt. Hány hal volt a napi zsákmány, ha tudjuk, hogy $100$-nál kevesebb halat fogtak?",
      },
    },
  },
  '2b1hgxd646--liza-szuletesnapi-tortaja': {
    answer: 35,
    content: {
      hu: {
        problemText: "Liza születésnapjára egy olyan tortát kapott, amin éppen annyi gyertya van, ahányadik születésnapját ünnepli. Liza a gyertyákat 4 fújással fújta el úgy, hogy minden fújással legalább egyet elfújt. Azonban az első három fújásnál mindig csak kevesebb, mint az égő gyertyák felét tudta eloltani. Hány éves lehet Liza, ha a negyedik fújással 2 gyertyát fújt el? \\textbf{A válasz Liza lehetséges életkorainak összege.}",
      },
    },
  },
  'jx8lsdf6h1--fekete-szakall-szakalla': {
    answer: 11,
    content: {
      hu: {
        problemText: "Fekete Szakáll jelenleg $160$ centiméter magas és évente $2$ centimétert nő. Fekete Szakáll szakálla most $8$ centiméter hosszú és minden évben $14$ centimétert nő. Hány év múlva fog Fekete Szakáll szakálla leérni a földre, ha Fekete Szakáll feje egész élete során $20$ centiméter magas marad és a feje aljáról nő a szakálla?",
      },
    },
  },
  'g9yrdf2lqz--babuk-harom-lepese': {
    answer: 8,
    content: {
      hu: {
        problemText: "Egy nagy $8 \\times 8$-as táblázat egyik mezőjében két bábu állt. A bábuk minden lépésben egy oldalszomszédos mezőre léptek át. Mindkét bábu megtett három lépést úgy, hogy egyik sem lépett olyan mezőre, amelyen korábban már járt. Végül az ábrán látható két mezőn kötöttek ki. Ezek alapján hány mezőről indulhattak a táblán?",
        imageUrl: "https://durerimages.s3.eu-north-1.amazonaws.com/17h/3xw4L4gtHUKn4OM9-burgonya.svg",
      },
    },
  },
  'y2bvapxhor--matrozok-a-letran': {
    answer: 16,
    content: {
      hu: {
        problemText: "5 matróz -- Ali, Bod, Csed, Doma és Ede -- egymás után másztak fel az árbóckosárba. Tudjuk, hogy Ali minden második, Bod minden harmadik, Csed minden negyedik, Doma minden ötödik, Ede pedig minden hatodik fokra lépett rá a mászás közben. A létra hány fokára nem lépett rá senki, ha tudjuk, hogy csak az első és utolsó fokra léptek rá mindannyian? (A létra több mint egy fokból áll.)",
      },
    },
  },
  '2xmrjew8zf--szamparok-szamjegyekbol': {
    answer: 26,
    content: {
      hu: {
        problemText: "Marvin leírta azon $100$-nál kisebb pozitív egészekből álló számpárok mindkét tagját, ahol az egyik szám leírható csak a másik szám számjegyeit (akár többször is) felhasználva és a két szám különbsége $1$. Hány különböző számot írt le Marvin?",
      },
    },
  },
  '8j1rzkux73--sziren-sziklai': {
    answer: 32,
    content: {
      hu: {
        problemText: "Egy szirén minden éjszakáját az ábrán látható 7 szikla valamelyikén töltötte úgy, hogy a szikla, amire kiúszott, szomszédos azzal a sziklával, amin az előző éjszakát töltötte. (Az ábrán a szomszédos sziklákat kötöttük össze.) Egy hajó matrózai hétfő éjszaka az A-val, majd péntek éjjel a B-vel jelölt sziklán látták a szirént. Hányféleképpen választhatta ki a szirén, hogy hol tölti a köztes három éjszakáját?\n\n\\textit{Két eset akkor különböző, ha van olyan éjszaka, amelyet nem ugyanazon a sziklán töltött a két esetben.}",
        imageUrl: "https://durerimages.s3.eu-north-1.amazonaws.com/17h/DhIBRR3I8xkJdk2V-sziren.svg",
      },
    },
  },
  'wbrv47j34a--vitorlas-szurke-terulete': {
    answer: 245,
    content: {
      hu: {
        problemText: "Az ábrán látható hajó vitorlájának területe 700 $\\mathrm{m}^2$. Hány négyzetméter a szürke rész területe, ha az ábrán az összes körív ugyanakkora körhöz tartozik?",
        imageUrl: "https://durerimages.s3.eu-north-1.amazonaws.com/17h/WSYXhuBbz2ozqjmK-hajoterulet.png",
      },
    },
  },
  'u3l2iu4vws--narancs-citrom-nyaklanc-harom': {
    answer: 8,
    content: {
      hu: {
        problemText: "Zsuzsi nyakláncot szeretne készíteni Ludmillának 3 darab narancssárga és 7 darab citromsárga gyöngyből. Hány különböző nyakláncot készíthetne Zsuzsi Ludmillának az összes gyöngy felhasználásával?\n\n\\textit{A nyaklánc gyöngyei egy zsinórra vannak felfűzve, melynek végeit összecsomóztuk. Két nyaklánc nem számít különbözőnek, ha le lehet helyezni őket egymás mellé az asztalra úgy, hogy pont ugyanúgy helyezkedjenek el rajtuk a gyöngyök. A zsinóron lévő csomó helyzete nem számít.}",
      },
    },
  },
  'pfhujta1be--hajozas-kincshez-ot-hajo': {
    answer: 4,
    content: {
      hu: {
        problemText: "Öt hajó el akar jutni az ábrán látható útvonalakon az X pontba, ahol a kincs található. Hányas számú hajó ér oda először, ha a hajók egyszerre indulnak, és ugyanolyan gyorsak?",
        imageUrl: "https://durerimages.s3.eu-north-1.amazonaws.com/17h/RaRgxQjsGqr3GcYz-hajozasakincshezB.svg",
      },
    },
  },
  'u2i3zfrc6u--hanga-ot-kedvenc-szama': {
    answer: 16,
    content: {
      hu: {
        problemText: "Hanga 7 perc alatt ér be az iskolába, ami közben zenét szokott hallgatni. Nem szereti félbeszakítani a számokat, ezért mindig úgy választja meg a lejátszási listáját, hogy a zene pont akkor érjen véget, amikor megérkezik az iskolába. Hangának 5 kedvenc száma van, ezek 1 perc, 2 perc, 3 perc, 3 perc, illetve 4 perc hosszúak. Hányféleképpen tudja Hanga összeállítani a lejátszási listáját az útra, ha a dalok sorrendje is számít?\n\n\\textit{Az első számot induláskor indítja, a zeneszámok közt nem tart szünetet és egyik számot sem szeretné kétszer meghallgatni az útja során.}",
      },
    },
  },
  'zj1zwvoln8--kockak-a-kockaban': {
    answer: 36,
    content: {
      hu: {
        problemText: "Hány centiméteresek az ábrán látható $A$ kocka élei? A legnagyobb kocka élei 57, a sötétszürke kockák élei 13 centiméteresek.\n\n\\textit{Az ábrán minden test kocka.}",
        imageUrl: "https://durerimages.s3.eu-north-1.amazonaws.com/17h/rAQFZ7wetYrId06n-kockak.png",
      },
    },
  },
  'kky7xswrme--kincsek-a-csonakba': {
    answer: 1450,
    content: {
      hu: {
        problemText: "Jack, a kalóz egy eldugott szigeten egy láda kincsre bukkant. Az alábbi táblázat mutatja a nyolc talált kincs nevét, térfogatát és értékét. Sajnos Jack csónakjában nem fér el a ládában található összes kincs. Legfeljebb hány pengő összértékű kincset vihet magával, ha a csónakba rajta kívül még 15 gallonnyi kincs fér?",
        imageUrl: "https://durerimages.s3.eu-north-1.amazonaws.com/17h/GKdScK40kNeKwOSV-maxertek.svg",
      },
    },
  },
  'wwa7yrqyns--papagajok-az-arbocokon': {
    answer: 820,
    content: {
      hu: {
        problemText: "Ahogy a Victoria nevű háromárbócos vitorlás megérkezett Sevilla kikötőjébe, egy-egy papagáj szállt az árbócainak csúcsára. Marco, Pedro és Rokko rendre az előárbócra, az 5 méterrel hátrébb lévő főárbócra és az amögött 4 méterre álló tatárbócra ültek. A következőket mondták:\n\nPedro: „Két társam épp egyenlő messze van tőlem.”\n\nRokko: „Ha Pedro árbóca 20 centiméterrel alacsonyabb lenne, akkor épp $\\frac{3}{5}$ olyan magasan lennék, mint ő.”\n\nHány centiméter magas árbócon ül Marco, ha a főárbóc 12,2 méteres, ami a három árbóc közül a legmagasabb?",
      },
    },
  },
  'w639k1qfjl--narancs-citrom-nyaklanc-negy': {
    answer: 20,
    content: {
      hu: {
        problemText: "Zsuzsi nyakláncot szeretne készíteni Ludmillának 4 darab narancssárga és 7 darab citromsárga gyöngyből. Hány különböző nyakláncot készíthetne Zsuzsi Ludmillának az összes gyöngy felhasználásával?\n\n\\textit{A nyaklánc gyöngyei egy zsinórra vannak felfűzve, melynek végeit összecsomóztuk. Két nyaklánc nem számít különbözőnek, ha le lehet helyezni őket egymás mellé az asztalra úgy, hogy pont ugyanúgy helyezkedjenek el rajtuk a gyöngyök. A zsinóron lévő csomó helyzete nem számít.}",
      },
    },
  },
};
