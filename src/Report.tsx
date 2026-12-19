import { useState } from "react";
import {
  Copy,
  Download,
  UserRound,
  CalendarDays,
  Quote,
  ChevronDown,
} from "lucide-react";
import { formatReport } from "./export";
import type { Result } from "./schema";

export function Report({ data }: { data: Result }) {
  const [feedback, setFeedback] = useState("");
  const [done, setDone] = useState(() => data.tasks.map(() => false));
  const count = done.filter(Boolean).length;
  async function copy() {
    try {
      await navigator.clipboard.writeText(formatReport(data, done, false));
      setFeedback("Скопировано");
    } catch {
      setFeedback("Не удалось скопировать");
    }
    setTimeout(() => setFeedback(""), 2500);
  }
  function download() {
    const file = new Blob([formatReport(data, done, true)], {
      type: "text/markdown;charset=utf-8",
    });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(file);
    link.download = "Итоги встречи.md";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }
  return (
    <div className="report">
      <div className="actions">
        <button
          onClick={copy}
          aria-label="Скопировать итоги"
          title="Скопировать итоги"
        >
          <Copy />
          <span>Копировать</span>
        </button>
        <button
          onClick={download}
          aria-label="Скачать Markdown"
          title="Скачать Markdown"
        >
          <Download />
          .md
        </button>
      </div>
      {feedback && (
        <div className="notice" role="status">
          {feedback}
        </div>
      )}
      <h3>Резюме встречи</h3>
      <p>{data.summary}</p>
      <div className="progress">
        <h3>Задачи</h3>
        {done.length > 0 && (
          <>
            <progress
              aria-label="Выполнено задач"
              value={count}
              max={done.length}
            />
            <span>
              {count} из {done.length}
            </span>
          </>
        )}
      </div>
      {!done.length && <p>На встрече задачи не обсуждались.</p>}
      {data.tasks.map((task, i) => (
        <div key={i} className="task">
          <label>
            <input
              type="checkbox"
              checked={done[i]}
              onChange={() =>
                setDone(
                  done.map((value, index) => (index === i ? !value : value)),
                )
              }
            />
            <span>{task.title}</span>
          </label>
          <small>
            {task.assignee && (
              <span>
                <UserRound />
                {task.assignee}
              </span>
            )}
            {task.deadline && (
              <span className="deadline">
                <CalendarDays />
                {task.deadline}
              </span>
            )}
          </small>
          {task.quote ? (
            <details>
              <summary>
                <Quote />
                Источник
                <ChevronDown />
              </summary>
              <blockquote>{task.quote}</blockquote>
            </details>
          ) : (
            <div className="missing">Точная цитата не найдена</div>
          )}
        </div>
      ))}
    </div>
  );
}
