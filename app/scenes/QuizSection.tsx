import { lazy, Suspense } from "react";
import { useOptions } from "@content/quiz";
import { t } from "@content/strings";
import type { ItemLite } from "~/lib/catalogue-types";
import { LazyMount } from "~/components/LazyMount";

const Quiz = lazy(() => import("./Quiz").then((m) => ({ default: m.Quiz })));

/** S7 wrapper: a static first question in the HTML; the quiz loads near the viewport. */
export function QuizSection({ items }: { items: ItemLite[] }) {
  const placeholder = (
    <section
      aria-label={t.quiz.kicker}
      className="tex-leather relative overflow-hidden py-20 text-chalk"
    >
      <div className="wrap">
        <p className="kicker text-brass">{t.quiz.kicker}</p>
        <p className="mt-3 font-display text-[clamp(2.4rem,9.5vw,5rem)] leading-[.95] font-bold tracking-tight">
          {t.quiz.title}
        </p>
        <div className="mt-12 w-[min(86vw,30rem)] rounded-[24px] bg-chalk p-5 text-ink">
          <p className="font-display text-3xl font-bold">{t.quiz.q1}</p>
          <ul className="mt-5 grid grid-cols-2 gap-2">
            {useOptions.map((o) => (
              <li
                key={o.id}
                className="flex min-h-16 items-center rounded-2xl bg-white px-4 font-semibold ring-1 ring-ink/10"
              >
                {o.label}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
  return (
    <LazyMount placeholder={placeholder}>
      <Suspense fallback={placeholder}>
        <Quiz items={items} />
      </Suspense>
    </LazyMount>
  );
}
