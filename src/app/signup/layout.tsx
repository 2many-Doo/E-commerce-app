import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Бүртгүүлэх | E-Commerce",
  description: "Бүртгүүлэх хуудас",
};

export default function SignUpLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

