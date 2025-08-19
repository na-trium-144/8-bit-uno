import clsx from "clsx";
import type { CSSProperties } from "react";
import type { CardState } from "./gameLogic";

interface CardProps {
  className?: string;
  style?: CSSProperties;
}
export function Card(props: CardProps & CardState) {
  return (
    <div
      className={clsx(
        "flex items-center justify-center",
        "w-16 h-24 rounded-md shadow-md text-xl font-bold",
        "border border-2 border-gray-600",
        props.color === "red" && "bg-red-400 text-white",
        props.color === "green" && "bg-green-400 text-white",
        props.color === "blue" && "bg-blue-400 text-white",
        props.color === "yellow" && "bg-yellow-400 text-black",
        props.color === "black" && "bg-black text-white",
        props.className,
      )}
      style={props.style}
    >
      {props.symbol}
      {props.draw_number}
    </div>
  );
}

export function CardBack(props: CardProps) {
  return (
    <div
      className={clsx(
        "flex items-center justify-center",
        "w-16 h-24 rounded-md shadow-md text-xl font-bold",
        "border border-2 border-gray-600",
        "bg-gray-300 text-black",
        props.className,
      )}
      style={props.style}
    >
      ?
    </div>
  );
}