import { useEffect } from "react";
import { Card, CardBack } from "./card";
import {
  useGameLogic,
  type PlayerState,
  normalCardColors,
  normalCardSymbols,
  type GameLogic,
} from "./gameLogic";
import clsx from "clsx";

export default function App() {
  const game = useGameLogic();
  useEffect(() => {
    game.initGame();
  }, []);
  useEffect(() => {
    if (game.turn !== 0) {
      const t = setTimeout(() => {
        game.opponentPlayCard();
      }, 1000);
      return () => clearTimeout(t);
    }
  }, [game]);

  return (
    <main className="w-dvw h-dvh p-4 flex flex-col items-center justify-between">
      <PlayerArea
        name="opponent 2"
        playerState={game.opponent2}
        game={game}
        isTurn={game.turn === 2}
      />
      <div className={clsx("text-3xl", game.turn !== 2 && "invisible")}>⇩</div>
      <div className="flex flex-row w-full items-center justify-between">
        <PlayerArea
          name="opponent 1"
          playerState={game.opponent1}
          game={game}
          isTurn={game.turn === 1}
        />
        <div className={clsx("text-3xl", game.turn !== 1 && "invisible")}>
          ⇨
        </div>
        <StageArea game={game} />
        <div className={clsx("text-3xl", game.turn !== 3 && "invisible")}>
          ⇦
        </div>
        <PlayerArea
          name="opponent 3"
          playerState={game.opponent3}
          game={game}
          isTurn={game.turn === 3}
        />
      </div>
      <div className={clsx("text-3xl", game.turn !== 0 && "invisible")}>⇧</div>
      <PlayerArea
        name="you"
        playerState={game.player}
        visible
        game={game}
        isTurn={game.turn === 0}
      />
    </main>
  );
}

interface StageAreaProps {
  game: GameLogic;
}
function StageArea(props: StageAreaProps) {
  return (
    <div className="p-4 rounded-lg bg-neutral-200 shadow-md flex flex-col items-center">
      <div className="flex flex-row mr-13">
        {props.game.stageCards
          .slice(Math.max(0, props.game.stageCards.length - 10))
          .map((card, i) => (
            <div className="relative w-3 h-24">
              <Card key={i} {...card} className="absolute top-0 left-0" />
            </div>
          ))}
      </div>
    </div>
  );
}
interface PlayerAreaProps {
  name: string;
  game: GameLogic;
  playerState: PlayerState;
  visible?: boolean;
  isTurn: boolean;
}
function PlayerArea(props: PlayerAreaProps) {
  return (
    <div
      className={clsx(
        "p-4 rounded-lg relative flex flex-col items-center",
        props.isTurn
          ? "border-2 border-neutral-700 bg-neutral-100 shadow-lg shadow-neutral-300"
          : "bg-neutral-200",
      )}
    >
      <h3 className="font-bold text-lg">
        {props.name}
        {props.visible && (
          <span className="ml-2">({props.playerState.numCards})</span>
        )}
      </h3>
      {props.visible ? (
        <div className="flex flex-row">
          {normalCardColors.map((color) =>
            normalCardSymbols.map(
              (symbol) =>
                !!props.playerState.normalCards[color]?.[symbol] &&
                Array.from(
                  new Array(props.playerState.normalCards[color][symbol]),
                ).map((_, i) => (
                  <Card
                    key={`${color}-${symbol}-${i}`}
                    color={color}
                    symbol={symbol}
                    className="mr-1"
                    disabled={
                      !props.isTurn ||
                      !props.game.isPlayableCard({ color, symbol })
                    }
                    onClick={() => props.game.playerPlayCard({ color, symbol })}
                  />
                )),
            ),
          )}
          {props.playerState.wildCards.map((drawNumber, i) => (
            <Card
              key={`wild-${i}`}
              color="black"
              symbol="wild_draw"
              drawNumber={drawNumber}
              className="mr-1"
              disabled={
                !props.isTurn ||
                !props.game.isPlayableCard({
                  color: "black",
                  symbol: "wild_draw",
                  drawNumber,
                })
              }
              onClick={() =>
                props.game.playerPlayCard({
                  color: "black",
                  symbol: "wild_draw",
                  drawNumber,
                })
              }
            />
          ))}
        </div>
      ) : (
        <>
          <div className="flex flex-row mr-10">
            {Array.from(
              new Array(Math.min(10, props.playerState.numCards)),
            ).map((_, i) => (
              <div className="relative w-6 h-24">
                <CardBack key={i} className="absolute top-0 left-0" />
              </div>
            ))}
          </div>
          <div className="absolute inset-0 m-auto w-max h-max text-3xl font-bold bg-white/40 p-3 rounded-full">
            {props.playerState.numCards}
          </div>
        </>
      )}
    </div>
  );
}
