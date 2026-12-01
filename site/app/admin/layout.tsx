import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./admin.css";

export const metadata: Metadata = { title: "Admin | ST International", robots: { index: false, follow: false } };

export default function AdminRoot({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="adm">{children}</body>
    </html>
  );
}
