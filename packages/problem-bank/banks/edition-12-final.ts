import type { CompetitionBank, ProblemBank } from '../src/sources';

// Edition 12's final, relay only, as the relay practice site serves it: one
// competition per category, and the problems their relays use, each written
// once. Released, so the practice site may import it.
//
// Categories C to E+ are in English too: the problem texts are those of the
// edition's English booklet, the hints, which it has none of, translated from
// the Hungarian ones. A and B are in Hungarian only, as the booklet leaves the
// primary school categories out.

export const competitions: CompetitionBank = {
  '1jmnx7vnl8--12-final-a': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: '9v2p18men4--tizenket-tojas-tucat', points: 3 },
        { problemId: 'ywiu0rz7qp--kepen-urallomas-tervrajza', points: 3 },
        { problemId: 'a0o9vmpi7o--lany-fiu-vett', points: 3 },
        { problemId: 'ejuvsj8qga--albrecht-felirta-kedvenc', points: 3 },
        { problemId: '8al2abqfmu--szambol-toroltunk-szamjegyet', points: 4 },
        { problemId: 'ryl180dris--golero-nevu-focicsapat', points: 4 },
        { problemId: 'mcn7ngugkr--bolt-kulonleges-akciot', points: 4 },
        { problemId: 'lm8ar3wez8--albrecht-felirta-tablara', points: 4 },
        { problemId: 'duwtmaajtm--egeszitsd-hatjegyu-szamot', points: 5 },
        { problemId: 'nwsfeoti7m--negyzethalos-fuzetembe-lenti', points: 5 },
        { problemId: '6tsj3a9sz8--amerikaban-kovetkezo-tipusu', points: 5 },
        { problemId: '1adlrhg4yf--csaladban-gyermek-januar', points: 5 },
        { problemId: '9nz2rdmvbz--svajci-bicskamon-eszkoz', points: 6 },
        { problemId: 'fk1111119v--kulonbozo-magassagu-diak', points: 6 },
        { problemId: 'lbxj3xvwff--szobaban-lakik-testver', points: 6 },
        { problemId: '2dvq925pbx--albrecht-rajzolt-konvex', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 12, round: 'final', category: 'A' },
  },
  '890cyy3cu8--12-final-b': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'vlkn01p3tc--kepen-urallomas-tervrajza', points: 3 },
        { problemId: 'mhi3n49rx2--haromszognek-fokos-belso', points: 3 },
        { problemId: 'axq8qzgks7--albrecht-felirta-kedvenc', points: 3 },
        { problemId: 'ryl180dris--golero-nevu-focicsapat', points: 3 },
        { problemId: 'mcn7ngugkr--bolt-kulonleges-akciot', points: 4 },
        { problemId: 'rb4v2hjoxy--negyzethalos-fuzetembe-lenti', points: 4 },
        { problemId: 'k3exxq8oa1--amerikaban-kovetkezo-tipusu', points: 4 },
        { problemId: '1adlrhg4yf--csaladban-gyermek-januar', points: 4 },
        { problemId: 'p8g2v7m0hx--ora-szamlapjan-szamok', points: 5 },
        { problemId: 'tf4oczkn9e--hetjegyu-szamot-kiegesziteni', points: 5 },
        { problemId: 'dzko14oezg--svajci-bicskamon-eszkoz', points: 5 },
        { problemId: 'syb1vbo3ek--tegnap-negytagu-csaladban', points: 5 },
        { problemId: 'e58qk8x47h--szamok-mindegyiket-kiszineztem', points: 6 },
        { problemId: '0m1wge87xh--kulonbozo-magassagu-diak', points: 6 },
        { problemId: 'ih3a5k70ua--albrecht-rajzolt-konvex', points: 6 },
        { problemId: 'rvk2pmuq3e--szobaban-lakik-testver', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 12, round: 'final', category: 'B' },
  },
  'no9z8yjv29--12-final-c': {
    languages: ['hu', 'en'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'hh4k1r8vvy--sehallselat-domotor-kaposztafoldje', points: 3 },
        { problemId: 'id1fty9l6d--nap-percig-lathato', points: 3 },
        { problemId: 'hc45knx2w2--legkisebb-tizes-szamrendszerbeli', points: 3 },
        { problemId: 'rl5nbiok22--bertold-egymas-leirta', points: 3 },
        { problemId: 'uxn0obzcha--csucsu-sokszognek-szoge', points: 4 },
        { problemId: 'm40suquu0g--szabalyos-hatszog-oldalt', points: 4 },
        { problemId: 'tjmyeeapmk--bicikliversenyen-versenynap-vegso', points: 4 },
        { problemId: '40xwkkzqd3--papiron-szaz-allitas', points: 4 },
        { problemId: 'hxmaftsf9w--mennyit-cel-osztva', points: 5 },
        { problemId: 'ikdd6o0w6n--miskolci-villamos-tiszai', points: 5 },
        { problemId: 's1tszjaxr5--termeszetes-szamot-szep', points: 5 },
        { problemId: 'xgqm8vyi2c--szamitsatok-haromszog-szoget', points: 5 },
        { problemId: '9o046l1rhk--leirtuk-egymas-sorban', points: 6 },
        { problemId: 'ajjqng92tu--paralelogramma-oldalan-kivalasztottunk', points: 6 },
        { problemId: 'umrwatboa2--sorba-rendezni-szamokat', points: 6 },
        { problemId: '8qfyioiw56--eljutni-pontbol-pontba', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 12, round: 'final', category: 'C' },
  },
  'mqag87rxp0--12-final-d': {
    languages: ['hu', 'en'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'mvoe3cbvki--csucsu-sokszognek-szoge', points: 3 },
        { problemId: 'qlmborl25q--szabalyos-hatszog-oldalt', points: 3 },
        { problemId: 'tjmyeeapmk--bicikliversenyen-versenynap-vegso', points: 3 },
        { problemId: '40xwkkzqd3--papiron-szaz-allitas', points: 3 },
        { problemId: 'hxmaftsf9w--mennyit-cel-osztva', points: 4 },
        { problemId: 'nshx60l9xx--szamitsatok-haromszog-szoget', points: 4 },
        { problemId: 's1tszjaxr5--termeszetes-szamot-szep', points: 4 },
        { problemId: 'b5o9rs1owj--miskolci-villamos-tiszai', points: 4 },
        { problemId: '9o046l1rhk--leirtuk-egymas-sorban', points: 5 },
        { problemId: 'b99cnvbzgw--szamjegybol-all-legkisebb', points: 5 },
        { problemId: 'safw0wwtra--paralelogramma-oldalan-kivalasztottunk', points: 5 },
        { problemId: '9m7j21zo64--sakktablan-babu-elindul', points: 5 },
        { problemId: 'spvztyv0lz--jojo-barmely-szomszedos', points: 6 },
        { problemId: '9wwb5zszem--szamok-osszege-amelyeknek', points: 6 },
        { problemId: 'gzrm9ggg2p--tompaszogu-egyenloszaru-haromszog', points: 6 },
        { problemId: 'umrwatboa2--sorba-rendezni-szamokat', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 12, round: 'final', category: 'D' },
  },
  '34jauhu011--12-final-e': {
    languages: ['hu', 'en'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: '6mws48r9tf--egyenloszaru-haromszog-letezik', points: 3 },
        { problemId: 't3z38u7681--anna-leirta-osszes', points: 3 },
        { problemId: '5d64c3b6h1--lapon-darab-tol', points: 3 },
        { problemId: 'wfapu4jlao--miskolci-villamos-tiszai', points: 3 },
        { problemId: 'yxzbvwkaib--szamot-adhatunk-semelyik', points: 4 },
        { problemId: 'x6vjjuq205--szamjegybol-all-legkisebb', points: 4 },
        { problemId: 'i1pjdf9gkp--paralelogramma-oldalan-kivalasztottunk', points: 4 },
        { problemId: 'jk8423y8ya--sakktablan-babu-elindul', points: 4 },
        { problemId: 'ul32d0kll2--kockat-felosztottunk-egybevago', points: 5 },
        { problemId: 'jg9zp0hdj6--tompaszogu-egyenloszaru-haromszog', points: 5 },
        { problemId: 'je2yny747x--legkisebb-erteke-kozos', points: 5 },
        { problemId: 'vxylbzxccz--sorba-rendezni-szamokat', points: 5 },
        { problemId: 'qhqvutf5t6--szam-paratlan-tol', points: 6 },
        { problemId: 'etdkglgwfr--osztalytars-bizonyitvanyosztas-megallapitotta', points: 6 },
        { problemId: 'liprjweudd--egyenloszaru-haromszog-deg', points: 6 },
        { problemId: 'b6bdwdetj0--kiszinezni-fekete-feherre', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 12, round: 'final', category: 'E' },
  },
  'rvvvrr2zom--12-final-e-plus': {
    languages: ['hu', 'en'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: '7s18pqv3mv--szamot-adhatunk-semelyik', points: 3 },
        { problemId: 'h077pasv35--szamjegybol-all-legkisebb', points: 3 },
        { problemId: 'k9d2w3icr4--haromszogben-belso-pont', points: 3 },
        { problemId: 'hzfkvwku1i--kockat-felosztottunk-egybevago', points: 3 },
        { problemId: 'm46hmvrhh7--permutacioja-halmaznak-melyre', points: 4 },
        { problemId: 'vi9irb49d3--paralelogramma-oldalan-kivalasztottunk', points: 4 },
        { problemId: 'vcyzm42fy6--legkisebb-amelyre-tol', points: 4 },
        { problemId: 'n2f51xuyrv--amelyre-ugyanarra-jegyre', points: 4 },
        { problemId: 'ntl58fsoy7--tudunk-kiszinezni-fekete', points: 5 },
        { problemId: 'po561fyb8j--legkisebb-erteke-kozos', points: 5 },
        { problemId: 'oivr8pql4x--legkisebb-amelyre-oszthato', points: 5 },
        { problemId: 'knm12ds9ef--kulonbozo-nemkonstans-polinom', points: 5 },
        { problemId: 'j10qydl707--elhelyeztunk-korben-szamozott', points: 6 },
        { problemId: 'popasexc8g--egeszek-halmaza-kisebbek', points: 6 },
        { problemId: 'zb9qry7euh--amelyhez-leteznek-nemnegativ', points: 6 },
        { problemId: 'u9e8wojbhr--haromszog-oldalai-egyseg', points: 6 },
      ],
    },
    metadata: { kind: 'competition', edition: 12, round: 'final', category: 'E+' },
  },
};

