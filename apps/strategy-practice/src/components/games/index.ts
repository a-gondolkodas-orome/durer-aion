/*
Barrel making every game's page component under its `gameList` key. The router
(`app.tsx`) loops over `gameList` and looks each key up in this module's
namespace, so a game's route is its key and nothing else.

This is the component-wiring half of the pair; game metadata lives in the sibling
`gameList.ts`, kept separate so metadata-only consumers (the overview homepage,
game chrome) don't pull the whole game-component graph into their bundle. This
barrel is imported in exactly one runtime place — the router.

A game exports a `StrategyGameConfig` object, and this file is where it becomes a
page: one import and one `strategyGameFactory(config)` call per game. The name a
page is exported under is the key, whatever its config is called
(`ThiefSheriffMean` is made from `thiefSheriffMean7Config`), so renaming or moving
a config only touches its lines here — the key, and therefore the route, never
changes. Keep both lists in abc order by key. `gameList.test.ts` guards that this
set of keys and `gameList` stay in one-to-one sync.
*/
import { strategyGameFactory } from 'strategy-game-factory';
import { addReduceDoubleConfig } from './add-reduce-double/add-reduce-double';
import { amorAndCupidoConfig } from './amor-and-cupido/amor-and-cupido';
import { antiTicTacToeConfig } from './tictactoe-alikes/anti-tictactoe/anti-tictactoe';
import { architectAndBanditsConfig } from './architect-and-bandits/architect-and-bandits-a/architect-and-bandits-a';
import { architectAndBanditsBConfig } from './architect-and-bandits/architect-and-bandits-b/architect-and-bandits-b';
import { bacteriaConfig } from './bacteria/bacteria';
import { bankRobbersConfig } from './bank-robbers/bank-robbers';
import { chessBishopsConfig } from './chess-bishops/chess-bishops';
import { chessDucksConfig } from './chess-ducks/chess-ducks';
import { chessKnightConfig } from './chess-knight/chess-knight';
import { chessRookConfig } from './chess-rook/chess-rook';
import { chocolateBreakingConfig } from './chocolate-breaking/chocolate-breaking';
import { coinsIn3PilesConfig } from './coins-in-3-piles/coins-in-3-piles';
import { cubeColoringConfig } from './cube-coloring/cube-coloring';
import { digitSubtractionConfig } from './digit-subtraction/digit-subtraction';
import { dominoes4x4Config } from './dominoes-4x4/dominoes-4x4';
import { dominoesOnChessboardConfig } from './dominoes-on-chessboard/dominoes-on-chessboard';
import { doublingReductionConfig } from './single-pile-removal/doubling-reduction/doubling-reduction';
import { fiveConnectedFieldsConfig } from './five-connected-fields/five-connected-fields';
import { fiveFiveCardConfig } from './five-five-card/five-five-card';
import { fiveSquaresConfig } from './distinct-squares/five-squares/five-squares';
import { fourConnectedFieldsConfig } from './four-connected-fields/four-connected-fields';
import { fourPilesSpreadAheadConfig } from './four-piles-spread-ahead/four-piles-spread-ahead';
import { fourPilesTwoGrabsConfig } from './four-piles-two-grabs/four-piles-two-grabs';
import { hunyadiAndTheJanissariesConfig } from './hunyadi-and-the-janissaries/hunyadi-and-the-janissaries';
import { incrementOrDoubleConfig } from './single-number-increase/increment-or-double/increment-or-double';
import { latinSquareFillingConfig } from './latin-square-filling/latin-square-filling';
import { magicBoxConfig } from './magic-box/magic-box-a/magic-box-a';
import { magicBoxBConfig } from './magic-box/magic-box-b/magic-box-b';
import { matchesOnEdgesConfig } from './matches-on-edges/matches-on-edges';
import { matchstickPilesConfig } from './matchstick-piles/matchstick-piles';
import { modifiedMillConfig } from './modified-mill/modified-mill';
import { numberCoveringConfig } from './number-covering/number-covering';
import { numberPyramidConfig } from './number-pyramid/number-pyramid';
import { pairsOfNumbersConfig } from './pairs-of-numbers/pairs-of-numbers';
import { pileSplitterConfig } from './pile-splitting-games/pile-splitter/pile-splitter';
import { pileSplitter3Config } from './pile-splitting-games/pile-splitter-3/pile-splitter-3';
import { pileSplitter4Config } from './pile-splitting-games/pile-splitter-4/pile-splitter-4';
import { pileUnionConfig } from './pile-union/pile-union';
import { plusOneTwoThreeConfig } from './single-number-increase/plus-one-two-three/plus-one-two-three';
import { policemanthiefConfig } from './policeman-thief/policeman-thief-ab/policeman-thief-ab';
import { policemanthiefCConfig } from './policeman-thief/policeman-thief-c/policeman-thief-c';
import { polynomialBuildingConfig } from './polynomial-building/polynomial-building';
import { primeExponentialsConfig } from './single-pile-removal/prime-exponentials/prime-exponentials';
import { primelyToZeroConfig } from './single-pile-removal/primely-to-zero/primely-to-zero';
import { recolouringDiscsConfig } from './recolouring-discs/recolouring-discs';
import { removeDivisorMultipleConfig } from './remove-divisor-multiple/remove-divisor-multiple';
import { removeRowOrColumnConfig } from './remove-row-or-column/remove-row-or-column';
import { rockPaperScissorConfig } from './rock-paper-scissor/rock-paper-scissor';
import { rookToCornerConfig } from './rook-to-corner/rook-to-corner';
import { sharkChase4Config } from './shark-chase/shark-4-by-4/shark-chase';
import { sharkChase5Config } from './shark-chase/shark-5-by-5/shark-chase';
import { discsFlipOrRemoveConfig } from './discs-flip-or-remove/discs-flip-or-remove';
import { sixFieldsCircleConfig } from './six-fields-circle/six-fields-circle';
import {
  stonesRemoveOneNotTwiceFromLeftConfig
} from './stones-remove-one-not-twice-from-left/stones-remove-one-not-twice-from-left';
import { sumFifteenConfig } from './sum-fifteen/sum-fifteen';
import { superstitiousCountingConfig } from './single-number-increase/superstitious-counting/superstitious-counting';
import { take1OrHalveConfig } from './single-pile-removal/take-1-or-halve/take-1-or-halve';
import { takeAndPointConfig } from './take-and-point/take-and-point';
import { takePowerOfTwoConfig } from './single-pile-removal/take-power-of-two/take-power-of-two';
import { tenCoinsConfig } from './ten-coins/ten-coins';
import { tenDigitNumberConfig } from './ten-digit-number/ten-digit-number';
import { thiefSheriffMean7Config } from './thief-sheriff-mean/thief-sheriff-mean-7/thief-sheriff-mean-7';
import { thiefSheriffMean9Config } from './thief-sheriff-mean/thief-sheriff-mean-9/thief-sheriff-mean-9';
import { threeMoreConfig } from './single-pile-removal/three-more/three-more';
import { threePilesRebuildConfig } from './three-piles-rebuild/three-piles-rebuild';
import { ticTacToeConfig } from './tictactoe-alikes/tictactoe/tictactoe';
import { ticTacToeDoubleStartConfig } from './tictactoe-alikes/tictactoe-doublestart/tictactoe-doublestart';
import { triangleCircleGameConfig } from './triangle-circle-game/triangle-circle-game';
import { triangleColoringConfig } from './triangle-coloring/triangle-coloring';
import { triangularGridRopesConfig } from './totem-poles/triangular-grid-ropes-10/triangular-grid-ropes-10';
import { triangularGridRopes15Config } from './totem-poles/triangular-grid-ropes-15/triangular-grid-ropes-15';
import { twelveSquaresConfig } from './twelve-squares/twelve-squares';
import { twoOfThreeTakeawayConfig } from './two-of-three-takeaway/two-of-three-takeaway';
import { twoTimesTwoConfig } from './distinct-squares/two-times-two/two-times-two';
import { twoXsOneOConfig, twoXsOneODEConfig } from './two-xs-one-o/two-xs-one-o';
import { waningStonesConfig } from './single-pile-removal/waning-stones/waning-stones';

