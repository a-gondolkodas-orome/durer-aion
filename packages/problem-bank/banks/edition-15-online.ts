import type { CompetitionBank, ProblemBank } from '../src/sources';

// Edition 15's online round (21/22), relay only, as the relay practice site
// serves it: one competition per category, and the problems their relays use,
// each written once. Released, so the practice site may import it. The round's
// strategy game is not in the code, so its competitions have none.
//
// The Hungarian is the round's LaTeX source, the English the edition's English
// booklet, corrected against the Hungarian where the two disagree.
//
// The area-product figure is cut from the English booklet, where it is
// vector. The safe's puzzle is a low-resolution PNG in the source, redrawn in
// TikZ for that. The angle figure stays a PNG: it has no TikZ source.

export const competitions: CompetitionBank = {
  '1dhvh156r1--15-online-c': {
    languages: ['hu', 'en'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'nqcatsj9l8--otemeletes-epulet-ablakai', points: 3 },
        { problemId: 'bcm46ahn2g--negylevelu-loherek-kupacokban', points: 3 },
        { problemId: 'zmqzm3z7ho--anett-naploja-napok', points: 4 },
        { problemId: '8wwnmurnsw--negy-egyenes-negy-pont', points: 4 },
        { problemId: 'im9kjjcvll--biciklitura-leglassabb-erkezik', points: 4 },
        { problemId: '2dwgxozmax--negyzet-korok-atlok-szog', points: 5 },
        { problemId: '33do2jeu9u--n-nel-oszthato-n-jegyu-szamok', points: 5 },
        { problemId: 'o7cwmgart8--dobokocka-gorgetes-szamsorozat', points: 6 },
        { problemId: 'xleeh4uw4o--dagobert-szef-kodja-rejtveny', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 15, round: 'online', category: 'C' },
  },
  'bva3fk2kfr--15-online-d': {
    languages: ['hu', 'en'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'bcm46ahn2g--negylevelu-loherek-kupacokban', points: 3 },
        { problemId: 'zmqzm3z7ho--anett-naploja-napok', points: 3 },
        { problemId: 'im9kjjcvll--biciklitura-leglassabb-erkezik', points: 4 },
        { problemId: 'e61of7gzuz--konnyen-legepelheto-primek', points: 4 },
        { problemId: '33do2jeu9u--n-nel-oszthato-n-jegyu-szamok', points: 4 },
        { problemId: 'w46y22zs74--kacsacsalad-korben-cserel', points: 5 },
        { problemId: 'dyaca69q3p--negyzet-korok-negyzetek-teruletszorzata', points: 5 },
        { problemId: 'smzesy1ned--hattyuk-ludak-kacsak-csaladi-foto', points: 6 },
        { problemId: 'xleeh4uw4o--dagobert-szef-kodja-rejtveny', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 15, round: 'online', category: 'D' },
  },
  '36q0haf2c7--15-online-e': {
    languages: ['hu', 'en'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'zmqzm3z7ho--anett-naploja-napok', points: 3 },
        { problemId: 'im9kjjcvll--biciklitura-leglassabb-erkezik', points: 3 },
        { problemId: 'e61of7gzuz--konnyen-legepelheto-primek', points: 4 },
        { problemId: '33do2jeu9u--n-nel-oszthato-n-jegyu-szamok', points: 4 },
        { problemId: 'w46y22zs74--kacsacsalad-korben-cserel', points: 4 },
        { problemId: 'dyaca69q3p--negyzet-korok-negyzetek-teruletszorzata', points: 5 },
        { problemId: 'smzesy1ned--hattyuk-ludak-kacsak-csaladi-foto', points: 5 },
        { problemId: '1eutvjl4j3--lebuko-kacsak-a-toban', points: 6 },
        { problemId: 'xleeh4uw4o--dagobert-szef-kodja-rejtveny', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 15, round: 'online', category: 'E' },
  },
};

