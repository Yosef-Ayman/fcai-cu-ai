"use client";

import { useEffect, useState } from "react";
import { List } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import type { Heading } from "@/lib/content";

function useActiveId(headings: Heading[]) {
  const [active, setActive] = useState("");

  useEffect(() => {
    const els = headings
      .map((h) => document.getElementById(h.id))
      .filter((el): el is HTMLElement => el !== null);
    if (!els.length) return;

    // "منطقة القراءة": من تحت الـ header لحد 30% من الشاشة
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-80px 0px -70% 0px" }
    );

    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [headings]);

  return active;
}

function TocLinks({
  headings,
  active,
  onLinkClick,
}: {
  headings: Heading[];
  active: string;
  onLinkClick?: (e: React.MouseEvent, id: string) => void;
}) {
  return (
    <nav className="flex flex-col border-l text-sm">
      {headings.map((h) => (
        <a
          key={h.id}
          href={`#${h.id}`}
          onClick={(e) => onLinkClick?.(e, h.id)}
          className={cn(
            "-ml-px border-l py-1 transition-colors",
            h.level === 3 ? "pl-6" : "pl-3 font-medium",
            active === h.id
              ? "border-foreground text-foreground"
              : "border-transparent text-muted-foreground hover:text-foreground"
          )}
        >
          {h.text}
        </a>
      ))}
    </nav>
  );
}

export function LectureToc({ headings }: { headings: Heading[] }) {
  const active = useActiveId(headings);
  const [open, setOpen] = useState(false);

  // على الموبايل: نقفل الـ Sheet الأول وبعدين نسكرول، لأن الـ Sheet بيقفل السكرول وهو مفتوح
  const goTo = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    setOpen(false);
    setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      history.replaceState(null, "", `#${id}`);
    }, 250);
  };

  return (
    <>
      {/* Desktop */}
      <aside className="sticky top-20 hidden h-fit max-h-[calc(100vh-6rem)] w-64 shrink-0 overflow-y-auto md:block">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          On this page
        </p>
        <TocLinks headings={headings} active={active} />
      </aside>

      {/* Mobile */}
      <Button
        size="icon"
        aria-label="Topics"
        onClick={() => setOpen(true)}
        className="fixed bottom-4 right-4 z-40 size-12 rounded-full shadow-lg md:hidden"
      >
        <List className="size-5" />
      </Button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left">
          <SheetHeader>
            <SheetTitle>On this page</SheetTitle>
          </SheetHeader>
          <div className="overflow-y-auto px-4 pb-6">
            <TocLinks headings={headings} active={active} onLinkClick={goTo} />
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