export const AddReduceDouble = strategyGameFactory(addReduceDoubleConfig);
export const AmorAndCupido = strategyGameFactory(amorAndCupidoConfig);
export const AntiTicTacToe = strategyGameFactory(antiTicTacToeConfig);
export const ArchitectAndBandits = strategyGameFactory(architectAndBanditsConfig);
export const ArchitectAndBanditsB = strategyGameFactory(architectAndBanditsBConfig);
export const Bacteria = strategyGameFactory(bacteriaConfig);
export const BankRobbers = strategyGameFactory(bankRobbersConfig);
export const ChessBishops = strategyGameFactory(chessBishopsConfig);
export const ChessDucks = strategyGameFactory(chessDucksConfig);
export const ChessKnight = strategyGameFactory(chessKnightConfig);
export const ChessRook = strategyGameFactory(chessRookConfig);
export const ChocolateBreaking = strategyGameFactory(chocolateBreakingConfig);
export const CoinsIn3Piles = strategyGameFactory(coinsIn3PilesConfig);
export const CubeColoring = strategyGameFactory(cubeColoringConfig);
export const DigitSubtraction = strategyGameFactory(digitSubtractionConfig);
export const Dominoes4x4 = strategyGameFactory(dominoes4x4Config);
export const DominoesOnChessboard = strategyGameFactory(dominoesOnChessboardConfig);
export const DoublingReduction = strategyGameFactory(doublingReductionConfig);
export const FiveConnectedFields = strategyGameFactory(fiveConnectedFieldsConfig);
export const FiveFiveCard = strategyGameFactory(fiveFiveCardConfig);
export const FiveSquares = strategyGameFactory(fiveSquaresConfig);
export const FourConnectedFields = strategyGameFactory(fourConnectedFieldsConfig);
export const FourPilesSpreadAhead = strategyGameFactory(fourPilesSpreadAheadConfig);
export const FourPilesTwoGrabs = strategyGameFactory(fourPilesTwoGrabsConfig);
export const HunyadiAndTheJanissaries = strategyGameFactory(hunyadiAndTheJanissariesConfig);
export const IncrementOrDouble = strategyGameFactory(incrementOrDoubleConfig);
export const LatinSquareFilling = strategyGameFactory(latinSquareFillingConfig);
export const MagicBox = strategyGameFactory(magicBoxConfig);
export const MagicBoxB = strategyGameFactory(magicBoxBConfig);
export const MatchesOnEdges = strategyGameFactory(matchesOnEdgesConfig);
export const MatchstickPiles = strategyGameFactory(matchstickPilesConfig);
export const ModifiedMill = strategyGameFactory(modifiedMillConfig);
export const NumberCovering = strategyGameFactory(numberCoveringConfig);
export const NumberPyramid = strategyGameFactory(numberPyramidConfig);
export const PairsOfNumbers = strategyGameFactory(pairsOfNumbersConfig);
export const PileSplitter = strategyGameFactory(pileSplitterConfig);
export const PileSplitter3 = strategyGameFactory(pileSplitter3Config);
export const PileSplitter4 = strategyGameFactory(pileSplitter4Config);
export const PileUnion = strategyGameFactory(pileUnionConfig);
export const PlusOneTwoThree = strategyGameFactory(plusOneTwoThreeConfig);
export const Policemanthief = strategyGameFactory(policemanthiefConfig);
export const PolicemanthiefC = strategyGameFactory(policemanthiefCConfig);
export const PolynomialBuilding = strategyGameFactory(polynomialBuildingConfig);
export const PrimeExponentials = strategyGameFactory(primeExponentialsConfig);
export const PrimelyToZero = strategyGameFactory(primelyToZeroConfig);
export const RecolouringDiscs = strategyGameFactory(recolouringDiscsConfig);
export const RemoveDivisorMultiple = strategyGameFactory(removeDivisorMultipleConfig);
export const RemoveRowOrColumn = strategyGameFactory(removeRowOrColumnConfig);
export const RockPaperScissor = strategyGameFactory(rockPaperScissorConfig);
export const RookToCorner = strategyGameFactory(rookToCornerConfig);
export const SharkChase4 = strategyGameFactory(sharkChase4Config);
export const SharkChase5 = strategyGameFactory(sharkChase5Config);
export const DiscsFlipOrRemove = strategyGameFactory(discsFlipOrRemoveConfig);
export const SixFieldsCircle = strategyGameFactory(sixFieldsCircleConfig);
export const StonesRemoveOneNotTwiceFromLeft = strategyGameFactory(stonesRemoveOneNotTwiceFromLeftConfig);
export const SumFifteen = strategyGameFactory(sumFifteenConfig);
export const SuperstitiousCounting = strategyGameFactory(superstitiousCountingConfig);
export const Take1OrHalve = strategyGameFactory(take1OrHalveConfig);
export const TakeAndPoint = strategyGameFactory(takeAndPointConfig);
export const TakePowerOfTwo = strategyGameFactory(takePowerOfTwoConfig);
export const TenCoins = strategyGameFactory(tenCoinsConfig);
export const TenDigitNumber = strategyGameFactory(tenDigitNumberConfig);
export const ThiefSheriffMean = strategyGameFactory(thiefSheriffMean7Config);
export const ThiefSheriffMean9 = strategyGameFactory(thiefSheriffMean9Config);
export const ThreeMore = strategyGameFactory(threeMoreConfig);
export const ThreePilesRebuild = strategyGameFactory(threePilesRebuildConfig);
export const TicTacToe = strategyGameFactory(ticTacToeConfig);
export const TicTacToeDoubleStart = strategyGameFactory(ticTacToeDoubleStartConfig);
export const TriangleCircleGame = strategyGameFactory(triangleCircleGameConfig);
export const TriangleColoring = strategyGameFactory(triangleColoringConfig);
export const TriangularGridRopes = strategyGameFactory(triangularGridRopesConfig);
export const TriangularGridRopes15 = strategyGameFactory(triangularGridRopes15Config);
export const TwelveSquares = strategyGameFactory(twelveSquaresConfig);
export const TwoOfThreeTakeaway = strategyGameFactory(twoOfThreeTakeawayConfig);
export const TwoTimesTwo = strategyGameFactory(twoTimesTwoConfig);
export const TwoXsOneO = strategyGameFactory(twoXsOneOConfig);
export const TwoXsOneODE = strategyGameFactory(twoXsOneODEConfig);
export const WaningStones = strategyGameFactory(waningStonesConfig);
