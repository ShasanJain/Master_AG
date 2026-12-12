import type { Metadata } from "next";
import "./globals.css";
import LayoutClientWrapper from "./LayoutClientWrapper";

export const metadata: Metadata = {
  title: "Jack Industrial | Command Center",
  description: "Sovereign Engine Dashboard v5.0.0",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  const theme = localStorage.getItem('jack-theme');
                  if (theme === 'light') {
                    document.documentElement.classList.add('light-mode');
                    document.documentElement.classList.remove('dark', 'light-mode-clinical');
                  } else {
                    document.documentElement.classList.add('dark');
                    document.documentElement.classList.remove('light-mode', 'light-mode-clinical');
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body suppressHydrationWarning className="font-sans antialiased industrial-grid min-h-screen flex text-[var(--foreground)]">
        <input type="checkbox" id="sidebar-toggle" className="hidden" />
        <LayoutClientWrapper>{children}</LayoutClientWrapper>
      </body>
    </html>
  );
}
