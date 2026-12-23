"use client";
import {
  useEffect,
  useState,
  createContext,
  useContext,
  type ReactNode,
} from "react";
import { pieces } from "./collection";
import { price, sizes } from "./pricing";
type Line = { shade: string; size: string; qty: number };
const storageKey = "voren.bag.v1";
function useShoppingState() {
  const [saved, save] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const [lines, setLines] = useState<Line[]>([]);
  const [temporary, setTemporary] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      try {
        const wishes = JSON.parse(
          localStorage.getItem("voren.saved.v1") ?? "[]",
        );
        if (Array.isArray(wishes))
          save(
            pieces
              .map((p) => p.shade)
              .filter((shade) => wishes.includes(shade)),
          );
        const value = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
        if (Array.isArray(value))
          setLines(
            value.filter(
              (l) =>
                l &&
                pieces.some((p) => p.shade === l.shade) &&
                sizes.includes(l.size) &&
                Number.isSafeInteger(l.qty) &&
                l.qty > 0,
            ),
          );
      } catch {
        setTemporary(true);
      } finally {
        setReady(true);
      }
    });
    return () => cancelAnimationFrame(id);
  }, []);
  function change(shade: string, size: string, by: number) {
    const match = (line: Line) => line.shade === shade && line.size === size;
    const next = (
      lines.some(match)
        ? lines.map((l) => (match(l) ? { ...l, qty: l.qty + by } : l))
        : [...lines, { shade, size, qty: by }]
    ).filter((l) => l.qty > 0);
    setLines(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      setTemporary(true);
    }
  }
  function toggle(shade: string) {
    const next = saved.includes(shade)
      ? saved.filter((s) => s !== shade)
      : [...saved, shade];
    save(next);
    try {
      localStorage.setItem("voren.saved.v1", JSON.stringify(next));
    } catch {
      setTemporary(true);
    }
  }
  const total = lines.reduce(
    (sum, line) =>
      sum + line.qty * price(pieces.findIndex((p) => p.shade === line.shade)),
    0,
  );
  return {
    ready,
    total,
    saved,
    toggle,
    lines,
    change,
    temporary,
    count: lines.reduce((n, l) => n + l.qty, 0),
  };
}

const Shopping = createContext<ReturnType<typeof useShoppingState> | null>(
  null,
);
export function ShoppingProvider({ children }: { children: ReactNode }) {
  const state = useShoppingState();
  return <Shopping.Provider value={state}>{children}</Shopping.Provider>;
}
export function useBag() {
  const state = useContext(Shopping);
  if (!state) throw Error("Shopping provider missing");
  return state;
}
export function Save({ shade }: { shade: string }) {
  const { ready, saved, toggle } = useBag();
  const on = saved.includes(shade);
  return (
    <button
      className="save-item"
      disabled={!ready}
      aria-pressed={on}
      aria-label={
        (on ? "Remove from wishlist: " : "Save to wishlist: ") + shade
      }
      onClick={() => toggle(shade)}
    >
      {on ? "Saved" : "Save"}
    </button>
  );
}
export function FitGuide() {
  return (
    <details className="fit">
      <summary>Size guide</summary>
      <p>
        Sample body chest measurements in centimetres. Measure around the
        fullest part of your chest.
      </p>
      <table>
        <thead>
          <tr>
            <th>Size</th>
            {sizes.map((s) => (
              <th key={s}>{s}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <th>cm</th>
            {sizes.map((s, i) => (
              <td key={s}>
                {88 + i * 6}–{93 + i * 6}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </details>
  );
}
