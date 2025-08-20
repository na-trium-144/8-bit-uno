import { useEffect, useState } from "react";
import { Card, CardBack } from "./card";
import {
  useGameLogic,
  type PlayerState,
  normalCardColors,
  normalCardSymbols,
  type GameLogic,
  type CardState,
  type NormalCardColor,
  type PlayResult,
} from "./gameLogic";
import clsx from "clsx";

export default function App() {
  const game = useGameLogic();
  useEffect(() => {
    game.initGame();
  }, []);

  const [showTitle, setShowTitle] = useState<boolean>(true);
  const [showGuide, setShowGuide] = useState<boolean>(false);
  const [useHex, setUseHex] = useState<boolean>(false);

  const [lastPlayTurn, setLastPlayTurn] = useState<number>(-1);
  const [lastPlayResult, setLastPlayResult] = useState<PlayResult | null>(null);
  useEffect(() => {
    if (game.turn !== 0 && game.turn !== null) {
      const t = setTimeout(() => {
        setLastPlayTurn(game.turn!);
        setLastPlayResult(game.opponentPlayCard());
      }, 1500);
      return () => clearTimeout(t);
    }
  }, [game]);
  const playCard = (
    cards: CardState[],
    colorChoiceForWild: NormalCardColor,
    hasDrawedOne: boolean,
  ) => {
    if (game.turn !== null) {
      setShowTitle(false);
      setLastPlayTurn(game.turn);
      const result = game.playerPlayCard(cards, colorChoiceForWild);
      if (hasDrawedOne) {
        result.drawed++;
      }
      setLastPlayResult(result);
    }
  };

  return (
    <main className="w-dvw min-w-180 h-dvh p-4 flex flex-col items-center">
      <OpponentArea
        name="相手2"
        playerState={game.opponent2}
        isTurn={game.turn === 2}
        finished={game.finishedPlayers.indexOf(2)}
        overflowed={
          lastPlayTurn === 2 && !!lastPlayResult && lastPlayResult.overflow > 0
        }
        useHex={useHex}
      />
      {game.turn === 2 && <div className="text-3xl">⇩</div>}
      {lastPlayTurn === 2 && lastPlayResult && (
        <div className="text-xl font-bold text-neutral-500">
          {lastPlayResult.overflow > 0 && (
            <div className="text-red-600">オーバーフロー！</div>
          )}
          {lastPlayResult.played > 0 && (
            <div>↓{lastPlayResult.played.toString(useHex ? 16 : 10)}枚</div>
          )}
          {lastPlayResult.drawed > 0 && (
            <div>
              ↑{lastPlayResult.drawed.toString(useHex ? 16 : 10)}枚ドロー
            </div>
          )}
        </div>
      )}
      <div className="flex-1" />
      <div className="flex flex-row w-full items-center">
        <div className="flex-1 flex flex-row items-center">
          <OpponentArea
            name="相手1"
            playerState={game.opponent1}
            isTurn={game.turn === 1}
            finished={game.finishedPlayers.indexOf(1)}
            overflowed={
              lastPlayTurn === 1 &&
              !!lastPlayResult &&
              lastPlayResult.overflow > 0
            }
            useHex={useHex}
          />
          {game.turn === 1 && <div className="text-3xl">⇨</div>}
          {lastPlayTurn === 1 && lastPlayResult && (
            <div className="text-xl font-bold text-neutral-500">
              {lastPlayResult.played > 0 && (
                <div>→{lastPlayResult.played.toString(useHex ? 16 : 10)}枚</div>
              )}
              {lastPlayResult.drawed > 0 && (
                <div>
                  ←{lastPlayResult.drawed.toString(useHex ? 16 : 10)}枚ドロー
                </div>
              )}
              {lastPlayResult.overflow > 0 && (
                <div className="text-red-600">オーバーフロー！</div>
              )}
            </div>
          )}
        </div>
        <div className="flex flex-col items-center justify-center">
          {showTitle && (
            <h1 className="text-4xl font-bold underline">8-bit UNO</h1>
          )}
          <StageArea
            game={game}
            lastPlayTurn={lastPlayTurn}
            lastPlayResult={lastPlayResult}
            useHex={useHex}
          />
          {showTitle && (
            <button
              className={clsx(
                "mt-2",
                "border border-neutral-700 rounded-md py-1 px-2 shadow-md",
                "cursor-pointer bg-neutral-200 hover:bg-neutral-100 active:bg-neutral-300",
              )}
              onClick={() => setShowGuide(true)}
            >
              ルール説明はこちら
            </button>
          )}
          {game.finishedPlayers.length === 4 && (
            <button
              className={clsx(
                "mt-2",
                "border border-neutral-700 rounded-md py-1 px-2 shadow-md",
                "cursor-pointer bg-neutral-200 hover:bg-neutral-100 active:bg-neutral-300",
              )}
              onClick={() => game.initGame()}
            >
              もういちど遊ぶ
            </button>
          )}
        </div>
        <div className="flex-1 flex flex-row items-center justify-end">
          {lastPlayTurn === 3 && lastPlayResult && (
            <div className="text-xl font-bold text-neutral-500 text-right">
              {lastPlayResult.played > 0 && (
                <div>←{lastPlayResult.played.toString(useHex ? 16 : 10)}枚</div>
              )}
              {lastPlayResult.drawed > 0 && (
                <div>
                  →{lastPlayResult.drawed.toString(useHex ? 16 : 10)}枚ドロー
                </div>
              )}
              {lastPlayResult.overflow > 0 && (
                <div className="text-red-600">オーバーフロー！</div>
              )}
            </div>
          )}
          {game.turn === 3 && <div className="text-3xl">⇦</div>}
          <OpponentArea
            name="相手3"
            playerState={game.opponent3}
            isTurn={game.turn === 3}
            finished={game.finishedPlayers.indexOf(3)}
            overflowed={
              lastPlayTurn === 3 &&
              !!lastPlayResult &&
              lastPlayResult.overflow > 0
            }
            useHex={useHex}
          />
        </div>
      </div>
      <div className="flex-1" />
      {lastPlayTurn === 0 && lastPlayResult && (
        <div className="text-xl font-bold text-neutral-500">
          {lastPlayResult.played > 0 && (
            <div>↑{lastPlayResult.played.toString(useHex ? 16 : 10)}枚</div>
          )}
          {lastPlayResult.drawed > 0 && (
            <div>
              ↓{lastPlayResult.drawed.toString(useHex ? 16 : 10)}枚ドロー
            </div>
          )}
          {lastPlayResult.overflow > 0 && (
            <div className="text-red-600">オーバーフロー！</div>
          )}
        </div>
      )}
      {game.turn === 0 && <div className="text-3xl">⇧</div>}
      <PlayerArea
        name="あなた"
        playerState={game.player}
        game={game}
        isTurn={game.turn === 0}
        playCard={playCard}
        finished={game.finishedPlayers.indexOf(0)}
        overflowed={
          lastPlayTurn === 0 && !!lastPlayResult && lastPlayResult.overflow > 0
        }
        useHex={useHex}
      />
      <div className="fixed bottom-0 right-0 bg-white/70 rounded-tl-md p-2">
        表示切り替え:
        <select
          className="ml-1 border rounded-md p-1"
          value={useHex ? "hex" : "dec"}
          onChange={(e) => setUseHex(e.target.value === "hex")}
        >
          <option value="dec">10進数</option>
          <option value="hex">16進数</option>
        </select>
      </div>
      {showGuide && (
        <div
          className="fixed inset-0 bg-neutral-800/50 z-10 cursor-pointer"
          onClick={(e) => {
            e.stopPropagation();
            setShowGuide(false);
          }}
        >
          <div className="absolute inset-0 m-auto w-max h-max max-w-full max-h-full p-12">
            <div className="p-8 bg-white rounded-lg shadow-lg z-20">
              <h2 className="text-2xl font-bold mb-4">ルール説明</h2>
              <ul className="list-disc list-inside">
                <li>
                  なんの変哲もないUNOです。 1, 2, 3, 4
                  の数字カードと、スキップ、リバース、ワイルドドロー+N
                  のカードがあります。
                </li>
                <li>
                  場に出ているカードと同じ色または記号のカードを出してください。
                  ワイルドドロー+N
                  のカードは、場のカードが何であっても出すことができます。
                </li>
                <li>
                  出すことができるカードがない場合、1枚カードを引きます。
                  それでも出せない場合、パスをします。
                </li>
                <li>
                  同じ記号のカードは、1度に何枚でも重ねて出すことができます。
                </li>
                <li>
                  ワイルドドロー+N
                  が場に出されたとき、次のプレイヤーはドローする代わりにその上にワイルドドロー+Nを重ねて出すことができます。
                </li>
                <li>
                  手札の枚数が{(255).toString(useHex ? 16 : 10)}
                  を超えた場合、オーバーフローして手札が0枚に戻ります。
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

interface StageAreaProps {
  game: GameLogic;
  lastPlayTurn: number;
  lastPlayResult: PlayResult | null;
  useHex: boolean;
}
function StageArea(props: StageAreaProps) {
  // カードのアニメーション用 1フレーム遅れてlastPlayTurnの値をセットする
  const [transitionDirection, setTransitionDirection] = useState<number>(-1);
  const [prevResult, setPrevResult] = useState<PlayResult | null>(null);
  useEffect(() => {
    if (props.lastPlayResult && props.lastPlayResult.played > 0) {
      setTimeout(() => {
        requestAnimationFrame(() => {
          setTransitionDirection(props.lastPlayTurn);
          setPrevResult(props.lastPlayResult);
        });
      });
    }
  }, [props.lastPlayTurn, props.lastPlayResult]);
  return (
    <div className="p-4 rounded-lg bg-neutral-200 shadow-md flex flex-col items-center">
      <div className="flex flex-row mr-13">
        {props.game.stageCards
          .slice(Math.max(0, props.game.stageCards.length - 10))
          .map((card, i) => (
            <div
              key={card.id}
              className={clsx(
                "relative w-3 h-24",
                "transition-all ease-out",
                (props.lastPlayTurn === transitionDirection &&
                  props.lastPlayResult === prevResult) ||
                  props.lastPlayResult?.played === 0
                  ? "duration-250 translate-x-0 translate-y-0 opacity-100"
                  : clsx(
                      props.lastPlayTurn === 0 && "translate-y-16 opacity-0",
                      props.lastPlayTurn === 1 && "-translate-x-16 opacity-0",
                      props.lastPlayTurn === 2 && "-translate-y-16 opacity-0",
                      props.lastPlayTurn === 3 && "translate-x-16 opacity-0",
                    ),
              )}
            >
              <Card
                key={i}
                {...card}
                className="absolute top-0 left-0"
                useHex={props.useHex}
              />
            </div>
          ))}
      </div>
      {props.game.drawNumberStacked > 0 && (
        <div
          className={clsx(
            "text-2xl font-bold underline mt-2",
            props.game.turn !== null &&
              props.game.players[props.game.turn].numCards +
                props.game.drawNumberStacked >
                0xff &&
              "text-red-600",
          )}
        >
          合計 +{props.game.drawNumberStacked.toString(props.useHex ? 16 : 10)}
        </div>
      )}
    </div>
  );
}
interface OpponentAreaProps {
  name: string;
  playerState: PlayerState;
  isTurn: boolean;
  finished: number; // 0〜3 or -1
  overflowed: boolean;
  useHex: boolean;
}
function OpponentArea(props: OpponentAreaProps) {
  const [doOverflowTransition, setDoOverflowTransition] =
    useState<boolean>(false);
  useEffect(() => {
    setDoOverflowTransition(false);
    if (props.overflowed) {
      const timer = setTimeout(() => {
        setDoOverflowTransition(true);
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [props.overflowed]);

  return (
    <div
      className={clsx(
        "p-4 rounded-lg relative flex flex-col items-center",
        props.isTurn
          ? "border-2 border-neutral-700 bg-neutral-100 shadow-lg shadow-neutral-300"
          : "bg-neutral-200",
      )}
    >
      <h3 className="font-bold text-lg">{props.name}</h3>
      <div className="flex flex-row mr-13">
        {Array.from(new Array(Math.min(10, props.playerState.numCards))).map(
          (_, i) => (
            <div
              className={clsx(
                "relative w-3 h-24",
                props.overflowed && !doOverflowTransition && "opacity-0",
                doOverflowTransition &&
                  "transition-opacity duration-500 ease-out opacity-100",
              )}
            >
              <CardBack
                key={i}
                className="absolute top-0 left-0"
                useHex={props.useHex}
              />
            </div>
          ),
        )}
      </div>
      {props.finished >= 0 && (
        <div className="text-3xl font-bold">{props.finished + 1}位</div>
      )}
      {props.playerState.numCards > 0 && (
        <div className="absolute inset-0 m-auto w-max h-max text-3xl font-bold bg-white/40 p-3 rounded-full">
          {props.playerState.numCards.toString(props.useHex ? 16 : 10)}
        </div>
      )}
    </div>
  );
}
interface PlayerAreaProps {
  name: string;
  game: GameLogic;
  playerState: PlayerState;
  isTurn: boolean;
  playCard: (
    cards: CardState[],
    colorChoiceForWild: NormalCardColor,
    hasDrawedOne: boolean,
  ) => void;
  finished: number; // 0〜3 or -1
  overflowed: boolean; // オーバーフローしたかどうか
  useHex: boolean;
}
function PlayerArea(props: PlayerAreaProps) {
  const [playingCards, setPlayingCards] = useState<CardState[]>([]);
  const togglePlayingCard = (card: CardState) => {
    setPlayingCards((prev) =>
      prev.some((c) => c.id === card.id)
        ? prev.filter((c) => c.id !== card.id)
        : [...prev, card],
    );
  };
  const isPlayingCard = (card: CardState) => {
    return playingCards.some((c) => c.id === card.id);
  };
  const isPlayableCard = (card: CardState) => {
    if (playingCards.find((c) => c.id === card.id)) {
      return true;
    }
    if (playingCards.length > 0) {
      if (card.symbol === "wild_draw") {
        return false;
      }
      for (const playingCard of playingCards) {
        // 同じ記号なら重ねて出すことができる
        if (playingCard.symbol !== card.symbol) {
          return false;
        }
      }
      return true;
    } else {
      return props.game.isPlayableCard(card);
    }
  };

  const [hasDrawedOne, setHasDrawedOne] = useState<boolean>(false);
  const [colorChoiceForWild, setColorChoiceForWild] =
    useState<NormalCardColor>("red");

  const [doOverflowTransition, setDoOverflowTransition] =
    useState<boolean>(false);
  useEffect(() => {
    setDoOverflowTransition(false);
    if (props.overflowed) {
      const timer = setTimeout(() => {
        setDoOverflowTransition(true);
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [props.overflowed]);

  return (
    <div
      className={clsx(
        "p-4 rounded-lg w-max max-w-full relative flex flex-col items-center",
        props.isTurn
          ? "border-2 border-neutral-700 bg-neutral-100 shadow-lg shadow-neutral-300"
          : "bg-neutral-200",
      )}
    >
      <h3 className="font-bold text-lg">{props.name}</h3>
      <div className="mt-1">
        手札
        <span className="text-xl font-bold mx-2">
          {props.playerState.numCards.toString(props.useHex ? 16 : 10)}
        </span>
        枚
        {props.isTurn && (
          <span className="ml-2">
            /
            <span className="text-xl font-bold mx-2">
              {playingCards.length.toString(props.useHex ? 16 : 10)}
            </span>
            枚選択中
          </span>
        )}
      </div>
      <div
        className={clsx(
          "grid mt-4 max-w-full",
          props.overflowed && !doOverflowTransition && "opacity-0",
          doOverflowTransition &&
            "transition-opacity duration-500 ease-out opacity-100",
        )}
        style={{
          width:
            (Object.values(props.playerState.normalCards).reduce(
              (total, cards) =>
                total +
                Object.values(cards).filter((ids) => ids.length > 0).length,
              0,
            ) +
              props.playerState.wildCards.length) *
              4 +
            "rem",
          gridTemplateColumns: `repeat(auto-fit, minmax(4rem, 1fr))`,
        }}
      >
        {normalCardColors.map((color) =>
          normalCardSymbols.map((symbol) => {
            const ids = props.playerState.normalCards[color]?.[symbol];
            if (ids && ids.length > 0) {
              const cards = ids.map((id) => ({
                color,
                symbol,
                id,
              })) satisfies CardState[];
              let numSelect = cards.findIndex((card) => !isPlayingCard(card));
              if (numSelect === -1) {
                numSelect = cards.length; // 全てのカードが選択されている場合
              }
              return (
                <div className="mr-1">
                  <Card
                    key={String(cards[0].id)}
                    {...cards[0]}
                    className={clsx(
                      cards.some((card) => isPlayingCard(card)) &&
                        "-translate-y-4",
                    )}
                    disabled={!props.isTurn || !isPlayableCard(cards[0])}
                    onClick={() => {
                      if (cards.every((card) => isPlayingCard(card))) {
                        // 全てのカードが選択されている場合、選択を解除
                        setPlayingCards(
                          playingCards.filter((c) => !ids.includes(c.id)),
                        );
                      } else {
                        // 選択されていないカードを1つ選択に追加
                        togglePlayingCard(cards[numSelect]);
                      }
                    }}
                    numSelect={numSelect}
                    useHex={props.useHex}
                  />
                  {ids.length >= 2 && (
                    <div className="flex flex-row w-full items-baseline justify-end mt-1 ">
                      <span>
                        x{ids.length.toString(props.useHex ? 16 : 10)}
                      </span>
                      {props.isTurn && isPlayableCard(cards[0]) && (
                        <button
                          className={clsx(
                            "border border-neutral-700 rounded-md p-0.5 ml-0.5 text-xs cursor-pointer shadow-md",
                            color == "red" &&
                              "bg-red-200 hover:bg-red-100 active:bg-red-300",
                            color == "green" &&
                              "bg-green-200 hover:bg-green-100 active:bg-green-300",
                            color == "blue" &&
                              "bg-blue-200 hover:bg-blue-100 active:bg-blue-300",
                            color == "yellow" &&
                              "bg-yellow-200 hover:bg-yellow-100 active:bg-yellow-300",
                          )}
                          onClick={() => {
                            if (cards.every((card) => isPlayingCard(card))) {
                              // 全てのカードが選択されている場合、選択を解除
                              setPlayingCards(
                                playingCards.filter((c) => !ids.includes(c.id)),
                              );
                            } else {
                              // すべてのカードを選択に追加
                              setPlayingCards((prev) => [
                                ...prev.filter((c) => !ids.includes(c.id)),
                                ...cards,
                              ]);
                            }
                          }}
                        >
                          すべて
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            }
          }),
        )}
        {props.playerState.wildCards
          .map(
            (wild) =>
              ({
                color: "black",
                symbol: "wild_draw",
                drawNumber: wild.drawNumber,
                id: wild.id,
              }) satisfies CardState,
          )
          .map((card) => (
            <Card
              key={String(card.id)}
              {...card}
              className={clsx("mr-1", isPlayingCard(card) && "-translate-y-4")}
              disabled={!props.isTurn || !isPlayableCard(card)}
              onClick={() => togglePlayingCard(card)}
              useHex={props.useHex}
            />
          ))}
      </div>
      {playingCards.length > 0 &&
        playingCards.some((c) => c.symbol === "wild_draw") && (
          <div className="mt-2">
            <span className="">色を選択:</span>
            {normalCardColors.map((color) => (
              <span
                className={clsx(
                  "ml-2 font-bold",
                  color === "red" && "text-red-600",
                  color === "green" && "text-green-600",
                  color === "blue" && "text-blue-600",
                  color === "yellow" && "text-yellow-600",
                )}
              >
                <input
                  key={color}
                  id={`wild-color-${color}`}
                  type="checkbox"
                  checked={colorChoiceForWild === color}
                  onChange={() => setColorChoiceForWild(color)}
                />
                <label
                  htmlFor={`wild-color-${color}`}
                  className="ml-1 cursor-pointer"
                >
                  {color}
                </label>
              </span>
            ))}
          </div>
        )}
      {props.isTurn && (
        <div className="flex flex-row items-center justify-center mt-2 gap-2">
          <button
            className={clsx(
              "border border-neutral-700 rounded-md py-1 px-2 shadow-md",
              hasDrawedOne || props.playerState.numCards >= 0xff
                ? "bg-neutral-400"
                : "cursor-pointer bg-neutral-200 hover:bg-neutral-100 active:bg-neutral-300",
            )}
            onClick={() => {
              props.game.addRandomCards(props.playerState, 1);
              setHasDrawedOne(true);
            }}
            disabled={hasDrawedOne || props.playerState.numCards >= 0xff}
          >
            カードを引く
          </button>
          <button
            className={clsx(
              "border border-neutral-700 rounded-md py-1 px-2 shadow-md",
              playingCards.length === 0 &&
                !(hasDrawedOne || props.playerState.numCards >= 0xff)
                ? "bg-neutral-400"
                : "cursor-pointer bg-neutral-200 hover:bg-neutral-100 active:bg-neutral-300",
            )}
            onClick={() => {
              props.playCard(playingCards, colorChoiceForWild, hasDrawedOne);
              setHasDrawedOne(false);
              setPlayingCards([]);
            }}
            disabled={
              playingCards.length === 0 &&
              !(hasDrawedOne || props.playerState.numCards >= 0xff)
            }
          >
            {playingCards.length === 0 ? "パス" : "カードを出す"}
          </button>
          {props.game.drawNumberStacked > 0 && playingCards.length === 0 && (
            <span className="underline font-bold text-sm">
              パスをすると
              {props.game.drawNumberStacked.toString(props.useHex ? 16 : 10)}
              枚ドローさせられます。
            </span>
          )}
        </div>
      )}
      {props.finished >= 0 && (
        <div className="text-3xl font-bold">{props.finished + 1}位</div>
      )}
    </div>
  );
}
