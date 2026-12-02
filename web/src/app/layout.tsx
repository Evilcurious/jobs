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
  icons: { icon: "/icon.svg", apple: "/icon.svg" },
};

export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: "#080C18",
};

const THEME_SCRIPT = `(function(){try{var THEMES={"devzard-dark":{kind:"dark",vars:{"--bg":"#070B14","--surface":"#0F1A2A","--surface-hover":"#16233A","--border":"#1A2E44","--fg":"#E8F2F7","--muted":"#8AA0B5","--faint":"#62748A","--brand":"#00C7E8"}},"devzard-light":{kind:"light",vars:{"--bg":"#F2F5F8","--surface":"#FFFFFF","--surface-hover":"#E0F6FC","--border":"#D7E6EC","--fg":"#070B14","--muted":"#4B5A6B","--faint":"#6B7A8F","--brand":"#00C7E8"}},"midnight":{kind:"dark",vars:{"--bg":"#0A0A1A","--surface":"#171032","--surface-hover":"#231A48","--border":"#2A1F4F","--fg":"#EDE8FF","--muted":"#9A8EC8","--faint":"#70689A","--brand":"#7C3AED"}},"ocean":{kind:"dark",vars:{"--bg":"#071925","--surface":"#0B2A3A","--surface-hover":"#123A4F","--border":"#184A64","--fg":"#D6EEF8","--muted":"#7EB8D6","--faint":"#5A8BA8","--brand":"#0EA5E9"}},"forest":{kind:"dark",vars:{"--bg":"#071A12","--surface":"#0F2A1A","--surface-hover":"#193A24","--border":"#234D31","--fg":"#D9F0E1","--muted":"#7EBE95","--faint":"#5A9A73","--brand":"#10B981"}},"sunset":{kind:"dark",vars:{"--bg":"#1A1207","--surface":"#2A1E0F","--surface-hover":"#3A2A12","--border":"#4E3616","--fg":"#F5E6CC","--muted":"#C2A86A","--faint":"#9A8A5A","--brand":"#F59E0B"}},"nebula":{kind:"dark",vars:{"--bg":"#1A0A14","--surface":"#2A1230","--surface-hover":"#3A1A48","--border":"#4A2058","--fg":"#F5D6EE","--muted":"#C88ABD","--faint":"#9A6A8A","--brand":"#EC4899"}},"dracula":{kind:"dark",vars:{"--bg":"#282A36","--surface":"#44475A","--surface-hover":"#52536A","--border":"#6272A4","--fg":"#F8F8F2","--muted":"#B5B8C8","--faint":"#8A8CA0","--brand":"#BD93F9"}},"solarized-light":{kind:"light",vars:{"--bg":"#FDF6E3","--surface":"#EEE8D5","--surface-hover":"#E6DAC2","--border":"#D3C6A5","--fg":"#586E75","--muted":"#657B83","--faint":"#839496","--brand":"#268BD2"}},"solarized-dark":{kind:"dark",vars:{"--bg":"#002B36","--surface":"#073642","--surface-hover":"#0A4A5A","--border":"#0E5A6A","--fg":"#93A1A1","--muted":"#839496","--faint":"#657B83","--brand":"#2AA198"}},"nord":{kind:"dark",vars:{"--bg":"#2E3440","--surface":"#3B4252","--surface-hover":"#434C5E","--border":"#4C566A","--fg":"#ECEFF4","--muted":"#A9B0C0","--faint":"#7A8294","--brand":"#88C0D0"}},"tokyo":{kind:"dark",vars:{"--bg":"#1A1B26","--surface":"#24283B","--surface-hover":"#2A2E48","--border":"#343A5A","--fg":"#C0CAF5","--muted":"#9AA0C0","--faint":"#787CA0","--brand":"#7AA2F7"}},"catppuccin":{kind:"dark",vars:{"--bg":"#1E1E2E","--surface":"#313244","--surface-hover":"#45475A","--border":"#585B70","--fg":"#CDD6F4","--muted":"#A6ADC8","--faint":"#7F849C","--brand":"#F5C2E7"}},"monokai":{kind:"dark",vars:{"--bg":"#272822","--surface":"#3E3D32","--surface-hover":"#4A493E","--border":"#5A594E","--fg":"#F8F8F2","--muted":"#A6A59C","--faint":"#8A8982","--brand":"#A6E22E"}},"graphite":{kind:"dark",vars:{"--bg":"#121212","--surface":"#1E1E1E","--surface-hover":"#2A2A2A","--border":"#333333","--fg":"#E5E5E5","--muted":"#A3A3A3","--faint":"#737373","--brand":"#9CA3AF"}},"amoled":{kind:"dark",vars:{"--bg":"#000000","--surface":"#0A0A0A","--surface-hover":"#141414","--border":"#1E1E1E","--fg":"#FFFFFF","--muted":"#A3A3A3","--faint":"#737373","--brand":"#00C7E8"}}};var id=localStorage.getItem('devzard:theme-id')||localStorage.getItem('devzard:theme')||localStorage.getItem('career-ops:theme');var cur=THEMES[id]||null;if(!cur){var legacy=localStorage.getItem('devzard:theme')||localStorage.getItem('career-ops:theme');var legacyDark=legacy==='dark'||(!legacy&&window.matchMedia('(prefers-color-scheme: dark)').matches);cur=legacyDark?THEMES['devzard-dark']:THEMES['devzard-light'];id=legacyDark?'devzard-dark':'devzard-light';}if(cur){var root=document.documentElement;root.setAttribute('data-theme',id);root.classList.toggle('dark',cur.kind==='dark');for(var k in cur.vars)root.style.setProperty(k,cur.vars[k]);root.style.setProperty('--color-brand',cur.vars['--brand']||'#00C7E8');var m=document.querySelector('meta[name="theme-color"]');if(!m){m=document.createElement('meta');m.setAttribute('name','theme-color');document.head.appendChild(m);}m.setAttribute('content',cur.vars['--bg']);}var cursor=localStorage.getItem('devzard:cursor');if(cursor)document.documentElement.setAttribute('data-cursor',cursor);var lang=localStorage.getItem('devzard:lang');if(lang)document.documentElement.lang=lang;}catch(e){document.documentElement.classList.add('dark');}})();`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  await connection();
  const followupsEnabled = readFollowupsEnabled();
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${instrumentSerif.variable} ${instrumentSerifItalic.variable}`}>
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
