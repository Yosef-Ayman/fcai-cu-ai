import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import GithubSlugger from "github-slugger";

const ROOT = path.join(process.cwd(), "content");
const SAFE = /^[a-z0-9-]+$/;

export type Heading = { id: string; text: string; level: 2 | 3 };

export type QuizQuestion = {
  q: string;
  options: string[];
  answer: number; // Correct option index, starting at 1.
  explain?: string;
};

export function getLecture(course: string, n: string) {
  if (!SAFE.test(course) || !SAFE.test(n)) return null;
  const file = path.join(ROOT, course, "lectures", `${n}.mdx`);
  if (!fs.existsSync(file)) return null;

  const { data, content } = matter(fs.readFileSync(file, "utf8"));

  // Use the same slugger as rehype-slug so the IDs match.
  const slugger = new GithubSlugger();
  const headings: Heading[] = [];
  for (const m of content.matchAll(/^(#{2,3})\s+(.+)$/gm)) {
    const text = m[2].trim();
    headings.push({ id: slugger.slug(text), text, level: m[1].length as 2 | 3 });
  }

  const quiz = (data.quiz as QuizQuestion[] | undefined) ?? [];
  if (quiz.length) headings.push({ id: "quiz", text: "Quiz", level: 2 });

  return {
    title: (data.title as string) ?? `Lecture ${n}`,
    description: data.description as string | undefined,
    content,
    headings,
    quiz,
  };
}

export function getCourses() {
  if (!fs.existsSync(ROOT)) return [];
  return fs
    .readdirSync(ROOT, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((c) => {
      const dir = path.join(ROOT, c.name, "lectures");
      const lectures = fs.existsSync(dir)
        ? fs
            .readdirSync(dir)
            .filter((f) => f.endsWith(".mdx"))
            .map((f) => {
              const n = f.replace(/\.mdx$/, "");
              const { data } = matter(fs.readFileSync(path.join(dir, f), "utf8"));
              return { n,
                title: (data.title as string) ?? `Lecture ${n}`,
                description: data.description as string | undefined,
              };
            })
            .sort((a, b) => a.n.localeCompare(b.n, undefined, { numeric: true }))
        : [];
      return { slug: c.name, lectures };
    })
    .filter((c) => c.lectures.length > 0)
    .sort((a, b) => a.slug.localeCompare(b.slug));
}

export function getLectureNavigation(course: string, currentN: string) {
  if (!SAFE.test(course) || !SAFE.test(currentN)) return null;

  const dir = path.join(ROOT, course, "lectures");
  if (!fs.existsSync(dir)) return null;

  const lectures = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => {
      const n = f.replace(/\.mdx$/, "");
      const { data } = matter(
        fs.readFileSync(path.join(dir, f), "utf8")
      );

      return {
        n,
        title: (data.title as string) ?? `Lecture ${n}`,
      };
    })
    .sort((a, b) =>
      a.n.localeCompare(b.n, undefined, { numeric: true })
    );

  const index = lectures.findIndex((lecture) => lecture.n === currentN);

  if (index === -1) return null;

  return {
    previous: lectures[index - 1] ?? null,
    next: lectures[index + 1] ?? null,
  };
}
