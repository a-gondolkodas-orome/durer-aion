import type { CompetitionBank, ProblemBank } from '../src/sources';

// Edition 19's final, relay only, categories A to E+, as the relay practice
// site serves it: one competition per category, and the problems their relays
// use, each written once. Released, so the practice site may import it.
//
// The Hungarian is the relays' LaTeX source, the English the E+ category's
// English relay, the only category with one. Neither has hints. The diamond's
// figure has no TikZ source, so it is the source's PNG.

export const competitions: CompetitionBank = {
  'pwlact1bnl--19-final-a': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'jurmkhnsfa--seta-km', points: 3 },
        { problemId: 's1uammsryj--venn-diagram', points: 3 },
        { problemId: 'putsxaxhub--dobokocka', points: 3 },
        { problemId: 'nwcmxnrxdi--hupikek-torpikek', points: 3 },
        { problemId: 'aj6n3h6o3v--2026-osszeg', points: 4 },
        { problemId: '6jd0upv1dz--futas', points: 4 },
        { problemId: '7o1urjfu1y--sultkrumpli', points: 4 },
        { problemId: 'bftvwn0rpi--lotto', points: 4 },
        { problemId: 'ju5hcyew4o--kentaur', points: 5 },
        { problemId: 'l3inakvipf--datum', points: 5 },
        { problemId: '4juz3vaz9f--szamjegy-csere', points: 5 },
        { problemId: 'wr68xvrer1--otossorok', points: 5 },
        { problemId: 'c3i47ekbt0--geo-gyemant', points: 6 },
        { problemId: '142j75aje0--relaciok', points: 6 },
        { problemId: 'k1sk91ed41--elso-napok', points: 6 },
        { problemId: 'e7kblcr3kl--szamjegyosszeg11', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 19, round: 'final', category: 'A' },
  },
  're1xlvetk3--19-final-b': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'putsxaxhub--dobokocka', points: 3 },
        { problemId: 'jbyoxblxi2--hupikek-torpikek-nehez', points: 3 },
        { problemId: 'aj6n3h6o3v--2026-osszeg', points: 3 },
        { problemId: '6jd0upv1dz--futas', points: 3 },
        { problemId: '7o1urjfu1y--sultkrumpli', points: 4 },
        { problemId: 'bftvwn0rpi--lotto', points: 4 },
        { problemId: 'l3inakvipf--datum', points: 4 },
        { problemId: '4juz3vaz9f--szamjegy-csere', points: 4 },
        { problemId: 'wr68xvrer1--otossorok', points: 5 },
        { problemId: 'c3i47ekbt0--geo-gyemant', points: 5 },
        { problemId: '0znhfpp4nj--merlin-tojasai', points: 5 },
        { problemId: '142j75aje0--relaciok', points: 5 },
        { problemId: 'k1sk91ed41--elso-napok', points: 6 },
        { problemId: 'ukgkmmefbw--negyzetek', points: 6 },
        { problemId: 'e7kblcr3kl--szamjegyosszeg11', points: 6 },
        { problemId: '2pdcyt35m3--fizetes', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 19, round: 'final', category: 'B' },
  },
  'sl0zz4yfxx--19-final-c': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'exmfy25msl--lili-homokora', points: 3 },
        { problemId: 'jp7ptleyjh--drakula', points: 3 },
        { problemId: '25ozb3v567--osszegszorzatosszeg', points: 3 },
        { problemId: 'z0r5delz8j--susu', points: 3 },
        { problemId: '8k1aoydgzh--labirintus', points: 4 },
        { problemId: 'mw7kj2n4os--banglades', points: 4 },
        { problemId: 'urmsxvaekj--melegites', points: 4 },
        { problemId: '1g6m17io3p--dani-oraja', points: 4 },
        { problemId: 'c05og0pnds--teljes-parositas', points: 5 },
        { problemId: 'i0f7lk3vq1--dani-lakasa', points: 5 },
        { problemId: 'objeqfz005--bastya-atlo-nelkul', points: 5 },
        { problemId: '1sx95k6bxb--imo-shortlist', points: 5 },
        { problemId: 'bhbfhtsd5l--juliska-konyve-negyzetszam', points: 6 },
        { problemId: 'ax5aymukpu--a-chigai-visszavag-ab', points: 6 },
        { problemId: 'll41xsiuzc--felvagas-ketto', points: 6 },
        { problemId: 'g3kg8kbrd0--szabalyos-93', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 19, round: 'final', category: 'C' },
  },
  'i6yeve081w--19-final-d': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'jp7ptleyjh--drakula', points: 3 },
        { problemId: 'gv8pev5kel--lili-kalap', points: 3 },
        { problemId: '25ozb3v567--osszegszorzatosszeg', points: 3 },
        { problemId: 'mw7kj2n4os--banglades', points: 3 },
        { problemId: 'urmsxvaekj--melegites', points: 4 },
        { problemId: '1g6m17io3p--dani-oraja', points: 4 },
        { problemId: 'i0f7lk3vq1--dani-lakasa', points: 4 },
        { problemId: 'c05og0pnds--teljes-parositas', points: 4 },
        { problemId: '1sx95k6bxb--imo-shortlist', points: 5 },
        { problemId: 'bhbfhtsd5l--juliska-konyve-negyzetszam', points: 5 },
        { problemId: 'u9dkewt3lr--viktor-geo', points: 5 },
        { problemId: 'll41xsiuzc--felvagas-ketto', points: 5 },
        { problemId: 'ax5aymukpu--a-chigai-visszavag-ab', points: 6 },
        { problemId: 'g3kg8kbrd0--szabalyos-93', points: 6 },
        { problemId: 'xfxhq1cha3--ketkilenced-jegyosszeg', points: 6 },
        { problemId: 'he6lhe3w1c--szeszelyes-permutacio', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 19, round: 'final', category: 'D' },
  },
  'iaot009k1e--19-final-e': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'gv8pev5kel--lili-kalap', points: 3 },
        { problemId: '25ozb3v567--osszegszorzatosszeg', points: 3 },
        { problemId: 'urmsxvaekj--melegites', points: 3 },
        { problemId: 'c05og0pnds--teljes-parositas', points: 3 },
        { problemId: '1sx95k6bxb--imo-shortlist', points: 4 },
        { problemId: '3vd76qdnvc--boti', points: 4 },
        { problemId: 'g4vcabfx14--elgraf', points: 4 },
        { problemId: 'qyyxf4yd0u--oldat', points: 4 },
        { problemId: 'u9dkewt3lr--viktor-geo', points: 5 },
        { problemId: 'eyjv03azwy--hatvanytorony-konnyu', points: 5 },
        { problemId: 'g3kg8kbrd0--szabalyos-93', points: 5 },
        { problemId: 'p0dada0ekg--juliska-konyve', points: 5 },
        { problemId: 'mzfdjnbqo2--beszelgetes-korasztalnal', points: 6 },
        { problemId: 'emdkavv7d3--a-chigai-visszavag-cd', points: 6 },
        { problemId: 'xfxhq1cha3--ketkilenced-jegyosszeg', points: 6 },
        { problemId: 'ptfjlivdxf--reszhalmaz-szorzat', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 19, round: 'final', category: 'E' },
  },
  '6ly035dwdi--19-final-e-plus': {
    languages: ['hu', 'en'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: '25ozb3v567--osszegszorzatosszeg', points: 3 },
        { problemId: '3vd76qdnvc--boti', points: 3 },
        { problemId: 'qcjplt8ang--reszosszegek-szorzata', points: 3 },
        { problemId: '1sx95k6bxb--imo-shortlist', points: 3 },
        { problemId: 'u9dkewt3lr--viktor-geo', points: 4 },
        { problemId: 'bhp3iopsx6--vegtelen-dobas-nehez', points: 4 },
        { problemId: 'qyyxf4yd0u--oldat', points: 4 },
        { problemId: 'g3kg8kbrd0--szabalyos-93', points: 4 },
        { problemId: 'mzfdjnbqo2--beszelgetes-korasztalnal', points: 5 },
        { problemId: 'p0dada0ekg--juliska-konyve', points: 5 },
        { problemId: 'xfxhq1cha3--ketkilenced-jegyosszeg', points: 5 },
        { problemId: 'k5yp7xvnww--polinomvagas', points: 5 },
        { problemId: 'bie1ozv1us--vegyes-tortek', points: 6 },
        { problemId: 'emdkavv7d3--a-chigai-visszavag-cd', points: 6 },
        { problemId: '066zmicfyi--szeszelyes-permutacio-9', points: 6 },
        { problemId: 'tl039esk75--trapez', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 19, round: 'final', category: 'E+' },
  },
};

