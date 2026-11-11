"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { QuizQuestion } from "@/lib/content";

export function Quiz({ questions }: { questions: QuizQuestion[] }) {
  const [picked, setPicked] = useState<Record<number, number>>({});
  const answered = Object.keys(picked).length;
  const score = questions.filter((q, i) => picked[i] === q.answer - 1).length;
  const done = answered === questions.length;

  return (
    <section id="quiz" className="not-prose mt-12 scroll-mt-20 border-t pt-8">
      <h2 className="text-2xl font-semibold">Quiz</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {answered}/{questions.length} answered
      </p>

      <div className="mt-6 space-y-8">
        {questions.map((q, i) => {
          const sel = picked[i];
          const locked = sel !== undefined;
          return (
            <div key={i}>
              <p className="font-medium">
                {i + 1}. {q.q}
              </p>
              <div className="mt-3 grid gap-2">
                {q.options.map((opt, j) => {
                  const isCorrect = j === q.answer - 1;
                  const isSel = sel === j;
                  return (
                    <button
                      key={j}
                      type="button"
                      disabled={locked}
                      onClick={() => setPicked((p) => ({ ...p, [i]: j }))}
                      className={cn(
                        "rounded-md border px-3 py-2 text-left text-sm transition-colors",
                        !locked && "hover:bg-muted",
                        locked && isCorrect && "border-green-500 bg-green-500/10",
                        locked && isSel && !isCorrect && "border-red-500 bg-red-500/10",
                        locked && !isSel && !isCorrect && "opacity-60"
                      )}
                    >
                      {opt}
                      {locked && isCorrect && " ✓"}
                      {locked && isSel && !isCorrect && " ✗"}
                    </button>
                  );
                })}
              </div>
              {locked && q.explain && (
                <p className="mt-2 text-sm text-muted-foreground">{q.explain}</p>
              )}
            </div>
          );
        })}
      </div>

      {done && (
        <div className="mt-8 flex items-center gap-4">
          <p className="font-semibold">
            Score: {score}/{questions.length}
          </p>
          <Button variant="outline" onClick={() => setPicked({})}>
            Try again
          </Button>
        </div>
      )}
    </section>
  );
}
