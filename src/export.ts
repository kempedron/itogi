import type { Result } from "./schema";

// Keep transcript fragments as text even when opened in a Markdown renderer.
function escapeText(text: string) {
  return text.replace(/\s+/g, " ").replace(/[!#&()*<>\[\\\]^_`{|}~-]/g, "\\$&");
}
export function formatReport(data: Result, done: boolean[], markdown: boolean) {
  const format = (text: string) => (markdown ? escapeText(text) : text);
  const heading = markdown ? "## " : "";
  const tasks = data.tasks.map((task, index) => {
    const meta = [task.title, task.assignee, task.deadline]
      .filter((x): x is string => !!x)
      .map(format)
      .join(" — ");
    const quote = markdown && task.quote ? "\n\n  > " + format(task.quote) : "";
    return "- [" + (done[index] ? "x" : " ") + "] " + meta + quote;
  });
  return [
    heading + "Резюме встречи",
    format(data.summary),
    heading + "Задачи",
    tasks.join("\n\n") || "На встрече задачи не обсуждались.",
  ].join("\n\n");
}