export const problems: ProblemBank = {
  'nqcatsj9l8--otemeletes-epulet-ablakai': {
    answer: 360,
    content: {
      hu: {
        problemText: "Egy ötemeletes épület földszintjén, második és negyedik emeletén \\(19\\) szoba van, a többi emeleten \\(21\\) szoba. Minden szobának \\(3\\) ablaka van. Hány ablak van az épületen?\\\\\n\\textit{Egy ötemeletes épület egy földszintből és \\(5\\) további emeletből áll.}",
      },
      en: {
        problemText: "A five-storey building has \\(19\\) rooms on its ground floor and on its second and fourth floors, and \\(21\\) rooms on each of the other floors. Every room has \\(3\\) windows. How many windows does the building have?\\\\\n\\textit{A five-storey building consists of a ground floor and \\(5\\) further floors.}",
      },
    },
  },
  'bcm46ahn2g--negylevelu-loherek-kupacokban': {
    answer: 3,
    content: {
      hu: {
        problemText: "Benedek kisétált a rétre négylevelű lóheréket keresni. Talált is három kupacot, de nem látta a lóherék szárait, ezért csak azt tudta megszámolni, hogy az egyes kupacokban \\(42\\), \\(37\\), \\(32\\) lóherelevél van. Legalább hány négylevelű lóhere van a három kupacban összesen, ha mindegyik lóherének három vagy négy levele van?",
      },
      en: {
        problemText: "Benedek went out to the meadow to look for four-leaf clovers. He found three heaps, but he could not see the stems of the clovers, so he could only count that the heaps had \\(42\\), \\(37\\) and \\(32\\) clover leaves. At least how many four-leaf clovers are there in the three heaps together, if every clover has three or four leaves?",
      },
    },
  },
  'zmqzm3z7ho--anett-naploja-napok': {
    answer: 29,
    content: {
      hu: {
        problemText: "Anett kapott egy naplót, melybe időnként beleírta, hogy mit csinált aznap. Sajnos a naplót hiányosan vezeti, azaz csak a napokat írja le (a dátumokat nem), és azok közül sem mindegyiket. Marvin elcsente a naplót, amiben a vezetett napok a következőek voltak:\\\\\nszerda ... csütörtök ... kedd ... péntek ... szombat ... szerda ... vasárnap ... szombat ... csütörtök (Dürer online forduló!!)\\\\\nHa tudjuk, hogy ma van az online forduló napja, akkor legalább hány nappal ezelőtt kezdte el vezetni a naplóját Anett?",
      },
      en: {
        problemText: "Anett got a diary, in which she wrote from time to time what she had done that day. Unfortunately she keeps it incompletely: she writes down only the days of the week (not the dates), and not even all of those. Marvin pinched the diary, and the days written in it were the following:\\\\\nWednesday ... Thursday ... Tuesday ... Friday ... Saturday ... Wednesday ... Sunday ... Saturday ... Thursday (Dürer online round!!)\\\\\nIf we know that today is the day of the online round, at least how many days ago did Anett start her diary?",
      },
    },
  },
  '8wwnmurnsw--negy-egyenes-negy-pont': {
    answer: 9,
    content: {
      hu: {
        problemText: "Csenge rajzolt négy egyenest egy lapra. Ezután Csongi bejelölt négy különböző pontot a lapon, és mindegyik pont mellé odaírta, hogy hány egyenes megy át azon a ponton. Legfeljebb mennyi lehet ennek a négy számnak az összege?",
      },
      en: {
        problemText: "Csenge drew four lines on a sheet of paper. Then Csongi marked four different points on the sheet, and next to each point he wrote how many of the lines pass through it. At most how much can the sum of these four numbers be?",
      },
    },
  },
  'im9kjjcvll--biciklitura-leglassabb-erkezik': {
    answer: 200,
    content: {
      hu: {
        problemText: "Anett, Andris és Orsi elmentek biciklizni. Egy \\(54\\) kilométeres túrára mennek, és három biciklijük van: sárga, kék és piros. Egy pedálhajtással a kék bicikli \\(1\\) métert, a sárga bicikli \\(2{,}5\\) métert, míg a piros bicikli \\(1{,}5\\) métert halad. Anett \\(1\\) másodperc alatt \\(3\\) pedálfordulatot tud megtenni, Orsi \\(5\\)-öt, Andris \\(2\\)-t. Legalább hány perc kell ahhoz, hogy közülük a leglassabb is megérkezzen, ha tetszőlegesen választhatnak biciklit?",
      },
      en: {
        problemText: "Anett, Andris and Orsi went cycling. They are going on a \\(54\\) km ride, and they have three bicycles: a yellow, a blue and a red one. With one turn of the pedals the blue bicycle goes \\(1\\) metre, the yellow one \\(2.5\\) metres and the red one \\(1.5\\) metres. In \\(1\\) second Anett can turn the pedals \\(3\\) times, Orsi \\(5\\) times and Andris \\(2\\) times. At least how many minutes does it take for the slowest of them to arrive too, if they may choose their bicycles as they like?",
      },
    },
  },
  '2dwgxozmax--negyzet-korok-atlok-szog': {
    answer: 135,
    content: {
      hu: {
        problemText: "Hány fokos az ábrán bejelölt szög, ha az ábra úgy készült, hogy az \\(ABCD\\) négyzet \\(A\\) és \\(B\\) csúcsaiból \\(AB\\) sugárral köröket szerkesztettünk, majd ezeknek az átlókkal vett metszéspontjait összekötöttük a \\(C\\) és \\(D\\) csúcsokkal?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/15o/oqpjOrTeYiYmBfOQ-geoszog.png',
      },
      en: {
        problemText: "How many degrees is the angle marked in the figure? The figure was made by drawing circles of radius \\(AB\\) around vertices \\(A\\) and \\(B\\) of square \\(ABCD\\), then joining the points where they meet the diagonals to vertices \\(C\\) and \\(D\\).",
      },
    },
  },
  '33do2jeu9u--n-nel-oszthato-n-jegyu-szamok': {
    answer: 8896,
    content: {
      hu: {
        problemText: "Egy 1-gyel osztható egyjegyű, egy 2-vel osztható kétjegyű, egy 3-mal osztható háromjegyű és egy 4-gyel osztható négyjegyű pozitív szám összege 5-tel osztható ötjegyű szám. Mekkora a négyjegyű szám lehetséges legkisebb értéke?",
      },
      en: {
        problemText: "The sum of a one-digit positive number divisible by 1, a two-digit one divisible by 2, a three-digit one divisible by 3 and a four-digit one divisible by 4 is a five-digit number divisible by 5. What is the smallest possible value of the four-digit number?",
      },
    },
  },
  'o7cwmgart8--dobokocka-gorgetes-szamsorozat': {
    answer: 40,
    content: {
      hu: {
        problemText: "Máté egy dobókockát görget körbe egy négyzetrácson úgy, hogy mindig egy szomszédos lapjára gördíti egy élen keresztül és minden lapja pontosan egyszer szerepel felül. Egy papírra mindig felírja a kocka tetején szereplő számot. Hányféle lehet a Máté papírján szereplő hatjegyű számsorozat, ha tudjuk, hogy a görgetés előtt a kocka tetején az egyes volt?",
      },
      en: {
        problemText: "Máté rolls a die around on a square grid, always tipping it over an edge onto a neighbouring face, so that every face is on top exactly once. Each time he writes down the number on top of the die on a sheet of paper. How many different six-digit sequences can there be on Máté’s paper, if we know that before the rolling the 1 was on top?",
      },
    },
  },
  'xleeh4uw4o--dagobert-szef-kodja-rejtveny': {
    answer: 2124,
    content: {
      hu: {
        problemText: "Dagobert bácsi egy széfben tárolja a rengeteg pénzét, de nem bízik senkiben, ezért a széf kódját csak ő tudja. Azért, hogy semmiképp ne felejtse el, készít egy trükkös rejtvényt, ahol az üres fehér mezőkbe kell \\(1\\)-től \\(9\\)-ig beírni a számokat úgy, hogy mindegyiket pontosan egyszer használhatjuk fel. Ebből a táblázatból a széf kódját úgy kaphatjuk meg, hogy soronként kiolvassuk a három háromjegyű számot és ezeket összeadjuk. Mi Dagobert bácsi kódja?\\\\\n\\textit{A táblázatot úgy kell kitölteni, hogy az egyenletek soronként és oszloponként is teljesüljenek. A / osztást, a × szorzást jelöl. A műveleti sorrendre figyeljetek!}",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/15o/B2XgiNmNsd7JU5o8-rejtveny.svg',
      },
      en: {
        problemText: "Scrooge McDuck keeps his huge fortune in a safe, but he trusts no one, so only he knows the code of the safe. To be sure he never forgets it, he makes a tricky puzzle: the numbers from \\(1\\) to \\(9\\) are to be written in the empty white squares, each used exactly once. The code of the safe is obtained from this table by reading the three three-digit numbers row by row and adding them up. What is Scrooge McDuck’s code?\\\\\n\\textit{The table is to be filled in so that the equations hold both in the rows and in the columns. / means division and × multiplication. Mind the order of operations!}",
      },
    },
  },
  'e61of7gzuz--konnyen-legepelheto-primek': {
    answer: 8,
    content: {
      hu: {
        problemText: "Béluska billentyűzetén az \\(1\\), \\(2\\), \\(3\\), \\(4\\), \\(5\\), \\(6\\), \\(7\\), \\(8\\), \\(9\\) billentyűk ebben a sorrendben helyezkednek el egymás mellett. \\textit{Könnyen legépelhető} számnak azt nevezzük, aminek a számjegyei különbözőek és sorban egymás mellett helyezkednek el a billentyűzeten, balról jobbra vagy jobbról balra haladva. Az egyjegyű számok mind könnyen legépelhetők. Béluska szeretne küldeni egy könnyen legépelhető legfeljebb 3-jegyű prímszámot Lizuskának. Hányféle számot küldhet Béluska?",
      },
      en: {
        problemText: "On Béluska’s keyboard the keys \\(1\\), \\(2\\), \\(3\\), \\(4\\), \\(5\\), \\(6\\), \\(7\\), \\(8\\), \\(9\\) are next to each other in this order. We call a number \\textit{easy to type} if its digits are all different and lie next to each other in order on the keyboard, going from left to right or from right to left. Every one-digit number is easy to type. Béluska wants to send Lizuska an easy-to-type prime of at most 3 digits. How many different numbers can Béluska send?",
      },
    },
  },
  'w46y22zs74--kacsacsalad-korben-cserel': {
    answer: 90,
    content: {
      hu: {
        problemText: "Egy kacsacsalád 10 tagja egy körben áll, ahol a helyek meg vannak jelölve 0-tól 9-ig. Hogy összezavarják a hattyú barátaikat, elkezdik cserélgetni a helyeiket a következőképp: először a 0-s és 1-es helyen állók cserélnek helyet, majd az 1-es és 2-es helyen állók, és így tovább, míg végül a 9-es a 0-s helyen állóval cserél helyet. Ezután ez az egész folyamat ismétlődik az elejétől kezdve újra és újra. Legkevesebb hány csere után fog minden családtag egyszerre az eredeti helyén állni?",
      },
      en: {
        problemText: "The 10 members of a duck family stand in a circle, with the places marked from 0 to 9. To confuse their swan friends, they start swapping places as follows: first the ducks in places 0 and 1 swap, then those in places 1 and 2, and so on, until finally the one in place 9 swaps with the one in place 0. Then the whole process is repeated from the beginning, again and again. After at least how many swaps will every member of the family be back in their original place at the same time?",
      },
    },
  },
  'dyaca69q3p--negyzet-korok-negyzetek-teruletszorzata': {
    answer: 81,
    content: {
      hu: {
        problemText: "Az \\(ABCD\\) négyzet oldala \\(3\\) egység. Az ábra úgy készült, hogy megrajzoltuk az \\(A\\), \\(B\\), \\(C\\) és \\(D\\) középpontú \\(3\\) sugarú köröket, valamint az \\(ABCD\\) négyzet két átlóját. Ezen átlók és körök megfelelő metszéspontjai \\(E\\), \\(F\\), \\(G\\), \\(H\\), \\(I\\), \\(J\\), \\(K\\) és \\(L\\). Mekkora az \\(EFGH\\) és \\(IJKL\\) négyzetek területeinek szorzata?",
        imageUrl: 'https://durerimages.s3.eu-north-1.amazonaws.com/15o/WgHch4EesvHUubqY-teruletszorzat.svg',
      },
      en: {
        problemText: "Square \\(ABCD\\) has side \\(3\\) units. The figure was made by drawing the circles of radius \\(3\\) centred at \\(A\\), \\(B\\), \\(C\\) and \\(D\\), and the two diagonals of square \\(ABCD\\). The corresponding points where these diagonals meet the circles are \\(E\\), \\(F\\), \\(G\\), \\(H\\), \\(I\\), \\(J\\), \\(K\\) and \\(L\\). What is the product of the areas of squares \\(EFGH\\) and \\(IJKL\\)?",
      },
    },
  },
  'smzesy1ned--hattyuk-ludak-kacsak-csaladi-foto': {
    answer: 864,
    content: {
      hu: {
        problemText: "Hattyú Hanna, Hattyú Henrik, Lúd Ludmilla, Lúd Lajos, Lúd László, Kacsa Béluska, Kacsa Lizuska és Donald Kacsa családi fotót szeretne készíteni úgy, hogy két sorban álljanak egymás előtt, mindkettőben négyen, és a magasabbak ne takarják ki az alacsonyabbakat. Tudjuk, hogy minden hattyú \\(1{,}5\\) m, minden lúd \\(1\\) m, és minden kacsa \\(0{,}5\\) m magas. Hányféleképpen tehetik ezt meg?\\\\\n\\textit{Az egyforma magas állatok is kitakarják egymást.}",
      },
      en: {
        problemText: "Samantha Swan, Susie Swan, Giselle Goose, Gabriel Goose, George Goose, Danny Duck, Daisy Duck and Donald Duck want to take a family photo, standing in two rows, one in front of the other, four in each row, so that the taller ones do not block the view of the shorter ones. Every swan is \\(1.5\\) m tall, every goose \\(1\\) m, and every duck \\(0.5\\) m. In how many ways can they do this?\\\\\n\\textit{Animals of the same height block each other too.}",
      },
    },
  },
  '1eutvjl4j3--lebuko-kacsak-a-toban': {
    answer: 36,
    content: {
      hu: {
        problemText: "Csongi nagyon szereti a kacsákat figyelni a tóparton. Megfigyelte, hogy minden kacsa \\(20\\) másodpercig víz alá bukik, majd \\(30\\) másodpercig kémlel, fejét a vízből kiemelve, majd megint lebukik \\(20\\) másodpercre és így tovább. Ma, amikor kiment szokásos napi kacsafigyelésére, lejegyezte hány kacsafejet lát, majd \\(10\\), \\(20\\), \\(30\\) és \\(40\\) másodperc múlva ugyanígy tett. A következő értékek szerepeltek a füzetében: \\(24\\), \\(22\\), \\(20\\), \\(17\\), \\(25\\). Hány kacsa van a tóban?",
      },
      en: {
        problemText: "Csongi loves watching the ducks on the lake shore. He noticed that every duck dives under water for \\(20\\) seconds, then looks around for \\(30\\) seconds with its head out of the water, then dives again for \\(20\\) seconds, and so on. Today, when he went out for his usual duck-watching, he noted how many duck heads he could see, and did the same \\(10\\), \\(20\\), \\(30\\) and \\(40\\) seconds later. His notebook showed the following numbers: \\(24\\), \\(22\\), \\(20\\), \\(17\\), \\(25\\). How many ducks are there on the lake?",
      },
    },
  },
};
