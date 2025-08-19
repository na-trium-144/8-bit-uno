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
  "8",
  "9",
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
    if (card.color === "black") {
      if (card.symbol !== "wild_draw" || !card.drawNumber) {
        throw new Error(`Invalid wild card state: ${JSON.stringify(card)}`);
      }
      setWildCards((prev) => [...prev, card.drawNumber!]);
    } else {
      if (
        !normalCardColors.includes(card.color) ||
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
    if (card.color === "black") {
      if (card.symbol !== "wild_draw" || !card.drawNumber) {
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
        !normalCardColors.includes(card.color) ||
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
  stageCards: CardState[];
  initGame: () => void;
  playerPlayCard: (card: CardState) => void;
  isPlayableCard: (card: CardState) => boolean;
}
export function useGameLogic(): GameLogic {
  const player = usePlayerState();
  const opponent1 = usePlayerState();
  const opponent2 = usePlayerState();
  const opponent3 = usePlayerState();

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

  const initGame = useCallback(() => {
    player.clear();
    opponent1.clear();
    opponent2.clear();
    opponent3.clear();

    // 記号以外の通常カードではじめる
    const newCard: CardState = {
      color:
        normalCardColors[Math.floor(Math.random() * normalCardColors.length)],
      symbol:
        normalCardSymbols[Math.floor(Math.random() * normalCardSymbols.length - 2)],
    };
    setStageCards([newCard]);

    // 各プレイヤーに初期カードを配る
    const initialNumCards = 7;
    addRandomCards(player, initialNumCards);
    addRandomCards(opponent1, initialNumCards);
    addRandomCards(opponent2, initialNumCards);
    addRandomCards(opponent3, initialNumCards);
  }, [player, opponent1, opponent2, opponent3, addRandomCards]);

  const playCard = useCallback((player: PlayerState, card: CardState) => {
    // カードを場に出して手札から除外
    player.removeCard(card);
    setStageCards((prev) => [...prev, card]);
  }, []);

  const playerPlayCard = useCallback(
    (card: CardState) => {
      playCard(player, card);
    },
    [player, playCard],
  );

  const isPlayableCard = useCallback(
    (card: CardState) => {
      const lastCard = stageCards[stageCards.length - 1];
      if (card.color === "black") {
        // ワイルドカードは何でも出せる
        return true;
      }
      // カードの色が前のカードの色と同じ、または数字が同じなら出せる
      return card.color === lastCard.color || card.symbol === lastCard.symbol;
    },
    [stageCards],
  );

  return {
    player,
    opponent1,
    opponent2,
    opponent3,
    stageCards,
    initGame,
    playerPlayCard,
    isPlayableCard,
  };
}
