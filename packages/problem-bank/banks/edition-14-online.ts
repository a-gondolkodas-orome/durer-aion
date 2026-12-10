import type { CompetitionBank, ProblemBank } from '../src/sources';

// Edition 14's online round, relay only, as the relay practice site serves it:
// one competition per category, and the problems their relays use, each written
// once. Released, so the practice site may import it.
//
// The round's last problem in each category was a strategy game, which is not
// a relay problem: it is left out.

export const competitions: CompetitionBank = {
  'cqz9lhtj77--14-online-c': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'zd5ozx3hzn--buvosnegyzet', points: 3 },
        { problemId: 'hhakf1rz9q--negyszog-jelolt-szoge', points: 3 },
        { problemId: 'njxx6cbskk--dobokocka', points: 4 },
        { problemId: 'en9cklkr6i--tarkal', points: 4 },
        { problemId: 'zvfwvyhfui--tomika', points: 4 },
        { problemId: 'agco708x31--mindenegyenlo', points: 5 },
        { problemId: '68b55l63g3--robot', points: 5 },
        { problemId: 'vilfe41vpl--csaladauto', points: 6 },
        { problemId: 'fup9e8vfq7--novo3jegyu', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 14, round: 'online', category: 'C' },
  },
  '8nqk4zu1up--14-online-d': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'n3mg5ciwck--buvosnegyzet5x5', points: 3 },
        { problemId: 'en9cklkr6i--tarkal', points: 3 },
        { problemId: 'njxx6cbskk--dobokocka', points: 4 },
        { problemId: '68b55l63g3--robot', points: 4 },
        { problemId: 'd6uq1n04fh--sultkrumpli', points: 4 },
        { problemId: '9v2erydfub--geo', points: 5 },
        { problemId: 'i40yb9jvuh--susu', points: 5 },
        { problemId: 'yivr48dnz4--ketfele-szamjegykartya', points: 6 },
        { problemId: 'tg0qj9mat8--kirakos', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 14, round: 'online', category: 'D' },
  },
  'i4jrsuh7e5--14-online-e': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'zvfwvyhfui--tomika', points: 3 },
        { problemId: '9v2erydfub--geo', points: 3 },
        { problemId: '68b55l63g3--robot', points: 4 },
        { problemId: 'vilfe41vpl--csaladauto', points: 4 },
        { problemId: 'i40yb9jvuh--susu', points: 4 },
        { problemId: 'yivr48dnz4--ketfele-szamjegykartya', points: 5 },
        { problemId: 'pl9t57fcr1--huszar-tizszer-tizes-tablan', points: 5 },
        { problemId: 'tg0qj9mat8--kirakos', points: 6 },
        { problemId: 'qmwns5j3ka--varos', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 14, round: 'online', category: 'E' },
  },
};

