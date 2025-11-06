import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Бүтээгдэхүүн | E-Commerce",
  description: "Бүтээгдэхүүний удирдлага",
};

export default function ProductsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

