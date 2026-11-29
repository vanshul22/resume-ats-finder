import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Providers } from "@/components/providers";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

// Font files ship with the project, so builds never depend on a font server.
const display = localFont({
  src: "../../node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2",
  variable: "--font-display",
  weight: "200 800",
});
const body = localFont({
  src: "../../node_modules/@fontsource-variable/atkinson-hyperlegible-next/files/atkinson-hyperlegible-next-latin-wght-normal.woff2",
  variable: "--font-body",
  weight: "200 800",
});
const parser = localFont({
  src: "../../node_modules/@fontsource-variable/atkinson-hyperlegible-mono/files/atkinson-hyperlegible-mono-latin-wght-normal.woff2",
  variable: "--font-parser",
  weight: "200 800",
  preload: false,
});

export const metadata: Metadata = {
  title: { default: "Redline: ATS resume checker", template: "%s | Redline" },
  description:
    "Score your resume against a job description or job title, see what applicant tracking software reads, and export an ATS-friendly PDF or Word file.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#e7ebf1" },
    { media: "(prefers-color-scheme: dark)", color: "#0f131c" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${display.variable} ${body.variable} ${parser.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">
        <Providers>
          <SiteHeader />
          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-10">{children}</main>
          <footer className="mx-auto w-full max-w-7xl px-4 pb-8 text-sm text-pencil sm:px-6 print:hidden">
            <p className="max-w-3xl border-t border-rule pt-5">
              Your resume is read inside your browser. It leaves your device only if you upload an old .doc file or ask Claude for help. Scores are
              estimates: every applicant tracking system ranks differently.
            </p>
          </footer>
        </Providers>
      </body>
    </html>
  );
}
