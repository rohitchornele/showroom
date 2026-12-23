import type { ReactNode } from "react";
import { StoreNav } from "./Store";
import "./store.css";
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <main className="store">
      <StoreNav />
      {children}
    </main>
  );
}
