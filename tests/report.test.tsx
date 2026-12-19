import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { Report } from "../src/Report";
import { input, output } from "../src/schema";

it("показывает только известные сроки и исполнителей", () => {
  const text = readFileSync("examples/01-webinar.txt", "utf8");
  input.parse({ text });
  const data = output.parse({
    summary: "Регистрацию открываем в пятницу.",
    tasks: [
      {
        title: "Подготовить текст письма с подтверждением",
        assignee: "Саша",
        deadline: "до среды",
        quote: "Саша, подготовь текст письма с подтверждением до среды.",
      },
      {
        title: "Проверить ссылку на телефоне",
        assignee: "Илья",
        deadline: null,
        quote: "Илья: Я проверю, что ссылка на эфир открывается с телефона.",
      },
      {
        title: "Проверить доставку писем",
        assignee: null,
        deadline: "до четверга",
        quote: "договорились до четверга проверить доставку писем.",
      },
    ],
  });
  const html = renderToStaticMarkup(<Report data={data} />);
  for (const task of data.tasks) {
    expect(text).toContain(task.quote);
    expect(html).toContain(task.quote);
  }
  expect(html.match(/пятницу/g)).toHaveLength(1);
  expect(html.match(/class="deadline"/g)).toHaveLength(2);
  expect(html).not.toContain("null");
  expect(html).toContain("Илья</span>");
  expect(html).toContain("Саша</span>");
});

it("явно сообщает об отсутствии задач", () => {
  const data = { summary: "Обсудили отзывы слушателей.", tasks: [] };
  const html = renderToStaticMarkup(<Report data={data} />);
  expect(html).toContain("На встрече задачи не обсуждались.");
  expect(html).not.toContain('type="checkbox"');
});
