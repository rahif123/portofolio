import type { ReactNode } from "react";
import "@/app/site.css";
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{document.documentElement.dataset.theme=localStorage.getItem('portfolio-theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')}catch{}" +
              // Netlify adds a comment and line break to <head>, which breaks hydration and resets the theme.
              "for(const n of[...document.head.childNodes])if(n.nodeType===3||n.nodeType===8&&/Netlify/.test(n.data))n.remove()",
          }}
        />
        <link
          rel="preload"
          href="/fonts/handjet.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/schibsted-grotesk.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(location.pathname==='/'&&localStorage.getItem('portfolio-language')==='id')location.replace('/id/'+location.search+location.hash)}catch{}",
          }}
        />
      </head>
      <body id="top">{children}</body>
    </html>
  );
}
