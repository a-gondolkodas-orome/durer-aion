import type { CompetitionBank, ProblemBank } from '../src/sources';

// Edition 17's online round, relay only, as the relay practice site serves
// it: one competition per category, and the problems their relays use, each
// written once. Released, so the practice site may import it.
//
// Its answers are the solutions': the source's answer key is an older year's.
// The source gives no points, so these are edition 19's and 20's.
//
// The wind map is redrawn in TikZ rather than kept as the source's table,
// whose cells are oblong where the map's are square.

export const competitions: CompetitionBank = {
  'q0ophp9vvw--17-online-c': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'gek61svq58--vilagitotornyok-jelzese', points: 3 },
        { problemId: 'ph1ncjrszv--ananasz-banan-utak', points: 3 },
        { problemId: '646efrpt3o--szamzar-maradekok', points: 4 },
        { problemId: '81oz7q9s1t--kalozok-es-majmok-labai', points: 4 },
        { problemId: 'ir71g73rvb--vitorlak-osszterulete', points: 4 },
        { problemId: 'wnv70gidxk--egymasra-nezo-szobrok', points: 5 },
        { problemId: 'le5uxlttxm--szelfujas-terkepen', points: 5 },
        { problemId: '6os18cb2zn--ketszer-festett-kocka', points: 6 },
        { problemId: 'zz3tjmd54x--tompaszogu-haromszogek-negyzeten', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 17, round: 'online', category: 'C' },
  },
  '40x17a67ns--17-online-d': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'ph1ncjrszv--ananasz-banan-utak', points: 3 },
        { problemId: '646efrpt3o--szamzar-maradekok', points: 3 },
        { problemId: '81oz7q9s1t--kalozok-es-majmok-labai', points: 4 },
        { problemId: '7zawn1406c--matrozok-fustjelei', points: 4 },
        { problemId: 'zos1gfhj05--kincskereses-haloval', points: 4 },
        { problemId: 'le5uxlttxm--szelfujas-terkepen', points: 5 },
        { problemId: '6os18cb2zn--ketszer-festett-kocka', points: 5 },
        { problemId: 'l7c934zwpd--kalozok-penzcserei', points: 6 },
        { problemId: '52m56563d7--negyzet-belso-pontja', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 17, round: 'online', category: 'D' },
  },
  'qkkecdnnbs--17-online-e': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: '81oz7q9s1t--kalozok-es-majmok-labai', points: 3 },
        { problemId: '7zawn1406c--matrozok-fustjelei', points: 3 },
        { problemId: 'zos1gfhj05--kincskereses-haloval', points: 4 },
        { problemId: '76p3kx70wv--egymasba-rakott-ladak', points: 4 },
        { problemId: 'le5uxlttxm--szelfujas-terkepen', points: 4 },
        { problemId: '6os18cb2zn--ketszer-festett-kocka', points: 5 },
        { problemId: 'l7c934zwpd--kalozok-penzcserei', points: 5 },
        { problemId: '52m56563d7--negyzet-belso-pontja', points: 6 },
        { problemId: 'ikon62xbos--szamzar-tizenegyszeres', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 17, round: 'online', category: 'E' },
  },
};

