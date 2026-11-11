import Link from "next/link";
import { getCourses } from "@/lib/content";

export default function Home() {
  const courses = getCourses();

  return (
    <main className="mx-auto max-w-7xl px-4 py-12 md:px-6">
      <section className="max-w-2xl">
        <h1 className="text-4xl font-bold tracking-tight">FCAI-CU AI</h1>
        <p className="mt-3 text-lg text-muted-foreground">
          Lectures, revision notes and past exams for FCAI-CU AI students.
        </p>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-semibold">Courses</h2>

        {courses.length === 0 ? (
          <p className="mt-4 text-muted-foreground">No content yet.</p>
        ) : (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((c) => (
              <div key={c.slug} className="rounded-lg border bg-card p-5">
                <h3 className="text-lg font-semibold">
                  <Link href={`/${c.slug}`} className="hover:underline">
                    {c.slug.toUpperCase()}
                  </Link>
                </h3>
                <p className="text-sm text-muted-foreground">
                  {c.lectures.length} {c.lectures.length === 1 ? "lecture" : "lectures"}
                </p>
                <ul className="mt-4 space-y-1.5 text-sm">
                  {c.lectures.map((l) => (
                    <li key={l.n}>
                      <Link
                        href={`/${c.slug}/lecture/${l.n}`}
                        className="text-muted-foreground transition-colors hover:text-foreground"
                      >
                        {l.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
