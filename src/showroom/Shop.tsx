import { useEffect, useRef, useState, type ReactNode } from "react";
import { outline, pieces, roomOf, rooms } from "./collection";

import Link from "next/link";
import { Save, FitGuide, useBag } from "./Shopping";
import { money, price, sizes, details, productPath } from "./pricing";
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
  const total = bag.total;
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
            <Link className="text-link" href="/cart">
              View bag &amp; checkout
            </Link>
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
        <div className="inline-actions">
          <b>{money(price(variant))}</b>
          <Save shade={piece.shade} />
          <Link className="text-link" href={productPath(variant)}>
            Product page
          </Link>
        </div>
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
        <FitGuide />
        <button className="buy" disabled={!size} onClick={() => add(size)}>
          {size ? "Add to bag" : "Select a size"}
        </button>
      </section>
    </Sheet>
  );
}
