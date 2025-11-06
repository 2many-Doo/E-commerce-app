import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Бүтээгдэхүүний ангилал | E-Commerce",
  description: "Бүтээгдэхүүний ангиллын удирдлага",
};

export default function CategoriesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

