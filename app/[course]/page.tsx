import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { getCourses } from "@/lib/content";

export const instant = false;

type Props = { params: Promise<{ course: string }> };

export function generateStaticParams() {
  return getCourses().map((c) => ({ course: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { course } = await params;
  const c = getCourses().find((x) => x.slug === course);
  if (!c) return {};
  const name = c.slug.toUpperCase();
  return {
    title: name,
    description: `${name} lectures, notes and quizzes.`,
    alternates: { canonical: `/${c.slug}` },
  };
}

export default async function CoursePage({ params }: Props) {
  const { course } = await params;
  const c = getCourses().find((x) => x.slug === course);
  if (!c) notFound();

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 md:px-6">
      <nav className="text-sm text-muted-foreground">
        <Link href="/" className="hover:text-foreground">Home</Link>
        <span className="mx-2">/</span>
        <span>{c.slug.toUpperCase()}</span>
      </nav>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{c.slug.toUpperCase()}</h1>
          <p className="mt-1 text-muted-foreground">
            {c.lectures.length} {c.lectures.length === 1 ? "lecture" : "lectures"}
          </p>
        </div>
        <Link href={`/${c.slug}/lecture/${c.lectures[0].n}`} className={buttonVariants()}>
          Start from lecture {c.lectures[0].n}
        </Link>
      </div>

      <ul className="mt-8 grid gap-3">
        {c.lectures.map((l) => (
          <li key={l.n}>
            <Link
              href={`/${c.slug}/lecture/${l.n}`}
              className="flex items-start gap-4 rounded-lg border bg-card p-4 transition-colors hover:bg-muted"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted text-sm font-semibold">
                {l.n}
              </span>
              <span>
                <span className="block font-medium">{l.title}</span>
                {l.description && (
                  <span className="mt-1 block text-sm text-muted-foreground">
                    {l.description}
                  </span>
                )}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
