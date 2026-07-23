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
        <meta name="talentapp:project_verification" content="39749fdd52fc55076847bb38a2257ed10030362c32243bbde636c369d4fc7f5fb8b85dd7d3ee63d18b83497e846ea075b85f04a8f5b124d46b42beffb495d86c" />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
