
import Link from "next/link";
import { getLectureNavigation } from "@/lib/content";

type Props = {
  course: string;
  currentLecture: string;
};

export function LectureNavigation({ course, currentLecture }: Props) {
  const navigation = getLectureNavigation(course, currentLecture);

  if (!navigation) return null;

  return (
    <nav
      aria-label="Lecture navigation"
      className="mt-12 grid grid-cols-2 gap-4 border-t pt-6"
    >
      {navigation.previous ? (
        <Link
          href={`/${course}/lecture/${navigation.previous.n}`}
          className="group rounded-lg border p-4 no-underline transition-colors hover:bg-muted"
        >
          <span className="block text-sm text-muted-foreground">
            ← Previous Lecture
          </span>
          <span className="mt-1 block font-medium text-foreground group-hover:underline">
            {navigation.previous.title}
          </span>
        </Link>
      ) : (
        <div />
      )}

      {navigation.next && (
        <Link
          href={`/${course}/lecture/${navigation.next.n}`}
          className="group rounded-lg border p-4 text-right no-underline transition-colors hover:bg-muted"
        >
          <span className="block text-sm text-muted-foreground">
            Next Lecture →
          </span>
          <span className="mt-1 block font-medium text-foreground group-hover:underline">
            {navigation.next.title}
          </span>
        </Link>
      )}
    </nav>
  );
}
