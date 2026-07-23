import type { Metadata } from "next";
import { Providers } from "@/app/providers";
import "@/app/globals.css";

export const metadata: Metadata = {
  title: "BaseStamp",
  description: "Collect stamps on Base.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <meta name="base:app_id" content="6a61d340078f6baf9ef30485" />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
