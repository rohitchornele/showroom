import "./globals.css";
import type { ReactNode } from "react";

export const metadata = {
  title: "VORÉN — Collection 01",
  description:
    "Explore the first VORÉN collection in an interactive showroom or browse by piece.",
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
