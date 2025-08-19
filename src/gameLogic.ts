import { useCallback, useState } from "react";

export const normalCardColors = ["red", "green", "blue", "yellow"] as const;
export type NormalCardColor = (typeof normalCardColors)[number];
export const normalCardSymbols = [
  "0",
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "skip",
  "reverse",
] as const;
export type NormalCardSymbol = (typeof normalCardSymbols)[number];

export interface CardState {
  color: NormalCardColor | "black";
  symbol: NormalCardSymbol | "wild_draw";
  drawNumber?: number;
}

type NormalCardsState = Partial<
  Record<NormalCardColor, Partial<Record<NormalCardSymbol, number>>>
>;
export interface PlayerState {
  normalCards: NormalCardsState;
  wildCards: number[];
  numCards: number;
  addCard: (card: CardState) => void;
  removeCard: (card: CardState) => void;
  clear: () => void;
}
function usePlayerState(): PlayerState {
  const [normalCards, setNormalCards] = useState<NormalCardsState>({});
  const [wildCards, setWildCards] = useState<number[]>([]);

  let numCards = 0;
  for (const color of Object.keys(normalCards) as NormalCardColor[]) {
    for (const symbol of Object.keys(
      normalCards[color]!,
    ) as NormalCardSymbol[]) {
      numCards += normalCards[color]![symbol]!;
    }
  }
  numCards += wildCards.length;

  const addCard = useCallback((card: CardState) => {
    if (card.symbol === "wild_draw") {
      if (!card.drawNumber) {
        throw new Error(`Invalid wild card state: ${JSON.stringify(card)}`);
      }
      setWildCards((prev) => [...prev, card.drawNumber!]);
    } else {
      if (
        !normalCardColors.includes(card.color as NormalCardColor) ||
        !normalCardSymbols.includes(card.symbol as NormalCardSymbol)
      ) {
        throw new Error(`Invalid normal card state: ${JSON.stringify(card)}`);
      }
      setNormalCards((prev) => {
        const newColor = { ...prev[card.color as NormalCardColor] };
        newColor[card.symbol as NormalCardSymbol] =
          (newColor[card.symbol as NormalCardSymbol] || 0) + 1;
        return { ...prev, [card.color]: newColor };
      });
    }
  }, []);

  const removeCard = useCallback((card: CardState) => {
    if (card.symbol === "wild_draw") {
      if (!card.drawNumber) {
        throw new Error(`Invalid wild card state: ${JSON.stringify(card)}`);
      }
      setWildCards((prev) => {
        const index = prev.indexOf(card.drawNumber!);
        if (index === -1) {
          throw new Error(`No such wild card: ${JSON.stringify(card)}`);
        }
        const newWildCards = [...prev];
        newWildCards.splice(index, 1);
        return newWildCards;
      });
    } else {
      if (
        !normalCardColors.includes(card.color as NormalCardColor) ||
        !normalCardSymbols.includes(card.symbol as NormalCardSymbol)
      ) {
        throw new Error(`Invalid normal card state: ${JSON.stringify(card)}`);
      }
      setNormalCards((prev) => {
        const newColor = { ...prev[card.color as NormalCardColor] };
        if (
          newColor[card.symbol as NormalCardSymbol] &&
          newColor[card.symbol as NormalCardSymbol]! > 0
        ) {
          newColor[card.symbol as NormalCardSymbol]!--;
        }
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
  turn: number; // 0=player, 1~3=opponent
  stageCards: CardState[];
  initGame: () => void;
  playerPlayCard: (card: CardState) => void;
  opponentPlayCard: () => void;
  isPlayableCard: (card: CardState) => boolean;
}
export function useGameLogic(): GameLogic {
  const player = usePlayerState();
  const opponent1 = usePlayerState();
  const opponent2 = usePlayerState();
  const opponent3 = usePlayerState();

  // 0=player, 1~3=opponent
  const players = [player, opponent1, opponent2, opponent3];
  const [turn, setTurn] = useState<number>(0);
  const [reversed, setReversed] = useState<boolean>(false);

  const [stageCards, setStageCards] = useState<CardState[]>([]);

  // 特定のplayerにn枚のカードをランダムに追加
  const addRandomCards = useCallback((player: PlayerState, num: number) => {
    let playerNumCards = player.numCards;
    const newCards: CardState[] = [];
    for (let i = 0; i < num; i++) {
      if (playerNumCards >= 0xff) {
        // overflow!
        playerNumCards = 0;
        player.clear();
      } else {
        playerNumCards++;
        // chance to add a wild card: max 10% -> average 2 for each player
        const wildRate = Math.min(0.1, 2.0 / (playerNumCards || 1));
        if (Math.random() < wildRate) {
          // 1が出る確率を255が出る確率のa倍にするには
          // ∫(a-(a-1)x/254)dx= ax-(a-1)/2/254*x^2 = random() * (a*254-(a-1)/2*254)
          // => x = 254/(a-1) * (a±√(a^2-(a-1)*2/254*(a+1)/2*254*random()))
          const a = 50;
          const drawNumber =
            Math.floor(
              (254 / (a - 1)) *
                (a - Math.sqrt(a * a - (a - 1) * (a + 1) * Math.random())),
            ) + 1;
          const newCard: CardState = {
            color: "black",
            symbol: "wild_draw",
            drawNumber,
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
          };
          player.addCard(newCard);
          newCards.push(newCard);
        }
      }
    }
    return newCards;
  }, []);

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
          Math.floor(Math.random() * normalCardSymbols.length - 2)
        ],
    };
    setStageCards([newCard]);
    setTurn(0);
    setReversed(false);

    // 各プレイヤーに初期カードを配る
    const initialNumCards = 7;
    addRandomCards(player, initialNumCards);
    addRandomCards(opponent1, initialNumCards);
    addRandomCards(opponent2, initialNumCards);
    addRandomCards(opponent3, initialNumCards);
  };

  const playCard = (
    card: CardState | null,
    colorChoiceForWild?: NormalCardColor,
  ) => {
    // カードを場に出して手札から除外
    const currentPlayer = players[turn];
    if (card) {
      currentPlayer.removeCard(card);
      const newCard = { ...card };
      if (card.symbol === "wild_draw") {
        if (!colorChoiceForWild) {
          throw new Error("Color choice is required for wild draw card.");
        }
        // ワイルドカードの場合、色を選択する
        newCard.color = colorChoiceForWild;
      }
      setStageCards((prev) => [...prev, newCard]);
    }

    // ターンを進める
    let nextTurn: number;
    if (card && card.symbol === "reverse") {
      // リバースカードが出たらターンの順番を反転
      setReversed(!reversed);
      nextTurn = !reversed ? (turn + 3) % 4 : (turn + 1) % 4;
    } else if (card && card.symbol === "skip") {
      // スキップカードが出たら次のプレイヤーのターンをスキップ
      nextTurn = reversed ? (turn + 2) % 4 : (turn + 2) % 4;
    } else {
      nextTurn = reversed ? (turn + 3) % 4 : (turn + 1) % 4;
    }
    setTurn(nextTurn);
  };

  const isPlayableCard = useCallback(
    (card: CardState) => {
      const lastCard = stageCards[stageCards.length - 1];
      if (card.symbol === "wild_draw") {
        // ワイルドカードは何でも出せる
        return true;
      }
      // カードの色が前のカードの色と同じ、または数字が同じなら出せる
      return card.color === lastCard.color || card.symbol === lastCard.symbol;
    },
    [stageCards],
  );

  const playerPlayCard = (
    card: CardState | null,
    colorChoiceForWild?: NormalCardColor,
  ) => {
    if (card && !isPlayableCard(card)) {
      throw new Error(`Cannot play this card: ${JSON.stringify(card)}`);
    }
    if (turn !== 0) {
      throw new Error("It's not your turn to play a card.");
    }
    playCard(card, colorChoiceForWild);
  };

  const opponentPlayCard = () => {
    if (turn === 0) {
      throw new Error("It's not opponent's turn to play a card.");
    }
    const currentPlayer = players[turn];
    // 対戦相手がランダムにカードを出す
    const playableCards = Object.entries(currentPlayer.normalCards)
      .flatMap(
        ([color, symbols]) =>
          Object.entries(symbols).flatMap(([symbol, count]) =>
            Array.from({ length: count }, () => ({ color, symbol })),
          ) as CardState[],
      )
      .filter((card) => isPlayableCard(card));

    // 自分が一番多く持っている色を選ぶ
    const colorChoiceForWild = Object.entries(currentPlayer.normalCards)
      .map(([color, symbols]) => ({
        color,
        count: Object.values(symbols).reduce(
          (sum, count) => sum + (count || 0),
          0,
        ),
      }))
      .sort((a, b) => b.count - a.count)[0].color as NormalCardColor;

    if (playableCards.length > 0) {
      const cardToPlay =
        playableCards[Math.floor(Math.random() * playableCards.length)];
      playCard(cardToPlay);
    } else if (currentPlayer.wildCards.length > 0) {
      // ワイルドカードがあればランダムに出す
      const drawNumber =
        currentPlayer.wildCards[
          Math.floor(Math.random() * currentPlayer.wildCards.length)
        ];
      const cardToPlay: CardState = {
        color: "black",
        symbol: "wild_draw",
        drawNumber,
      };
      playCard(cardToPlay, colorChoiceForWild);
    } else {
      // 出せるカードがない場合、カードを引く
      const newCards = addRandomCards(currentPlayer, 1);
      if (newCards.length > 0) {
        // 引いたカードが出せるなら出す
        const drawnCard = newCards[0];
        if (isPlayableCard(drawnCard)) {
          playCard(drawnCard, colorChoiceForWild);
        } else {
          // パス
          playCard(null);
        }
      }
    }
  };

  return {
    player,
    opponent1,
    opponent2,
    opponent3,
    turn,
    stageCards,
    initGame,
    playerPlayCard,
    opponentPlayCard,
    isPlayableCard,
  };
}
