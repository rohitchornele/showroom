"use client";
import { useId, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { pieces, rooms, roomOf, outline } from "../../showroom/collection";
import {
  details,
  price,
  money,
  sizes,
  productPath,
} from "../../showroom/pricing";
import { Save, FitGuide, useBag } from "../../showroom/Shopping";

export function StoreNav() {
  const { count, saved, temporary } = useBag();
  const path = usePathname();
  return (
    <>
      <nav className="store-nav" aria-label="Store">
        <Link href="/" aria-label="Return to showroom">
          <strong>VORÉN</strong>
        </Link>
        {[
          ["/", "Showroom"],
          ["/shop", "Shop"],
          ["/wishlist", "Wishlist (" + saved.length + ")"],
          ["/account", "Account"],
          ["/cart", "Bag (" + count + ")"],
        ].map(([href, title]) => (
          <Link
            key={href}
            aria-current={path === href ? "page" : undefined}
            href={href}
          >
            {title}
          </Link>
        ))}
      </nav>
      {temporary && (
        <p role="status">Storage unavailable. Changes may be lost on reload.</p>
      )}
    </>
  );
}
export function Illustration({ i }: { i: number }) {
  const p = pieces[i],
    id = useId();
  return (
    <svg
      viewBox="-90 -38 180 170"
      role="img"
      aria-label={p.shade + " " + p.name}
    >
      <defs>
        <linearGradient id={id}>
          {[0.25, 0, 0.16, 0, 0.09, 0.03, 0.17, 0, 0.3].map((opacity, j) => (
            <stop key={j} offset={j / 8} stopOpacity={opacity} />
          ))}
        </linearGradient>
      </defs>
      <ellipse cx="0" cy="111" rx="38" ry="2.6" fill="#36271910" />
      <path d={outline[p.style]} fill={p.color} />
      <path d={outline[p.style]} fill={"url(#" + id + ")"} />
      {p.style === "polo" && (
        <path
          d="M-15 -4 L-21 15 -9 21 0 12 9 21 21 15 15 -4 0 10Z"
          fill="#0004"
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
  );
}
export function Catalogue({ wishlist = false }: { wishlist?: boolean }) {
  const { saved, ready } = useBag();
  const [query, search] = useState(""),
    [style, filter] = useState(""),
    [room, select] = useState(""),
    [order, sort] = useState("0");
  const shown = pieces
    .map((p, i) => ({ ...p, i }))
    .filter(
      (p) =>
        (!wishlist || saved.includes(p.shade)) &&
        (!style || style === p.style) &&
        (!room || room === rooms[roomOf(p.i)].name) &&
        (p.name + " " + p.shade)
          .toLowerCase()
          .includes(query.toLowerCase().trim()),
    )
    .sort((a, b) => Number(order) * (price(a.i) - price(b.i)));
  const empty = wishlist && !saved.length;
  return (
    <>
      <small>
        VORÉN / {wishlist ? "Saved on this device" : "Collections 01 + 02"}
      </small>
      <h1>{wishlist ? "Wishlist" : "All pieces"}</h1>
      {wishlist && !ready ? (
        <p>Loading wishlist…</p>
      ) : empty ? (
        <p>
          Your wishlist is empty.{" "}
          <Link href="/shop">Explore the collection</Link>
        </p>
      ) : (
        <>
          <div className="filters">
            <input
              type="search"
              aria-label="Search pieces"
              placeholder="Search by piece or colour"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
            <select
              aria-label="Category"
              value={style}
              onChange={(e) => filter(e.target.value)}
            >
              <option value="">All categories</option>
              <option value="tee">Tees</option>
              <option value="polo">Polos</option>
              <option value="jacket">Jackets</option>
            </select>
            <select
              aria-label="Collection"
              value={room}
              onChange={(e) => select(e.target.value)}
            >
              <option value="">Both rooms</option>
              {rooms.map((r) => (
                <option key={r.name}>{r.name}</option>
              ))}
            </select>
            <select
              aria-label="Sort"
              value={order}
              onChange={(e) => sort(e.target.value)}
            >
              <option value="0">Featured</option>
              <option value="1">Price · Low first</option>
              <option value="-1">Price · High first</option>
            </select>
          </div>
          <div className="results">
            <span aria-live="polite">
              {shown.length} {shown.length === 1 ? "piece" : "pieces"}
            </span>
            <button
              onClick={() => {
                search("");
                filter("");
                select("");
                sort("0");
              }}
            >
              Reset filters
            </button>
          </div>
          {!shown.length && (
            <p>No matching pieces. Try another colour or category.</p>
          )}
          <ul className="pieces">
            {shown.map((p) => (
              <li key={p.shade}>
                <Link href={productPath(p.i)}>
                  <Illustration i={p.i} />
                  <b>{p.name}</b>
                  <p>
                    {p.shade} · {money(price(p.i))}
                  </p>
                </Link>
                <Save shade={p.shade} />
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
export function Piece({ i }: { i: number }) {
  const p = pieces[i],
    bag = useBag();
  const [size, set] = useState(""),
    [added, notify] = useState("");
  return (
    <div className="spread">
      <Illustration i={i} />
      <section>
        <small>
          {rooms[roomOf(i)].name} / {p.shade}
        </small>
        <h1>{p.name}</h1>
        <div className="inline-actions">
          <b>{money(price(i))}</b>
          <Save shade={p.shade} />
        </div>
        <p>{details[p.style][1]}</p>
        <div className="choices">
          {pieces.map(
            (piece, j) =>
              piece.style === p.style && (
                <Link
                  aria-current={i === j ? "page" : undefined}
                  href={productPath(j)}
                  key={piece.shade}
                >
                  <i style={{ background: piece.color }} />
                  {piece.shade}
                </Link>
              ),
          )}
        </div>
        <div className="choices">
          {sizes.map((s) => (
            <button
              aria-pressed={size === s}
              onClick={() => {
                set(s);
                notify("");
              }}
              key={s}
            >
              {s}
            </button>
          ))}
        </div>
        <FitGuide />
        <button
          className="buy"
          disabled={!size || !bag.ready}
          onClick={() => {
            bag.change(p.shade, size, 1);
            notify("Added " + p.shade + " / " + size);
          }}
        >
          {size ? "Add to bag" : "Select a size"}
        </button>
        {added && (
          <p role="status">
            {added} · <Link href="/cart">View bag</Link>
          </p>
        )}
        <Link href="/shop">Back to shop</Link>
      </section>
    </div>
  );
}
export function Order({ checkout = false }: { checkout?: boolean }) {
  const bag = useBag();
  const [review, setReview] = useState(false),
    [delivery, ship] = useState("Standard delivery"),
    [method, pay] = useState("UPI");
  if (!bag.ready) return <p>Loading bag…</p>;
  if (!bag.count)
    return (
      <>
        <h1>Your bag is empty</h1>
        <Link href="/shop">Explore the collection</Link>
      </>
    );
  return (
    <>
      <small>Sample prices · INR</small>
      <h1>
        {checkout ? (review ? "Review order" : "Checkout") : "Shopping bag"}
      </h1>
      <div className="spread order">
        <div>
          {bag.lines.map((l) => {
            const i = pieces.findIndex((p) => p.shade === l.shade);
            return (
              <article key={l.shade + l.size}>
                <Link href={productPath(i)}>
                  <Illustration i={i} />
                </Link>
                <div>
                  <b>{pieces[i].name}</b>
                  <p>
                    {l.shade} · {l.size}
                  </p>
                  {checkout ? (
                    <p>Qty {l.qty}</p>
                  ) : (
                    <>
                      <button
                        aria-label={"Decrease " + l.shade + " " + l.size}
                        onClick={() => bag.change(l.shade, l.size, -1)}
                      >
                        −
                      </button>
                      {l.qty}
                      <button
                        aria-label={"Increase " + l.shade + " " + l.size}
                        onClick={() => bag.change(l.shade, l.size, 1)}
                      >
                        +
                      </button>
                    </>
                  )}
                </div>
                <div>
                  <b>{money(price(i) * l.qty)}</b>
                  {!checkout && (
                    <>
                      <br />
                      <button
                        onClick={() => bag.change(l.shade, l.size, -l.qty)}
                      >
                        Remove
                      </button>
                    </>
                  )}
                </div>
              </article>
            );
          })}
          {checkout && <Link href="/cart">Edit bag</Link>}
        </div>
        <section className="summary">
          <h2>Order summary</h2>
          <p>
            {bag.count} items · {money(bag.total)}
          </p>
          {checkout && (
            <>
              <p>
                Demo checkout. Use the sample address below. Orders and payments
                are disabled.
              </p>
              {review ? (
                <p>
                  {delivery} · {method}
                  <br />
                  Asha Kumar, 12 Park Road, Nagpur 440001
                </p>
              ) : (
                <>
                  <label>
                    Delivery address
                    <textarea
                      readOnly
                      value="Asha Kumar, 12 Park Road, Nagpur 440001"
                    />
                  </label>
                  <label>
                    Delivery
                    <select
                      value={delivery}
                      onChange={(e) => ship(e.target.value)}
                    >
                      <option>Standard delivery</option>
                      <option>Express delivery</option>
                    </select>
                  </label>
                  <label>
                    Payment method
                    <select
                      value={method}
                      onChange={(e) => pay(e.target.value)}
                    >
                      <option>UPI</option>
                      <option>Card</option>
                      <option>Cash on delivery</option>
                    </select>
                  </label>
                </>
              )}
              <p>
                Shipping ·{" "}
                {delivery === "Standard delivery" ? "Free" : money(150)}
              </p>
            </>
          )}
          <b>
            {checkout ? "Total" : "Subtotal"} ·{" "}
            {money(bag.total + (delivery === "Express delivery" ? 150 : 0))}
          </b>
          {checkout ? (
            <>
              <button className="buy" onClick={() => setReview(!review)}>
                {review ? "Edit details" : "Review order"}
              </button>
              {review && (
                <button disabled className="buy">
                  Place order · Demo only
                </button>
              )}
            </>
          ) : (
            <Link className="buy" href="/checkout">
              Checkout
            </Link>
          )}
          <Link href="/shop">Continue shopping</Link>
        </section>
      </div>
    </>
  );
}
export function Account() {
  const [screen, set] = useState("Sign in");
  return (
    <section className="summary account">
      <small>Customer account · Preview</small>
      <h1>{screen}</h1>
      <p>
        Sample details only. Account creation, sign-in and recovery are disabled
        in this preview.
      </p>
      {screen === "Create account" && (
        <label>
          Name
          <input readOnly value="Asha Kumar" />
        </label>
      )}
      <label>
        Email
        <input readOnly value="asha@example.com" />
      </label>
      {screen !== "Reset password" && (
        <label>
          Password
          <input readOnly type="password" value="sampleonly" />
        </label>
      )}
      <button className="buy" disabled>
        {screen === "Reset password" ? "Send reset link" : screen}
      </button>
      <div className="inline-actions">
        {["Sign in", "Create account", "Reset password"]
          .filter((n) => n !== screen)
          .map((n) => (
            <button key={n} onClick={() => set(n)}>
              {n}
            </button>
          ))}
      </div>
      <Link href="/shop">Continue as guest</Link>
    </section>
  );
}
