import { useCallback, useState } from "react";

export const normalCardColors = ["red", "green", "blue", "yellow"] as const;
export type NormalCardColor = (typeof normalCardColors)[number];
export const normalCardSymbols = [
  "1",
  "2",
  "3",
  "4",
  "skip",
  "reverse",
] as const;
export type NormalCardSymbol = (typeof normalCardSymbols)[number];

export interface CardState {
  color: NormalCardColor | "black";
  symbol: NormalCardSymbol | "wild_draw";
  drawNumber?: number;
  id: number;
}

// card.idのリスト
type NormalCardsState = Partial<
  Record<NormalCardColor, Partial<Record<NormalCardSymbol, number[]>>>
>;
// drawNumberとidをセットにしたもののリストとして保持する
interface WildCardState {
  drawNumber: number;
  id: number;
}

export interface PlayerState {
  normalCards: NormalCardsState;
  wildCards: WildCardState[];
  numCards: number;
  addCard: (card: CardState) => void;
  removeCard: (card: CardState) => void;
  clear: () => void;
}
function usePlayerState(): PlayerState {
  const [normalCards, setNormalCards] = useState<NormalCardsState>({});
  const [wildCards, setWildCards] = useState<WildCardState[]>([]);

  let numCards = 0;
  for (const color of Object.keys(normalCards) as NormalCardColor[]) {
    for (const symbol of Object.keys(
      normalCards[color]!,
    ) as NormalCardSymbol[]) {
      numCards += normalCards[color]![symbol]!.length;
    }
  }
  numCards += wildCards.length;

  const addCard = useCallback((card: CardState) => {
    if (card.symbol === "wild_draw") {
      if (!card.drawNumber) {
        throw new Error(`Invalid wild card state: ${JSON.stringify(card)}`);
      }
      setWildCards((prev) => [
        ...prev,
        { drawNumber: card.drawNumber!, id: card.id },
      ]);
    } else {
      if (
        !normalCardColors.includes(card.color as NormalCardColor) ||
        !normalCardSymbols.includes(card.symbol as NormalCardSymbol)
      ) {
        throw new Error(`Invalid normal card state: ${JSON.stringify(card)}`);
      }
      setNormalCards((prev) => {
        const newColor = { ...prev[card.color as NormalCardColor] };
        newColor[card.symbol as NormalCardSymbol] = (
          newColor[card.symbol as NormalCardSymbol] || []
        ).concat(card.id);
        return { ...prev, [card.color]: newColor };
      });
    }
  }, []);

  const removeCard = useCallback((card: CardState) => {
    if (card.symbol === "wild_draw") {
      if (!card.drawNumber) {
        throw new Error(`Invalid wild card state: ${JSON.stringify(card)}`);
      }
      setWildCards((prev) =>
        prev.filter(
          (wildCard) =>
            wildCard.drawNumber !== card.drawNumber || wildCard.id !== card.id,
        ),
      );
    } else {
      if (
        !normalCardColors.includes(card.color as NormalCardColor) ||
        !normalCardSymbols.includes(card.symbol as NormalCardSymbol)
      ) {
        throw new Error(`Invalid normal card state: ${JSON.stringify(card)}`);
      }
      setNormalCards((prev) => {
        const newColor = { ...prev[card.color as NormalCardColor] };
        if (!newColor[card.symbol as NormalCardSymbol]) {
          throw new Error(`Card not found: ${JSON.stringify(card)}`);
        }
        newColor[card.symbol as NormalCardSymbol] = newColor[
          card.symbol as NormalCardSymbol
        ]!.filter((id) => id !== card.id);
        return { ...prev, [card.color]: newColor };
      });
    }
  }, []);

  const clear = useCallback(() => {
    setNormalCards({});
    setWildCards([]);
  }, []);

  return {
    normalCards,
    wildCards,
    numCards,
    addCard,
    removeCard,
    clear,
  };
}

