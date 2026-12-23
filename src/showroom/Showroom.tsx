"use client";

import Link from "next/link";
import { useBag } from "./Shopping";
import { BagPanel, Product } from "./Shop";
import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import { useGallery } from "./navigation";
import { pieces, outline, rooms, bayCount } from "./collection";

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
  const [storefront, showStorefront] = useState(false);
  const [phase, setPhase] = useState(0);
  const [entered, setEntered] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState(0);
  const [travel, setTravel] = useState(false);
  const collection = rooms[room];
  const count = bayCount;
  const index = ((step % count) + count) % count;
  const item = collection.items[index];
  const piece = pieces[item];
  const browsing = mode === "index" || mode === "unsupported";
  const bag = useBag();
  const [bagOpen, showBag] = useState(false);
  const [selected, select] = useState<number | null>(null);
  const [variant, choose] = useState(0);
  const [rotation, rotate] = useState(0);
  function arrive() {
    useGallery.setState({ active: 0, target: 0 });
    setRoom(1 - room);
    setTravel(false);
    if (!browsing) {
      setPhase(2);
      setEntered(false);
    }
  }
  function enter() {
    if (travel) return;
    if (browsing) {
      arrive();
      return;
    }
    const door = count - 1;
    useGallery.setState({
      target: door + Math.round((step - door) / count) * count,
    });
    setTravel(true);
  }
  function inspect(i: number) {
    const bay = collection.items.indexOf(i);
    if (!browsing)
      useGallery.setState({
        target: bay + Math.round((step - bay) / count) * count,
      });
    select(i);
    choose(i);
    rotate(0);
  }
  const fail = () => {
    setTravel(false);
    showStorefront(false);
    setMode("unsupported");
  };

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const gl = document.createElement("canvas").getContext("webgl2");
        gl?.getExtension("WEBGL_lose_context")?.loseContext();
        showStorefront(
          !!gl &&
            !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        );
        setPhase(1);
        setMode(gl ? "room" : "unsupported");
      } catch {
        setMode("unsupported");
      }
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (
      storefront ||
      travel ||
      selected !== null ||
      bagOpen ||
      mode !== "room" ||
      phase !== 3
    )
      return;
    function key(e: KeyboardEvent) {
      if (e.altKey || e.metaKey || e.ctrlKey) return;
      if (e.key === "ArrowRight") move(1);
      if (e.key === "ArrowLeft") move(-1);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [mode, move, phase, selected, bagOpen, travel, storefront]);

  return (
    <main className={room === 1 ? "evening" : ""}>
      <header hidden={selected !== null || travel || storefront}>
        <strong>VORÉN</strong>
        <span className="hidden sm:block">
          Room 0{room + 1} / {collection.name}
        </span>
        <nav>
          <Link className="to-shop" href="/shop">
            Shop
          </Link>
          <button
            disabled={!browsing && phase !== 3}
            onClick={enter}
            aria-label={"Go to " + rooms[1 - room].name}
          >
            <span className="room-name">{rooms[1 - room].name} </span>→
            <span className="room-short"> 0{2 - room}</span>
          </button>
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
          <h1>{collection.name}</h1>
          {mode === "unsupported" && (
            <p role="status">3D unavailable. Browse the collection below.</p>
          )}
          <ul className="grid grid-cols-2 md:grid-cols-3 gap-5">
            {collection.items.map((i, bay) => {
              const p = pieces[i];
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
                        useGallery.setState({ target: bay, active: bay });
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
          <div className="stage" inert={travel || storefront} ref={stage}>
            {mode === "room" && (
              <SceneBoundary onError={fail}>
                <Room
                  storefront={storefront}
                  finishEntrance={() => showStorefront(false)}
                  room={room}
                  enter={enter}
                  arrive={arrive}
                  travel={travel}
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
          {travel && (
            <div role="status" className="travelling">
              Entering {rooms[1 - room].name}
            </div>
          )}
          {phase === 3 && storefront && (
            <button className="skip" onClick={() => showStorefront(false)}>
              Skip entrance →
            </button>
          )}
          {phase === 3 && !storefront && selected === null && !travel && (
            <footer>
              <button aria-label="Previous piece" onClick={() => move(-1)}>
                ←
              </button>
              <div aria-live="polite">
                {piece ? (
                  <>
                    <small>
                      0{index + 1} / 0{collection.items.length} &nbsp; · &nbsp;{" "}
                      {piece.shade}
                    </small>
                    <h1>{piece.name}</h1>
                    <button className="inspect" onClick={() => inspect(item)}>
                      Inspect piece
                    </button>
                  </>
                ) : (
                  <>
                    <small>Room 0{2 - room}</small>
                    <h1>{rooms[1 - room].name}</h1>
                    <button className="inspect" onClick={enter}>
                      Enter room
                    </button>
                  </>
                )}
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
