import { useRef, useState } from "react";
import { budgetBands, sizeOptions, suggest, useOptions, type QuizOption } from "@content/quiz";
import { categoryBySlug } from "@content/categories";
import { t } from "@content/strings";
import type { ItemLite } from "~/lib/catalogue-types";
import { directionsUrl } from "~/lib/links";
import { itemMessage } from "~/lib/messages";
import { tick } from "~/lib/haptics";
import { AddToList } from "~/components/AddToList";
import { AskButton } from "~/components/AskButton";
import { Picture } from "~/components/Picture";
import { DirectionsIcon } from "~/components/Icons";
import { PressButton } from "~/components/Press";

const QUESTIONS: { key: "use" | "size" | "budget"; title: string; options: QuizOption[] }[] = [
  { key: "use", title: t.quiz.q1, options: useOptions },
  { key: "size", title: t.quiz.q2, options: sizeOptions },
  { key: "budget", title: t.quiz.q3, options: budgetBands },
];

/**
 * S7 "Find your bag": three swipeable questions (native scroll-snap), then
 * three suggestions. Entirely client-side; logic lives in content/quiz.ts.
 */
export function Quiz({ items }: { items: ItemLite[] }) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [step, setStep] = useState(0);
  const track = useRef<HTMLDivElement>(null);

  const go = (i: number) => {
    setStep(i);
    const t = track.current;
    const el = t?.children[i] as HTMLElement | undefined;
    // Scroll the track only: scrollIntoView could also move the page.
    if (t && el)
      t.scrollTo({
        left: el.offsetLeft - t.offsetLeft,
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      });
  };
  const done = answers.use && answers.size && answers.budget;
  const results = done ? suggest(items, answers.use!, answers.size!, answers.budget!) : [];

  return (
    <section
      aria-labelledby="quiz-title"
      className="tex-leather cv-auto relative overflow-hidden py-20 text-chalk"
    >
      <div className="wrap">
        <p className="kicker text-brass">{t.quiz.kicker}</p>
        <h2 id="quiz-title" className="mt-3 text-[clamp(2.4rem,9.5vw,5rem)]">
          {t.quiz.title}
        </h2>
        <div className="mt-6 flex items-center gap-2" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full transition-all duration-300 ${i <= step ? "w-10 bg-brass" : "w-5 bg-chalk/25"}`}
            />
          ))}
        </div>
      </div>
      <div
        ref={track}
        className="scroller-x mt-6 gap-4 px-5 md:px-10"
        onScroll={(e) => {
          const el = e.currentTarget;
          const i = Math.round(el.scrollLeft / (el.firstElementChild as HTMLElement).offsetWidth);
          if (i !== step && i >= 0 && i <= 3) setStep(i);
        }}
      >
        {QUESTIONS.map((q, qi) => (
          <fieldset
            key={q.key}
            className="w-[min(86vw,30rem)] rounded-[24px] bg-chalk p-5 text-ink"
          >
            <legend className="sr-only">{q.title}</legend>
            <p className="font-mono text-xs tracking-widest text-muted uppercase">
              {t.quiz.step(qi + 1, 3)}
            </p>
            <p className="mt-1 font-display text-3xl leading-none font-bold" aria-hidden="true">
              {q.title}
            </p>
            <div className="mt-5 grid grid-cols-2 gap-2">
              {q.options.map((o) => {
                const on = answers[q.key] === o.id;
                return (
                  <PressButton
                    key={o.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => {
                      tick();
                      setAnswers((a) => ({ ...a, [q.key]: o.id }));
                      setTimeout(() => go(qi + 1), 180);
                    }}
                    className={`flex min-h-16 flex-col items-start justify-center rounded-2xl px-4 py-3 text-left ring-1 transition-colors ${on ? "bg-ink text-chalk ring-ink" : "bg-white ring-ink/10 hover:ring-ink/40"}`}
                  >
                    <span className="text-[1.05rem] leading-tight font-semibold">{o.label}</span>
                    {o.hint && (
                      <span className={`text-sm ${on ? "text-chalk/70" : "text-muted"}`}>
                        {o.hint}
                      </span>
                    )}
                  </PressButton>
                );
              })}
            </div>
            {qi > 0 && (
              <button
                type="button"
                onClick={() => go(qi - 1)}
                className="mt-4 min-h-11 text-sm text-muted underline underline-offset-4"
              >
                ← {t.quiz.back}
              </button>
            )}
          </fieldset>
        ))}
        <div className="w-[min(86vw,30rem)] rounded-[24px] bg-ink p-5" aria-live="polite">
          <p className="font-display text-3xl font-bold">{t.quiz.result}</p>
          {done ? (
            <>
              <ul className="mt-4 space-y-3">
                {results.map((r) => {
                  const c = categoryBySlug(r.category);
                  return (
                    <li
                      key={r.id}
                      className="flex gap-3 rounded-2xl bg-chalk/5 p-3 ring-1 ring-chalk/10"
                    >
                      <Picture
                        img={r.img}
                        alt={`${r.brand} ${r.name}`}
                        art={c?.art ?? "backpack"}
                        aspect="1 / 1"
                        className="w-20 shrink-0 rounded-xl"
                        sizes="80px"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="leading-tight font-semibold">{r.name}</p>
                        <p className="text-sm text-chalk/60">{r.brand}</p>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <AddToList
                            item={{ id: r.id, name: r.name, brand: r.brand, category: r.category }}
                            tone="dark"
                            withStepper={false}
                          />
                          <AskButton
                            message={itemMessage(r)}
                            className="grid min-h-11 place-items-center text-sm font-semibold underline decoration-dashed underline-offset-4"
                          />
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-4 text-sm text-chalk/60">{t.quiz.note}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener"
                  className="btn btn-sm btn-primary"
                >
                  <DirectionsIcon size={18} /> {t.actions.directions}
                </a>
                <button
                  type="button"
                  className="btn btn-sm btn-ghost"
                  onClick={() => {
                    setAnswers({});
                    go(0);
                  }}
                >
                  {t.quiz.again}
                </button>
              </div>
            </>
          ) : (
            <p className="mt-3 text-chalk/60">Answer the three questions to see suggestions.</p>
          )}
        </div>
      </div>
    </section>
  );
}
