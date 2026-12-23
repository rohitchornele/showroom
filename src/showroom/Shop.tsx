import { useEffect, useRef, useState, type ReactNode } from "react";
import { outline, pieces, roomOf, rooms } from "./collection";

const details = {
  tee: [
    1490,
    "Relaxed crew neck with short sleeves and a double-stitched hem.",
  ],
  polo: [2190, "Folded collar, three-button placket and contrast cuffs."],
  jacket: [
    3990,
    "Zip front, stand collar and angled pockets with ribbed trim.",
  ],
} as const;
const sizes = ["S", "M", "L", "XL", "XXL"];
const money = (n: number) => "₹" + n.toLocaleString("en-IN");
const price = (i: number) => details[pieces[i].style][0];
type Line = { shade: string; size: string; qty: number };
const storageKey = "voren.bag.v1";
export function useBag() {
  const [lines, setLines] = useState<Line[]>([]);
  const [temporary, setTemporary] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      try {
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
  return {
    lines,
    change,
    temporary,
    count: lines.reduce((n, l) => n + l.qty, 0),
  };
}
type Bag = ReturnType<typeof useBag>;
function Sheet({
  children,
  close,
  inspect = false,
}: {
  children: ReactNode;
  close: () => void;
  inspect?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="sheetTitle"
      className={inspect ? "inspecting" : "shopping"}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      {children}
    </dialog>
  );
}
export function BagPanel({ bag, close }: { bag: Bag; close: () => void }) {
  const total = bag.lines.reduce(
    (sum, line) =>
      sum + line.qty * price(pieces.findIndex((p) => p.shade === line.shade)),
    0,
  );
  return (
    <Sheet close={close}>
      <section className="panel">
        <button className="dismiss" onClick={close} aria-label="Close bag">
          ×
        </button>
        <h2 id="sheetTitle">Shopping bag ({bag.count})</h2>
        {bag.temporary && (
          <p role="status">
            Storage unavailable. This bag lasts until you reload.
          </p>
        )}
        {!bag.count && <p>Your bag is empty.</p>}
        {bag.lines.map(({ shade, size, qty }) => {
          const i = pieces.findIndex((p) => p.shade === shade);
          const p = pieces[i];
          return (
            <div className="line" key={shade + size}>
              <svg viewBox="-90 -25 180 145" aria-hidden="true">
                <path d={outline[p.style]} fill={p.color} />
              </svg>
              <div>
                <b>{p.name}</b>
                <p>
                  {shade} · {size}
                </p>
                <button
                  aria-label={"Decrease " + shade + " " + size}
                  onClick={() => bag.change(shade, size, -1)}
                >
                  −
                </button>
                {qty}
                <button
                  aria-label={"Increase " + shade + " " + size}
                  onClick={() => bag.change(shade, size, 1)}
                >
                  +
                </button>
              </div>
              <div>
                {money(qty * price(i))}
                <br />
                <button onClick={() => bag.change(shade, size, -qty)}>
                  Remove
                </button>
              </div>
            </div>
          );
        })}
        {bag.count > 0 && (
          <>
            <b>Subtotal · {money(total)}</b>
            <p>Sample prices. Checkout is unavailable.</p>
          </>
        )}
        <button className="buy" onClick={close}>
          Continue browsing
        </button>
      </section>
    </Sheet>
  );
}
export function Product({
  variant,
  choose,
  rotate,
  add,
  close,
  flat,
}: {
  variant: number;
  choose: (i: number) => void;
  rotate: (by: number) => void;
  add: (size: string) => void;
  close: () => void;
  flat: boolean;
}) {
  const [size, setSize] = useState("");
  const last = useRef<number | null>(null);
  const piece = pieces[variant];
  return (
    <Sheet close={close} inspect>
      <div
        className="viewer"
        onPointerDown={(e) => {
          if (!flat && e.target === e.currentTarget) {
            last.current = e.clientX;
            e.currentTarget.setPointerCapture(e.pointerId);
          }
        }}
        onPointerMove={(e) => {
          if (last.current !== null) {
            rotate(
              ((e.clientX - last.current) * Math.PI * 2) /
                e.currentTarget.clientWidth,
            );
            last.current = e.clientX;
          }
        }}
        onLostPointerCapture={() => {
          last.current = null;
        }}
      >
        {flat ? (
          <svg viewBox="-90 -25 180 145">
            <path d={outline[piece.style]} fill={piece.color} />
          </svg>
        ) : (
          <div className="turn">
            <button
              aria-label="Rotate left"
              onClick={() => rotate(-Math.PI / 4)}
            >
              ↶
            </button>{" "}
            Drag to rotate{" "}
            <button
              aria-label="Rotate right"
              onClick={() => rotate(Math.PI / 4)}
            >
              ↷
            </button>
          </div>
        )}
      </div>
      <section className="panel">
        <button className="dismiss" onClick={close} aria-label="Close product">
          ×
        </button>
        <small>{rooms[roomOf(variant)].name}</small>
        <h2 id="sheetTitle">{piece.name}</h2>
        <b>{money(price(variant))}</b>
        <p>{details[piece.style][1]}</p>
        <fieldset>
          <legend>Colour · {piece.shade}</legend>
          {pieces.map(
            (p, i) =>
              roomOf(i) === roomOf(variant) &&
              p.style === piece.style && (
                <button
                  key={p.shade}
                  aria-label={p.shade}
                  aria-pressed={variant === i}
                  onClick={() => choose(i)}
                >
                  <i style={{ background: p.color }} />
                </button>
              ),
          )}
        </fieldset>
        <fieldset>
          <legend>Size</legend>
          {sizes.map((s) => (
            <button
              key={s}
              aria-pressed={s === size}
              onClick={() => setSize(s)}
            >
              {s}
            </button>
          ))}
        </fieldset>
        <button className="buy" disabled={!size} onClick={() => add(size)}>
          {size ? "Add to bag" : "Select a size"}
        </button>
      </section>
    </Sheet>
  );
}
