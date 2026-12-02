import type { Metadata, Viewport } from "next";
import { connection } from "next/server";
import { inter, instrumentSerif, instrumentSerifItalic } from "@/lib/fonts";
import { AppShell } from "@/components/app-shell";
import { RouteProgressHost } from "@/components/route-progress-host";
import { ThemeProvider } from "@/components/theme-provider";
import { readFollowupsEnabled } from "@/lib/followups-server";
import "./globals.css";

export const metadata: Metadata = {
  title: "Devzard — where talent meets opportunity",
  description: "Devzard: local-first career workspace. Discover roles, score fit, and ship applications — all on your machine.",
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "Devzard" },
  icons: {
    icon: "/icon.svg",
  },
};

export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: "#070B14",
};

// Before paint: set theme class + tint browser chrome to match --bg
const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem('devzard:theme')||localStorage.getItem('devzard:theme');var s=t==='light'||t==='dark'?t:null;var d=s==='dark'||(!s&&window.matchMedia('(prefers-color-scheme: dark)').matches);if(d)document.documentElement.classList.add('dark');var m=document.querySelector('meta[name="theme-color"]');if(!m){m=document.createElement('meta');m.setAttribute('name','theme-color');document.head.appendChild(m);}m.setAttribute('content',d?'#070B14':'#F8FAFC');}catch(e){document.documentElement.classList.add('dark');}})();`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  await connection();
  const followupsEnabled = readFollowupsEnabled();
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${instrumentSerif.variable} ${instrumentSerifItalic.variable}`}
    >
      <body className="font-sans antialiased">
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <RouteProgressHost />
        <ThemeProvider>
          <AppShell followupsEnabled={followupsEnabled}>{children}</AppShell>
        </ThemeProvider>
      </body>
    </html>
  );
}