export const problems: ProblemBank = {
  'gek61svq58--vilagitotornyok-jelzese': {
    answer: 252,
    content: {
      hu: {
        problemText: "Egy öböl két oldalán áll egy-egy világítótorony. Az egyik 18, a másik pedig 28 másodpercenként jelez. Ebben a másodpercben jelzett mindkét világítótorony. Hány másodperc múlva fog a két torony ismét ugyanakkor jelezni?",
      },
    },
  },
  'ph1ncjrszv--ananasz-banan-utak': {
    answer: 8,
    content: {
      hu: {
        problemText: "Egy kalózcsapat az Ananász-szigetről a Banán-szigetre szeretne eljutni. Útközben úgy döntenek, hogy néhány szigetet is meglátogatnak. Hányféleképpen tudják megtenni az útjukat, hogyha csak az ábrán jelölt szakaszokon haladhatnak; a nyíllal jelölt szakaszon olyan erős az áramlat, hogy ott csak a jelzett irányba tudnak menni, továbbá minden szigeten legfeljebb egyszer járhatnak?",
        imageUrl: "https://durerimages.s3.eu-north-1.amazonaws.com/17o/lc9CjRGNHxCi8rDA-utszamolas.svg",
      },
    },
  },
  '646efrpt3o--szamzar-maradekok': {
    answer: 71,
    content: {
      hu: {
        problemText: "A kalózok egy lakatlan szigeten hagytak egy kinccsel teli ládát, amire egy számzárral védett lakatot tettek. A kincskeresőknek elárulták, hogy a kód a legkisebb olyan pozitív egész szám, ami $3$-mal osztva $2$ maradékot ad, $5$-tel osztva $1$ maradékot ad és $8$-cal osztva $7$ maradékot ad. Mi a láda kódja?",
      },
    },
  },
  '81oz7q9s1t--kalozok-es-majmok-labai': {
    answer: 8,
    content: {
      hu: {
        problemText: "Egy hajó legénysége kalózokból és majmokból áll. A kalózok között vannak egy-, illetve kétlábúak, a majmoknak pedig négy lábuk van. Eredetileg a lábak átlagos száma $1{,}75$. Egy szép nyári napon egy újabb (szintén négylábú) kismajommal bővült a legénység. Ekkor a lábak átlagos száma $2$-re nőtt. Hány tagja volt eredetileg a legénységnek?",
      },
    },
  },
  'ir71g73rvb--vitorlak-osszterulete': {
    answer: 78,
    content: {
      hu: {
        problemText: "A vitorlakészítő műhely $5\\,\\mathrm{m}\\times 6\\,\\mathrm{m}$-es vászondarabokat rendel, majd minden darabot felvágnak olyan egybevágó téglalap alakú vitorlákra, melyek minden oldalának hossza méterben mérve egész szám. Az irodában minden így elkészíthető különböző vitorlából pontosan egyet állítottak ki. Hány négyzetméter a kiállított vitorlák összterülete?\n\n\\textit{Felvágásról beszélünk akkor is, ha a vászondarab egyben marad. Két vitorla különböző, ha nem egybevágók. Például egy $1\\,\\mathrm{m}\\times 2\\,\\mathrm{m}$-es vitorla ki van állítva, mivel egy $5\\,\\mathrm{m}\\times 6\\,\\mathrm{m}$-es vászondarab felvágható az $1\\,\\mathrm{m}\\times 2\\,\\mathrm{m}$-es téglalappal egybevágó darabokra.}",
      },
    },
  },
  'wnv70gidxk--egymasra-nezo-szobrok': {
    answer: 32,
    content: {
      hu: {
        problemText: "Egy négyzet alakú szoba minden sarkában áll egy-egy szobor, amelyek eredetileg valamelyik fallal párhuzamos irányba néznek (fel, le, jobbra vagy balra, példa az ábrán). Az állásukat két gombbal tudjuk szabályozni, az egyikkel a felső két szobrot tudjuk egyszerre, a másikkal a jobb oldalon lévő két szobrot tudjuk egyszerre az óramutató járásával megegyező irányba forgatni $90^{\\circ}$-kal. Hány olyan lehetséges kiinduló állása van a négy szobornak, amelyből el tudjuk érni, hogy minden szobor egy olyan szobrot nézzen, amely őt nézi?\n\n\\textit{Két kiinduló állás különböző, ha van olyan szobor, ami nem ugyanabba az irányba néz.}",
        imageUrl: "https://durerimages.s3.eu-north-1.amazonaws.com/17o/VE2J2HeAT1kprgPz-szobrok.svg",
      },
    },
  },
  'le5uxlttxm--szelfujas-terkepen': {
    answer: 18,
    content: {
      hu: {
        problemText: "Az alábbi térképen a szélcsendes A, B és C szigeteken kívül minden négyzetben fúj a szél a négy irány valamelyikébe (az ábrán: fel, le, jobbra vagy balra). Ha egy csónak a térkép egy mezőjén van, akkor onnan a szél irányában továbbsodródik a szomszédos mezőre. Tudjuk, hogy az X négyzetről induló csónakok elsodródnak a B szigetre, az Y-ról indulók pedig a C szigetre anélkül, hogy elhagynák a térképet. Ha egy hajó valamikor egy szigeten van, onnan a szélcsend miatt nem tud továbbmenni. Legfeljebb hány olyan mező lehet, ahonnan indulva a szél sodrása az A szigetre visz a térkép elhagyása nélkül (magát az A szigetet is beleértve)?",
        imageUrl: "https://durerimages.s3.eu-north-1.amazonaws.com/17o/r69fSviTSpBj0yuK-szelfujas.svg",
      },
    },
  },
  '6os18cb2zn--ketszer-festett-kocka': {
    answer: 14,
    content: {
      hu: {
        problemText: "Timi kapott a szülinapjára 27 darab egybevágó fehér kockát, amiből azonnal egy nagyobb, $3\\times 3\\times 3$-as kockát épített. Testvére, András, pirosra festette a nagy kocka három olyan oldalát, melyek egy csúcsban találkoznak, majd megszáradás után a kockát szétszedte, és a 27 kis kockából egy másik $3\\times 3\\times 3$-as kockát rakott össze. Kishúguk, Nóri, pirosra festette az új nagy kocka három olyan oldalát, melyek egy csúcsban találkoznak. Ezek után legfeljebb hány olyan kis kocka lehet, aminek legalább 3 oldala piros?",
      },
    },
  },
  'zz3tjmd54x--tompaszogu-haromszogek-negyzeten': {
    answer: 44,
    content: {
      hu: {
        problemText: "Hány olyan háromszög van, amelynek csúcsai az alábbi négyzet csúcsai és oldalfelező pontjai közül kerülnek ki, és van olyan szöge, ami legalább $90^{\\circ}$-os?\n\n\\textit{Két háromszög akkor számít különbözőnek, ha legalább egy csúcsukban eltérnek.}",
        imageUrl: "https://durerimages.s3.eu-north-1.amazonaws.com/17o/vhBg0wrKdNX0yQYF-tompaszoguek.svg",
      },
    },
  },
  '7zawn1406c--matrozok-fustjelei': {
    answer: 3552,
    content: {
      hu: {
        problemText: "Négy matróz egy lakatlan szigeten ragadt. Segítséget akarnak szerezni, ezért a sziget északi és déli partján egy-egy állomást állítottak fel, mindkettőn egyszerre egy matróz tud füstjeleket küldeni. Tegnap minden matróz valamely egész órában kezdte el a füstjelzést, majd pontosan két órán keresztül csinálta ezt. Hányféleképpen tehették ezt meg, ha minden matróz csak egyszer jelzett, és reggel 8 óra előtt és délután 3 óra után nem volt látható füst az égen?\n\n\\textit{Két eset akkor különböző, ha van olyan matróz, aki nem ugyanakkor vagy nem ugyanott küld füstjeleket.}",
      },
    },
  },
  'zos1gfhj05--kincskereses-haloval': {
    answer: 4,
    content: {
      hu: {
        problemText: "Balszerencsés Bertold és Peches Panna kimennek a Terjedelmes Tengerre kincset keresni. A Terjedelmes Tenger négyzet alakú, és $4\\times 4$ darab szektorra van felosztva. A két jóbarátnak van egy hálója, amit ha a tenger valamelyik szektorában a vízbe dobnak, akkor az ott és az azzal oldalszomszédos szektorokban lévő kincseket tudják kihalászni. Legalább hány szektorban van kincs, ha már első próbálkozásra biztosan találnak kincset, akárhova is dobják a hálójukat?",
      },
    },
  },
  'l7c934zwpd--kalozok-penzcserei': {
    answer: 21,
    content: {
      hu: {
        problemText: "Két kalóz, Zorka és Kristóf üzletelni szeretne egymással. Zorkának egy darab $1$ dollárosa és kettő darab $3$ dollárosa van, míg Kristófnak három darab $5$ dollárosa. Az ősi kalóztörvény szerint azonban csak háromféle műveletet hajthatnak végre egymás között (azokat viszont akárhányszor és bármilyen sorrendben): \\begin{itemize} \\item Egy $3$ dollárost egy $5$ dollárosra cserélnek; \\item Egy $1$ dollárost egy $3$ dollárosra cserélnek; \\item Az egyikük ad a másiknak egy $1$ dollárost. \\end{itemize}\n\nZorka minden csere után felírja egy lapra, hogy éppen mennyi pénze van. Legfeljebb hány különböző szám szerepelhet a cserék végeztével Zorka lapján?",
      },
    },
  },
  '52m56563d7--negyzet-belso-pontja': {
    answer: 26,
    content: {
      hu: {
        problemText: "Az $ABCD$ négyzet belsejében vegyük fel a $P$ pontot úgy, hogy $CDP\\sphericalangle=19^{\\circ}$ és $PAB\\sphericalangle=52^{\\circ}$. Hány fokos a $PBC \\sphericalangle$?",
      },
    },
  },
  '76p3kx70wv--egymasba-rakott-ladak': {
    answer: 720,
    content: {
      hu: {
        problemText: "Alex kalózkapitány újabb rablókörútjára készül, ehhez készíti elő a kincsesládáit. Összesen hat üres ládája van, melyek különböző méretűek, ezeket szeretné egymásba rakni, hogy kisebb helyen is elférjenek. Mindegyik ládának két rekesze van, egy aranyos és egy ezüstös rekesz. Egy láda a nála nagyobb ládák bármely rekeszébe belefér. A bepakolás után minden láda minden rekeszében legfeljebb egy láda van, de az az egy láda tartalmazhat a belsejében további ládát vagy ládákat. Hányféleképpen pakolhat be Alex kapitány, ha végül minden láda bekerül a legnagyobba?\n\n\\textit{Két bepakolást akkor tekintünk különbözőnek, ha van olyan láda, ami más ládába, vagy ugyanazon láda másik rekeszébe került.}",
      },
    },
  },
  'ikon62xbos--szamzar-tizenegyszeres': {
    answer: 2727,
    content: {
      hu: {
        problemText: "A kalózok egy lakatlan szigeten hagytak egy kinccsel teli ládát, amire egy négyjegyű számzárral védett lakatot tettek. A kincskeresőknek elárulták, hogy a kódban nincsen $0$ számjegy, és ha összeadják azokat a négyjegyű számokat, amik megkaphatók a kód számjegyeinek összekeverésével, akkor pont a kód $11$-szeresét kapják. Mi a kincsesláda kódja?\n\n\\textit{Például az $1161$ szám számjegyeinek összekeverésével megkapható számok: $1116, 1161, 1611, 6111$.}",
      },
    },
  },
};
