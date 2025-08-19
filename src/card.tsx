import clsx from "clsx";
import type { CSSProperties } from "react";
import type { CardState } from "./gameLogic";

interface CardProps {
  className?: string;
  style?: CSSProperties;
  onClick?: () => void;
  disabled?: boolean;
  numSelect?: number;
  useHex: boolean;
}
export function Card(props: CardProps & CardState) {
  const clickable = !props.disabled && !!props.onClick;
  return (
    <button
      className={clsx(
        "relative flex flex-col items-center justify-center",
        "w-16 h-24 rounded-md shadow-md text-2xl font-bold",
        clickable && "cursor-pointer",
        "border border-2 border-neutral-600 text-black",
        props.color === "red" &&
          clsx(
            props.disabled ? "bg-red-100 text-black/50!" : "bg-red-400",
            clickable && "hover:bg-red-300 active:bg-red-500",
          ),
        props.color === "green" &&
          clsx(
            props.disabled ? "bg-green-100 text-black/50!" : "bg-green-400",
            clickable && "hover:bg-green-300 active:bg-green-500",
          ),
        props.color === "blue" &&
          clsx(
            props.disabled ? "bg-blue-100 text-black/50!" : "bg-blue-400",
            clickable && "hover:bg-blue-300 active:bg-blue-500",
          ),
        props.color === "yellow" &&
          clsx(
            props.disabled ? "bg-yellow-100 text-black/50!" : "bg-yellow-400",
            clickable && "hover:bg-yellow-300 active:bg-yellow-500",
          ),
        props.color === "black" &&
          clsx(
            props.disabled
              ? "bg-neutral-300 text-black/50!"
              : "bg-neutral-700 text-white!",
            clickable && "hover:bg-neutral-600 active:bg-neutral-800",
          ),
        props.className,
      )}
      style={props.style}
      onClick={props.onClick}
      disabled={props.disabled}
    >
      {props.symbol === "wild_draw" ? (
        <span>{`+${props.drawNumber!.toString(props.useHex ? 16 : 10)}`}</span>
      ) : props.symbol === "reverse" ? (
        <span>⇄</span>
      ) : props.symbol === "skip" ? (
        <span>🚫</span>
      ) : (
        <span>{String(props.symbol)}</span>
      )}
      <div className="absolute bottom-1 right-1 text-base font-normal">
        {props.numSelect !== undefined &&
          props.numSelect > 0 &&
          `x${props.numSelect.toString(props.useHex ? 16 : 10)}`}
      </div>
    </button>
  );
}

export function CardBack(props: CardProps) {
  return (
    <div
      className={clsx(
        "flex items-center justify-center",
        "w-16 h-24 rounded-md shadow-md text-xl font-bold",
        "border border-2 border-neutral-600",
        "bg-neutral-300 text-black",
        props.className,
      )}
      style={props.style}
    >
      ?
    </div>
  );
}
