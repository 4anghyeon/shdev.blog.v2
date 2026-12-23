import { useState } from "react";
import { DiagramPanel } from "#/features/markdown/components/custom-components/DiagramPanel";
import { TapHint } from "#/features/markdown/components/custom-components/hicks-law/TapHint";
import { cn } from "#/shared/lib/tailwind";

type Question = {
  prompt: string;
  options: Array<string>;
};

const PROJECT_NAME = "my-app";

const QUESTIONS: Array<Question> = [
  { prompt: "Would you like to use TypeScript?", options: ["No", "Yes"] },
  {
    prompt: "Which linter would you like to use?",
    options: ["ESLint", "Biome", "None"],
  },
  { prompt: "Would you like to use Tailwind CSS?", options: ["No", "Yes"] },
  {
    prompt: "Would you like your code inside a `src/` directory?",
    options: ["No", "Yes"],
  },
  { prompt: "Would you like to use App Router?", options: ["No", "Yes"] },
  { prompt: "Would you like to use Turbopack?", options: ["No", "Yes"] },
];

/** create-next-app처럼 질문을 하나씩 묻고, 끝나면 같은 질문을 한 화면에 몰아 보여준다. */
export function ProgressiveDisclosureDemo() {
  const [answers, setAnswers] = useState<Array<string>>([]);

  const current = QUESTIONS[answers.length];
  const isDone = answers.length === QUESTIONS.length;

  const answer = (option: string) => setAnswers((prev) => [...prev, option]);
  const restart = () => setAnswers([]);

  return (
    <DiagramPanel className="flex flex-col items-center gap-6 space-y-0 p-5 sm:p-5">
      <div className="w-full rounded-xs bg-stone-900 text-left font-ubuntu-mono text-sm text-stone-200 shadow-lg">
        <div className="flex gap-1.5 border-stone-700 border-b px-3 py-2">
          <span className="size-2.5 rounded-full bg-stone-600" />
          <span className="size-2.5 rounded-full bg-stone-600" />
          <span className="size-2.5 rounded-full bg-stone-600" />
        </div>
        <div className={cn("space-y-1.5 p-4", answers.length === 0 && "pb-12")}>
          <p>
            <span className="text-stone-500">$</span> npx create-next-app@latest
          </p>
          <AnsweredLine
            prompt="What is your project named?"
            answer={PROJECT_NAME}
          />
          {answers.map((value, index) => (
            <AnsweredLine
              key={QUESTIONS[index].prompt}
              prompt={QUESTIONS[index].prompt}
              answer={value}
            />
          ))}
          {current && (
            <CurrentLine
              question={current}
              showHint={answers.length === 0}
              onAnswer={answer}
            />
          )}
          {isDone && (
            <p className="text-stone-400">
              Creating a new Next.js app in ~/{PROJECT_NAME}.
            </p>
          )}
        </div>
      </div>
      {isDone && (
        <>
          <AllAtOnceForm />
          <button
            type="button"
            onClick={restart}
            className="hanji rounded-xs border border-line bg-paper-solid px-4 py-2 text-ink-strong text-sm transition-colors hover:border-ink-faint hover:bg-paper-hover"
          >
            다시 하기
          </button>
        </>
      )}
    </DiagramPanel>
  );
}

type AnsweredLineProps = {
  prompt: string;
  answer: string;
};

/** 이미 답한 질문 한 줄 */
function AnsweredLine({ prompt, answer }: AnsweredLineProps) {
  return (
    <p>
      <span className="text-teal-400">✔</span> {prompt}{" "}
      <span className="text-stone-500">…</span>{" "}
      <span className="text-cyan-300">{answer}</span>
    </p>
  );
}

type CurrentLineProps = {
  question: Question;
  /** 첫 질문에서 선택지를 눌러 보라는 장갑 커서를 띄운다. */
  showHint: boolean;
  onAnswer: (option: string) => void;
};

/** 지금 묻고 있는 질문과 고를 수 있는 선택지 */
function CurrentLine({ question, showHint, onAnswer }: CurrentLineProps) {
  return (
    <p>
      <span className="text-cyan-300">?</span>{" "}
      <span className="font-bold">{question.prompt}</span>{" "}
      <span className="text-stone-500">›</span>{" "}
      {question.options.map((option, index) => (
        <span key={option} className="relative">
          {index > 0 && <span className="text-stone-500"> / </span>}
          <button
            type="button"
            onClick={() => onAnswer(option)}
            className="text-stone-300 underline decoration-dotted underline-offset-4 hover:text-cyan-300"
          >
            {option}
          </button>
          {showHint && index === 0 && (
            <TapHint tone="terminal" className="top-full left-0" />
          )}
        </span>
      ))}
    </p>
  );
}

/** 같은 질문을 한 화면에 몰아 놓은 설정 폼 */
function AllAtOnceForm() {
  return (
    <div className="w-full space-y-2">
      <p className="text-center text-ink-muted text-sm">한 번에 물었다면</p>
      <ul className="divide-y divide-line-subtle rounded-xs border border-line bg-paper-solid text-left text-xs">
        <li className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
          <span className="text-ink">Project name</span>
          <span className="w-32 rounded-xs border border-line px-2 py-1 font-ubuntu-mono text-ink-faint">
            {PROJECT_NAME}
          </span>
        </li>
        {QUESTIONS.map((question) => (
          <li
            key={question.prompt}
            className="flex flex-wrap items-center justify-between gap-2 px-3 py-2"
          >
            <span className="text-ink">{question.prompt}</span>
            <span className="flex gap-1">
              {question.options.map((option) => (
                <span
                  key={option}
                  className="rounded-xs border border-line px-2 py-0.5 text-ink-muted"
                >
                  {option}
                </span>
              ))}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
