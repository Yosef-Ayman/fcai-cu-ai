import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import rehypeSlug from "rehype-slug";
import { Quiz } from "@/components/quiz";
import type { Metadata } from "next";
import { getLecture } from "@/lib/content";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import remarkMath from "remark-math";
import { LectureNavigation } from "@/components/lecture-navigation";

// Make the heading itself link to its copyable anchor.
const components = {
  h2: ({ id, children }: React.ComponentProps<"h2">) => (
    <h2 id={id} className="group">
      {children}
      <a href={`#${id}`} className="ml-2 font-normal no-underline opacity-0 group-hover:opacity-50">#</a>
    </h2>
  ),
  h3: ({ id, children }: React.ComponentProps<"h3">) => (
    <h3 id={id} className="group">
      {children}
      <a href={`#${id}`} className="ml-2 font-normal no-underline opacity-0 group-hover:opacity-50">#</a>
    </h3>
  ),
};

type Props = { params: Promise<{ course: string; n: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { course, n } = await params;
  const lecture = getLecture(course, n);
  if (!lecture) return {};
  return {
    title: lecture.title,
    description: lecture.description ?? `${course.toUpperCase()} lecture ${n} notes and quiz.`,
    alternates: { canonical: `/${course}/lecture/${n}` },
  };
}

export const instant = false;

export default async function LecturePage({
  params,
}: {
  params: Promise<{ course: string; n: string }>;
}) {
  const { course, n } = await params;
  const lecture = getLecture(course, n);
  if (!lecture) notFound();

  return (
    <article className="prose prose-neutral max-w-4xl dark:prose-invert prose-headings:scroll-mt-20 prose-code:rounded prose-code:bg-muted prose-code:px-1.5 prose-code:py-0.5 prose-code:font-medium prose-code:before:content-none prose-code:after:content-none">
      <h1>{lecture.title}</h1>
      <MDXRemote
        source={lecture.content}
        components={components}
        options={{
          mdxOptions: {
            remarkPlugins: [remarkGfm, remarkMath],
            rehypePlugins: [rehypeSlug, rehypeKatex],
          },
        }}
      />
      {lecture.quiz.length > 0 && <Quiz questions={lecture.quiz} />}
      <LectureNavigation course={course} currentLecture={n} />
    </article>
  );
}
