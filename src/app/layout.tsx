import "./globals.css";
import { ShoppingProvider } from "../showroom/Shopping";
import type { ReactNode } from "react";

export const metadata = {
  title: "VORÉN — Fashion showroom",
  description:
    "Explore the first VORÉN collection in an interactive showroom or browse by piece.",
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ShoppingProvider>{children}</ShoppingProvider>
      </body>
    </html>
  );
}
