import { useEffect } from "react";
import { Card, CardBack } from "./card";
import {
  useGameLogic,
  type PlayerState,
  normalCardColors,
  normalCardSymbols,
  type GameLogic,
} from "./gameLogic";

export default function App() {
  const game = useGameLogic();
  useEffect(() => {
    game.initGame();
  }, []);

  return (
    <main className="w-dvw h-dvh p-4 flex flex-col items-center justify-between">
      <PlayerArea name="opponent 2" playerState={game.opponent2} game={game} />
      <div className="flex flex-row w-full items-center justify-between">
        <PlayerArea
          name="opponent 1"
          playerState={game.opponent1}
          game={game}
        />
        <StageArea game={game} />
        <PlayerArea
          name="opponent 3"
          playerState={game.opponent3}
          game={game}
        />
      </div>
      <PlayerArea name="you" playerState={game.player} visible game={game} />
    </main>
  );
}

interface StageAreaProps {
  game: GameLogic;
}
function StageArea(props: StageAreaProps) {
  return (
    <div className="p-4 rounded-lg bg-gray-200/50 shadow-md flex flex-col items-center">
      <div className="flex flex-row mr-13">
        {props.game.stageCards.map((card, i) => (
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
}
function PlayerArea(props: PlayerAreaProps) {
  return (
    <div className="p-4 rounded-lg bg-gray-200/50 shadow-md flex flex-col items-center">
      <h3 className="font-bold text-lg">
        {props.name}
        <span className="ml-2">({props.playerState.numCards})</span>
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
                    disabled={!props.game.isPlayableCard({ color, symbol })}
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
              disabled={!props.game.isPlayableCard({
                color: "black",
                symbol: "wild_draw",
                drawNumber,
              })}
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
        <div className="flex flex-row mr-10">
          {Array.from(new Array(props.playerState.numCards)).map((_, i) => (
            <div className="relative w-6 h-24">
              <CardBack key={i} className="absolute top-0 left-0" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
