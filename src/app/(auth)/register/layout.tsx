import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kaydol - Lancerix",
  robots: { index: false, follow: true },
};

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
