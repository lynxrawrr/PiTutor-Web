import type { Metadata } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "sonner";
import { Providers } from "@/components/common/providers";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const themeInitScript = `(function(){try{var k="pitutor:theme";var s=localStorage.getItem(k);var d=s==="dark"||(s!=="light"&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d);}catch(e){}})();`;

export const metadata: Metadata = {
  title: "Pitutor",
  description: "Platform peer-to-peer learning by students, for students.",
  icons: {
    icon: "/logo/pitutor.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body
        suppressHydrationWarning
        className="min-h-full bg-[var(--canvas)] text-[var(--text-primary)]"
      >
        <Providers>
          {children}
          <Toaster
            position="bottom-right"
            visibleToasts={2}
            offset={20}
            style={{ zIndex: 9999 }}
            toastOptions={{
              className:
                "!rounded-xl !border !border-[var(--border)] !bg-[var(--surface)] !font-sans !text-[var(--text-primary)] !shadow-md",
            }}
          />
        </Providers>
      </body>
    </html>
  );
}
