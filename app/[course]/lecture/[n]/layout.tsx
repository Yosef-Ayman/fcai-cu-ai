import { notFound } from "next/navigation";
import { getLecture } from "@/lib/content";
import { LectureToc } from "@/components/lecture-toc";

export const instant = false;

export default async function LectureLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ course: string; n: string }>;
}) {
  const { course, n } = await params;
  const lecture = getLecture(course, n);
  if (!lecture) notFound();

  return (
    <div className="mx-auto flex max-w-7xl gap-8 px-4 py-6 md:px-6">
      <LectureToc headings={lecture.headings} />
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