export interface GameLogic {
  player: PlayerState;
  opponent1: PlayerState;
  opponent2: PlayerState;
  opponent3: PlayerState;
  players: PlayerState[];
  finishedPlayers: number[]; // 0〜3を上がった順に入れる
  turn: number | null; // 0=player, 1~3=opponent, null: 終了
  stageCards: CardState[];
  drawNumberStacked: number;
  initGame: () => void;
  playerPlayCard: (
    card: CardState[],
    colorChoiceForWild?: NormalCardColor,
  ) => PlayResult;
  opponentPlayCard: () => PlayResult;
  isPlayableCard: (card: CardState) => boolean;
  addRandomCards: (
    player: PlayerState,
    num: number,
    allowOverflow?: boolean,
  ) => void;
}
export interface PlayResult {
  played: number;
  drawed: number;
  overflow: number;
}
export function useGameLogic(): GameLogic {
  const player = usePlayerState();
  const opponent1 = usePlayerState();
  const opponent2 = usePlayerState();
  const opponent3 = usePlayerState();

  // 0=player, 1~3=opponent
  const players = [player, opponent1, opponent2, opponent3];
  const [finishedPlayers, setFinishedPlayers] = useState<number[]>([]); // 0〜3を上がった順に入れる
  const [turn, setTurn] = useState<number | null>(0); // null: 終了
  const [reversed, setReversed] = useState<boolean>(false);
  const [drawNumberStacked, setDrawNumberStacked] = useState<number>(0);

  const [stageCards, setStageCards] = useState<CardState[]>([]);

  // 特定のplayerにn枚のカードをランダムに追加
  const addRandomCards = useCallback(
    (player: PlayerState, num: number, allowOverflow?: boolean) => {
      let playerNumCards = player.numCards;
      const newCards: CardState[] = [];
      let numOverflow = 0;
      for (let i = 0; i < num; i++) {
        if (playerNumCards >= 0xff) {
          if (allowOverflow) {
            // overflow!
            numOverflow++;
            playerNumCards = 0;
            player.clear();
          } else {
            console.error(
              `Player has too many cards: ${playerNumCards}. Cannot add more.`,
            );
          }
        } else {
          playerNumCards++;
          // chance to add a wild card: max 10% ->
          const wildRate = Math.min(0.1, 1 / (playerNumCards || 1));
          if (Math.random() < wildRate) {
            const maxDraw = 127;
            const a = 20;
            // 1が出る確率を127が出る確率のa倍にするには
            // ∫(a-(a-1)x/(maxDraw-1))dx= ax-(a-1)/2/(maxDraw-1)*x^2 = random() * (a*(maxDraw-1)-(a-1)/2*(maxDraw-1))
            // => x = (maxDraw-1)/(a-1) * (a±√(a^2-(a-1)*2/(maxDraw-1)*(a+1)/2*(maxDraw-1)*random()))
            const drawNumber =
              Math.floor(
                ((maxDraw - 1) / (a - 1)) *
                  (a - Math.sqrt(a * a - (a - 1) * (a + 1) * Math.random())),
              ) + 1;
            const newCard: CardState = {
              color: "black",
              symbol: "wild_draw",
              drawNumber,
              id: Math.floor(Math.random() * 0x7fffffff),
            };
            player.addCard(newCard);
            newCards.push(newCard);
          } else {
            const newCard: CardState = {
              color:
                normalCardColors[
                  Math.floor(Math.random() * normalCardColors.length)
                ],
              symbol:
                normalCardSymbols[
                  Math.floor(Math.random() * normalCardSymbols.length)
                ],
              id: Math.floor(Math.random() * 0x7fffffff),
            };
            player.addCard(newCard);
            newCards.push(newCard);
          }
        }
      }
      return { overflow: numOverflow, newCards };
    },
    [],
  );

  const initGame = () => {
    player.clear();
    opponent1.clear();
    opponent2.clear();
    opponent3.clear();

    // 記号以外の通常カードではじめる
    const newCard: CardState = {
      color:
        normalCardColors[Math.floor(Math.random() * normalCardColors.length)],
      symbol:
        normalCardSymbols[
          Math.floor(Math.random() * (normalCardSymbols.length - 2))
        ],
      id: Math.floor(Math.random() * 0x7fffffff),
    };
    setStageCards([newCard]);
    setTurn(0);
    setReversed(false);
    setDrawNumberStacked(0);
    setFinishedPlayers([]);

    // 各プレイヤーに初期カードを配る
    const initialNumCards = 7;
    addRandomCards(player, initialNumCards);
    addRandomCards(opponent1, initialNumCards);
    addRandomCards(opponent2, initialNumCards);
    addRandomCards(opponent3, initialNumCards);
  };

  const playCard = (
    cards: CardState[],
    colorChoiceForWild?: NormalCardColor,
    opponentHasDrawed?: boolean,
  ) => {
    if (turn === null) {
      return { played: 0, drawed: 0, overflow: 0 } satisfies PlayResult;
    }
    const currentPlayer = players[turn];
    let numOverflow = 0;
    let numDrawed = 0;
    let playerNumCards = currentPlayer.numCards;
    // 前のカードがドローカードで、カードを出せなかった場合指定枚数引く
    if (drawNumberStacked > 0 && cards.length === 0) {
      numDrawed = drawNumberStacked;
      const addResult = addRandomCards(currentPlayer, drawNumberStacked, true);
      numOverflow += addResult.overflow;
      playerNumCards = (playerNumCards + addResult.newCards.length) & 0xff;
      setDrawNumberStacked(0);
    }

    // カードを場に出して手札から除外
    let numReverse = 0;
    let numSkip = 0;
    let numDraw = 0;
    const stageCards: CardState[] = [];
    for (const card of cards) {
      if (card.symbol === "reverse") {
        // 残り2人の場合リバースはスキップになる
        if (finishedPlayers.length === 2) {
          numSkip++;
        } else {
          numReverse++;
        }
      } else if (card.symbol === "skip") {
        numSkip++;
      }
      currentPlayer.removeCard(card);
      playerNumCards -= 1;
      const newCard = { ...card };
      if (card.symbol === "wild_draw") {
        if (!colorChoiceForWild) {
          throw new Error("Color choice is required for wild draw card.");
        }
        // ワイルドカードの場合、色を選択する
        newCard.color = colorChoiceForWild;
        // ワイルドカードの場合、枚数を記録する
        numDraw += card.drawNumber!;
      }
      stageCards.push(newCard);
    }
    // setStageCards((prev) => [...prev, ...stageCards]);
    if (stageCards.length > 0) {
      setStageCards(stageCards);
    }
    setDrawNumberStacked((prev) => prev + numDraw);

    // opponentが残り一枚で1枚ドローしてそれを出した場合、
    // ここではドローした１枚がまだcurrentPlayerに反映されていないためfinished判定になってしまう
    // ので、引数にドローしたかどうかを渡すクソ実装になっている
    setFinishedPlayers((finishedPlayers) => {
      if (((playerNumCards + (opponentHasDrawed ? 1 : 0)) & 0xff) === 0) {
        finishedPlayers = [...finishedPlayers, turn];
      }

      if (finishedPlayers.length < 4) {
        // ターンを進める
        let nextTurn = turn;
        if (numReverse % 2 === 1) {
          // リバースカードが出たらターンの順番を反転
          setReversed(!reversed);
          do {
            nextTurn = !reversed ? (nextTurn + 3) % 4 : (nextTurn + 1) % 4;
          } while (finishedPlayers.includes(nextTurn));
        } else {
          // スキップカードが出たら次のプレイヤーのターンをスキップ
          for (let i = 0; i < numSkip + 1; i++) {
            do {
              nextTurn = reversed ? (nextTurn + 3) % 4 : (nextTurn + 1) % 4;
            } while (finishedPlayers.includes(nextTurn));
          }
        }
        setTurn(nextTurn);
      } else {
        setTurn(null);
      }
      return finishedPlayers;
    });

    return {
      played: cards.length,
      drawed: numDrawed,
      overflow: numOverflow,
    } satisfies PlayResult;
  };

  const isPlayableCard = useCallback(
    (card: CardState) => {
      const lastCard = stageCards[stageCards.length - 1];
      if (card.symbol === "wild_draw") {
        // ワイルドカードは何でも出せる
        return true;
      }
      if (drawNumberStacked > 0) {
        // ドローカードが出ている場合、ドローカード以外は出せない
        return false;
      }
      // カードの色が前のカードの色と同じ、または数字が同じなら出せる
      return card.color === lastCard.color || card.symbol === lastCard.symbol;
    },
    [stageCards, drawNumberStacked],
  );

  const playerPlayCard = (
    card: CardState[],
    colorChoiceForWild?: NormalCardColor,
  ) => {
    if (turn !== 0) {
      throw new Error("It's not your turn to play a card.");
    }
    return playCard(card, colorChoiceForWild);
  };

  const opponentPlayCard = () => {
    if (turn === 0 || turn === null) {
      throw new Error("It's not opponent's turn to play a card.");
    }
    const currentPlayer = players[turn];
    let nextTurn = turn;
    do {
      nextTurn = reversed ? (nextTurn + 3) % 4 : (nextTurn + 1) % 4;
    } while (finishedPlayers.includes(nextTurn));
    const nextPlayer = players[nextTurn];

    // 対戦相手がランダムにカードを出す
    const playableCards = Object.entries(currentPlayer.normalCards)
      .flatMap(([color, symbols]) =>
        Object.entries(symbols).flatMap(([symbol, ids]) =>
          ids.map(
            (id) =>
              ({
                color: color as NormalCardColor,
                symbol: symbol as NormalCardSymbol,
                id,
              }) satisfies CardState,
          ),
        ),
      )
      .filter(isPlayableCard);
    // 自分が一番多く持っている色を選ぶ
    const colorChoiceForWild =
      (Object.entries(currentPlayer.normalCards)
        .map(([color, symbols]) => ({
          color,
          count: Object.values(symbols).reduce(
            (sum, ids) => sum + ids.length,
            0,
          ),
        }))
        .sort((a, b) => b.count - a.count)[0]?.color as NormalCardColor) ||
      "red";

    if (
      ((currentPlayer.numCards + drawNumberStacked) & 0xff) <
      currentPlayer.numCards
    ) {
      // オーバーフローして手札が減るのなら、パスして受ける
      addRandomCards(currentPlayer, 1);
      const result = playCard([], "red", true);
      result.drawed++;
      return result;
    } else if (
      currentPlayer.wildCards.length > 0 &&
      (playableCards.length === 0 ||
        (nextPlayer.numCards < currentPlayer.numCards / 2 &&
          Math.random() < 0.7) ||
        (nextPlayer.numCards <= 4 && Math.random() < 0.3))
    ) {
      // 出せるカードがない、または次のプレイヤーの手札が少ない場合、ワイルドカードをランダムに使う
      const wild =
        currentPlayer.wildCards[
          Math.floor(Math.random() * currentPlayer.wildCards.length)
        ];
      const cardToPlay: CardState = {
        color: "black",
        symbol: "wild_draw",
        drawNumber: wild.drawNumber,
        id: wild.id,
      };
      return playCard([cardToPlay], colorChoiceForWild, false);
    } else if (playableCards.length > 0) {
      const cardToPlay =
        playableCards[Math.floor(Math.random() * playableCards.length)];
      // 同じ記号のカードをすべて選択
      return playCard(
        playableCards
          .filter(
            (c) =>
              c.color === cardToPlay.color && c.symbol === cardToPlay.symbol,
          )
          .concat(
            playableCards.filter(
              (c) =>
                c.color !== cardToPlay.color && c.symbol === cardToPlay.symbol,
            ),
          ),
        colorChoiceForWild,
        false,
      );
    } else {
      // 出せるカードがない場合、カードを引く
      const { newCards } = addRandomCards(currentPlayer, 1);
      if (newCards.length > 0) {
        // 引いたカードが出せるなら出す
        const drawnCard = newCards[0];
        if (isPlayableCard(drawnCard)) {
          const result = playCard([drawnCard], colorChoiceForWild, true);
          result.drawed++;
          return result;
        } else {
          // 引いたカードが出せないなら、パス
          const result = playCard([], "red", true);
          result.drawed++;
          return result;
        }
      }
      // パス
      return playCard([], "red", true);
    }
  };

  return {
    player,
    opponent1,
    opponent2,
    opponent3,
    players,
    finishedPlayers,
    turn,
    stageCards,
    drawNumberStacked,
    initGame,
    playerPlayCard,
    opponentPlayCard,
    isPlayableCard,
    addRandomCards,
  };
}
