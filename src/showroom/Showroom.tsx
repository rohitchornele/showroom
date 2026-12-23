"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import { create } from "zustand";
import { pieces, outline } from "./collection";

const Room = dynamic(() => import("./Room"), { ssr: false });
const useGallery = create<{ step: number; move: (by: number) => void }>(
  (set) => ({
    step: 0,
    move: (by) => set((s) => ({ step: s.step + by })),
  }),
);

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
  const { step, move } = useGallery();
  const [mode, setMode] = useState<
    "checking" | "room" | "index" | "unsupported"
  >("checking");
  const [ready, setReady] = useState(false);
  const wheelTime = useRef(-Infinity);
  const startX = useRef<number | null>(null);
  const count = pieces.length;
  const index = ((step % count) + count) % count;
  const piece = pieces[index];
  const browsing = mode === "index" || mode === "unsupported";
  const fail = () => setMode("unsupported");

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const gl = document.createElement("canvas").getContext("webgl2");
        gl?.getExtension("WEBGL_lose_context")?.loseContext();
        setMode(gl ? "room" : "unsupported");
      } catch {
        setMode("unsupported");
      }
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (mode !== "room") return;
    function key(e: KeyboardEvent) {
      if (e.altKey || e.metaKey || e.ctrlKey) return;
      if (e.key === "ArrowRight") move(1);
      if (e.key === "ArrowLeft") move(-1);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [mode, move]);

  return (
    <main>
      <header>
        <strong>VORÉN</strong>
        <span className="hidden sm:block">Collection 01 / Essentials</span>
        {mode !== "unsupported" && (
          <button
            onClick={() => {
              setReady(false);
              setMode(browsing ? "room" : "index");
            }}
          >
            {browsing ? "Showroom" : "View index"}
          </button>
        )}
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
                    <polygon points={outline.join(" ")} fill={p.color} />
                  </svg>
                  {p.name} / {p.shade}
                </>
              );
              return (
                <li key={p.shade}>
                  {mode === "unsupported" ? (
                    card
                  ) : (
                    <button
                      onClick={() => {
                        move(i - index);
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
          <div
            className="stage"
            onWheel={(e) => {
              if (
                e.ctrlKey ||
                !e.deltaY ||
                performance.now() - wheelTime.current < 550
              )
                return;
              wheelTime.current = performance.now();
              move(Math.sign(e.deltaY));
            }}
            onPointerDown={(e) => {
              startX.current = e.clientX;
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerCancel={() => {
              startX.current = null;
            }}
            onPointerUp={(e) => {
              if (
                startX.current !== null &&
                Math.abs(startX.current - e.clientX) > 45
              )
                move(Math.sign(startX.current - e.clientX));
              startX.current = null;
            }}
          >
            {mode === "room" && (
              <SceneBoundary onError={fail}>
                <Room
                  step={step}
                  onReady={() => setReady(true)}
                  onError={fail}
                />
              </SceneBoundary>
            )}
            {!ready && <p role="status">Opening showroom…</p>}
          </div>
          <footer>
            <button aria-label="Previous piece" onClick={() => move(-1)}>
              ←
            </button>
            <div aria-live="polite">
              <small>
                0{index + 1} / 0{count} &nbsp; · &nbsp; {piece.shade}
              </small>
              <h1>{piece.name}</h1>
            </div>
            <button aria-label="Next piece" onClick={() => move(1)}>
              →
            </button>
          </footer>
        </>
      )}
    </main>
  );
}
