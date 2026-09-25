import { useContext } from "react";
import { LoopnowContext } from "./context";

export function useLoopnow() {
  const value = useContext(LoopnowContext);
  if (!value) throw new Error("useLoopnow must be used inside LoopnowProvider");
  return value;
}