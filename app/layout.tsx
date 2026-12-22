import type { ReactNode } from "react";
import "../src/styles.css";

export const metadata = {
  title: "City Milano Tables",
  description: "Live floor for City Milano, on the computer and on Even G2.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" style={{ background: "#10140f", colorScheme: "dark" }}>
      <head>
        <meta name="color-scheme" content="dark" />
        <meta name="theme-color" content="#10140f" />
        <meta property="og:title" content="City Milano Tables" />
        <meta property="og:description" content="Live floor for City Milano, on the computer and on Even G2." />
        <meta property="og:image" content="/og.jpg" />
        <meta property="og:image:type" content="image/jpeg" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
      </head>
      <body style={{ background: "#10140f", color: "#f3f7ee", margin: 0 }}>{children}</body>
    </html>
  );
}
