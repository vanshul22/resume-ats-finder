"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AiSettings } from "@/components/ai-settings";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/", label: "Check" },
  { href: "/build", label: "Build" },
  { href: "/guide", label: "Guide" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <header className="border-b border-rule bg-desk print:hidden">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-3 px-4 sm:gap-8 sm:px-6">
        <Link href="/" className="relative font-heading text-2xl font-extrabold tracking-tight">
          Redline
          <svg aria-hidden viewBox="0 0 100 8" preserveAspectRatio="none" className="absolute -bottom-1 left-0 h-1.5 w-full text-redpen">
            <path d="M2 5.5C24 2.5 55 1.5 98 3.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
        </Link>
        <nav aria-label="Main" className="flex h-full items-stretch gap-1">
          {LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center border-b-2 border-transparent px-2 text-sm font-medium text-pencil transition-colors hover:text-ink sm:px-3",
                  active && "border-pen text-ink",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <AiSettings />
          <Button
            variant="ghost"
            size="icon-lg"
            aria-label="Switch between light and dark"
            onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
          >
            {/* CSS picks the icon, so the server and browser markup always agree. */}
            <Sun className="hidden dark:block" />
            <Moon className="dark:hidden" />
          </Button>
        </div>
      </div>
    </header>
  );
}