export const problems: ProblemBank = {
  'zd5ozx3hzn--buvosnegyzet': {
    answer: 4,
    content: {
      hu: {
        problemText: "Timi kiegészítette az alábbi táblázatot az $1,2,3,4$ számokkal úgy, hogy minden oszlopba és minden sorba minden számból pontosan egy került. Milyen szám kerülhetett $x$ helyére?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/14o/z2pbjHCehebgMh9c-buvosnegyzet.svg',
      },
    },
  },
  'hhakf1rz9q--negyszog-jelolt-szoge': {
    answer: 60,
    content: {
      hu: {
        problemText: "Hány fokos az ábrán ?-lel jelölt szög?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/14o/5zK1Eb6FnhQFV9gM-4szogszog.svg',
      },
    },
  },
  'njxx6cbskk--dobokocka': {
    answer: 37,
    content: {
      hu: {
        problemText: "Mennyi az alábbi három szabályos dobókocka ábrán nem látható oldalain szereplő számok összege? \\\\ \\textit{Megjegyzés: A dobókockán a számok 1-től 6-ig szerepelnek.}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/14o/WHuJVEQgvnjXs7bg-dobokocka.svg',
      },
    },
  },
  'en9cklkr6i--tarkal': {
    answer: 20,
    content: {
      hu: {
        problemText: "Kartal, Tarkal, Lartak és Raltak egy baráti társaság tagjai. Szeretnének új barátokat szerezni, de csak olyan emberekkel hajlandóak találkozni, akiknek a neve a KARTAL szóból a mássalhangzók felcserélésével megkapható. Legfeljebb hány új barátjuk lehet, ha egy keresztnevű emberből csak egy lehet a baráti körben?",
      },
    },
  },
  'zvfwvyhfui--tomika': {
    answer: 13,
    content: {
      hu: {
        problemText: "Nagymama $91$ sütit sütött és egyenlően elosztotta unokái között. Nagypapa búskomoran tapasztalta, hogy egy árva süti sem jutott neki. Hány sütit kapott egy unoka, ha tudjuk, hogy Anna még csak a második sütit ette, amikor Tomika már a $9$-ediket is bezabálta?",
      },
    },
  },
  'agco708x31--mindenegyenlo': {
    answer: 4,
    content: {
      hu: {
        problemText: "A 2020 egy olyan szám, amelyben a számjegyek száma, a számjegyek összege és a nemnulla számjegyek szorzata (abban az esetben, ha csak egy ilyen van, akkor maga a számjegy) megegyezik. Hány ilyen 2020-nál kisebb pozitív egész szám van?",
      },
    },
  },
  '68b55l63g3--robot': {
    answer: 35,
    content: {
      hu: {
        problemText: "Egy robot az alábbi tábla bal alsó mezőjéből indult el egyenesen felfelé. Minden mezőn vagy továbbment egyenesen vagy elkanyarodott valamelyik irányba 90 fokkal. A robot akkor állt meg, amikor visszaért a kiindulási mezőre. Hányszor kanyarodott az útja során, ha tudjuk, hogy minden mezőre pontosan egyszer lépett rá, és minden vastag vonallal körbevett területre pontosan egyszer lépett be?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/14o/E6WV778aqyZbK5Ww-robot.svg',
      },
    },
  },
  'vilfe41vpl--csaladauto': {
    answer: 18,
    content: {
      hu: {
        problemText: "Egy család (anyuka, apuka, nagymama, kisfiú, kislány) utazik egy 5 fős személyautóban. Vezetni csak anyuka és apuka tud. A kocsiban a gyerekek nem ülhetnek elöl, valamint apuka nem szeretne nagymama mellé ülni. Hányféleképpen helyezkedhetnek el a kocsiban?\n\n\\textit{Egy kocsiban elöl 2 hely, hátul 3 hely van, és két hely akkor szomszédos, ha azonos sorban egymás mellett vannak.}",
      },
    },
  },
  'fup9e8vfq7--novo3jegyu': {
    answer: 14,
    content: {
      hu: {
        problemText: "Gábor felírt néhány háromjegyű számot növekvő sorrendben úgy, hogy azok számjegyeinek összegei szigorúan csökkenő sorrendben legyenek. Legfeljebb hány számot írhatott fel Gábor?",
      },
    },
  },
  'n3mg5ciwck--buvosnegyzet5x5': {
    answer: 1,
    content: {
      hu: {
        problemText: "Timi kiegészítette az alábbi táblázatot az $0,1,2,3,4$ számokkal úgy, hogy minden oszlopba és minden sorba minden számból pontosan egy került. Milyen szám kerülhetett $x$ helyére?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/14o/XSq1IEPxYF8ZEEbE-buvosnegyzet5x5.svg',
      },
    },
  },
  'd6uq1n04fh--sultkrumpli': {
    answer: 110,
    content: {
      hu: {
        problemText: "Ákos rendelt egy adag csirkefalatot és hagymakarikát. Hiába kérte külön, egy dobozba öntötték össze, ezért mérgében megette a csirkefalatok ötödét. Így másfélszer annyi hagymakarika maradt, mint csirkefalat. Ezután Kristóf megevett 44 hagymakarikát, mert aznap már nem akart emberek közé menni. Így már csak $\\frac{2}{5}$-ször annyi hagymakarika volt, mint csirkefalat. Hány darab csirkefalatot és hagymakarikát rendelt összesen Ákos?",
      },
    },
  },
  '9v2erydfub--geo': {
    answer: 36,
    content: {
      hu: {
        problemText: "Az $ABCD$ téglalap $AB$ oldala $8$ egység, $AC$ átlójának hossza pedig $17$ egység. A $BC$ oldal egy belső pontja $E$. Hány területegység az $AEC$ háromszög területe, ha tudjuk, hogy az $AE$ szakasz $10$ egység hosszú?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/14o/40H6N29lxhUHDOf3-geo.svg',
      },
    },
  },
  'i40yb9jvuh--susu': {
    answer: 41,
    content: {
      hu: {
        problemText: "Mint az közismert, Süsünek, a sárkánynak csak egy feje van, ám öt testvérének mindegyikének több is. Süsü testvérei egy nap körbeülnek egy nagy asztalt és minden sárkány szóvivő feje közli a többiekkel, hogy nekik átlagosan hány fejük van. A következő mondatok hangzanak el: \\begin{itemize} \\item Nektek átlagosan 7 fejetek van. \\item Nektek átlagosan 9 fejetek van. \\item Nektek átlagosan 8 fejetek van. \\item Nektek átlagosan 8 fejetek van. \\item Nektek átlagosan 9 fejetek van. \\end{itemize} Hány feje van összesen Süsü öt testvérének?",
      },
    },
  },
  'yivr48dnz4--ketfele-szamjegykartya': {
    answer: 8,
    content: {
      hu: {
        problemText: "Marvin kirakott két pozitív egész számot úgy, hogy közben csak kétféle számjegykártyát használt. Hányféleképpen tudta ezt megtenni, ha tudjuk, hogy a két szám összege $10000$? \\\\ \\emph{Megjegyzés: A két szám felcserélése nem számít külön esetnek.}",
      },
    },
  },
  'tg0qj9mat8--kirakos': {
    answer: 32,
    content: {
      hu: {
        problemText: "Dávid $9$ négyzetből összerakott egy nagyobb téglalapot. Hány egység hosszú a téglalap rövidebbik oldala, ha a négyzetek oldalhosszai rendre $1,4,7,8,9,10,14,15$ és $18$ egység?",
      },
    },
  },
  'pl9t57fcr1--huszar-tizszer-tizes-tablan': {
    answer: 20,
    content: {
      hu: {
        problemText: "Egy $10\\times 10$-es sakktábla bal alsó sarkából szeretnénk egy huszárral eljutni a jobb felső sarokba. Hányféleképpen tehetjük ezt meg, ha csak olyan lépés megengedett, amelyben legalább egy oszloppal jobbra és egy sorral feljebb kerülünk?\\\\ \\textit{Megjegyzés: A huszár úgy tud lépni, hogy két mezőt lép egy irányba (fel, le, jobbra vagy balra) és egy mezőt egy erre merőleges irányba.}",
      },
    },
  },
  'qmwns5j3ka--varos': {
    answer: 1620,
    content: {
      hu: {
        problemText: "Az Edinburgh-i vár körül hat védőbástya helyezkedik el, a bástyák közt pedig titkos alagutak futnak. Mikor Artúr király meg akarta támadni a várat, egyik kéme jelentette az alagutak létezését. Azt nem tudta, hogy hogyan helyezkednek el az alagutak, azt viszont igen, hogy egy olyan bástya van, amelyből 1, két olyan bástya, amelyből 2 és három olyan bástya, amelyből 3 másik bástyába lehet közvetlenül eljutni. Ez alapján Artúr király felrajzolta az alagutak összes lehetséges elhelyezkedését. Hány lehetőséget kellett felrajzolnia, ha tudjuk, hogy egy alagút pontosan két bástya közt megy, és semelyik két bástya közt sincs egynél több alagút?",
      },
    },
  },
};
