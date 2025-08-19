import { useEffect } from "react";
import { Card, CardBack } from "./card";
import { useGameLogic, type PlayerState } from "./gameLogic";

export default function App() {
  const game = useGameLogic();
  useEffect(() => {
    game.initGame();
  }, []);

  return (
    <main className="w-dvw h-dvh p-4 flex flex-col items-center justify-between">
      <PlayerArea name="opponent 2" playerState={game.opponent2} />
      <div className="flex flex-row w-full items-center justify-between">
        <PlayerArea name="opponent 1" playerState={game.opponent1} />
        <div className="">
          todo: カードを出す場所
        </div>
        <PlayerArea name="opponent 3" playerState={game.opponent3} />
      </div>
      <PlayerArea name="you" playerState={game.player} />
    </main>
  );
}


interface PlayerAreaProps {
  name: string;
  playerState: PlayerState;
}
function PlayerArea(props: PlayerAreaProps) {
  return       <div className="p-4 rounded-lg bg-gray-200/50 shadow-md flex flex-col items-center">
        <h3 className="font-bold text-lg">
          {props.name}
          <span className="ml-2">(x{props.playerState.numCards})</span>
        </h3>
        <div className="flex flex-row mr-10">
          {Array.from(new Array(props.playerState.numCards)).map((_, i) => (
            <div className="relative w-6 h-24">
              <CardBack key={i} className="absolute top-0 left-0" />
            </div>
          ))}
        </div>
      </div>

}