import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Нэвтрэх | E-Commerce",
  description: "Нэвтрэх хуудас",
};

export default function SignInLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