export const problems: ProblemBank = {
  'jurmkhnsfa--seta-km': {
    answer: 2,
    content: {
      hu: {
        problemText: "Aslan, az Erdő ura minden reggel sétát tesz a birodalmában. Az idei év első napján 19 kilométert tesz meg. Ha egy nap páratlan számú kilométert sétál, akkor a következő nap eggyel többet tesz meg, ha pedig páros számú kilométert sétál, akkor a következő nap feleannyi kilométert tesz meg. Hány kilométert fog sétálni a 30. napon?",
      },
    },
  },
  's1uammsryj--venn-diagram': {
    answer: 16,
    content: {
      hu: {
        problemText: "Harry és a felsőbb évfolyamosok szabadidejükben Roxmortsba látogattak. A délután folyamán 57-en ittak vajsört és 34-en vettek Bogoly Berti mindenízű drazséjából. Hányan vettek vajsört és mindenízű drazsét is, ha mind a 75-en vettek legalább az egyikből?",
      },
    },
  },
  'putsxaxhub--dobokocka': {
    answer: 3,
    content: {
      hu: {
        problemText: "A Vörös Királynő és a Fehér Királynő dobókockákkal játszanak. Mindketten három kockával dobnak. A Vörös Királynő által dobott három szám szorzata $36$, összege $11$, a Fehér Királynő számainak szorzata $12$, összege $8$. Melyik szám szerepel mindkettőjük dobott számai közt?",
      },
    },
  },
  'nwcmxnrxdi--hupikek-torpikek': {
    answer: 5,
    content: {
      hu: {
        problemText: "Aprajafalván Törpapa a törpjeit sorokba állítja egy ünnepségre. Azt veszi észre, hogyha minden sorba pontosan $3$ törp áll, akkor $2$ törp marad ki, ha pedig soronként pontosan $4$-en állnak, akkor $1$ marad ki. Hány törp marad ki, ha hatosával állítja őket sorba?",
      },
    },
  },
  'aj6n3h6o3v--2026-osszeg': {
    answer: 3039,
    content: {
      hu: {
        problemText: "Egy hosszú autópálya mentén kilométerenként egy-egy számozott kilométerkő áll, az út elején nullás kővel kezdve. Egy fehér nyúl áll a $2026$-os kilométerkő mellett. Egyszer csak a nyúl útnak indul, először egy kilométert ugrik csökkenő irányba, majd kettőt növekvőbe, és ezt folytatva felváltva ugrik a két irányba, mindig egy kilométerrel többet, mint előzőleg. A $2026$ kilométer hosszú ugrása után megáll. Hányas kilométerkőnél áll ekkor?\n\n\\textit{Tudjuk, hogy ezalatt a nyúl sosem éri el az autópálya egyik végét sem.}",
      },
    },
  },
  '6jd0upv1dz--futas': {
    answer: 1600,
    content: {
      hu: {
        problemText: "Az alábbi térkép mutatja négy jóbarát reggeli futását: Benedek a piros, Benjamin a lila, Bogi a kék, Brigi a pontozott utat futotta végig. Hány métert tett meg ma reggel Brigi, ha Benedek 1300 m-t, Benjamin 400 m-t, Bogi pedig 1200 m-t futott?\n\n\\textit{Benedek az A és E, Benjamin a D, Bogi az A és B, Brigi pedig az A, D és E épületek együttesét futotta körbe. Az utcák vastagsága nem számít.}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/19d/riyyWrTO7L8FDPYP-futas.svg',
      },
    },
  },
  '7o1urjfu1y--sultkrumpli': {
    answer: 40,
    content: {
      hu: {
        problemText: "Ábris sült krumplit eszik szósszal, összesen 120 szál krumplija van. Ha minden krumpliját egyszer mártaná bele a szószba, akkor megmaradna a szósz negyede. Hány szálra nem maradna szósz, ha minden krumpliját kétszer mártaná bele a szószba?\n\n\\textit{Amíg van szósz, addig Ábris minden mártáskor ugyanannyi szószt rak egy sült krumplira.}",
      },
    },
  },
  'bftvwn0rpi--lotto': {
    answer: 4004,
    content: {
      hu: {
        problemText: "Egy lottóhúzáson öt különböző számot húznak ki az $1$, $2$, $3$, $\\dots$, $90$ számok közül. Eszter a lottóhúzás után az öt kihúzott szám közül az összes lehetséges módon összeadott két-két számot és az így kapott összegeket felírta magának. Ezek az összegek az 5, 8, 11, 12, 14, 15, 17, 18, 20 és a 24 voltak. Mennyi az öt kihúzott szám szorzata?",
      },
    },
  },
  'ju5hcyew4o--kentaur': {
    answer: 7,
    content: {
      hu: {
        problemText: "Egy erdei tisztáson lovak, emberek és kentaurok állnak. Minden ember vagy a saját lova hátán érkezett vagy gyalog, és minden ló hátán pontosan egy ember jött. Tudjuk, hogy néggyel több kentaur van, mint ló. Hány ember érkezett gyalog, ha összesen 110 lábat és 35 fejet számoltunk meg?\n\n\\textit{Egy kentaurnak 1 feje és 4 lába van.}",
      },
    },
  },
  'l3inakvipf--datum': {
    answer: 2345,
    content: {
      hu: {
        problemText: "1987. 06. 25. volt a legutóbbi olyan dátum, amely leírásához 8 különböző számjegyre volt szükség. Melyik évben lesz a legközelebbi ilyen dátum?",
      },
    },
  },
  '4juz3vaz9f--szamjegy-csere': {
    answer: 15,
    content: {
      hu: {
        problemText: "Dulifuli felír egy kétjegyű számot a táblára, ami nem osztható tízzel, és a két számjegye különböző. Ezek után Ügyifogyi felcseréli ennek a számnak a jegyeit, és a kapott kétjegyű számot felírja Dulifuli száma mellé a táblára. Végül Okoska összeadja a két számot. Ezek alapján hány különböző eredményt kaphat Okoska?",
      },
    },
  },
  'wr68xvrer1--otossorok': {
    answer: 150,
    content: {
      hu: {
        problemText: "Hablaty az ábrán látható kilenc üres mezőbe egy-egy egész számot írt. Ezután észrevette, hogy minden sorban és oszlopban igaz az, hogy a szélső számokkal együtt öt különböző egymást követő szám szerepel valamilyen sorrendben. Mennyi a szürke mezőkbe írt számok szorzata?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/19d/mPmWZfadNrHQnta6-otossorok.svg',
      },
    },
  },
  'c3i47ekbt0--geo-gyemant': {
    answer: 72,
    content: {
      hu: {
        problemText: "Egy négyzetrácsos lapon összekötöttünk néhány rácspontot és oldalfelező pontot, így az ábrán látható gyémánt alakot kaptuk. Hány $\\textrm{cm}^2$ a kékkel színezett részek területeinek összege, ha az egész gyémánt területe $198~\\textrm{cm}^2$?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/19d/lRRM7P8AZlegGh5u-geo_gyemant.png',
      },
    },
  },
  '142j75aje0--relaciok': {
    answer: 24,
    content: {
      hu: {
        problemText: "Ki szeretnénk tölteni az alábbi ábrát $1$-től $9$-ig a számjegyekkel úgy, hogy minden szám pontosan egyszer szerepeljen, valamint hogy az $5$-ös számjegy ne középre kerüljön. Hányféleképpen tehetjük ezt meg úgy, hogy a bejelölt relációs jelek ($\\lt $~és~$\\gt $) helyes irányba álljanak?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/19d/02CzhCyWnSiwTw7G-relaciok.svg',
      },
    },
  },
  'k1sk91ed41--elso-napok': {
    answer: 10,
    content: {
      hu: {
        problemText: "Az intergalaktikus birodalom XIX. bolygóján egy év 30 hónapból áll. A hónapok közül kettő 17 napos, öt 18 napos, tizenkilenc 19 napos, kettő 20 napos, kettő pedig 21 napos, de azt nem tudjuk, hogy ezek milyen sorrendben követik egymást. Az idei év a XIX. bolygón hétfővel kezdődött. Ezek alapján legfeljebb hány hónap kezdődhet hétfővel ebben az évben?\n\n\\textit{A bolygón a hetek, a Földhöz hasonlóan 7 napból állnak.}",
      },
    },
  },
  'e7kblcr3kl--szamjegyosszeg11': {
    answer: 1021,
    content: {
      hu: {
        problemText: "Hány olyan pozitív egész szám van, amelynek a számjegyeinek összege $11$, de nem szerepel benne a $0$-s számjegy?",
      },
    },
  },
  'jbyoxblxi2--hupikek-torpikek-nehez': {
    answer: 5,
    content: {
      hu: {
        problemText: "Aprajafalván Törpapa a törpjeit sorokba állítja egy ünnepségre. Azt veszi észre, hogyha minden sorba pontosan $3$ törpöt oszt, akkor $2$ törp marad ki, ha soronként pontosan $4$ törpöt oszt, akkor $1$ marad ki, ha pedig pontosan $5$-öt, akkor $4$ marad ki. Hány törp marad ki, ha hatosával állítja őket sorba?",
      },
    },
  },
  '0znhfpp4nj--merlin-tojasai': {
    answer: 6,
    content: {
      hu: {
        problemText: "Merlin $9$ sárkánytojást talált, amiknek a színe piros, zöld vagy fekete, míg az alakja gömb, kocka vagy gyűrű. Minden színből és alakból is $3$-$3$ tojás van, és minden tojás csak egyféle színű és alakú lehet. Azt is észrevette, hogy nincs két tojás, amiknek a színe és az alakja is ugyanolyan. Merlinnek a kiköltéshez úgy kell elhelyeznie a tojásokat egy $3\\times 3$ rekeszes dobozba, hogy megfeleljen az ábrának. Hányféleképpen helyezheti el így a tojásokat?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/19d/XZHw6FanJAGTZ1TF-Merlin_tojasai.svg',
      },
    },
  },
  'ukgkmmefbw--negyzetek': {
    answer: 88,
    content: {
      hu: {
        problemText: "Gandalf felrajzolt a porba két $125$ cm oldalhosszúságú négyzetet, melyeknek az egyik csúcsa közös. A négyzetek csúcsait elnevezte az ábra szerint. Tudjuk, hogy az $A_1$ és $A_2$ csúcsok távolsága $234$ cm, valamint a $B_1$ és $B_2$ csúcsok távolsága $322$ cm. Hány centiméter a $C_1$ és $C_2$ csúcsok távolsága?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/19d/QODXsqTVQOnkVBa1-negyzetek.svg',
      },
    },
  },
  '2pdcyt35m3--fizetes': {
    answer: 992,
    content: {
      hu: {
        problemText: "Alice szeretne vásárolni a Bolond Kalapostól. Alice-nél és a Bolond Kalaposnál is 5-5 darab pozitív egész és nem feltétlen különböző címletű pénzérme van. A vásárlás során Alice odaad néhány pénzérmét a Kalaposnak, aki visszaad a sajátjai közül néhány (akár 0 darab) pénzérmét. Azt veszik észre, hogy így Alice bármely egész értéket pontosan ki tud fizetni 1-től $n$-ig. Mi lehet $n$ legnagyobb értéke?\n\n\\textit{Ha az Alice-nél lévő pénzérmék értéke $1$, $11$, $42$, $69$ és $100$, a Kalaposnál pedig $1$, $1$, $1$, $1$ és $7$, akkor az $1$, $2=11-7-1-1$, $3=11-7-1$, $4=11-7$, $5=11+1-7$ összegek kifizethetőek, de a $6$-ot már nem tudná kifizetni.}",
      },
    },
  },
  'exmfy25msl--lili-homokora': {
    answer: 32,
    content: {
      hu: {
        problemText: "Az ábrán látható homokórában hány $\\text{cm}^2$ a narancsszínű rész területe, ha egy kis négyzet területe $4 ~ \\text{cm}^2$?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/19d/jxIZgdfsugQJbGlg-Lili_homokora.svg',
      },
    },
  },
  'jp7ptleyjh--drakula': {
    answer: 2,
    content: {
      hu: {
        problemText: "Drakula összeadta a csupa páros számjegyeket tartalmazó $2026$-nál nem nagyobb pozitív egész számokat. Milyen számjegyre végződik ez az összeg?",
      },
    },
  },
  '25ozb3v567--osszegszorzatosszeg': {
    answer: 9,
    content: {
      hu: {
        problemText: "Hány olyan kétjegyű pozitív egész szám van, amely megegyezik a számjegyei összegének és a számjegyei szorzatának összegével?\n\n\\textit{A kétjegyű pozitív egész számok a $9$-nél nagyobb és $100$-nál kisebb egészek.}",
      },
      en: {
        problemText: "How many two-digit positive integers are there which are equal to the sum of their digits summed with the product of their digits?",
      },
    },
  },
  'z0r5delz8j--susu': {
    answer: 52,
    content: {
      hu: {
        problemText: "Süsü a két bátyjával találkozott az ábrán körrel jelölt tisztások valamelyikén. Ezután mindhárman elkezdtek egyszerre egy-egy lepkét kergetni. Süsü egyik bátyja $60$ perc múlva érkezett a Nagy Hegyekhez, míg a másik bátyja $70$ perc múlva a Százéves Tölgyfához. Süsü nem emlékszik arra, hogy mikor érkezett meg, de abban biztos, hogy $35$ perc elteltével már a Várban teázott a Kiskirályfival. Mi annak a tisztásnak a kódja, ahonnan indultak, ha bármely két, az ábrán szomszédos tisztás $10$ perc sétára van egymástól?\n\n\\textit{Süsü és a bátyjai nem feltétlenül a legrövidebb úton haladtak a céljaik felé. Minden lépésben egy tisztásról egy szomszédos tisztásra mentek át egyenként $10$ perc alatt, és sosem várakoztak.}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/19d/0HvAKrQVVfMdT4b4-Susu.svg',
      },
    },
  },
  '8k1aoydgzh--labirintus': {
    answer: 41,
    content: {
      hu: {
        problemText: "Az elvarázsolt labirintus nevű játék során egy $5 \\times 6$ négyzetből álló játéktáblán kerül kialakításra egy labirintus, melyben bármely két szomszédos mező között vagy fal van, vagy szabadon lehet közlekedni. A labirintusnak pontosan egy kijárata van, valahol a tábla szélén. Legfeljebb hány fala lehet a labirintusnak a játék végén, ha az útvesztő bármely mezőjéről el lehet jutni bármelyik másikra?\n\n\\textit{A labirintust mindenhonnan fal határolja kívülről, kivéve a kijáratánál. Például az ábrán látható labirintusnak 33 fala van.}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/19d/MJnw7EHhK8mx7nMW-labirintus.svg',
      },
    },
  },
  'mw7kj2n4os--banglades': {
    answer: 4,
    content: {
      hu: {
        problemText: "Áronnak van egy bangladesi és egy német zászlója, melyek téglalap alakúak, és mindkettő rövidebbik oldalának hossza $48$ cm. Németország zászlajának oldalaránya $2:3$, Bangladesé pedig $3:5$. Banglades zászlója egy zöld alapon piros körlap. Áron az asztalán egymásra helyezte ezt a két zászlót úgy, hogy a rövidebb oldalaik illeszkedtek egymásra. Meglepődve vette észre, hogy a bangladesi zászlón lévő kör középpontja pont a német zászló középpontjára került. Hány centiméterrel van elcsúsztatva Banglades zászlaján a kör középpontja a zászló középpontjához képest?",
      },
    },
  },
  'urmsxvaekj--melegites': {
    answer: 36,
    content: {
      hu: {
        problemText: "Gandalf vendégül látja Radagastot. Gandalfnak három kancsó $20$ fokos teája van. Gandalf a három kancsó teát úgy szeretné felszolgálni, hogy mindhárom $80$ fokra van melegítve. Gandalf egy időben két kancsó teát tud egyszerre melegíteni. Ha egy kancsó teát éppen melegít, akkor annak a hőmérséklete percenként $3$ fokot emelkedik, ha pedig nem melegíti, akkor percenként $1$ fokot csökken. Legalább hány percre van szüksége Gandalfnak ahhoz, hogy a három kancsó egyszerre legyen legalább $80$ fokos?\n\n\\textit{Egy kancsó tea tetszőleges hőmérsékletre lehűlhet vagy felmelegedhet.}",
      },
    },
  },
  '1g6m17io3p--dani-oraja': {
    answer: 30,
    content: {
      hu: {
        problemText: "Hány olyan perc van egy nap folyamán, amikor a digitális órán négy egymást követő számjegy látszik?\n\n\\textit{Az óra éjfélkor 23:59-ről 00:00-ra vált. Például a 21:03 ilyen perc, de a 09:12 nem az.}",
      },
    },
  },
  'c05og0pnds--teljes-parositas': {
    answer: 945,
    content: {
      hu: {
        problemText: "Piton professzor $10$ diákot szeretne párokba állítani ahhoz, hogy a párbajozást gyakorolják. Hányféleképpen teheti ezt meg?\n\n\\textit{Két párbaállítást akkor tekintünk különbözőnek, ha valakinek más a párja az egyikben, mint a másikban.}",
      },
    },
  },
  'i0f7lk3vq1--dani-lakasa': {
    answer: 5,
    content: {
      hu: {
        problemText: "Zsuzsi és Zsófi a kínai nagy falon sétáltak. Zsuzsi kíváncsi volt, hogy mi Zsófi házszáma, ezért megkérdezte tőle. Zsófi nem árulta el, de azért azt elmondta, hogy a házszámnak pontosan hat pozitív osztója van, amik közül az egyik a számjegyeinek összege, továbbá Zsófi utcájában a házak $1$-től $60$-ig vannak számozva. Hány olyan szám van, amely a fenti információk alapján lehetne Zsófi házszáma?",
      },
    },
  },
  'objeqfz005--bastya-atlo-nelkul': {
    answer: 44,
    content: {
      hu: {
        problemText: "Az $5\\times 5$-ös sakktáblára szeretnénk elhelyezni $5$ bástyát úgy, hogy egyik se kerüljön a főátlóra, és ne üssék egymást. Hányféleképpen lehet ezt megtenni?\n\n\\textit{Főátlónak a bal felső sarokból jobb alsó sarokba menő átlót nevezzük. Két bástya akkor üti egymást, ha egy sorban vagy oszlopban vannak és nincs köztük másik bábu.}",
      },
    },
  },
  '1sx95k6bxb--imo-shortlist': {
    answer: 7776,
    content: {
      hu: {
        problemText: "A Nemzetközi Matematikai Diákolimpián mindkét nap $3$ feladat szerepel. A feladatok négy témakörre vannak bontva: algebra, geometria, számelmélet és kombinatorika. A szervezők előzetesen minden témakörből kiválasztanak $3$ könnyű, $3$ közepes és $2$ nehéz feladatot. Ezekből a feladatokból állítja össze a zsűri a feladatsort úgy, hogy teljesüljenek a következő feltételek: \\begin{itemize} \\item Az $1.$ és $4.$ könnyű, a $2.$ és $5.$ közepes, a $3.$ és $6.$ nehéz legyen. \\item Az $1$-es, $2$-es, $4$-es és $5$-ös feladatok között mind a négy témakör szerepeljen. \\item Egyik nap sem lehet két azonos témakörű feladat. \\end{itemize} Hányféle feladatsort állíthat össze a zsűri, ha $1.$ feladatnak egy algebra feladatot fognak kitűzni?\n\n\\textit{Az első napon az 1., 2. és 3., a másodikon pedig a 4., 5. és 6. feladatok szerepelnek.}",
      },
      en: {
        problemText: "On the International Mathematical Olympiad there are $3$ problems on both days. The problems are across 4 topics: algebra, geometry, number theory and combinatorics. The organisers initially select $3$ easy, $3$ medium and $2$ hard problems from each topic. Then from these the jury forms the final list of problems in a way such that the following conditions hold:\n\n\\begin{itemize} \\item Problems $1$ and $4$ are easy, $2$ and $5$ are medium, $3$ and $6$ are hard. \\item All four topics should be covered in problems $1$, $2$, $4$ and $5$. \\item No topics should appear more than once on a given day. \\end{itemize}\n\nHow many different ordered problem lists can the jury create if they decided that the first problem will be an algebra?\n\n\\textit{Problems 1, 2, 3 are on the first day and problems 4, 5, 6 are on the second day.}",
      },
    },
  },
  'bhbfhtsd5l--juliska-konyve-negyzetszam': {
    answer: 625,
    content: {
      hu: {
        problemText: "Juliska éppen olvasott, amikor Jancsi elkezdte találgatni, hogy melyik két oldalnál van nyitva Juliska könyve. A kérdései alapján kiderült számára, hogy a két nyitott oldal száma között volt palindromszám, négyzetszám, csupa páros számjegyből álló szám és ötös számjegyet tartalmazó szám is, valamint az egyik szám legalább $10$. Legfeljebb mennyi lehet Juliska könyvében a legnagyobb oldalszám, ha ennek ismeretében Jancsi ki tudja találni Juliska válaszaiból, hogy hányadik oldalaknál van nyitva?\n\n\\textit{Juliska könyvének az oldalai 1-től $n$-ig vannak számozva és Jancsi tudja $n$ értékét, viszont azt nem tudja, hogy a könyv bal vagy jobb oldalai vannak páros számokkal számozva. Azon számokat nevezzük palindromszámoknak, amelyek számjegyeit fordított sorrendben leírva visszakapjuk ugyanazt a számot.}",
      },
    },
  },
  'ax5aymukpu--a-chigai-visszavag-ab': {
    answer: 120,
    content: {
      hu: {
        problemText: "Töltsétek ki a táblázat mezőit az $1, 2, 3, 4, 5, 6$ számjegyekkel úgy, hogy minden sorban és oszlopban minden számjegy pontosan egyszer szerepeljen, és a táblázaton kívülre írt számok azt mutassák, hogy mi a legnagyobb szám, ami előáll az adott sorban/oszlopban két szomszédos mezőben álló szám összegeként. Mi a táblázat sarkaiba kerülő négy szám szorzata?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/19d/xposBHr2lRr1WTz1-a_chigai_visszavag_AB.svg',
      },
    },
  },
  'll41xsiuzc--felvagas-ketto': {
    answer: 138,
    content: {
      hu: {
        problemText: "A félvér táborban $12$ istálló van, melyek egy $3\\times4$-es négyzetrács négyzeteiként helyezkednek el. Kheirón, a tábor vezetője azt a feladatot adta Annabeth Chase-nek, hogy ossza fel a $12$ istálló rendberakását Percy, Grover és Thalia között úgy, hogy mindhárman $4$ istállót rakjanak rendbe. Hányféle beosztást készíthetett Annabeth, ha mindhárman összefüggő területeket kaptak?\n\n\\textit{Két beosztást akkor tekintünk különbözőnek, ha volt olyan istálló, ahova mást osztott be.}",
      },
    },
  },
  'g3kg8kbrd0--szabalyos-93': {
    answer: 174,
    content: {
      hu: {
        problemText: "Egy szabályos kilencszög összes oldalának és átlójának az egyenesét berajzoltuk. Hány szabályos háromszöget határoznak meg ezek az egyenesek?",
      },
      en: {
        problemText: "We have drawn the lines of all sides and diagonals of a regular nonagon (9-gon). How many equilateral triangles are formed by these lines?",
      },
    },
  },
  'gv8pev5kel--lili-kalap': {
    answer: 13,
    content: {
      hu: {
        problemText: "Az ábrán látható kalapban hány $\\text{cm}^2$ a narancsszínű rész területe, ha egy kis négyzet területe $4 ~ \\text{cm}^2$?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/19d/I7UN6ywSEQJmt1QP-Lili_kalap.svg',
      },
    },
  },
  'u9dkewt3lr--viktor-geo': {
    answer: 8,
    content: {
      hu: {
        problemText: "Adott egy $O$ középpontú egységsugarú $k$ kör és egy $e$ érintője. Legyen $f$ egy olyan egyenes, ami merőleges $e$-re és $k$-t két különböző pontban metszi. Legyenek $f$-nek az $e$-vel, illetve $k$-val való metszéspontjai rendre $E$, $A$ és $B$, ebben a sorrendben elhelyezkedve $f$-en. Legyen az $e$ és $BO$ egyenesek metszéspontja $I$. Legyen $g$ az $I$-ből $k$-hoz húzott $e$-től különböző érintő, az érintési pontja legyen $J$. Tudjuk, hogy $g$ merőleges $e$-re. Legyen továbbá a $BI$ és az $AJ$ egyenesek metszéspontja $H$, valamint legyen az $AH$ szakasz hossza $x$. Mennyi $(x^2-4)^2$?",
      },
      en: {
        problemText: "Given are a circle $k$ with centre $O$ and radius $1$ and a line $e$ tangent to $k$. Let $f$ be a line which is perpendicular to $e$ and intersects $k$ in two different points. Let the intersection points of $f$ with $e$ and $k$ respectively be $E$, $A$ and $B$, lying on $f$ in this order. Let the intersection point of lines $e$ and $BO$ be $I$. Let line $g$ be the tangent through $I$ to $k$, which is different to $e$, and let its point of tangency be $J$. Let us assume that $g$ is perpendicular to $e$. Furthermore let the point of intersection of lines $BI$ and $AJ$ be $H$ and let the length of the segment $AH$ be $x$. What is the value of $(x^2-4)^2$?",
      },
    },
  },
  'xfxhq1cha3--ketkilenced-jegyosszeg': {
    answer: 16,
    content: {
      hu: {
        problemText: "Jelölje $t(n)$ az $n$ szám számjegyeinek összegét. Hány jegyű a legkisebb olyan pozitív egész $n$, amelyre $t(2n) =\\frac{2}{9}t(n)$?",
      },
      en: {
        problemText: "Let $t(n)$ denote the sum of the digits of the number $n$. What is the number of digits in the smallest positive integer $n$ such that $t(2n) =\\frac{2}{9}t(n)$?",
      },
    },
  },
  'he6lhe3w1c--szeszelyes-permutacio': {
    answer: 272,
    content: {
      hu: {
        problemText: "Az ábrán látható hét négyzetbe szeretnénk valamilyen sorrendben beírni az $1, 2, \\ldots, 7$ számokat úgy, hogy a feltüntetett egyenlőtlenségek mind igazak legyenek. Minden négyzetbe egy számot írhatunk be és minden számot pontosan egyszer használhatunk. Hányféleképpen tehetjük ezt meg?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/19d/Jrj1XsUZ9uK4CkXP-szeszelyes_permutacio.svg',
      },
    },
  },
  '3vd76qdnvc--boti': {
    answer: 5,
    content: {
      hu: {
        problemText: "Boti, a bébi bástya egy minden irányban végtelen sakktáblán él. Boti minden éjszaka alva jár, ami során mindig átmászik egy oldalszomszédos mezőre, arra viszont nem emlékszik hogy melyikre. Minden délben megmondja neki a sakk királynője, hogy az aktuális mezőjének a négy oldalszomszédján hányszor járt eddig. Ezt a négy számot mindig véletlenszerű sorrendben mondja, tehát Boti nem tudja, hogy közülük melyik szám melyik mezőre vonatkozik. Boti boldog egy napon, ha biztosan tudja, hogy olyan mezőn van, ahol már korábbi napon is volt. Leghamarabb hányadik napon lehet boldog Boti?\n\n\\textit{Boti először az első és második nap közti éjszakán jár alva, napközben nem változtat helyet és emlékszik arra, hogy a korábbi napokon miket mondtak neki.}",
      },
      en: {
        problemText: "Ricky the baby rook lives on a chess board which is infinite in all directions. Ricky walks in his sleep every night, during which he walks to a neighbouring square, but he does not remember which one. Each noon the queen of the chess board tells him how many times he has visited so far each of the four squares neighbouring the square he is currently in. She always tells these numbers in a random order, therefore Ricky can never know which of the numbers is referring to which square. Ricky is happy on days when he can be sure that he is on a square that he has been on before. Which is the first day that Ricky can be happy on?\n\n\\textit{The first time Ricky sleepwalks is on the night between the first and second day. During the day he does not change place and he always remembers what he has been told on the previous days.}",
      },
    },
  },
  'g4vcabfx14--elgraf': {
    answer: 2520,
    content: {
      hu: {
        problemText: "Beni rajzol egy $7$ élű valahány csúcsú összefüggő egyszerű gráfot. Az élekre ráírja az $1,2,...,7$ számokat úgy, hogy minden számot egy élre ír és minden élre egy szám kerül. Ezután Gergő rajzol egy másik gráfot, melynek csúcsai az $1,2,...,7$ számoknak felelnek meg, és akkor köt össze kettőt, ha a hozzájuk tartozó éleknek Beni gráfjában van közös csúcsa. Hányféle lehet ezek alapján Gergő gráfja, ha tudjuk, hogy nincs benne kör?\n\n\\textit{Két gráf különböző, ha van két csúcsuk, melyek az egyikben össze vannak kötve, a másikban pedig nem. Egy gráf akkor egyszerű, ha nem tartalmaz se többszörös élt, se hurokélt.}",
      },
    },
  },
  'qyyxf4yd0u--oldat': {
    answer: 107,
    content: {
      hu: {
        problemText: "Egy varázslónak kezdetben van egy $1$ koncentrációjú oldata kék, és egy $0$ koncentrációjú oldata piros üvegben. A varázsló két, különböző színű üvegben lévő oldat segítségével képes a semmiből egy új oldatot varázsolni egy üres kék vagy piros üvegébe, aminek koncentrációja a két oldat koncentrációjának átlaga. Legfeljebb mennyi lehet $15$ varázslat után a varázsló kék üvegeiben lévő oldatok koncentrációinak összege? \\textbf{Válaszként a tört egyszerűsített alakjában a számláló és a nevező összegét adjátok meg!}\n\n\\textit{Az oldatok nem tölthetőek át más üvegbe. Amikor a varázsló új oldatot varázsol, a két felhasznált üveg színe és tartalma nem változik.}",
      },
      en: {
        problemText: "A wizard has one solution with concentration $1$ in a blue bottle, and another solution with concentration $0$ in a red bottle. With the help of two bottles of different colours, the wizard can magically create a new solution in an empty red or blue bottle, which has concentration the average of the concentrations of the used solutions. At most how much can be the sum of the concentrations in the blue bottles of the wizard after $15$ magical creations? \\textbf{Answer with the sum of the numerator and the denominator in the simplified form of the fraction.}\n\n\\textit{The solutions cannot be poured from one bottle to another. When the wizard makes a new solution, the colours and contents of the used bottles don't change.}",
      },
    },
  },
  'eyjv03azwy--hatvanytorony-konnyu': {
    answer: 2025,
    content: {
      hu: {
        problemText: "Legyen $a_1=3$, és minden $n\\ge 1$ esetén legyen $a_{n+1}=3^{a_n}$. Az $a_1, a_2, \\ldots, a_{2026}$ számok közül hány végződik $7$-es számjegyre?",
      },
    },
  },
  'p0dada0ekg--juliska-konyve': {
    answer: 625,
    content: {
      hu: {
        problemText: "Juliska éppen olvasott, amikor Jancsi elkezdte találgatni, hogy melyik két oldalnál van nyitva Juliska könyve. A kérdései alapján kiderült számára, hogy a két nyitott oldal száma között volt palindromszám, hatványszám, csupa páros számjegyből álló szám és ötös számjegyet tartalmazó szám is, valamint az egyik szám legalább $10$. Legfeljebb mennyi lehet Juliska könyvében a legnagyobb oldalszám, ha ennek ismeretében Jancsi ki tudja találni Juliska válaszaiból, hogy hányadik oldalaknál van nyitva?\n\n\\textit{Juliska könyvének az oldalai $1$-től $n$-ig vannak számozva és Jancsi tudja $n$ értékét, viszont azt nem tudja, hogy a könyv bal vagy jobb oldalai vannak páros számokkal számozva. Azon számokat nevezzük palindromszámoknak, amelyek számjegyeit fordított sorrendben leírva visszakapjuk ugyanazt a számot, hatványszámoknak pedig azon pozitív egészeket, melyek előállnak $a^b$ alakban, ahol $a$ és $b$ pozitív egészek és $b\\ge 2$.}",
      },
      en: {
        problemText: "While Juliet was secretly reading a book, Romeo became quite curious about the numbers of the two pages her book is currently opened at. He asked her a few questions, from which he got to know a few things: among the two page numbers, there was at least one palindrome, at least one perfect power, at least one number with every digit being even, at least one number containing the digit $5$ at least once, and at least one number greater than or equal to $10$. From all of this information, Romeo could uniquely determine the two page numbers. What is the maximum possible value for the page number of the book?\n\n\\textit{The pages of Juliet's book are numbered in increasing order from $1$ to $n$, and Romeo knows the value of $n$. However, Romeo does not know whether the even-numbered pages are on the left or on the right. A number is called palindrome if you get the exact same number when you write its digits in the reverse order. A positive integer is called a perfect power if it can be written in the form $a^b$, where $a$ and $b$ are positive integers, and $b\\geq 2$.}",
      },
    },
  },
  'mzfdjnbqo2--beszelgetes-korasztalnal': {
    answer: 322,
    content: {
      hu: {
        problemText: "Egy $12$ fős bűnbanda egy kerek asztal körül tart megbeszélést. Mindenki maga elé néz, vagy kölcsönösen beszélget valamelyik szomszédjával. Hányféleképpen nézhet ki a megbeszélés?\n\n\\textit{Két megbeszélést akkor tekintünk különbözőnek, ha van két olyan ember, akik az egyik esetben beszélgetnek egymással, a másikban nem.}",
      },
      en: {
        problemText: "A group of $12$ thieves is holding a meeting at a round table. Every thief either engages in a mutual conversation with one of his neighbours, or just stares ahead without talking with anyone. In how many different configurations can the conversations take place?\n\n\\textit{Two configurations are considered different if there are two people who are talking with each other in one configuration but not in the other.}",
      },
    },
  },
  'emdkavv7d3--a-chigai-visszavag-cd': {
    answer: 120,
    content: {
      hu: {
        problemText: "Töltsétek ki a táblázat mezőit az $1, 2, 3, 4, 5, 6$ számjegyekkel úgy, hogy minden sorban és oszlopban minden számjegy pontosan egyszer szerepeljen, és a táblázaton kívülre írt számok azt mutassák, hogy mi a legnagyobb szám, ami előáll az adott sorban/oszlopban két szomszédos mezőben álló szám összegeként. Mi a táblázat sarkaiba kerülő négy szám szorzata?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/19d/29qpKVrz8Sis2Grm-a_chigai_visszavag_CD.svg',
      },
      en: {
        problemText: "Fill the squares of the $6\\times 6$ grid with the digits $1, 2, 3, 4, 5, 6$ such that in every row and every column, each digit appears exactly once. The numbers outside the table denote the largest possible sum of two adjacent numbers in that row or column. What is the product of the four numbers in the corners of the $6\\times 6$ grid?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/19d/29qpKVrz8Sis2Grm-a_chigai_visszavag_CD.svg',
      },
    },
  },
  'ptfjlivdxf--reszhalmaz-szorzat': {
    answer: 6912,
    content: {
      hu: {
        problemText: "Mógus professzor megkérte Harryt, hogy gondoljon $4$ különböző pozitív egész számra, majd írja fel egy lapra az összes nem üres részhalmazukban a számok összegét és ne mutassa meg. Ezután Harry összeszorozta a papíron szereplő $15$ számot, azonban mielőtt Harry elmondta volna az eredményt, Mógus professzor mondott egy olyan pozitív egész számot, amelyről biztosan tudja, hogy osztja ezt a szorzatot. Mi a legnagyobb szám, amit Mógus professzor mondhatott? \\textbf{Válaszként a megoldás 10000-es maradékát adjátok meg!}",
      },
    },
  },
  'qcjplt8ang--reszosszegek-szorzata': {
    answer: 17,
    content: {
      hu: {
        problemText: "Egész számok egy $10$ elemű $H$ halmazának összes nem üres részhalmazára képezzük a részhalmaz elemeinek összegét, az így kapott $1023$ szám szorzatát jelölje $P$. Mennyi az olyan prímszámok összege, amelyek bármely, a leírt tulajdonságokkal rendelkező $H$ halmazra osztják a $H$-hoz tartozó $P$ szorzatot?\n\n\\textit{A halmaz minden eleme különböző.}",
      },
      en: {
        problemText: "If $H$ is a subset of the integer numbers of size $10$, then for all of its non-empty subsets we take the sum of its elements. Let $P(H)$ denote the product of these $1023$ numbers. What is the sum of all the prime numbers which divide $P(H)$ for all possible sets $H$?\n\n\\textit{All elements of a set are different.}",
      },
    },
  },
  'bhp3iopsx6--vegtelen-dobas-nehez': {
    answer: 101,
    content: {
      hu: {
        problemText: "Moriarty professzor végtelen sokszor feldob egy szabályos dobókockát. Mennyi a valószínűsége annak, hogy előbb dob $6$-ost, mint három alkalommal páratlan számot? \\textbf{Válaszként a tört egyszerűsített alakjában a számláló és a nevező összegét adjátok meg!}\n\n\\textit{A három páratlan számot nem kell közvetlenül egymás után dobnia.}",
      },
      en: {
        problemText: "Moriarty professor throws with a regular dice infinitely many times. What is the probability that he throws a $6$ before throwing odd numbers three times? \\textbf{Answer with the sum of the numerator and the denominator in the simplified form of the fraction.}\n\n\\textit{The three odd numbers do not need to be thrown consecutively.}",
      },
    },
  },
  'k5yp7xvnww--polinomvagas': {
    answer: 3,
    content: {
      hu: {
        problemText: "Jelölje $T_k(q(x))$ a $q(x)$ polinom legfeljebb $k$-adfokú tagjaiból képzett polinomot. Legyen $p(x)$ egy $2026$-odfokú egész együtthatós polinom, amelyre $T_i(p(x))$ osztja $p(x)$-et minden $0 \\le i \\le 2026$ egészre. Legfeljebb hány különböző együtthatója lehet $p(x)$-nek?\n\n\\textit{Például $T_3\\left(x^4 +0x^3+2x^2+0x-\\frac{1}{2}\\right) = 0x^3 + 2x^2+0x-\\frac{1}{2}$. A $T_i(p(x))$ polinom akkor osztja a $p(x)$ polinomot, ha létezik olyan $t(x)$ egész együtthatós polinom, amelyre $T_i(p(x))\\cdot t(x)=p(x)$.}",
      },
      en: {
        problemText: "Let $T_k(q(x))$ denote the polynomial which is obtained from the polynomial $q(x)$ by only taking its terms of degree at most $k$ and deleting the rest of its terms. Let $p(x)$ be a polynomial of degree $2026$ with integer coefficients, such that $T_i(p(x))$ divides $p(x)$ for every integer $0 \\le i \\le 2026$. What is the maximum possible number of different coefficients that $p(x)$ can have?\n\n\\textit{For example, $T_3\\left(x^4 +0x^3+2x^2+0x-\\frac{1}{2}\\right) = 0x^3 + 2x^2+0x-\\frac{1}{2}$. We say that the polynomial $T_i(p(x))$ divides the polynomial $p(x)$ if there exists a polynomial $t(x)$ with integer coefficients such that $T_i(p(x))\\cdot t(x)=p(x)$.}",
      },
    },
  },
  'bie1ozv1us--vegyes-tortek': {
    answer: 3,
    content: {
      hu: {
        problemText: "Benedek két törtszámról tudja, hogy a szorzatuk egy egész szám és hogy őket egyszerűsített vegyes tört alakban felírva a felírt hat darab egész szám az $1, 2, 3, 4, 5, 6$ számok. Hányféle lehet ennek a két törtnek a halmaza?\n\n\\textit{A $\\frac{p}{q}$ törtszám egyszerűsített vegyes tört alakja $x\\frac{y}z$, ahol $x$ a szám egészrészével egyenlő és $\\frac{y}z$ a szám törtrészének egyszerűsített tört alakja.}",
      },
      en: {
        problemText: "Benedek wrote two rational numbers on the board. Their product is an integer, and when writing both numbers in their simplified mixed fraction form, the six integers appearing in these two forms are $1, 2, 3, 4, 5, 6$ in some order. What is the number of possible pairs of rational numbers that Benedek could have written on the board? (The order of the two rational numbers does not matter.)\n\n\\textit{The rational number $\\frac{p}{q}$ has simplified mixed fraction form $x+\\frac{y}z$, where $x$ is the integer part of the number, and $\\frac{y}z$ is the simplified form of the fractional part of the number.}",
      },
    },
  },
  '066zmicfyi--szeszelyes-permutacio-9': {
    answer: 7936,
    content: {
      hu: {
        problemText: "Az ábrán látható kilenc négyzetbe szeretnénk valamilyen sorrendben beírni az $1, 2, \\ldots, 9$ számokat úgy, hogy a feltüntetett egyenlőtlenségek mind igazak legyenek. Minden négyzetbe egy számot írhatunk be és minden számot pontosan egyszer használhatunk. Hányféleképpen tehetjük ezt meg?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/19d/avmqPMKPmamfRwPb-szeszelyes_permutacio_9.svg',
      },
      en: {
        problemText: "We would like to enter the numbers $1, 2, \\ldots, 9$ into the nine squares below, in some order. The inequalities must be correct. In each square, we must write exactly one number, and each number must be used exactly once. In how many ways can we do this?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/19d/avmqPMKPmamfRwPb-szeszelyes_permutacio_9.svg',
      },
    },
  },
  'tl039esk75--trapez': {
    answer: 6391,
    content: {
      hu: {
        problemText: "Hány olyan trapéz van, amelynek oldalai egész hosszúságúak és a kerülete $85$ egység?\n\n\\textit{Két trapézt akkor tekintünk különbözőnek, ha nem egybevágóak.}",
      },
      en: {
        problemText: "What is the number of distinct trapezoids that have four integer-length sides and a total perimeter of $85$ units?\n\n\\textit{Two trapezoids are considered distinct if they are not congruent. Trapezoid is a quadrilateral that has at least one pair of parallel sides.}",
      },
    },
  },
};