export const problems: ProblemBank = {
  '9v2p18men4--tizenket-tojas-tucat': {
    answer: 144,
    content: {
      hu: {
        problemText: "<p>Tizenkét tojás egy tucat. Tizenkét tucat egy nagytucat, más néven grossz. Tizenkét grossz pedig éppen egy nagygrossz.</p><p>Ha egy étterem rendel egy nagygrossz tojást, akkor hány doboz kell ennek kiszállításához, ha egy dobozba éppen egy tucat tojás fér?</p>",
        help1: "Hány tucat fér el egy nagygrosszban?",
        help2: "Hány doboz egy tucat?",
      },
    },
  },
  'ywiu0rz7qp--kepen-urallomas-tervrajza': {
    answer: 16,
    content: {
      hu: {
        problemText: "<p>A képen egy űrállomás tervrajza látható. A körök kabinokat jelölnek, közöttük csövek jelentenek összeköttetéseket. Az űrállomáson lakó űrhajósok számára a következőszabályokat írták elő:</p><p><ul><li>Űrhajós csak kabinban lakhat (csőben nem), egy kabinban egyszerre csak egy űrhajós fér el.<li>A megfelelő oxigénellátás érdekében szomszédos (azaz csővel közvetlenül összekötött) kabinokban sem lakhat egyszerre űr-hajós.</ul></p><p>Legfeljebb hány űrhajós lakhat az űrállomáson?</p>",
        imageUrl: "https://durerimages.s3.eu-north-1.amazonaws.com/12d/12_D_A_2.svg",
        help1: "Színezzétek sakktáblaszerűen az űrállomást!",
        help2: "Az egyik színű mezőkben érdemes az űrhajósokat elszállásolni. Melyik szín jobb?",
      },
    },
  },
  'a0o9vmpi7o--lany-fiu-vett': {
    answer: 30,
    content: {
      hu: {
        problemText: "<p>Négy lány és hat fiú vett részt egy körmérkőzéses ping-pong versenyen. Mindenki mindenkivel játszik egyszer, és minden meccs után a győztes kap egy csokit.</p><p>Legfeljebb hány csokit gyűjthettek a lányok összesen?</p>",
        help1: "Akkor gyűjthetnek maximális számú csokit, ha minden meccset lány nyer, amelyikben lány játszik.",
        help2: "Ha két lány egymás ellen játszik, az a lányok számára csak egy csokit jelent.",
      },
    },
  },
  'ejuvsj8qga--albrecht-felirta-kedvenc': {
    answer: 99,
    content: {
      hu: {
        problemText: "<p>Albrecht felírta kedvenc számát, a 256-ot a táblára. Ezután kivonta belőle a számjegyei összegét, és az új számot írta a helyére. Ezt ismételgette, míg el nem jutott a 0-ig. Melyik volt az első kétjegyű szám, amelyik megjelent a táblán?</p>",
        help1: "Csináljátok azt, amit Albrecht! Milyen szabályosságot fedeztek fel a leírt számokban?",
        help2: "Az összeg általában 9-cel csökken, de figyeljetek, mert a 198-nál 18-cal.",
      },
    },
  },
  '8al2abqfmu--szambol-toroltunk-szamjegyet': {
    answer: 9752,
    content: {
      hu: {
        problemText: "<p>A 13967502 számból töröltünk négy számjegyet, így egy négyjegyű számot kaptunk. Mi a legnagyobb szám, amit így megkaphattunk?</p>",
        help1: "Minél nagyobb helyiértéken van egy nagyobb számjegy, annál nagyobb lesz a kapott szám.",
        help2: "Melyik számjegy legyen az ezres helyiértéken? Ha ez megvan, melyik kerüljön a százasok helyére, hogy minél nagyobb szám legyen?",
      },
    },
  },
  'ryl180dris--golero-nevu-focicsapat': {
    answer: 30,
    content: {
      hu: {
        problemText: "<p>A Gólerő nevű focicsapat nyolc meccset játszott eddig a bajnokságban, amelyeken 1, 2, 3, 4, 5, 6, 7, illetve 8 gólt lőttek. A csapat a meccsek felét megnyerte, a másik felét elvesztette. Ha vesztettek, mindig csak egy gólos különbséggel kaptak ki, ám ha nyertek, akkor mindig pont kétszer annyi gólt lőttek, mint az ellenfél. Öngól egyik meccsükön sem esett. Hány gólt kapott eddig a csapat összesen?</p>",
        help1: "Amikor nyertek, páros sok gólt lőtt a csapat.",
        help2: "A pontszámok fele páros, és pontosan a meccsek felét nyerték.",
      },
    },
  },
  'mcn7ngugkr--bolt-kulonleges-akciot': {
    answer: 19,
    content: {
      hu: {
        problemText: "<p>Egy bolt különleges akciót hirdetett: két jégkrém-pálcikát be lehet váltani egy új jégkrémre. Van húsz jégkrém-pálcikánk, de pénzünk nincsen. Legfeljebb hány jégkrémet ehetünk meg, ha a már megevett jégkrémek pálcikáit is beválthatjuk?</p>",
        help1: "A beváltások sorrendje nem befolyásolja az összesen beváltható pálcikák számát.",
        help2: "Mindig csak egy-egy párt váltsatok be, és nézzétek meg, hogyan változik a maradék pálcikáitok száma!",
      },
    },
  },
  'lm8ar3wez8--albrecht-felirta-tablara': {
    answer: 6,
    content: {
      hu: {
        problemText: "<p>Albrecht felírta egy táblára piros krétával a KISKACSA, és kék krétával KUKUCSKA szavakat. Legalább hány betűt kell letörölnie, ha azt szeretné elérni, hogy a megmaradt piros betűket összeolvasva ugyanazt a (nem feltétlenül értelmes) szót kapjuk, mintha a megmaradt kék betűket olvasnánk össze? <br><i>A CS ebben a feladatban két külön betűnek számít.</i></p>",
        help1: "Ha egy betű szerepel egy szóban, de a másikban nem, akkor azt muszáj letörölni.",
        help2: "Ha az egyik betűből több van a az egyik szóban, mint a másikban, akkor abból is ki kell törölni annyit, hogy ugyanolyan hosszúak legyenek!",
      },
    },
  },
  'duwtmaajtm--egeszitsd-hatjegyu-szamot': {
    answer: 3723,
    content: {
      hu: {
        problemText: "<p>Egészítsd ki a hatjegyű 2 _ _ _ _ 7 számot úgy, hogy a kapott számban bármely három szomszédos számjegy összege 12 legyen!<br><i>A válasz a négy vonalkára írt számjegyekből összeolvasható négyjegyű szám.</i></p>",
        help1: "Az első három számjegy összege ugyanannyi, mint a 2-3-4. számjegyek összege.",
        help2: "Az előző segítség alapján megtudhatjátok a negyedik számjegyet. Ugyanígy számolható ki a harmadik számjegy, csak jobbról indulva.",
      },
    },
  },
  'nwsfeoti7m--negyzethalos-fuzetembe-lenti': {
    answer: 34,
    content: {
      hu: {
        problemText: "<p>A négyzethálós füzetembe a lenti kilencszöget rajzoltam. A rajzot ezután lefénymásoltam, de a fénymásoló egy kicsit felnagyította az ábrát (az arányok megtartása mellett), így a legrövidebb oldalai pontosan 1 cm hosszúak, míg a leghosszabb oldala pontosan 10 cm hosszú lett. Hány cm a kilencszög kerülete ezen a felnagyított ábrán?</p>",
        imageUrl: "https://durerimages.s3.eu-north-1.amazonaws.com/12d/12_D_A_10.svg",
        help1: "A leghosszabb oldal egy 2&lowast;14-es téglalap átlója, a legrövidebb pedig egy 1&lowast;1-esé.",
        help2: "A kilencszögnek vannak olyan oldalai, amelyek éppen feleakkorák, mint a leghosszabb oldal. A többi oldal átlósan helyezkedik el, emiatt ezek a legrövidebb oldal többszörösei.",
      },
    },
  },
  '6tsj3a9sz8--amerikaban-kovetkezo-tipusu': {
    answer: 45,
    content: {
      hu: {
        problemText: "<p>Amerikában a következő típusú fémpénzek vannak forgalomban: egycentes, ötcentes, tízcentes és huszonöt centes. A zsebemben 50 pénzérme van, és ezek pontosan 1 dollárt tesznek ki (egy dollár = 100 cent). Azt is tudom, hogy mindegyik fajta pénzérméből van nálam legalább egy. Hány egycentesem van?</p>",
        help1: "Induljatok ki abból az esetből, amikor 1-1 darab van minden nagyobb érméből, és az összes többi egycentes.",
        help2: "Váltsatok be néhány egycentest nagyobb érmékre, hogy csökkenjen az érmék száma a kellő számúra csökkenjen!<br><i>Ha 10 darab egycentest beváltotok egy tízcentesre, akkor pont 9-cel csökken az érmék száma.</i>",
      },
    },
  },
  '1adlrhg4yf--csaladban-gyermek-januar': {
    answer: 21,
    content: {
      hu: {
        problemText: "<p>Egy családban mind a hét gyermek január elsején született, jelenlegi életkoruk rendre 1, 3, 5, 7, 9, 11, 13. Életkoraik években vett összege 49, ami épp négyzetszám. Az életkoraik összege legközelebb hány év múlva lesz újra négyzetszám?</p>",
        help1: "Mennyivel nő az életkoraik összege, ha eltelik egy év?",
        help2: "Nézzétek meg, hogy <em>49+7n</em> melyik legkisebb <em>n</em>-re lesz újra négyzetszám! (Ez a négyzetszám biztosan osztható 7-tel.)",
      },
    },
  },
  '9nz2rdmvbz--svajci-bicskamon-eszkoz': {
    answer: 18,
    content: {
      hu: {
        problemText: "<p>A svájci bicskámon öt eszköz van: egy kés, egy csavarhúzó, egy konzervnyitó, egy körömreszelő és egy csipesz, mindegyik lehet kinyitva vagy becsukva. A kést és a konzervnyitót nem lehet egyszerre kinyitni. A körömreszelő csak akkor lehet kinyitva, ha a csavarhúzó is ki van nyitva (de a csavarhúzó lehet nyitva a körömreszelő nélkül).</p><p>Hányféle állapota van a bicskának?<br><i>Két állapot akkor számít különbözőnek, ha van olyan eszköz, amelyik az egyik állapotban nyitva, a másik állapotban csukva van.</i></p>",
        help1: "Az egymástól függő eszközöknek lehetséges állásait számoljátok meg külön-külön!",
        help2: "Ha a csavarhúzó nyitva van, akkor a körömreszelő mindegy, hogyan áll. A csipesz a többitől teljesen függetlenül lehet nyitott vagy csukott.<br><i>Segíthet, ha egy táblázatban összegyűjtitek az eszközök lehetséges kombinációit.</i>",
      },
    },
  },
  'fk1111119v--kulonbozo-magassagu-diak': {
    answer: 63,
    content: {
      hu: {
        problemText: "<p>Hat különböző magasságú diák a következő játékot játssza a tornateremben. Kezdetben mindannyian guggolnak. A tornatanáruk néhány másodpercenként tapsol egyet. Minden taps után a következő történik: a legalacsonyabb guggoló gyerek feláll, majd minden nála alacsonyabb álló diák leguggol (ha van olyan). Ha mindenki áll, a játék véget ér.</p><p>Hányat kell tapsolnia a tornatanárnak a játék végig?</p>",
        help1: "Rajzoljátok le a gyerekeket tornasorban! A tanár mennyit tapsol addig, amíg a két-, három-, négy legalacsonyabb gyerek feláll?",
        help2: "Amikor a legmagasabb gyerek feláll, akkor onnantól ő már nem fog guggol le többet, a többi öt gyerek pedig kezdheti az egész játékot guggolva, elölről.",
      },
    },
  },
  'lbxj3xvwff--szobaban-lakik-testver': {
    answer: 12,
    content: {
      hu: {
        problemText: "<p>Egy szobában lakik három testvér: Aladár, Boldizsár és Ciprián. Minden reggel miközben kilépnek az ajtón felvesznek egy pár papucsot. A szobájuk ajtaja előtt van egy pár kék, egy pár piros és egy pár zöld papucs. Hányféleképpen tudják azt megcsinálni, hogy mindhárman belebújnak két-két papucsba, de mindenkinek a bal és jobb lábán különböző színű papucs van?<br><i>Bal lábra csak balos, jobb lábra csak jobbos papucsot húznak fel. Különbözőnek tekintünk két esetet, ha egy papucs más ember lábára kerül.</i></p>",
        help1: "A belebújások sorrendje nem számít. Ha a bal lábukra mindannyian felvettek egy-egy papucsot, akkor hányféleképpen bújhatnak a jobb papucsokba?",
        help2: "Ha csak a bal papucsokat vennék fel, azt hányféleképpen tehetnék?<br>Az első testvér, aki jobb papucsba bújik, két szín közül választhat, mivel a bal lábán már van valamilyen színű papucs.",
      },
    },
  },
  '2dvq925pbx--albrecht-rajzolt-konvex': {
    answer: 13,
    content: {
      hu: {
        problemText: "<p>Albrecht rajzolt egy konvex, de nem szabályos tízszöget, majd ennek behúzta 6 átlóját. Legfeljebb hány metszéspont keletkezhetett a tízszög belsejében?<br><i>A tízszög csúcsait nem számoljuk a metszéspontok közé. Egy sokszög akkor konvex, ha minden szöge kisebb 180&deg;-nál.</i></p>",
        help1: "3, 4, 5 egyenesnek legfeljebb hány metszéspontja lehet a síkon?",
        help2: "Ha már 5 átlót berajzoltatok úgy, hogy azoknak a lehető legtöbb metszéspontjuk legyen, akkor a hatodik legfeljebb hány új metszéspontot ad?<br><i>Az egy csúcsból induló átlók nem metszhetik egymást csúcstól különböző pontban.</i>",
      },
    },
  },
  'vlkn01p3tc--kepen-urallomas-tervrajza': {
    answer: 19,
    content: {
      hu: {
        problemText: "<p>A képen egy űrállomás tervrajza látható. A körök kabinokat jelölnek, közöttük csövek jelentenek összeköttetéseket. Az űrállomáson lakó űrhajósok számára a következőszabályokat írták elő: <ul><li>Űrhajós csak kabinban lakhat (csőben nem)<li>Egy kabinban egyszerre csak egy űrhajós fér el.<li>A megfelelő oxigénellátás érdekében szomszédos (azaz csővel közvetlenül összekötött) kabinokban nem lakhat egyszerre űrhajós.</ul></p><p>Legfeljebb hány űrhajós lakhat az űrállomáson?</p>",
        imageUrl: "https://durerimages.s3.eu-north-1.amazonaws.com/12d/12_D_B_1.svg",
        help1: "Színezzétek sakktáblaszerűen az ábrát!",
        help2: "Az egyik színű mezőkben érdemes az űrhajósokat elszállásolni. Melyik szín jobb?",
      },
    },
  },
  'mhi3n49rx2--haromszognek-fokos-belso': {
    answer: 85,
    content: {
      hu: {
        problemText: "<p>Egy háromszögnek van egy 42 fokos belső szöge és egy 137 fokos külső szöge. Mekkora a legkisebb külső szöge ugyanennek a háromszögnek?</p>",
        help1: "A háromszög belső szögeinek összege 180&deg;.",
        help2: "A legnagyobb belső szögéhez tartozik a legkisebb külső szöge.",
      },
    },
  },
  'axq8qzgks7--albrecht-felirta-kedvenc': {
    answer: 99,
    content: {
      hu: {
        problemText: "<p>Albrecht felírta kedvenc számát, a 256-ot a táblára. Ezután kivonta belőle a számjegyei összegét, és az új számot írta a helyére. Ezt ismételgette, míg el nem jutott a 0-ig. Melyik volt az első kétjegyű szám, amelyik megjelent a táblán?</p>",
        help1: "Csináljátok azt, amit Albrecht! Milyen szabályosságot fedeztek fel a leírt számokban?",
        help2: "Egy szám számjegyei összegének 9-es maradéka egyenlő a szám 9-cel vett osztási maradékával. A 198-nál 18-cal fog csökkenni az összeg.",
      },
    },
  },
  'rb4v2hjoxy--negyzethalos-fuzetembe-lenti': {
    answer: 34,
    content: {
      hu: {
        problemText: "<p>A négyzethálós füzetembe a lenti kilencszöget rajzoltam. A rajzot ezután lefénymásoltam, de a fénymásoló egy kicsit felnagyította az ábrát (az arányok megtartása mellett), így a legrövidebb oldalai pontosan 1 cm hosszúak, míg a leghosszabb oldala pontosan 10 cm hosszú lett. Hány cm a kilencszög kerülete ezen a felnagyított ábrán?</p>",
        imageUrl: "https://durerimages.s3.eu-north-1.amazonaws.com/12d/12_D_B_6.svg",
        help1: "A leghosszabb oldal egy 2&lowast;14-es téglalap átlója, a legrövidebb pedig egy 1&lowast;1-esé.",
        help2: "A kilencszögnek vannak olyan oldalai, amelyek éppen feleakkorák, mint a leghosszabb oldal. A többi oldal átlósan helyezkedik el, emiatt ezek a legrövidebb oldal többszörösei.",
      },
    },
  },
  'k3exxq8oa1--amerikaban-kovetkezo-tipusu': {
    answer: 45,
    content: {
      hu: {
        problemText: "<p>Amerikában a következő típusú fémpénzek vannak forgalomban: egycentes, ötcentes, tízcentes és huszonöt centes. A zsebemben 50 pénzérme van, és ezek pontosan 1 dollárt tesznek ki (egy dollár = 100 cent). Azt is tudom, hogy mindegyik fajta pénzérméből van nálam legalább egy. Hány egycentesem van?</p>",
        help1: "Induljatok ki abból az esetből, amikor 1-1 darab van minden nagyobb érméből, és az összes többi egycentes.",
        help2: "Váltsatok be néhány egycentest nagyobb érmékre, hogy csökkenjen az érmék száma!<br><i>Ha 10 darab egycentest beváltotok egy tízcentesre, akkor mennyivel csökken az érmék száma?</i>",
      },
    },
  },
  'p8g2v7m0hx--ora-szamlapjan-szamok': {
    answer: 75,
    content: {
      hu: {
        problemText: "<p>Egy óra számlapján az  \\(1, 2, \\ldots, 12\\)  számok mellett egy-egy pötty található, ezek éppen egy szabályos 12-szöget alkotnak. Egy egyenessel összekötöttem a 7-es és a 12-es számú pöttyöket. Egy másik egyenessel összekötöttem az 5-ös és a 9-es pöttyöket.</p><p>Hány fokos hegyesszöget zár be egymással ez a két egyenes?</p>",
        help1: "Rajzoljátok be az ábrába a két megadott egyenes felezőmerőlegeseit!",
        help2: "A két eredeti egyenes ugyanakkora szöget zár be egymással, mint a felezőmerőlegeseik. A tizenkétszög középpontja illeszkedik ezekre a felezőmerőlegesekre.",
      },
    },
  },
  'tf4oczkn9e--hetjegyu-szamot-kiegesziteni': {
    answer: 7,
    content: {
      hu: {
        problemText: "<p>Hányféleképpen lehet a hétjegyű 7 _ _ _ _ _ 7 számot úgy kiegészíteni, hogy a kapott számban bármely három szomszédos számjegy összege 13 legyen?</p>",
        help1: "A második számjegyet jelöljétek mondjuk <em>a</em>-val! Fejezzétek ki vele a többi számjegyet!",
        help2: "A szám középső számjegye egyértelműen meghatározható. A többi üres hely kitöltésére hány lehetőség van (számjegyeket kell beírni)?",
      },
    },
  },
  'dzko14oezg--svajci-bicskamon-eszkoz': {
    answer: 36,
    content: {
      hu: {
        problemText: "<p>A svájci bicskámon hat eszköz van: egy kés, egy csavarhúzó, egy konzervnyitó, egy körömreszelő, egy csipesz és egy nagyító. Mindegyik lehet kinyitva vagy becsukva. A kést és a konzervnyitót nem lehet egyszerre kinyitni. A körömreszelő csak akkor lehet kinyitva, ha a csavarhúzó is ki van nyitva (de a csavarhúzó lehet nyitva a körömreszelő nélkül).</p><p>Hányféle állapota van a bicskának?<br><i>Két állapot akkor számít különbözőnek, ha van olyan eszköz, amelyik az egyik állapotban nyitva, a másik állapotban csukva van.</i></p>",
        help1: "Az egymástól függő eszközöknek lehetséges állásait számoljátok meg külön-külön!",
        help2: "Ha a csavarhúzó nyitva van, akkor a körömreszelő mindegy, hogyan áll. A csipesz és a nagyító a többitől teljesen függetlenül lehet nyitott vagy csukott.",
      },
    },
  },
  'syb1vbo3ek--tegnap-negytagu-csaladban': {
    answer: 16,
    content: {
      hu: {
        problemText: "<p>Tegnap egy négytagú családban megszületett a harmadik gyerek, így a család átlagéletkora három évvel csökkent az egy évvel azelőtti átlagéletkorhoz képest. Mennyi most a család átlagéletkora?</p>",
        help1: "Jelöljétek például <em>s</em>-sel a családtagok átlagéletkorát! Mennyi volt az új gyerek születése előtti pillanatban az összéletkor, és mennyivel változott az átlagéletkor a születés pillanatában?",
        help2: "A család létszáma eggyel nőtt, az átlagéletkor pedig összesen 4 évvel csökkent, így lett ugyanannyi az életkorok összege.",
      },
    },
  },
  'e58qk8x47h--szamok-mindegyiket-kiszineztem': {
    answer: 1521,
    content: {
      hu: {
        problemText: "<p>Az 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12 számok mindegyikét kiszíneztem pirossal vagy kékkel, majd a piros számok összegét összeszoroztam a kék számok összegével. Mi a szorzat lehetséges legnagyobb értéke?</p>",
        help1: "Legyen a piros számok összege P, a kékek összege K. A <em>P&lowast;K</em> szorzat mikor a lehető legnagyobb?",
        help2: "Mennyi az összes szám összege? A szorzat akkor maximális, ha <em>P</em> és <em>K</em> különbsége a lehető legkisebb.",
      },
    },
  },
  '0m1wge87xh--kulonbozo-magassagu-diak': {
    answer: 255,
    content: {
      hu: {
        problemText: "<p>Nyolc különböző magasságú diák a következő játékot játssza a tornateremben. Kezdetben mindannyian guggolnak. A tornatanáruk néhány másodpercenként tapsol egyet. Minden taps után a következő történik: a legalacsonyabb guggoló gyerek feláll, majd minden nála alacsonyabb álló diák leguggol (ha van olyan). Ha mindenki áll, a játék véget ér.</p><p>Hányat kell tapsolnia a tornatanárnak a játék végig?</p>",
        help1: "Rajzoljátok le a gyerekeket tornasorban! A tanár mennyit tapsol addig, amíg a két-, három-, négy legalacsonyabb gyerek feláll?",
        help2: "Amikor a legmagasabb gyerek feláll, akkor onnantól ő már nem guggol le többet, a többi hét gyerek pedig kezdheti az egészet guggolva, elölről.",
      },
    },
  },
  'ih3a5k70ua--albrecht-rajzolt-konvex': {
    answer: 19,
    content: {
      hu: {
        problemText: "<p>Albrecht rajzolt egy konvex, de nem szabályos tizenkétszöget, majd ennek behúzta 7 átlóját. Legfeljebb hány metszéspont keletkezhetett a tizenkétszög belsejében?<br><i>A tizenkétszög csúcsait nem számoljuk a metszéspontok közé. Egy sokszög akkor konvex, ha minden szöge kisebb 180&deg;-nál.</i></p>",
        help1: "3, 4, 5, 6 egyenesnek legfeljebb hány metszéspontja lehet a síkon?",
        help2: "Ha már 6 átlót berajzoltatok úgy, hogy azoknak a lehető legtöbb metszéspontjuk legyen, akkor a hetedik legfeljebb hány új metszéspontot ad?<br><i>Az egy csúcsból induló átlók nem metszhetik egymást csúcstól különböző pontban.</i>",
      },
    },
  },
  'rvk2pmuq3e--szobaban-lakik-testver': {
    answer: 216,
    content: {
      hu: {
        problemText: "<p>Egy szobában lakik négy testvér: Anna, Bea, Cili és Dorka. Minden reggel, miközben kilépnek az ajtón, felvesznek egy pár papucsot. A szobájuk ajtaja előtt van egy pár kék, egy pár sárga, egy pár piros és egy pár zöld papucs. Hányféleképpen tudják azt megcsinálni, hogy mind a négyen belebújnak két-két papucsba, de mindenkinek a bal és jobb lábán különböző színű papucs van?<br><i>Bal lábra csak balos, jobb lábra csak jobbos papucsot húznak fel. Különbözőnek tekintünk két esetet, ha egy papucs más ember lábára kerül.</i></p>",
        help1: "A belebújások sorrendje nem számít. Ha a bal lábukra mindannyian felvettek egy-egy papucsot, akkor hányféleképpen bújhatnak a jobb papucsokba?",
        help2: "Ha csak a bal papucsokat vennék fel, azt hányféleképpen tehetnék?<br>Az első testvér, aki jobb papucsba bújik, háromféle szín közül választhat. A többiek ilyenkor hogyan osztozhatnak a maradék hármon? Gyűjtsétek össze az összes esetet!",
      },
    },
  },
  'hh4k1r8vvy--sehallselat-domotor-kaposztafoldje': {
    answer: 40,
    content: {
      hu: {
        problemText: "<p>Sehallselát Dömötör káposztaföldje egy négyzet alakú ágyás, amelynek oldalhossza 10 méter. A káposzták az ábra szerinti módon négyzetrácsban helyezkednek el. Minden sorban illetve oszlopban 11 káposzta van egymástól 1-1 méterre, kivéve a középső rácspontot.<br>Sehallselát egy nap rábízta a kecskéjére a káposztaföldjét a következő módon: leszúrt a négyzet közepére egy karót, és ahhoz egy 5 méteres kötéllel kikötötte a kecskét, majd elment aludni. Mire felébredt, a kecske minden káposztát megevett, amelyet elért. Hány fej káposztája maradt Sehallselát Dömötörnek?</p>",
        imageUrl: "https://durerimages.s3.eu-north-1.amazonaws.com/12d/12_D_C_1.svg",
        help1: "A Pitagorasz-tétellel számítsátok ki a pontok távolságát!",
        help2: "A felülről második sorban például csak a két-két legszélső káposzta marad meg.",
      },
      en: {
        problemText: "<p>Simple John has a square cabbage field of side length 10 m. The cabbages in the field form a square grid as shown in the figure. In each row and column there are 11 cabbages, with each neighbouring pair being 1 metre apart, except that there is no cabbage in the exact centre of the field.<br>One day John decided to let his goat take care of the field: with a 5-metre long rope he tethered it to a stake at the centre of the square. By the time John woke up, the goat had eaten all the cabbages it could reach. How many cabbages did John still have remaining?</p>",
        help1: "Use Pythagoras’ theorem to work out the distances of the points!",
        help2: "In the second row from the top, for example, only the two outermost cabbages at each end remain.",
      },
    },
  },
  'id1fty9l6d--nap-percig-lathato': {
    answer: 630,
    content: {
      hu: {
        problemText: "<p>Egy nap alatt összesen hány percig látható a 24 órás digitális óra kijelzőjén legalább egy darab 2-es? (A digitális óra 00:00-tól 23:59-ig jelzi az időt.)</p>",
        help1: "Soroljátok fel azokat az órákat, amikor az órák számában láthattok 2-es számjegyet! A nap többi órájában már csak a perceket kell vizsgálnotok.",
        help2: "15:00-tól 15:59-ig hány percen át látható 2-es a tízes-, illetve az egyes helyiértéken? Ugye egy esetet sem számoltatok kétszer?",
      },
      en: {
        problemText: "<p>What is the total number of minutes in a day when at least one digit 2 appears on the display of a 24-hour digital clock? (A digital clock displays the time in the 24-hour format, ranging from 00:00 to 23:59.)</p>",
        help1: "List the hours in which a digit 2 appears in the hour! In the other hours of the day you only have to look at the minutes.",
        help2: "From 15:00 to 15:59, for how many minutes is a 2 shown in the tens place, and for how many in the units place? Make sure you have not counted any minute twice!",
      },
    },
  },
  'hc45knx2w2--legkisebb-tizes-szamrendszerbeli': {
    answer: 558,
    content: {
      hu: {
        problemText: "<p>Melyik az a legkisebb (tízes számrendszerbeli) természetes szám, amelyben a számjegyek szorzata 200?</p>",
        help1: "Mi a 200 prímtényezős felbontása?",
        help2: "Csoportosítsátok a prímtényezőket úgy, hogy minél kevesebb egyjegyű számot kelljen összeszoroznotok. Figyeljetek a sorrendjükre!",
      },
      en: {
        problemText: "<p>What is the smallest positive integer in which the product of all digits is 200?</p>",
        help1: "What is the prime factorisation of 200?",
        help2: "Group the prime factors so that you need as few one-digit numbers as possible to multiply together. Mind their order!",
      },
    },
  },
  'rl5nbiok22--bertold-egymas-leirta': {
    answer: 9,
    content: {
      hu: {
        problemText: "<p>Bertold egymás után leírta a pozitív egész számokat 1-től 2019-ig, elválasztójel vagy szünet nélkül. Melyik számjegy áll a 2019. helyen?</p>",
        help1: "Az egy-, két- illetve háromjegyű számoknak összesen hány számjegyük van?",
        help2: "A keresett számjegy hányadik háromjegyű szám hányadik számjegye?",
      },
      en: {
        problemText: "<p>Bob wrote down all positive integers from 1 to 2019 in ascending order without thousands separators or spaces. What is the 2019th digit in the resulting string?</p>",
        help1: "How many digits do the one-, two- and three-digit numbers have altogether?",
        help2: "Which digit of which three-digit number is the digit you are looking for?",
      },
    },
  },
  'uxn0obzcha--csucsu-sokszognek-szoge': {
    answer: 9,
    content: {
      hu: {
        problemText: "<p>Egy 12 csúcsú sokszögnek legfeljebb hány 90&deg;-os szöge lehet?<br><i>Az oldalak nem metszhetik egymást, és a belső szögnek kell 90&deg;-osnak lennie. Az ábrán látható hétszögnek például 4 darab 90&deg;-os szöge van az <em>A</em>, <em>B</em>, <em>F</em> és <em>G</em> csúcsoknál.</i></p>",
        imageUrl: "https://durerimages.s3.eu-north-1.amazonaws.com/12d/12_D_C_5.svg",
        help1: "Egy sokszög belső szögei kisebbek 360&deg;-nál. Mennyi egy tizenkétszög belső szögeinek összege?",
        help2: "Ha a sokszögnek lehetne akár 11 derékszöge, akkor hány fokosnak kellene lennie a tizenkettedik szögnek?",
      },
      en: {
        problemText: "<p>What is the maximum possible number of 90-degree angles that a polygon with 12 vertices can have?<br><i>Note: The polygon cannot intersect itself. We only count interior right angles, so a 270-degree angle does not count. For example, the heptagon in the figure has four 90-degree angles, namely at the vertices <em>A</em>, <em>B</em>, <em>F</em> and <em>G</em>.</i></p>",
        help1: "Every interior angle of a polygon is less than 360&deg;. What is the sum of the interior angles of a 12-gon?",
        help2: "If the polygon could have as many as 11 right angles, how large would the twelfth angle have to be?",
      },
    },
  },
  'm40suquu0g--szabalyos-hatszog-oldalt': {
    answer: 7,
    content: {
      hu: {
        problemText: "<p>Adott egy \\(A_{1}A_{2}A_{3}A_{4}A_{5}A_{6}\\) szabályos hatszög. Az \\(A_{i}A_{i+1}\\) oldalt meghosszabbítjuk az \\(A_{i+1}\\) csúcs felé, a végpont legyen \\(A′_{i}\\) úgy, hogy \\(A_{i+1}\\) legyen az \\(A_{i}A′_{i}\\) szakasznak az \\(A_{i}\\)-hez közelebbi harmadolópontja (\\(1\\leq i\\leq 6\\), \\(A_{7}=A_{1}\\)). Mekkora a területe az \\(A′_{1}A′_{2}A′_{3}A′_{4}A′_{5}A′_{6}\\) hatszögnek, ha az eredeti hatszög területe egységnyi?</p>",
        imageUrl: "https://durerimages.s3.eu-north-1.amazonaws.com/12d/12_D_C_6.svg",
        help1: "Osszátok 6 egybevágó kis háromszögre a kisebb szabályos hatszöget a középpontjából induló szakaszokkal! Határozzátok meg egy kis- és egy nagy háromszög területének arányát.",
        help2: "Egy nagy háromszög alapja és magassága közül az egyik duplája, a másik triplája a vele oldalszomszédos kis háromszög alapjának, illetve magasságának.",
      },
      en: {
        problemText: "<p>Let \\(A_{1}A_{2}A_{3}A_{4}A_{5}A_{6}\\) be a regular hexagon. Extend side \\(A_{i}A_{i+1}\\) beyond vertex \\(A_{i+1}\\) until a new endpoint \\(A′_{i}\\) such that \\(A_{i+1}\\) is the trisecting point of segment \\(A_{i}A′_{i}\\) closer to \\(A_{i}\\) (where \\(1\\leq i\\leq 6\\), \\(A_{7}=A_{1}\\)). If the original hexagon has area 1, what is the area of the hexagon \\(A′_{1}A′_{2}A′_{3}A′_{4}A′_{5}A′_{6}\\)?</p>",
        help1: "Divide the smaller regular hexagon into 6 congruent small triangles by segments from its centre. Find the ratio of the areas of a small and a large triangle.",
        help2: "Of the base and the height of a large triangle, one is twice and the other three times the base or the height of the small triangle next to it.",
      },
    },
  },
  'tjmyeeapmk--bicikliversenyen-versenynap-vegso': {
    answer: 91,
    content: {
      hu: {
        problemText: "<p>Egy bicikliversenyen 15 versenynap van, és a végső eredményt úgy határozzák meg, hogy minden versenyzőnek összeadják az egyes napokon elért időeredményeit. A versenyen idén 500 induló volt, és mindenki teljesített minden távot. Albrecht minden nap a hetedik helyen ért célba. Mi a lehetséges legrosszabb eredmény, amelyet elérhetett a versenyen?</p>",
        help1: "Ha Albrecht minden egyes nap megelőzött valakit, akkor jobb az összideje is az övénél. Legfeljebb hány emberre nem igaz, hogy minden nap Albrecht mögött ért be?",
        help2: "Mi történik, ha minden nap elszakad egy hattagú élboly (úgy, hogy senki sem élbolytag kétszer), akik jelentősen leelőzik aznap a többieket?",
      },
      en: {
        problemText: "<p>A bicycle race consists of 15 days. A cyclist’s final result is determined by adding together the times achieved on each race day, and overall rankings are determined by comparing these total times. This year there were 500 cyclists competing, and everybody managed to complete every race day. Albrecht crossed the finish line in 7th position on each day. What is the worst possible overall ranking he may have achieved?</p>",
        help1: "If Albrecht beat someone on every single day, his total time is better than theirs too. At most how many people are there who did not finish behind Albrecht on every day?",
        help2: "What happens if on each day a leading group of six breaks away (with nobody in the leading group twice), finishing far ahead of everybody else that day?",
      },
    },
  },
  '40xwkkzqd3--papiron-szaz-allitas': {
    answer: 34,
    content: {
      hu: {
        problemText: "<p>Egy papíron az alábbi száz állítás olvasható:</p><p><center><ul style=\"list-style-type:none;\"><li><b>1.</b> Legalább 1 állítás hamis ezen a papíron.<li><b>2.</b> Pontosan 2 állítás igaz ezen a papíron.<li><b>3.</b> Legalább 3 állítás hamis ezen a papíron.<li><b>4.</b> Pontosan 4 állítás igaz ezen a papíron<li>\\(\\vdots\\)<li><b>99.</b> Legalább 99 állítás hamis ezen a papíron.<li><b>100.</b> Pontosan 100 állítás igaz ezen a papíron.</ul></center></p><p>Hány igaz állítás van a papíron?</p>",
        help1: "A páros sorszámúak közül legfeljebb egy igaz. A páratlan sorszámú állítások közül tetszőleges hamis állítás sorszáma magasabb, mint egy igazé, és fordítva.",
        help2: "Van legalább 49 hamis állítás, így az első 25 páratlan igaz. Tehát az utolsó 12 páratlan (77-99) nem lehet igaz, azaz van legalább 61 hamis. Ezzel ismét eldönthetitek néhány páratlan állítás igazságtartalmát, és így folytatva, eljuthattok a megoldásig. Ellenőrizzétek az eredményt!",
      },
      en: {
        problemText: "<p>The following 100 statements are written on a piece of paper:</p><p><center><ul style=\"list-style-type:none;\"><li><b>1.</b> At least 1 of the statements is false.<li><b>2.</b> Exactly 2 of the statements are true.<li><b>3.</b> At least 3 of the statements are false.<li><b>4.</b> Exactly 4 of the statements are true.<li>\\(\\vdots\\)<li><b>99.</b> At least 99 of the statements are false.<li><b>100.</b> Exactly 100 of the statements are true.</ul></center></p><p>How many of the 100 statements are true?</p>",
        help1: "At most one of the even-numbered statements is true. Among the odd-numbered statements, every false one has a higher number than every true one.",
        help2: "There are at least 49 false statements, so the first 25 odd-numbered ones are true. Hence the last 12 odd-numbered ones (77–99) cannot be true, that is, there are at least 61 false statements. This again settles some more odd-numbered statements; carry on like this to reach the solution. Check the result!",
      },
    },
  },
  'hxmaftsf9w--mennyit-cel-osztva': {
    answer: 1963,
    content: {
      hu: {
        problemText: "<p>Mennyit ad 2019-cel osztva maradékul az alábbi kifejezés?</p><p> \\(0-1-2+3-4+5+6+7-8+...+2019\\)<br><i>A negatív előjelű tagok pontosan a kettő hatványok.</i></p>",
        help1: "Az 1+2+...+2019 összeg maradékát tudjátok. Mit kell ebből kivonni?",
        help2: "A maradék: -2&sdot;(1+2+4+...1024) = &hellip; Adjátok össze a kettő hatványait! Ez milyen 2019-es maradéknak felel meg?",
      },
      en: {
        problemText: "<p>What remainder do we get if we divide the value of the following expression by 2019?</p><p>\\(0-1-2+3-4+5+6+7-8+\\dots+2019\\)<br><i>The terms with negative sign are precisely the powers of 2.</i></p>",
        help1: "You know the remainder of \\(1+2+\\dots+2019\\). What do you have to subtract from it?",
        help2: "The remainder is that of the sum minus \\(2\\cdot(1+2+4+\\dots+1024)\\). Add up the powers of 2! Which remainder modulo 2019 does this give?",
      },
    },
  },
  'ikdd6o0w6n--miskolci-villamos-tiszai': {
    answer: 60,
    content: {
      hu: {
        problemText: "<p>A miskolci 1-es villamos a Tiszai pályaudvartól közlekedik Felső-Majláthig, míg a 2-es villamos a Tiszai pályaudvartól a Vasgyárig közlekedik. A Tiszai-pályaudvartól minden \\(10k\\) és \\(10k + 6\\) alakú percben indul egy 1-es villamos, míg minden \\(10k + 3\\) alakú percben indul egy 2-es villamos a másik végállomás fele. A villamosra váró utasok közt háromféle található, van aki csak az 1-es villamosra száll fel, van aki csak a 2-es villamosra száll fel, és van aki bármelyik villamosra felszáll. Azt tudjuk, hogy egy adott típusú utasból minden percben ugyanannyi érkezik az állomásra. Ezenkívül azt is tudjuk, hogy minden villamos ugyanannyi utassal indul el a Tiszai pályaudvarról, és mindegyik utas, akinek az megfelelő, azonnal fel is száll rá. Hány utassal szokott elindulni egy villamos a végállomásról, ha 1 perc alatt 3 olyan utas érkezik, akinek csak a 2-es villamos jó?</p>",
        help1: "Jelölje <em>x</em> azon utasok számát, akiknek csak az egyes jó, <em>y</em> azoknak az utasoknak a számát, akiknek mindkettő. Írjatok fel egyenleteket, hogy melyik villamossal hányan mennek!",
        help2: "Gondoljátok meg, hogy minden 10<em>k</em>+6. percben induló villamosra éppen 6 perce várnak azok, akiknek csak az 1-es jó, és pontosan 3 perce azok, akiknek mindkettő. Erre tehát <em>6x+3y</em> utas fog felszállni.<br>A másik kétfajta villamos utasainak számára hasonló kifejezéseket kaptok, és ezek mind egyenlők egymással.",
      },
      en: {
        problemText: "<p>In Miskolc there are two tram lines: line 1 runs between Tiszai railway station and Upper-Majláth, while line 2 runs between Tiszai railway station and the Ironworks. The timetable for trams leaving Tiszai railway station is as follows: tram 1 leaves at every minute ending in a 0 or 6, and tram 2 leaves at every minute ending in a 3. There are three types of passengers waiting for the trams: those who will take tram 1 only, those who will take tram 2 only and those who will take any tram. Every minute there is a constant number of passengers of each type arriving at the station. (This number is not necessarily the same for the different types.) Also, every tram departs with an equal number of passengers from Tiszai railway station. How many passengers are there on a departing tram, if we know that every minute there are 3 passengers arriving at the station who will take tram 2 only?</p>",
        help1: "Let <em>x</em> be the number of passengers (arriving per minute) who take tram 1 only, and <em>y</em> the number of those who take either. Write equations for how many people leave on each tram!",
        help2: "Consider that on a tram leaving at a minute ending in 6, those who take tram 1 only have been waiting for exactly 6 minutes, and those who take either for exactly 3 minutes. So <em>6x+3y</em> passengers get on it.<br>You get similar expressions for the passengers of the other two kinds of tram, and these are all equal.",
      },
    },
  },
  's1tszjaxr5--termeszetes-szamot-szep': {
    answer: 1001,
    content: {
      hu: {
        problemText: "<p>Egy természetes számot <i>szép</i>nek nevezünk, ha elő tudjuk állítani úgy, hogy egy \\(n\\) számból kivonjuk az \\(n\\) szám számjegyeinek összegét. (Tehát például a 27 szép, mert előáll többek között \\(34-3-4=27\\) alakban.) Hány <i>szép</i> szám van 0-tól 10000-ig?</p>",
        help1: "Egy szám számjegyeinek összege ugyanannyi maradékot ad 9-cel osztva, mint a szám, ezért a különbségük csak kilenccel osztható szám lehet.<br>A 90 vajon <i>szép</i>? 10000-ig melyik a legnagyobb <i>szép</i> szám?",
        help2: "A legtöbb ilyen szám előáll egy legfeljebb négyjegyű <em>abcd</em> számból, vagyis <em>999a+99b+9c</em> alakban, ahol <em>a, b, c</em> tetszőleges tízes számrendszerbeli számjegyek. Hány ilyen szám van?",
      },
      en: {
        problemText: "<p>We call a non-negative integer <i>nice</i> if it can be obtained by taking some number \\(n\\) and subtracting the sum of the digits of \\(n\\) from \\(n\\). (So for example 27 is <i>nice</i>, as it can be written e.g. as \\(34-3-4\\).) How many <i>nice</i> numbers are there between 0 and 10000?</p>",
        help1: "A number and the sum of its digits leave the same remainder when divided by 9, so their difference can only be a multiple of 9.<br>Is 90 <i>nice</i>? Which is the largest <i>nice</i> number up to 10000?",
        help2: "Most such numbers come from a number <em>abcd</em> of at most four digits, that is, they are of the form <em>999a+99b+9c</em>, where <em>a, b, c</em> are arbitrary decimal digits. How many such numbers are there?",
      },
    },
  },
  'xgqm8vyi2c--szamitsatok-haromszog-szoget': {
    answer: 36,
    content: {
      hu: {
        problemText: "<p>Számítsátok ki az \\(ABC\\) háromszög \\(BAC\\) szögét, ha az harmada a \\(BOC\\) szögnek, ahol \\(O\\) a háromszögbe írható kör középpontja!</p>",
        help1: "Hogyan függ a beírt kör melletti szög mérete a háromszög csúcsában lévő szög nagyságából? Számoljátok ki a szögeket a szögfelezők segítségével!",
        help2: "BOC&ang;=180&deg;-(&beta;+&gamma;)/2 = 3&alpha;. (A háromszög belső szögeinek összege 180&deg;.)",
      },
      en: {
        problemText: "<p>Let \\(O\\) be the incenter of triangle \\(ABC\\). Given that the angle \\(BAC\\) is one-third of the angle \\(BOC\\), find the angle \\(BAC\\).</p>",
        help1: "How does the angle at the incentre depend on the angle at the vertex of the triangle? Calculate the angles using the angle bisectors!",
        help2: "\\(\\angle BOC=180^\\circ-(\\beta+\\gamma)/2=3\\alpha\\). (The interior angles of a triangle add up to 180&deg;.)",
      },
    },
  },
  '9o046l1rhk--leirtuk-egymas-sorban': {
    answer: 11,
    content: {
      hu: {
        problemText: "<p>Leírtuk egymás után egy sorban 1-től 100000-ig a természetes számokat. Milyen hosszú a leghosszabb olyan számjegysorozat a kapott szövegben, amely egynél többször fordul elő benne?</p>",
        help1: "Ha egy szám azonos számjegyekből áll, akkor ő és a környezete az eggyel kisebb nagyságrendnél is hasonlóan néz ki. Keressetek ilyen példákat!",
        help2: "Ha lehetne 12 hosszú sorozat, akkor az n és k-jegyű számoknál fordul elő. Ha n=k, akkor lenne olyan nem egyes helyiérték, ami kétszer változik egymás melletti számokban, vagy lenne nagyságrendváltás. Ha n>k, akkor egy számjegyre kijön, hogy a és a+1-nek is kéne lennie. Ezekről leellenőrizhető, hogy nem jók.",
      },
      en: {
        problemText: "<p>We write down all natural numbers from 1 to 100000 in ascending order, without spaces or thousands separators. In the so-obtained string, how long is the longest sequence of digits that appears more than once?</p>",
        help1: "If a number consists of identical digits, then it and its neighbourhood look similar to a number with one digit fewer. Look for such examples!",
        help2: "If there were a sequence of length 12, it would occur among the n-digit and among the k-digit numbers. If n=k, then some place other than the units would change twice between adjacent numbers, or the number of digits would change. If n>k, then some digit would have to be both a and a+1. Check that none of these works.",
      },
    },
  },
  'ajjqng92tu--paralelogramma-oldalan-kivalasztottunk': {
    answer: 1,
    content: {
      hu: {
        problemText: "<p>Egy \\(ABCD\\) paralelogramma minden oldalán kiválasztottunk egy-egy pontot, legyenek ezek \\(P\\), \\(Q\\), \\(R\\) és \\(S\\). Ezután az ábra szerinti szakaszok behúzásával tartományokra osztottuk a négyszöget. A szürke színű részek területét ismerjük (lásd ábra). Mekkora a ?-lel jelölt rész területe?</p>",
        imageUrl: "https://durerimages.s3.eu-north-1.amazonaws.com/12d/12_D_C_14.svg",
        help1: "Használjátok fel, hogy a paralelogramma területe <em>alap&lowast;magasság</em>, míg a háromszögé <em>alap&lowast;magasság/2</em>.",
        help2: "Az azonos oldalhoz tartozó háromszögek területének összege a paralelogramma területének a fele. Ekkor két szomszédos oldalon álló háromszögek területösszegeire felírhattok egy egyenlőséget, amiből megkaphatjátok a keresett területet.",
      },
      en: {
        problemText: "<p>We choose a point on each side of a parallelogram \\(ABCD\\); let these four points be \\(P\\), \\(Q\\), \\(R\\) and \\(S\\). Then we divide the parallelogram into several regions using line segments as shown in the figure. The areas of the grey regions are given, except for one (see the figure). Find the area of the region marked with a question mark.</p>",
        help1: "Use that the area of a parallelogram is <em>base&lowast;height</em>, while that of a triangle is <em>base&lowast;height/2</em>.",
        help2: "The areas of the triangles on the same side add up to half the area of the parallelogram. So you can write an equation for the total areas of the triangles on two adjacent sides, which gives you the area you are looking for.",
      },
    },
  },
  'umrwatboa2--sorba-rendezni-szamokat': {
    answer: 21,
    content: {
      hu: {
        problemText: "<p>Hányféleképpen lehet sorba rendezni az 1, 2, 3, \\(\\dots\\), 7 számokat úgy, hogy minden szám nagyobb legyen, mint a kettővel és a hárommal utána következő (amennyiben van még kettővel vagy hárommal utána szám)?</p>",
        help1: "<em>n</em> = 1, 2, 3, &hellip;-ra mi lenne a megoldás?<br>Ha a 7 nem a bal szélső helyre kerül, akkor mi a helyzet a 6-tal, hova kell kerülnie? Bontsátok esetekre a feladatot!",
        help2: "Vezessétek vissza az <em>n</em>=7 esetet kisebb esetekre! Az előző segítség alapján vagy 7-tel kezdődik a sorozat; vagy pedig 6-gyel kezdődik, de akkor őt közvetlenül a 7-nek kell követnie.",
      },
      en: {
        problemText: "<p>How many ways are there to arrange the numbers 1, 2, 3, \\(\\dots\\), 7 in some order such that for any two numbers which are 2 or 3 positions apart, the one on the left is greater?</p>",
        help1: "What would the answer be for <em>n</em> = 1, 2, 3, &hellip;?<br>If 7 is not in the leftmost place, where does 6 have to go? Split the problem into cases!",
        help2: "Reduce the case <em>n</em>=7 to smaller cases! By the previous hint, the sequence either starts with 7, or starts with 6, in which case 7 must come right after it.",
      },
    },
  },
  '8qfyioiw56--eljutni-pontbol-pontba': {
    answer: 392,
    content: {
      hu: {
        problemText: "<p>Hányféleképpen lehet eljutni a \\((-4,0)\\) pontból a \\((4,0)\\) pontba úgy, hogy az út az egészek rácshálóján halad, hossza 16, és nem érint olyan \\((x, y)\\) pontpárt, amelyre \\(|x|+|y|\\leq3\\)?</p>",
        help1: "Rajzoljatok ábrát, és jelöljétek be rajta a tiltott pontokat. Ezután sorban írjátok oda mindegyik nem tiltott ponthoz, hogy a kezdőpontból hányféleképpen tudtok eljutni oda!",
        help2: "Az út során nem léphettek visszafelé. Vagy felfelé, vagy lefelé kell indulnotok.<br><i>Például a (-2, 3) pontba összesen 3+2=5 féleképpen juthattok, hiszen 3-féleképpen juthattok el a tőle balra levő, és 2-féleképpen az alatta levő rácspontról.</i>",
      },
      en: {
        problemText: "<p>How many ways are there to go from point \\((-4,0)\\) to point \\((4,0)\\) such that our route fully stays on the integer grid-lines, has length 16, and does not touch any point \\((x, y)\\) for which \\(|x|+|y|\\leq3\\)?</p>",
        help1: "Draw a figure and mark the forbidden points on it. Then, point by point, write next to each allowed point the number of ways to get there from the starting point!",
        help2: "You can never step backwards along the way. You have to start either upwards or downwards.<br><i>For example, you can get to the point (-2, 3) in 3+2=5 ways altogether, since you can get to the grid point to its left in 3 ways, and to the one below it in 2 ways.</i>",
      },
    },
  },
  'mvoe3cbvki--csucsu-sokszognek-szoge': {
    answer: 9,
    content: {
      hu: {
        problemText: "<p>Egy 12 csúcsú sokszögnek legfeljebb hány 90&deg;-os szöge lehet?<br><i>Az oldalak nem metszhetik egymást, és a belső szögnek kell 90&deg;-osnak lennie. Az ábrán látható hétszögnek például 4 darab 90&deg;-os szöge van az <em>A</em>, <em>B</em>, <em>F</em> és <em>G</em> csúcsoknál.</i></p>",
        imageUrl: "https://durerimages.s3.eu-north-1.amazonaws.com/12d/12_D_D_1.svg",
        help1: "Egy sokszög belső szögei kisebbek 360&deg;-nál. Mennyi egy tizenkétszög belső szögeinek összege?",
        help2: "Ha a sokszögnek lehetne akár 11 derékszöge, akkor hány fokosnak kellene lennie a tizenkettedik szögnek?",
      },
      en: {
        problemText: "<p>What is the maximum possible number of 90-degree angles that a polygon with 12 vertices can have?<br><i>Note: The polygon cannot intersect itself. We only count interior right angles, so a 270-degree angle does not count. For example, the heptagon in the figure has four 90-degree angles, namely at the vertices <em>A</em>, <em>B</em>, <em>F</em> and <em>G</em>.</i></p>",
        help1: "Every interior angle of a polygon is less than 360&deg;. What is the sum of the interior angles of a 12-gon?",
        help2: "If the polygon could have as many as 11 right angles, how large would the twelfth angle have to be?",
      },
    },
  },
  'qlmborl25q--szabalyos-hatszog-oldalt': {
    answer: 7,
    content: {
      hu: {
        problemText: "<p>Adott egy \\(A_{1}A_{2}A_{3}A_{4}A_{5}A_{6}\\) szabályos hatszög. Az \\(A_{i}A_{i+1}\\) oldalt meghosszabbítjuk az \\(A_{i+1}\\) csúcs felé, a végpont legyen \\(A′_{i}\\) úgy, hogy \\(A_{i+1}\\) legyen az \\(A_{i}A′_{i}\\) szakasznak az \\(A_{i}\\)-hez közelebbi harmadolópontja (\\(1\\leq i\\leq 6\\), \\(A_{7}=A_{1}\\)). Mekkora a területe az \\(A′_{1}A′_{2}A′_{3}A′_{4}A′_{5}A′_{6}\\) hatszögnek, ha az eredeti hatszög területe egységnyi?</p>",
        imageUrl: "https://durerimages.s3.eu-north-1.amazonaws.com/12d/12_D_D_2.svg",
        help1: "Osszátok 6 egybevágó kis háromszögre a kisebb szabályos hatszöget a középpontjából induló szakaszokkal! Határozzátok meg egy kis- és egy nagy háromszög területének arányát.",
        help2: "Egy nagy háromszög alapja és magassága közül az egyik duplája, a másik triplája a vele oldalszomszédos kis háromszög alapjának, illetve magasságának.",
      },
      en: {
        problemText: "<p>Let \\(A_{1}A_{2}A_{3}A_{4}A_{5}A_{6}\\) be a regular hexagon. Extend side \\(A_{i}A_{i+1}\\) beyond vertex \\(A_{i+1}\\) until a new endpoint \\(A′_{i}\\) such that \\(A_{i+1}\\) is the trisecting point of segment \\(A_{i}A′_{i}\\) closer to \\(A_{i}\\) (where \\(1\\leq i\\leq 6\\), \\(A_{7}=A_{1}\\)). If the original hexagon has area 1, what is the area of the hexagon \\(A′_{1}A′_{2}A′_{3}A′_{4}A′_{5}A′_{6}\\)?</p>",
        help1: "Divide the smaller regular hexagon into 6 congruent small triangles by segments from its centre. Find the ratio of the areas of a small and a large triangle.",
        help2: "Of the base and the height of a large triangle, one is twice and the other three times the base or the height of the small triangle next to it.",
      },
    },
  },
  'nshx60l9xx--szamitsatok-haromszog-szoget': {
    answer: 36,
    content: {
      hu: {
        problemText: "<p>Számítsátok ki az \\(ABC\\) háromszög \\(BAC\\) szögét, ha az harmada a \\(BOC\\) szögnek, ahol \\(O\\) a háromszögbe írható kör középpontja!</p>",
        help1: "Idézzétek fel, hogyan függ a beírt kör melletti szög mérete a háromszög csúcsában lévő szög nagyságából (számoljatok szögeket a szögfelezők segítségével)!",
        help2: "BOC&ang;=180&deg;-(&beta;+&gamma;)/2 = 3&alpha;. (A háromszög belső szögeinek összege 180&deg;.)",
      },
      en: {
        problemText: "<p>Let \\(O\\) be the incenter of triangle \\(ABC\\). Given that the angle \\(BAC\\) is one-third of the angle \\(BOC\\), find the angle \\(BAC\\).</p>",
        help1: "Recall how the angle at the incentre depends on the angle at the vertex of the triangle (calculate the angles using the angle bisectors)!",
        help2: "\\(\\angle BOC=180^\\circ-(\\beta+\\gamma)/2=3\\alpha\\). (The interior angles of a triangle add up to 180&deg;.)",
      },
    },
  },
  'b5o9rs1owj--miskolci-villamos-tiszai': {
    answer: 60,
    content: {
      hu: {
        problemText: "<p>A miskolci 1-es villamos a Tiszai pályaudvartól közlekedik Felső-Majláthig, míg a 2-es villamos a Tiszai pályaudvartól a Vasgyárig közlekedik. A Tiszai-pályaudvartól minden \\(10k\\) és \\(10k + 6\\) alakú percben indul egy 1-es villamos, míg minden \\(10k + 3\\) alakú percben indul egy 2-es villamos a másik végállomás fele. A villamosra váró utasok közt háromféle található, van aki csak az 1-es villamosra száll fel, van aki csak a 2-es villamosra száll fel, és van aki bármelyik villamosra felszáll. Azt tudjuk, hogy egy adott típusú utasból minden percben ugyanannyi érkezik az állomásra. Ezenkívül azt is tudjuk, hogy minden villamos ugyanannyi utassal indul el a Tiszai pályaudvarról, és mindegyik utas, akinek az megfelelő, azonnal fel is száll rá. Hány utassal szokott elindulni egy villamos a végállomásról, ha 1 perc alatt 3 olyan utas érkezik, akinek csak a 2-es villamos jó?</p>",
        help1: "Jelölje <em>x</em> azon utasok számát, akiknek csak az egyes jó, <em>y</em> azoknak az utasoknak a számát, akiknek mindkettő. Írjatok fel egyenleteket, hogy melyik villamossal hányan mennek!",
        help2: "Gondoljátok meg, hogy minden 10<em>k</em>+6. percben induló villamosra éppen 6 perce várnak azok, akiknek csak az 1-es jó, és pontosan 3 perce azok, akiknek mindkettő. Erre tehát <em>6x+3y</em> utas fog felszállni.",
      },
      en: {
        problemText: "<p>In Miskolc there are two tram lines: line 1 runs between Tiszai railway station and Upper-Majláth, while line 2 runs between Tiszai railway station and the Ironworks. The timetable for trams leaving Tiszai railway station is as follows: tram 1 leaves at every minute ending in a 0 or 6, and tram 2 leaves at every minute ending in a 3. There are three types of passengers waiting for the trams: those who will take tram 1 only, those who will take tram 2 only and those who will take any tram. Every minute there is a constant number of passengers of each type arriving at the station. (This number is not necessarily the same for the different types.) Also, every tram departs with an equal number of passengers from Tiszai railway station. How many passengers are there on a departing tram, if we know that every minute there are 3 passengers arriving at the station who will take tram 2 only?</p>",
        help1: "Let <em>x</em> be the number of passengers (arriving per minute) who take tram 1 only, and <em>y</em> the number of those who take either. Write equations for how many people leave on each tram!",
        help2: "Consider that on a tram leaving at a minute ending in 6, those who take tram 1 only have been waiting for exactly 6 minutes, and those who take either for exactly 3 minutes. So <em>6x+3y</em> passengers get on it.",
      },
    },
  },
  'b99cnvbzgw--szamjegybol-all-legkisebb': {
    answer: 81,
    content: {
      hu: {
        problemText: "<p>Hány számjegyből áll 81-nek azon legkisebb többszöröse, amelynek minden számjegye 1-es?</p>",
        help1: "Mi lenne, ha a feladat 81 helyett 9-cel lenne feladva?",
        help2: "A csupaegyes számok közül minden kilencedik osztható 9-cel. Hogyan változik a 81-es maradékuk?",
      },
      en: {
        problemText: "<p>Find the smallest multiple of 81 that only contains the digit 1. How many 1’s does it contain?</p>",
        help1: "What if the problem said 9 instead of 81?",
        help2: "Every ninth of the numbers made of 1’s only is divisible by 9. How do their remainders modulo 81 change?",
      },
    },
  },
  'safw0wwtra--paralelogramma-oldalan-kivalasztottunk': {
    answer: 1,
    content: {
      hu: {
        problemText: "<p>Egy \\(ABCD\\) paralelogramma minden oldalán kiválasztottunk egy-egy pontot, legyenek ezek \\(P\\), \\(Q\\), \\(R\\) és \\(S\\). Ezután az ábra szerinti szakaszok behúzásával tartományokra osztottuk a négyszöget. A szürke színű részek területét ismerjük (lásd ábra). Mekkora a ?-lel jelölt rész területe?</p>",
        imageUrl: "https://durerimages.s3.eu-north-1.amazonaws.com/12d/12_D_D_11.svg",
        help1: "Használjátok fel, hogy a paralelogramma területe <em>alap&lowast;magasság</em>, míg a háromszögé <em>alap&lowast;magasság/2</em>.",
        help2: "Az azonos oldalhoz tartozó háromszögek területének összege a paralelogramma területének a fele. Ekkor két szomszédos oldalon álló háromszögek területösszegeire felírhattok egy egyenlőséget, amiből megkaphatjátok a keresett területet.",
      },
      en: {
        problemText: "<p>We choose a point on each side of a parallelogram \\(ABCD\\); let these four points be \\(P\\), \\(Q\\), \\(R\\) and \\(S\\). Then we divide the parallelogram into several regions using line segments as shown in the figure. The areas of the grey regions are given, except for one (see the figure). Find the area of the region marked with a question mark.</p>",
        help1: "Use that the area of a parallelogram is <em>base&lowast;height</em>, while that of a triangle is <em>base&lowast;height/2</em>.",
        help2: "The areas of the triangles on the same side add up to half the area of the parallelogram. So you can write an equation for the total areas of the triangles on two adjacent sides, which gives you the area you are looking for.",
      },
    },
  },
  '9m7j21zo64--sakktablan-babu-elindul': {
    answer: 56,
    content: {
      hu: {
        problemText: "<p>Egy \\(8x8\\)-as sakktáblán egy bábu elindul valamely mezőről. Egy mezőről csak vele szomszédos mezőre léphet. Minden mezőt egyszer érint, végül visszajut a kiindulási mezőre. Legfeljebb hányszor változtat irányt útja során?</p>",
        help1: "Találjatok minél cikcakkosabb konstrukciót! Vizsgáljátok meg a görbét a sarkokban!",
        help2: "Nézzétek meg kisebb táblákon is a feladatot, például 4&times4-esen vagy 6&times;6-oson!",
      },
      en: {
        problemText: "<p>A chess piece is placed on one of the squares of an \\(8\\times 8\\) chessboard where it begins a tour of the board: it moves from square to square, only moving horizontally or vertically. It visits every square precisely once, and ends up exactly where it started. What is the maximum number of times the piece can change direction along its tour?</p>",
        help1: "Find a construction that zigzags as much as possible! Look at the path in the corners!",
        help2: "Try the problem on smaller boards too, for example 4&times;4 or 6&times;6!",
      },
    },
  },
  'spvztyv0lz--jojo-barmely-szomszedos': {
    answer: 244,
    content: {
      hu: {
        problemText: "<p>Egy \\(n\\) pozitív egész pontosan akkor <i>jojó</i>, ha bármely két szomszédos számjegye között a különbség legalább 7. Határozzátok meg a hatjegyű jojó számok számát!</p>",
        help1: "Osszátok a számjegyeket kicsikre és nagyokra. Ha egy szám <i>jojó</i>, akkor benne ez a két számjegytípus váltakozik.",
        help2: "Rekurzívan számoljátok meg a <i>jojó</i> számokat, a jegyeik száma szerint növekvően! Ha például egy <em>n</em>-jegyű <i>jojó</i> szám 1-gyel kezdődik, akkor a szám vége egy tetszőleges, 8-cal vagy 9-cel kezdődő, <em>n-1</em>-jegyű <i>jojó</i> szám, amelyeknek a számát a táblázat eggyel korábbi oszlopában találjátok meg.<br><i>Az egyes 0-9, 1-8 és 2-7 számpárok tagjai lényegében ugyanúgy viselkednek.</i>",
      },
      en: {
        problemText: "<p>We call a positive integer \\(n\\) a <i>yo-yo</i> number if any two adjacent digits in it differ by at least 7. How many six-digit <i>yo-yo</i> numbers are there?</p>",
        help1: "Split the digits into small and large ones. In a <i>yo-yo</i> number these two kinds of digit alternate.",
        help2: "Count the <i>yo-yo</i> numbers recursively, by increasing number of digits! For example, if an <em>n</em>-digit <i>yo-yo</i> number starts with 1, then the rest of it is any <em>(n-1)</em>-digit <i>yo-yo</i> number starting with 8 or 9, whose count you have found in the previous step.<br><i>The members of each of the pairs 0–9, 1–8 and 2–7 behave in essentially the same way.</i>",
      },
    },
  },
  '9wwb5zszem--szamok-osszege-amelyeknek': {
    answer: 7282,
    content: {
      hu: {
        problemText: "<p>2397 azon pozitív egész számok összege, amelyeknek pontosan 2 valódi osztójuk van, és ráadásul ezek kisebbek, mint 30. Mennyi azoknak a pozitív egész számoknak az összege, amelyeknek pontosan 3 valódi osztójuk van, és ráadásul ezek kisebbek, mint 30?<br><i>Valódi osztó alatt olyan pozitív egészeket értünk, amelyek osztják az adott számot, de különböznek tőle.</i></p>",
        help1: "Milyen alakú számoknak van pontosan három valódi osztója (azaz összesen négy osztója)?",
        help2: "Vagy köbszámok, vagy két különböző prím szorzataként állnak elő. Utóbbiakat célszerű csoportosítanotok, hogy gyorsabban végezzetek. (Például mit kezdhettek a 30-nál kisebb prímek összegével?). Figyelmesen számoljátok a köbszámokat is!",
      },
      en: {
        problemText: "<p>The sum of all positive integers that have exactly two proper divisors, with both of them being less than 30, is 2397. What is the sum of all positive integers that have exactly three proper divisors, with all three of them being less than 30?<br><i>A proper divisor of a number \\(n\\) is a positive integer that divides \\(n\\) and is not equal to \\(n\\).</i></p>",
        help1: "Which numbers have exactly three proper divisors (that is, four divisors altogether)?",
        help2: "They are either cubes of primes, or products of two distinct primes. It is worth grouping the latter to finish faster. (For example, how can you use the sum of the primes below 30?) Count the cubes carefully too!",
      },
    },
  },
  'gzrm9ggg2p--tompaszogu-egyenloszaru-haromszog': {
    answer: 108,
    content: {
      hu: {
        problemText: "<p>Egy tompaszögű egyenlőszárú háromszög két belső szögfelezője közül a hosszabbik kétszerese a rövidebbiknek. Mekkora a háromszög legnagyobb szöge?</p>",
        help1: "Hosszabbítsátok meg a háromszög egyik szárát, és egészítsétek ki egy nagyobb háromszöggé! Vegyétek figyelembe, hogy a háromszög rövidebb szögfelezője felezi az alapot, és fele olyan hosszú, mint a hosszabb szögfelezők.<br><i>(A szögfelező-tétel bizonyítása is adhat ötletet.)</i>",
        help2: "A meghosszabbított szárt metsszétek el az alap végpontjába állított merőlegessel! Ez egy derékszögű háromszög befogója. Az eredeti háromszög rövidebb szögfelezője egy nevezetes vonal ebben a derékszögű háromszögben is. Betűzzétek meg valamelyik szöget, és fejezzétek ki vele a többit!",
      },
      en: {
        problemText: "<p>In an isosceles, obtuse-angled triangle, the lengths of two internal angle bisectors are in a 2:1 ratio. Find the obtuse angle of the triangle.</p>",
        help1: "Extend one leg of the triangle and complete it to a larger triangle! Bear in mind that the shorter angle bisector of the triangle bisects the base, and is half as long as the longer angle bisectors.<br><i>(The proof of the angle bisector theorem may give you an idea, too.)</i>",
        help2: "Intersect the extended leg with the perpendicular to the base at its endpoint! This is a leg of a right-angled triangle. The shorter angle bisector of the original triangle is a notable line of this right-angled triangle too. Name one of the angles, and express the others with it!",
      },
    },
  },
  '6mws48r9tf--egyenloszaru-haromszog-letezik': {
    answer: 36,
    content: {
      hu: {
        problemText: "<p>Hány olyan nem egyenlőszárú háromszög létezik, melynek oldalai egész számok, és a két rövidebb oldalának összhossza 19 egység?</p>",
        help1: "Használjátok a háromszög-egyenlőtlenséget.",
        help2: "Bontsátok esetekre a feladatot a háromszögek legnagyobb oldalhossza szerint.",
      },
      en: {
        problemText: "<p>Find the number of non-isosceles triangles (up to congruence) with integral side lengths, in which the sum of the two shorter sides is 19.</p>",
        help1: "Use the triangle inequality.",
        help2: "Split the problem into cases by the length of the longest side of the triangle.",
      },
    },
  },
  't3z38u7681--anna-leirta-osszes': {
    answer: 4,
    content: {
      hu: {
        problemText: "<p>Anna leírta az összes kétjegyű szám 588-szorosát. Hány esetben kapott Anna négyzetszámot?</p>",
        help1: "Keressétek meg az 588 prímtényezős felbontását.",
        help2: "Az 588 négyzetmentes hányadát csak négyzetszámmal szorozva kaphatunk megoldást.",
      },
      en: {
        problemText: "<p>Anne multiplies each two-digit number by 588 in turn, and writes down the so-obtained products. How many perfect squares does she write down?</p>",
        help1: "Find the prime factorisation of 588.",
        help2: "Only multiplying the square-free part of 588 by a perfect square can give a solution.",
      },
    },
  },
  '5d64c3b6h1--lapon-darab-tol': {
    answer: 1010,
    content: {
      hu: {
        problemText: "<p>Van egy lapon 2019 darab, 1-től 2019-ig számozott állításunk. Az \\(n\\)-edik állítás így szól: \"Ezen a lapon legfeljebb \\(n\\) állítás igaz\". Hány igaz állítás szerepel a lapon?</p>",
        help1: "Ha a lapon pontosan <em>n</em> igaz állítás van, akkor az <em>n</em>edik és annál nagyobb sorszámú állítások igazak, a kisebbek pedig hamisak.",
        help2: "Fejezzétek ki <em>n</em>-nel az igaz és a hamis állítások számát!",
      },
      en: {
        problemText: "<p>On a piece of paper we have 2019 statements numbered from 1 to 2019. The \\(n\\)th statement is the following: \"On this piece of paper there are at most \\(n\\) true statements\". How many of the statements are true?</p>",
        help1: "If there are exactly <em>n</em> true statements on the paper, then the <em>n</em>th statement and those with higher numbers are true, and those with lower numbers are false.",
        help2: "Express the number of true and of false statements in terms of <em>n</em>!",
      },
    },
  },
  'wfapu4jlao--miskolci-villamos-tiszai': {
    answer: 60,
    content: {
      hu: {
        problemText: "<p>A miskolci 1-es villamos a Tiszai pályaudvartól közlekedik Felső-Majláthig, míg a 2-es villamos a Tiszai pályaudvartól a Vasgyárig közlekedik. A Tiszai-pályaudvartól minden \\(10k\\) és \\(10k + 6\\) alakú percben indul egy 1-es villamos, míg minden \\(10k + 3\\) alakú percben indul egy 2-es villamos a másik végállomás fele. A villamosra váró utasok közt háromféle található, van aki csak az 1-es villamosra száll fel, van aki csak a 2-es villamosra száll fel, és van aki bármelyik villamosra felszáll. Azt tudjuk, hogy egy adott típusú utasból minden percben ugyanannyi érkezik az állomásra. Ezenkívül azt is tudjuk, hogy minden villamos ugyanannyi utassal indul el a Tiszai pályaudvarról, és mindegyik utas, akinek az megfelelő, azonnal fel is száll rá. Hány utassal szokott elindulni egy villamos a végállomásról, ha 1 perc alatt 3 olyan utas érkezik, akinek csak a 2-es villamos jó?</p>",
        help1: "Jelölje <em>x</em> azon utasok számát, akiknek csak az egyes jó, <em>y</em> azoknak az utasoknak a számát, akiknek mindkettő. Írjatok fel egyenleteket, hogy melyik villamossal hányan mennek!",
        help2: "Gondoljátok meg, hogy minden 10<em>k</em>+6. percben induló villamosra éppen 6 perce várnak azok, akiknek csak az 1-es jó, és pontosan 3 perce azok, akiknek mindkettő.",
      },
      en: {
        problemText: "<p>In Miskolc there are two tram lines: line 1 runs between Tiszai railway station and Upper-Majláth, while line 2 runs between Tiszai railway station and the Ironworks. The timetable for trams leaving Tiszai railway station is as follows: tram 1 leaves at every minute ending in a 0 or 6, and tram 2 leaves at every minute ending in a 3. There are three types of passengers waiting for the trams: those who will take tram 1 only, those who will take tram 2 only and those who will take any tram. Every minute there is a constant number of passengers of each type arriving at the station. (This number is not necessarily the same for the different types.) Also, every tram departs with an equal number of passengers from Tiszai railway station. How many passengers are there on a departing tram, if we know that every minute there are 3 passengers arriving at the station who will take tram 2 only?</p>",
        help1: "Let <em>x</em> be the number of passengers (arriving per minute) who take tram 1 only, and <em>y</em> the number of those who take either. Write equations for how many people leave on each tram!",
        help2: "Consider that on a tram leaving at a minute ending in 6, those who take tram 1 only have been waiting for exactly 6 minutes, and those who take either for exactly 3 minutes.",
      },
    },
  },
  'yxzbvwkaib--szamot-adhatunk-semelyik': {
    answer: 1010,
    content: {
      hu: {
        problemText: "<p>Legfeljebb hány pozitív egész számot adhatunk meg úgy, hogy semelyik kettő összege és különbsége se legyen osztható 2019-cel?</p>",
        help1: "Nézzétek meg kisebb egészekre, és általánosítsátok az eredményt!",
        help2: "Minden 2019-es maradékú számból csak egy-egy választható, illetve az egymást 2019-re kiegészítő maradék-párokból is csak az egyik maradék választható ki. Mi a helyzet a 0-val?",
      },
      en: {
        problemText: "<p>We want to write down as many distinct positive integers as possible, so that no two numbers on our list have a sum or a difference divisible by 2019. At most how many integers can appear on such a list?</p>",
        help1: "Look at the problem for smaller numbers in place of 2019, and generalise the result!",
        help2: "From each remainder modulo 2019 you can choose only one number, and of two remainders that add up to 2019 you can choose only one. What about 0?",
      },
    },
  },
  'x6vjjuq205--szamjegybol-all-legkisebb': {
    answer: 81,
    content: {
      hu: {
        problemText: "<p>Hány számjegyből áll a 81-nek az a legkisebb többszöröse, amelynek minden számjegye 1-es?</p>",
        help1: "Mi lenne, ha a feladat 81 helyett 9-cel lenne feladva?",
        help2: "A csupaegyes számok közül minden kilencedik osztható 9-cel. Hogyan változik a 81-es maradékuk?",
      },
      en: {
        problemText: "<p>Find the smallest multiple of 81 that only contains the digit 1. How many 1’s does it contain?</p>",
        help1: "What if the problem said 9 instead of 81?",
        help2: "Every ninth of the numbers made of 1’s only is divisible by 9. How do their remainders modulo 81 change?",
      },
    },
  },
  'i1pjdf9gkp--paralelogramma-oldalan-kivalasztottunk': {
    answer: 1,
    content: {
      hu: {
        problemText: "<p>Egy \\(ABCD\\) paralelogramma minden oldalán kiválasztottunk egy-egy pontot, legyenek ezek \\(P\\), \\(Q\\), \\(R\\) és \\(S\\). Ezután az ábra szerinti szakaszok behúzásával tartományokra osztottuk a négyszöget. A szürke színű részek területét ismerjük (lásd ábra). Mekkora a ?-lel jelölt rész területe?</p>",
        imageUrl: "https://durerimages.s3.eu-north-1.amazonaws.com/12d/12_D_E_7.svg",
        help1: "Használjátok fel a paralelogramma és a háromszög területképletét!",
        help2: "A paralelogramma két szomszédos oldalán álló háromszögek területösszegei milyen kapcsolatban állnak egymással?",
      },
      en: {
        problemText: "<p>We choose a point on each side of a parallelogram \\(ABCD\\); let these four points be \\(P\\), \\(Q\\), \\(R\\) and \\(S\\). Then we divide the parallelogram into several regions using line segments as shown in the figure. The areas of the grey regions are given, except for one (see the figure). Find the area of the region marked with a question mark.</p>",
        help1: "Use the formulas for the area of a parallelogram and of a triangle!",
        help2: "How are the total areas of the triangles on two adjacent sides of the parallelogram related?",
      },
    },
  },
  'jk8423y8ya--sakktablan-babu-elindul': {
    answer: 56,
    content: {
      hu: {
        problemText: "<p>Egy \\(8 × 8\\)-as sakktáblán egy bábu elindul valamely mezőről. Egy mezőről csak vele szomszédos mezőre léphet. Minden mezőt egyszer érint, végül visszajut a kiindulási mezőre. Legfeljebb hányszor változtat irányt útja során?</p>",
        help1: "Találjatok minél cikcakkosabb konstrukciót! Vizsgáljátok meg a görbét a sarkokban!",
        help2: "Nézzétek meg kisebb táblákon is a feladatot, például 4&times4-esen vagy 6&times;6-oson!",
      },
      en: {
        problemText: "<p>A chess piece is placed on one of the squares of an \\(8\\times 8\\) chessboard where it begins a tour of the board: it moves from square to square, only moving horizontally or vertically. It visits every square precisely once, and ends up exactly where it started. What is the maximum number of times the piece can change direction along its tour?</p>",
        help1: "Find a construction that zigzags as much as possible! Look at the path in the corners!",
        help2: "Try the problem on smaller boards too, for example 4&times;4 or 6&times;6!",
      },
    },
  },
  'ul32d0kll2--kockat-felosztottunk-egybevago': {
    answer: 7,
    content: {
      hu: {
        problemText: "<p>Egy kockát felosztottunk 27 egybevágó kis kockára. Egy egyenes legfeljebb hány kis kocka belsejébe metszhet bele?</p>",
        help1: "Az egyenes egyszer belép a kockába, egyszer kilép belőle, és közben mind a hat \"vágást\" (síkot) egyszer-egyszer lépheti át.",
        help2: "Mi a keletkező metszéspontok és a metszett kis kockák száma közti összefüggés?",
      },
      en: {
        problemText: "<p>A cube has been divided into 27 equal-sized sub-cubes. We take a line that passes through the interiors of as many sub-cubes as possible. How many does it pass through?</p>",
        help1: "The line enters the cube once, leaves it once, and in between it can cross each of the six \"cuts\" (planes) once.",
        help2: "How is the number of intersection points related to the number of sub-cubes the line passes through?",
      },
    },
  },
  'jg9zp0hdj6--tompaszogu-egyenloszaru-haromszog': {
    answer: 108,
    content: {
      hu: {
        problemText: "<p>Egy tompaszögű egyenlőszárú háromszög két belső szögfelezője közül a hosszabbik kétszerese a rövidebbiknek. Mekkora a háromszög legnagyobb szöge?</p>",
        help1: "Egy megfelelő szakasz berajzolása új egyenlő szárú háromszöget hoz létre az ábrán. Azután számoljatok szögeket!",
        help2: "Húzzatok párhuzamost a hosszabb belső szögfelezővel az alap felezőpontjából!",
      },
      en: {
        problemText: "<p>In an isosceles, obtuse-angled triangle, the lengths of two internal angle bisectors are in a 2:1 ratio. Find the obtuse angle of the triangle.</p>",
        help1: "Drawing a suitable segment creates a new isosceles triangle in the figure. Then calculate angles!",
        help2: "Draw a line through the midpoint of the base parallel to the longer internal angle bisector!",
      },
    },
  },
  'je2yny747x--legkisebb-erteke-kozos': {
    answer: 480,
    content: {
      hu: {
        problemText: "<p>Mi lehet a legkisebb értéke \\(a\\), \\(b\\), \\(c\\), \\(d\\) legkisebb közös többszörösének, ha tudjuk, hogy ez négy különböző szám, és \\(a + b + c + d = 1000\\)?</p>",
        help1: "<em>n</em> négy különböző osztójának összege 1000. Ez <em>n</em>-re alsó korlátot ad.",
        help2: "Egy szám négy legnagyobb különböző osztója a szám, valamint annak fele, harmada és negyede.",
      },
      en: {
        problemText: "<p>What is the smallest possible value of the least common multiple of \\(a\\), \\(b\\), \\(c\\), \\(d\\) if we know that these four numbers are distinct and \\(a+b+c+d=1000\\)?</p>",
        help1: "Four distinct divisors of <em>n</em> add up to 1000. This gives a lower bound on <em>n</em>.",
        help2: "The four largest distinct divisors of a number are the number itself and its half, third and quarter.",
      },
    },
  },
  'vxylbzxccz--sorba-rendezni-szamokat': {
    answer: 987,
    content: {
      hu: {
        problemText: "<p>Hányféleképpen lehet sorba rendezni az 1, 2, 3,  . . . , 15 számokat úgy, hogy mindegyik szám nagyobb legyen, mint a kettővel és a hárommal utána következő (amennyiben van még szám kettővel vagy hárommal utána)?</p>",
        help1: "Ha a 15 nem a bal szélső helyre kerül, akkor mi a helyzet a 14-gyel? Bontsátok esetekre a feladatot!",
        help2: "Vezessétek vissza az <em>n</em>=15 esetet kisebb esetekre, rekurzívan!",
      },
      en: {
        problemText: "<p>How many ways are there to arrange the numbers 1, 2, 3, \\(\\dots\\), 15 in some order such that for any two numbers which are 2 or 3 positions apart, the one on the left is greater?</p>",
        help1: "If 15 is not in the leftmost place, where does 14 have to go? Split the problem into cases!",
        help2: "Reduce the case <em>n</em>=15 to smaller cases, recursively!",
      },
    },
  },
  'qhqvutf5t6--szam-paratlan-tol': {
    answer: 4,
    content: {
      hu: {
        problemText: "<p>Legyen \\(k>1\\) egy pozitív egész szám és \\(n\\geq2019\\) egy páratlan pozitív szám. A 0-tól különböző, racionális \\(x_1\\), \\(x_2\\), . . . , \\(x_n\\) számok nem mind egyenlőek, és teljesül rájuk a következő:</p><p><center>\\(x_1+\\frac{k}{x_2}=x_2+\\frac{k}{x_3}=x_3+\\frac{k}{x_4}=\\dots=x_{n-1}+\\frac{k}{x_n}=x_n+\\frac{k}{x_1}\\)</center></p><p>Határozzátok meg \\(k\\) lehetséges legkisebb értékét!</p>",
        help1: "Keressétek meg az <em>(x<sub>i+1</sub>-x<sub>i</sub>)</em> alakú kifejezések közötti összefüggést. Az egyenletek összeszorzásával lényeges feltételt kaphattok <em>k</em>-ra.",
        help2: "Az <em>x<sub>i</sub></em>-k szorzatának meghatározása segíthet. Lényeges, hogy <em>n</em> páratlan.",
      },
      en: {
        problemText: "<p>Let \\(k>1\\) be a positive integer and \\(n\\geq2019\\) be an odd positive integer. The non-zero rational numbers \\(x_1\\), \\(x_2\\), \\(\\dots\\), \\(x_n\\) are not all equal, and satisfy the following chain of equalities:</p><p><center>\\(x_1+\\frac{k}{x_2}=x_2+\\frac{k}{x_3}=x_3+\\frac{k}{x_4}=\\dots=x_{n-1}+\\frac{k}{x_n}=x_n+\\frac{k}{x_1}\\)</center></p><p>What is the smallest possible value of \\(k\\)?</p>",
        help1: "Find the relation between the expressions of the form <em>(x<sub>i+1</sub>-x<sub>i</sub>)</em>. Multiplying the equations together gives an important condition on <em>k</em>.",
        help2: "Finding the product of the <em>x<sub>i</sub></em> may help. It matters that <em>n</em> is odd.",
      },
    },
  },
  'etdkglgwfr--osztalytars-bizonyitvanyosztas-megallapitotta': {
    answer: 6,
    content: {
      hu: {
        problemText: "<p>Hét osztálytárs a bizonyítványosztás után megállapította, hogy nincs köztük kettő, aki mind a 12 tárgyból ugyanazt az osztályzatot kapta volna. A 12 tárgyból ki lehet választani \\(n\\) olyat, hogy ha csak az ebből az \\(n\\) tárgyból kapott osztályzatokat hasonlítjuk össze, akkor sincs a hét diák közt két olyan, aki mind az \\(n\\) tárgyból ugyanazt a jegyet kapta. Melyik a legkisebb \\(n\\), amelyre ezt még biztosan megtehetjük?</p>",
        help1: "Mennyi lenne a válasz kettő, három, négy, &hellip; osztálytárs esetén?<br>Keressetek példákat arra, hogy <em>n</em> = 2, 3, &hellip; miért nem jók (vagyis olyan példákat, amelyekben semelyik két osztálytárs jegyei nem egyeznek meg teljesen, de ne lehessen úgy kiválasztani <em>n</em> tárgyat, hogy bármely kettő eredményei különbözzenek azokból.)",
        help2: "Az indukciós lépésben nagyon fontos gondolat rejlik. Ha néhány osztálytársat páronként meg tud különböztetni a T tantárgyhalmaz, és csatlakozik hozzájuk egy új osztálytárs, akkor az ő jegyei a T-beli tárgyakból legfeljebb hány másik diák jegyeivel egyezhetnek meg egytől egyig? Ez alapján hány új tárgyat kell bevenni az őket páronként megkülönböztető tárgycsoportba?",
      },
      en: {
        problemText: "<p>Seven classmates are comparing their end-of-year grades in 12 subjects. They observe that for any two of them, there is some subject out of the 12 where the two students got different grades. It is possible to choose \\(n\\) subjects out of the 12 such that if the seven students only compare their grades in these \\(n\\) subjects, it will still be true that for any two, there is some subject out of the \\(n\\) where they got different grades. What is the smallest value of \\(n\\) for which such a selection is surely possible?<br><i>Note: In Hungarian high schools, students receive an integer grade from 1 to 5 in each subject at the end of the year.</i></p>",
        help1: "What would the answer be for two, three, four, &hellip; classmates?<br>Find examples showing why <em>n</em> = 2, 3, &hellip; do not work (that is, examples in which no two classmates have exactly the same grades, but <em>n</em> subjects cannot be chosen so that any two of them differ in those).",
        help2: "The induction step holds a very important idea. If a set T of subjects tells some classmates apart pairwise, and a new classmate joins them, then with at most how many other students can the new one have exactly the same grades in the subjects of T? Based on this, how many new subjects have to be added to the group of subjects that tells them apart pairwise?",
      },
    },
  },
  'liprjweudd--egyenloszaru-haromszog-deg': {
    answer: 102,
    content: {
      hu: {
        problemText: "<p>\\(ABC\\) egyenlőszárú háromszög úgy, hogy \\(AB=AC\\) és \\(BAC\\angle=96\\)&deg. \\(D\\) az a pont, amire \\(ACD\\angle=48\\)&deg , \\(AD=BC\\) és \\(DAC\\) háromszög tompaszögű. Mennyi \\(DAC\\angle\\)?</p>",
        help1: "Bocsássatok merőlegest az <em>A</em> csúcsból a <em>CD</em> egyenesre.",
        help2: "Ez a merőleges szakasz milyen, <em>D</em> felé eső háromszöget vág le az <em>ACD</em> háromszögből?",
      },
      en: {
        problemText: "<p>\\(ABC\\) is an isosceles triangle such that \\(AB=AC\\) and \\(\\angle BAC=96^\\circ\\). \\(D\\) is the point for which \\(\\angle ACD=48^\\circ\\), \\(AD=BC\\) and triangle \\(DAC\\) is obtuse-angled. Find \\(\\angle DAC\\).</p>",
        help1: "Drop a perpendicular from vertex <em>A</em> to the line <em>CD</em>.",
        help2: "What kind of triangle does this perpendicular cut off from triangle <em>ACD</em>, on the side of <em>D</em>?",
      },
    },
  },
  'b6bdwdetj0--kiszinezni-fekete-feherre': {
    answer: 2048,
    content: {
      hu: {
        problemText: "<p>Hányféleképpen tudjuk kiszínezni fekete-fehérre egy \\(6×6\\)-os négyzetrács egységnégyzeteit úgy, hogy minden \\(2×2\\)-es rácsnégyzetben páratlan sok fekete egységnégyzet legyen?</p>",
        help1: "Vizsgáljátok meg 2&times;2-es és 3&times;3-as négyzetekre, majd általánosítsatok!",
        help2: "Töltsétek ki az első sort és az első oszlopot! Mit tapasztaltok?",
      },
      en: {
        problemText: "<p>How many ways are there to paint the squares of a \\(6\\times 6\\) board black or white such that within each \\(2\\times 2\\) square on the board, the number of black squares is odd?</p>",
        help1: "Look at the problem for 2&times;2 and 3&times;3 boards, then generalise!",
        help2: "Fill in the first row and the first column! What do you notice?",
      },
    },
  },
  '7s18pqv3mv--szamot-adhatunk-semelyik': {
    answer: 1010,
    content: {
      hu: {
        problemText: "<p>Legfeljebb hány pozitív egész számot adhatunk meg úgy, hogy semelyik kettő összege és különbsége se legyen osztható 2019-cel?</p>",
        help1: "Nézzétek meg, hogy egy adott <em>k</em> maradékot adó szám mivel összepárosítva okoz bajt!",
        help2: "Egy <em>k</em> maradékot adó szám <em>k</em> és <em>-k</em> maradékot adó számokat zár ki. Ez alapján 1009 párba oszthatjuk a nemnulla maradékokat. Mi a helyzet a 0-val?",
      },
      en: {
        problemText: "<p>We want to write down as many distinct positive integers as possible, so that no two numbers on our list have a sum or a difference divisible by 2019. At most how many integers can appear on such a list?</p>",
        help1: "Look at which numbers cause trouble when paired with a number that leaves a given remainder <em>k</em>!",
        help2: "A number leaving remainder <em>k</em> rules out numbers leaving remainders <em>k</em> and <em>-k</em>. So the non-zero remainders can be split into 1009 pairs. What about 0?",
      },
    },
  },
  'h077pasv35--szamjegybol-all-legkisebb': {
    answer: 81,
    content: {
      hu: {
        problemText: "<p>Hány számjegyből áll 81-nek azon legkisebb többszöröse, amelynek minden számjegye 1-es?</p>",
        help1: "Ha egy szám számjegyeinek összege osztható 9-cel, akkor maga a szám is (és fordítva).",
        help2: "111111111111111111 = 111111111 &sdot; 1000000001, és így tovább.",
      },
      en: {
        problemText: "<p>Find the smallest multiple of 81 that only contains the digit 1. How many 1’s does it contain?</p>",
        help1: "If the sum of the digits of a number is divisible by 9, then so is the number itself (and vice versa).",
        help2: "111111111111111111 = 111111111 &sdot; 1000000001, and so on.",
      },
    },
  },
  'k9d2w3icr4--haromszogben-belso-pont': {
    answer: 25,
    content: {
      hu: {
        problemText: "<p>Egy \\(ABC\\) háromszögben adott egy \\(P\\) belső pont. Behúzzuk az \\(AP\\), \\(BP\\) és \\(CP\\) egyeneseket, ezek az oldalakat 2-2 részre osztják. Az így keletkező 6 oldalrész hossza mind különböző egész szám. Mi a háromszög minimális kerülete?</p>",
        help1: "A Ceva-tételt célszerű alkalmaznotok. Minél kisebb prímek kombinációit írjátok fel!",
        help2: "A 36, mint szorzat egy kis összegre ad konstrukciót. Ha van 5-tel vagy 7-tel osztható hosszúságú rész, akkor el lehet-e érni ennél is kisebb összeget?<br><i>Biztosan létezik háromszög a kapott összegre?</i>",
      },
      en: {
        problemText: "<p>Let \\(P\\) be an interior point of triangle \\(ABC\\). The lines \\(AP\\), \\(BP\\) and \\(CP\\) divide each of the three sides into two segments. If the so-obtained six segments all have distinct integer lengths, what is the minimum possible perimeter of \\(ABC\\)?</p>",
        help1: "Ceva’s theorem is worth applying. Write down combinations of primes as small as possible!",
        help2: "36, as a product, gives a construction with a small sum. If some segment has a length divisible by 5 or 7, can an even smaller sum be reached?<br><i>Is there surely a triangle with the sum you got?</i>",
      },
    },
  },
  'hzfkvwku1i--kockat-felosztottunk-egybevago': {
    answer: 7,
    content: {
      hu: {
        problemText: "<p>Egy kockát felosztottunk 27 egybevágó kis kockára. Egy egyenes legfeljebb hány kis kocka belsejébe metszhet bele?</p>",
        help1: "A maximum elérhető egy testátló kis elcsúsztatásával.",
        help2: "Az egyenes egyszer belép a kockába, egyszer kilép belőle, és közben mind a hat \"vágást\" (síkot) egyszer-egyszer lépheti át. Mi az összefüggés a vágásátlépések száma és az elmetszett kis kockák száma között?",
      },
      en: {
        problemText: "<p>A cube has been divided into 27 equal-sized sub-cubes. We take a line that passes through the interiors of as many sub-cubes as possible. How many does it pass through?</p>",
        help1: "The maximum can be reached by shifting a space diagonal slightly.",
        help2: "The line enters the cube once, leaves it once, and in between it can cross each of the six \"cuts\" (planes) once. How is the number of cuts crossed related to the number of sub-cubes the line passes through?",
      },
    },
  },
  'm46hmvrhh7--permutacioja-halmaznak-melyre': {
    answer: 987,
    content: {
      hu: {
        problemText: "<p>Hány olyan \\(s\\) permutációja van az \\(\\{1, 2, . . . , 15\\}\\) halmaznak, melyre minden \\(1\\leq k\\leq13\\) esetén \\(s(k)<s(k + 2)\\) és minden \\(1\\leq k\\leq12\\) esetén \\(s(k)<s(k + 3)\\)?</p>",
        help1: "Semelyik szám sem ugorhat egynél többet előre vagy hátra.",
        help2: "Az előző segítség alapján a permutáció felcserél néhány szomszédos párt, a maradékot pedig helybenhagyja. Az ilyen permutációk számát néhány binomiális együttható segítségével kifejezhetitek.",
      },
      en: {
        problemText: "<p>How many permutations \\(s\\) does the set \\(\\{1, 2, \\dots, 15\\}\\) have with the following properties: for every \\(1\\leq k\\leq13\\) we have \\(s(k)<s(k+2)\\) and for every \\(1\\leq k\\leq12\\) we have \\(s(k)<s(k+3)\\)?</p>",
        help1: "No number can move more than one place forwards or backwards.",
        help2: "By the previous hint, the permutation swaps some adjacent pairs and leaves the rest in place. You can express the number of such permutations with a few binomial coefficients.",
      },
    },
  },
  'vi9irb49d3--paralelogramma-oldalan-kivalasztottunk': {
    answer: 1,
    content: {
      hu: {
        problemText: "<p>Egy \\(ABCD\\) paralelogramma minden oldalán kiválasztottunk egy-egy pontot, legyenek ezek \\(P\\), \\(Q\\), \\(R\\) és \\(S\\). Ezután az ábra szerinti szakaszok behúzásával tartományokra osztottuk a négyszöget. A szürke színű részek területét ismerjük (lásd ábra). Mekkora a ?-lel jelölt rész területe?</p>",
        imageUrl: "https://durerimages.s3.eu-north-1.amazonaws.com/12d/12_D_Ep_6.svg",
        help1: "Vizsgáljátok a <em>(CSQ, QAB)</em>, illetve az <em>(ADP, PRB)</em> háromszögpárok összterületeit és azok különbségét!",
        help2: "Az egyes háromszögpárok által fedett négy-négy szürke terület összegei egyenlők egymással.",
      },
      en: {
        problemText: "<p>We choose a point on each side of a parallelogram \\(ABCD\\); let these four points be \\(P\\), \\(Q\\), \\(R\\) and \\(S\\). Then we divide the parallelogram into several regions using line segments as shown in the figure. The areas of the grey regions are given, except for one (see the figure). Find the area of the region marked with a question mark.</p>",
        help1: "Look at the total areas of the pairs of triangles <em>(CSQ, QAB)</em> and <em>(ADP, PRB)</em>, and at their difference!",
        help2: "The sums of the four grey areas covered by each pair of triangles are equal.",
      },
    },
  },
  'vcyzm42fy6--legkisebb-amelyre-tol': {
    answer: 63,
    content: {
      hu: {
        problemText: "<p>Melyik az a legkisebb \\(n\\) pozitív egész, amelyre 1-től \\(10^n\\) -ig az összes egész szám összes nem <em>0</em> számjegyének a reciprokait összeadva egész számot kapunk?</p>",
        help1: "Mindegyik számjegy összesen ugyanannyiszor fordul elő. Számoljátok meg, hányszor!",
        help2: "Az egyes számjegyek reciprokösszegét közös nevezőre hozva, a nevező 2520. A szorzatban ennek a 2-es és 5-ös osztóit a tízesek megeszik. Mi marad?",
      },
      en: {
        problemText: "<p>Find the smallest positive integer \\(n\\) with the following property: if we write down all positive integers from 1 to \\(10^n\\) and add together the reciprocals of every non-zero digit written down, we obtain an integer.</p>",
        help1: "Every digit occurs the same number of times altogether. Count how many!",
        help2: "Bringing the reciprocals of the digits to a common denominator, the denominator is 2520. In the product, the tens take care of its factors 2 and 5. What remains?",
      },
    },
  },
  'n2f51xuyrv--amelyre-ugyanarra-jegyre': {
    answer: 9376,
    content: {
      hu: {
        problemText: "<p>Legyen \\(N\\) pozitív egész, amelyre \\(N\\) és \\(N^2\\) ugyanarra a 4 jegyre, \\(\\overline{abcd}\\)-re végződik, ahol \\(a\\neq0\\). Mennyi az \\(\\overline{abcd}\\) 4-jegyű szám?</p>",
        help1: "Vonjátok ki <em>abcd</em> négyzetéből önmagát, <em>abcd</em>-t!",
        help2: "A kapott különbség szorzattá alakítható, és osztható 10000-rel. Két eset van aszerint, hogy melyik szorzótényező az, amelyik 625-tel osztható. Az egyik esetben csak háromjegyű számot kapnátok.",
      },
      en: {
        problemText: "<p>Let \\(N\\) be a positive integer such that \\(N\\) and \\(N^2\\) both end in the same four digits \\(\\overline{abcd}\\), where \\(a\\neq0\\). What is the four-digit number \\(\\overline{abcd}\\)?</p>",
        help1: "Subtract <em>abcd</em> from its square!",
        help2: "The difference can be factorised, and it is divisible by 10000. There are two cases, depending on which factor is divisible by 625. In one of them you would only get a three-digit number.",
      },
    },
  },
  'ntl58fsoy7--tudunk-kiszinezni-fekete': {
    answer: 2048,
    content: {
      hu: {
        problemText: "<p>Hányféleképpen tudunk kiszínezni fekete-fehérre egy \\(6×6\\)-os négyzetrácsot úgy, hogy minden \\(2×2\\)-es négyzetben páratlan sok fekete négyzet legyen?</p>",
        help1: "Vizsgáljátok meg 2&times;2-es és 3&times;3-as négyzetekre, majd általánosítsatok!",
        help2: "Találjatok olyan mezőhalmazt, amely mezők bármely színkombinációja meghatározza az összes többi mező színét is!",
      },
      en: {
        problemText: "<p>How many ways are there to paint the squares of a \\(6\\times 6\\) board black or white such that within each \\(2\\times 2\\) square on the board, the number of black squares is odd?</p>",
        help1: "Look at the problem for 2&times;2 and 3&times;3 boards, then generalise!",
        help2: "Find a set of squares such that any colouring of them determines the colour of every other square!",
      },
    },
  },
  'po561fyb8j--legkisebb-erteke-kozos': {
    answer: 480,
    content: {
      hu: {
        problemText: "<p>Mi lehet a legkisebb értéke \\(a\\), \\(b\\), \\(c\\), \\(d\\) legkisebb közös többszörösének, ha tudjuk, hogy ez négy különböző szám, és \\(a+b+c+d=1000\\)?</p>",
        help1: "Becsüljétek a négy számot a legkisebb közös többszöröshöz képest!",
        help2: "Ha a legkisebb közös többszörös 60, akkor lehet-e 180 a négy szám legnagyobbika?",
      },
      en: {
        problemText: "<p>What is the smallest possible value of the least common multiple of \\(a\\), \\(b\\), \\(c\\), \\(d\\) if we know that these four numbers are distinct and \\(a+b+c+d=1000\\)?</p>",
        help1: "Estimate the four numbers relative to their least common multiple!",
        help2: "If the least common multiple is 60, can the largest of the four numbers be 180?",
      },
    },
  },
  'oivr8pql4x--legkisebb-amelyre-oszthato': {
    answer: 504,
    content: {
      hu: {
        problemText: "<p>Melyik az a legkisebb \\(N\\) pozitív egész, amelyre</p><p><center>\\(\\sum_{k=1}^N k^{2018}\\)</center></p><p>osztható 2018-al?</p>",
        help1: "Ellenőrizzétek a paritást és az 1009-es oszthatóságot! Alkalmazzátok a kis-Fermat-tételt!",
        help2: "A <em>k</em>-hatványok <em>k</em>-val megegyező paritásúak. Az 1009-es oszthatósághoz pedig a négyzetek összegét vizsgáljátok (a kis-Fermat-tétel alapján).<br>Az összegképlet alapján megkaphatjátok a legkisebb megfelelő <em>N</em> értéket.",
      },
      en: {
        problemText: "<p>What is the smallest \\(N\\) for which</p><p><center>\\(\\sum_{k=1}^N k^{2018}\\)</center></p><p>is divisible by 2018?</p>",
        help1: "Check the parity and the divisibility by 1009! Apply Fermat’s little theorem!",
        help2: "The powers of <em>k</em> have the same parity as <em>k</em>. For divisibility by 1009, look at the sum of the squares (by Fermat’s little theorem).<br>The formula for that sum gives you the smallest suitable <em>N</em>.",
      },
    },
  },
  'knm12ds9ef--kulonbozo-nemkonstans-polinom': {
    answer: 6361,
    content: {
      hu: {
        problemText: "<p>\\(P\\) és \\(Q\\) két különböző, nemkonstans polinom úgy, hogy \\(P(Q(x)) = P(x)Q(x)\\) és \\(P(1) = P(-1) = 2019\\). Mi az utolsó négy számjegye \\(Q(P(-1))\\)-nek?</p>",
        help1: "Tekintsétek a két oldal fokszámát az egyenletben. Mi derül ki belőle?",
        help2: "<em>P</em>-t egy paramétertől függően meg lehet határozni. <em>Q</em>-t írjátok fel ismeretlen együtthatókkal, majd egyeztessétek azokat az első egyenlet alapján.<br>A konstansoknál segít, ha az <em>af<sup>2</sup></em> tagot igyekeztek kiküszöbölni.",
      },
      en: {
        problemText: "<p>\\(P\\) and \\(Q\\) are two different non-constant polynomials such that \\(P(Q(x))=P(x)Q(x)\\) and \\(P(1)=P(-1)=2019\\). What are the last four digits of \\(Q(P(-1))\\)?</p>",
        help1: "Compare the degrees of the two sides of the equation. What does it tell you?",
        help2: "<em>P</em> can be determined up to a parameter. Write <em>Q</em> with unknown coefficients, then match them using the first equation.<br>For the constants, it helps to try to eliminate the term <em>af<sup>2</sup></em>.",
      },
    },
  },
  'j10qydl707--elhelyeztunk-korben-szamozott': {
    answer: 2597,
    content: {
      hu: {
        problemText: "<p>Elhelyeztünk körben 12 számozott széket. Hányféleképpen lehet néhányat megjelölni úgy, hogy legyen köztük legalább 3 szomszédos megjelölt szék?</p>",
        help1: "Kör esetén ezt nehéz kiszámolni, ezért valahol \"vágjátok fel\" a kört! Bontsátok diszjunkt esetekre a lehetőségeket aszerint, hogy a vágáson átlóg-e \"megjelölt székhármas\", és ha igen, akkor milyen elrendezésben.",
        help2: "<em>n</em> darab, egy vonalban levő széknél rekurzívan írjátok fel az eseteket, például a bal szélső három szék jelölései alapján!<br><i>A kör elvágására példa: az 1. széknél vágunk. Egy eset az, amikor a 12. nincs jelölve, de az 1., a 2. és a 3. is jelölt.</i>",
      },
      en: {
        problemText: "<p>There are 12 chairs arranged in a circle, numbered from 1 to 12. How many ways are there to select some of the chairs in such a way that our selection includes 3 consecutive chairs somewhere?</p>",
        help1: "This is hard to count on a circle, so \"cut\" the circle somewhere! Split the possibilities into disjoint cases by whether a \"selected triple of chairs\" hangs over the cut, and if so, how.",
        help2: "For <em>n</em> chairs in a row, write down the cases recursively, for example by how the leftmost three chairs are selected!<br><i>An example of cutting the circle: we cut at chair 1. One case is when chair 12 is not selected, but chairs 1, 2 and 3 all are.</i>",
      },
    },
  },
  'popasexc8g--egeszek-halmaza-kisebbek': {
    answer: 6248,
    content: {
      hu: {
        problemText: "<p>Legyen \\(\\mathcal{S}\\) azon pozitív egészek halmaza, amelyek kisebbek, mint 10000, illetve a 2-es számrendszerbeli utolsó 4 számjegye megegyezik az 5-ös számrendszerbeli utolsó 4 számjeggyel. Határozzátok meg az \\(\\mathcal{S}\\)-beli elemek összegének 10000-rel vett osztási maradékát!</p>",
        help1: "Minden ilyen négy hosszú 0-1 sorozat egyértelműen megad egy modulo 10000 számot (a kínai maradéktétel alapján). A halmazunk tehát 16 elemű.",
        help2: "Az összeg maradéka a maradékok összege. Mennyi az összeg 625-ös maradéka?",
      },
      en: {
        problemText: "<p>Let \\(\\mathcal{S}\\) be the set of all positive integers less than 10,000 whose last four digits in base 2 are the same as its last four digits in base 5. What remainder do we get if we divide the sum of all elements of \\(\\mathcal{S}\\) by 10000?</p>",
        help1: "Each 0-1 sequence of length four determines a unique number modulo 10000 (by the Chinese remainder theorem). So our set has 16 elements.",
        help2: "The remainder of the sum is the sum of the remainders. What is the remainder of the sum modulo 625?",
      },
    },
  },
  'zb9qry7euh--amelyhez-leteznek-nemnegativ': {
    answer: 16,
    content: {
      hu: {
        problemText: "<p>Hány olyan \\(m\\) pozitív egész van, amelyhez léteznek \\(x_0\\), \\(x_1\\), ..., \\(x_1001\\) nemnegatív egészek úgy, hogy </p><p> <center>\\(m^{x_0}=\\sum_{i=1}^{1001}m^{x_i}\\)?</center></p>",
        help1: "<em>m</em>-nek egy nagyon lényeges tulajdonságát deríthetitek ki, ha egy alkalmas modulus szerint vizsgáljátok az egyenletet.",
        help2: "A mod <em>m-1</em>-es maradékot nézzétek! Mennyi lehet ez alapján <em>m</em>? Keressetek konstrukciót a nem kizárt <em>m</em>-ek esetén!",
      },
      en: {
        problemText: "<p>The positive integer \\(m\\) and non-negative integers \\(x_0\\), \\(x_1\\), \\(\\dots\\), \\(x_{1001}\\) satisfy the following equation:</p><p><center>\\(m^{x_0}=\\sum_{i=1}^{1001}m^{x_i}\\).</center></p><p>How many possibilities are there for the value of \\(m\\)?</p>",
        help1: "You can find out a very important property of <em>m</em> by looking at the equation modulo a suitable number.",
        help2: "Look at the remainders modulo <em>m-1</em>! What can <em>m</em> be, then? Find a construction for the values of <em>m</em> not ruled out!",
      },
    },
  },
  'u9e8wojbhr--haromszog-oldalai-egyseg': {
    answer: 389,
    content: {
      hu: {
        problemText: "<p>Az \\(ABC\\) háromszög oldalai 13, 14 és 15 egység hosszúak. Legyen \\(k\\), \\(k_A\\), \\(k_B\\), \\(k_C\\) négy darab \\(r\\) sugarú kör a háromszög belsejében úgy, hogy \\(k_A\\) érinti az \\(AB\\) és \\(AC\\) oldalt, \\(k_B\\) érinti a \\(BA\\) és \\(BC\\) oldalt, \\(k_C\\) érinti a \\(CA\\) és \\(CB\\) oldalt, és \\(k\\) kívülről érinti a \\(k_A\\), \\(k_B\\), \\(k_C\\) köröket. Legyen \\(r = \\frac{m}n\\) , ahol \\(m\\) és \\(n\\) relatív prím pozitív egészek. Mennyi \\(m + n\\)?</p>",
        help1: "Nagyítsatok a beírt kör középpontjából!",
        help2: "Mekkorák a két hasonló háromszög beírt és köréírt köreinek sugarai? A nagy háromszögnek adottak az oldalai, így a fontos mennyiségeket ki tudjátok számolni belőlük. Felírva a hasonlóságot, célba értek!",
      },
      en: {
        problemText: "<p>Triangle \\(ABC\\) has side lengths 13, 14 and 15. Let \\(k\\), \\(k_A\\), \\(k_B\\), \\(k_C\\) be four circles of radius \\(r\\) inside the triangle such that \\(k_A\\) is tangent to sides \\(AB\\) and \\(AC\\), \\(k_B\\) is tangent to sides \\(BA\\) and \\(BC\\), \\(k_C\\) is tangent to sides \\(CA\\) and \\(CB\\), and \\(k\\) is externally tangent to circles \\(k_A\\), \\(k_B\\) and \\(k_C\\). Let \\(r=\\frac{m}{n}\\) where \\(m\\) and \\(n\\) are coprime. Find \\(m+n\\).</p>",
        help1: "Apply an enlargement centred at the incentre!",
        help2: "What are the radii of the incircles and circumcircles of the two similar triangles? The sides of the large triangle are given, so you can work out the important quantities from them. Writing down the similarity takes you to the goal!",
      },
    },
  },
};
