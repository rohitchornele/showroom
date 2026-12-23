"use client";

import { BagPanel, Product, useBag } from "./Shop";
import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import { useGallery } from "./navigation";
import { pieces, outline } from "./collection";

const Room = dynamic(() => import("./Room"), { ssr: false });
class SceneBoundary extends Component<{
  children: ReactNode;
  onError: () => void;
}> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function Showroom() {
  const step = useGallery((s) => s.active);
  const move = useGallery((s) => s.move);
  const [mode, setMode] = useState<
    "checking" | "room" | "index" | "unsupported"
  >("checking");
  const [phase, setPhase] = useState(0);
  const [entered, setEntered] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const count = pieces.length;
  const index = ((step % count) + count) % count;
  const piece = pieces[index];
  const browsing = mode === "index" || mode === "unsupported";
  const bag = useBag();
  const [bagOpen, showBag] = useState(false);
  const [selected, select] = useState<number | null>(null);
  const [variant, choose] = useState(0);
  const [rotation, rotate] = useState(0);
  function inspect(i: number) {
    if (!browsing)
      useGallery.setState({
        target: i + Math.round((step - i) / count) * count,
      });
    select(i);
    choose(i);
    rotate(0);
  }
  const fail = () => setMode("unsupported");

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const gl = document.createElement("canvas").getContext("webgl2");
        gl?.getExtension("WEBGL_lose_context")?.loseContext();
        setPhase(1);
        setMode(gl ? "room" : "unsupported");
      } catch {
        setMode("unsupported");
      }
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (selected !== null || bagOpen || mode !== "room" || phase !== 3) return;
    function key(e: KeyboardEvent) {
      if (e.altKey || e.metaKey || e.ctrlKey) return;
      if (e.key === "ArrowRight") move(1);
      if (e.key === "ArrowLeft") move(-1);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [mode, move, phase, selected, bagOpen]);

  return (
    <main>
      <header hidden={selected !== null}>
        <strong>VORÉN</strong>
        <span className="hidden sm:block">Collection 01 / Essentials</span>
        <nav>
          <button onClick={() => showBag(true)}>Bag ({bag.count})</button>
          {mode !== "unsupported" && (
            <button
              onClick={() => {
                setPhase(1);
                useGallery.setState({ target: step });
                setMode(browsing ? "room" : "index");
              }}
            >
              {browsing ? "Showroom" : "View index"}
            </button>
          )}
        </nav>
      </header>
      {browsing ? (
        <section className="catalog">
          <h1>Collection 01</h1>
          {mode === "unsupported" && (
            <p role="status">3D unavailable. Browse the collection below.</p>
          )}
          <ul className="grid grid-cols-2 md:grid-cols-3 gap-5">
            {pieces.map((p, i) => {
              const card = (
                <>
                  <svg viewBox="-90 -25 180 145" aria-hidden="true">
                    <path d={outline[p.style]} fill={p.color} />
                    {p.style === "polo" && (
                      <path
                        d="M-15 -4 L-21 15 -9 21 0 12 9 21 21 15 15 -4 0 10Z"
                        fill="#0003"
                      />
                    )}
                    {p.style === "jacket" && (
                      <path
                        d="M0 5V92 M-24 80l6 -14 M24 80l-6 -14"
                        stroke="#bca77b"
                        strokeWidth="2"
                      />
                    )}
                    <path d="M14 28h7" stroke="#cea968" strokeWidth="2" />
                  </svg>
                  {p.name} / {p.shade}
                </>
              );
              return (
                <li key={p.shade}>
                  {mode === "unsupported" ? (
                    <button onClick={() => inspect(i)}>{card}</button>
                  ) : (
                    <button
                      onClick={() => {
                        useGallery.setState({ target: i, active: i });
                        setMode("room");
                      }}
                    >
                      {card}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ) : (
        <>
          <div className="stage" ref={stage}>
            {mode === "room" && (
              <SceneBoundary onError={fail}>
                <Room
                  stage={stage}
                  selected={selected}
                  variant={variant}
                  rotation={rotation}
                  inspect={inspect}
                  intro={!entered}
                  onCreated={() => setPhase(2)}
                  onReady={() => {
                    setEntered(true);
                    setPhase(3);
                  }}
                  onError={fail}
                />
              </SceneBoundary>
            )}
            {phase < 3 && (
              <div className="opening" role="status">
                <strong>VORÉN</strong>
                <progress aria-label="Showroom loading" max={3} value={phase} />
                <small>
                  {
                    [
                      "Checking display",
                      "Loading showroom",
                      "Preparing lighting",
                    ][phase]
                  }
                </small>
              </div>
            )}
          </div>
          {phase === 3 && selected === null && (
            <footer>
              <button aria-label="Previous piece" onClick={() => move(-1)}>
                ←
              </button>
              <div aria-live="polite">
                <small>
                  0{index + 1} / 0{count} &nbsp; · &nbsp; {piece.shade}
                </small>
                <h1>{piece.name}</h1>
                <button className="inspect" onClick={() => inspect(index)}>
                  Inspect piece
                </button>
              </div>
              <button aria-label="Next piece" onClick={() => move(1)}>
                →
              </button>
            </footer>
          )}
        </>
      )}
      {selected !== null && (
        <Product
          flat={browsing}
          variant={variant}
          choose={choose}
          rotate={(by) => rotate((prev) => prev + by)}
          close={() => select(null)}
          add={(size) => {
            bag.change(pieces[variant].shade, size, 1);
            select(null);
            showBag(true);
          }}
        />
      )}
      {bagOpen && <BagPanel bag={bag} close={() => showBag(false)} />}
    </main>
  );
}
