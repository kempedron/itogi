import { it, expect } from "vitest";
import { formatReport } from "../src/export";
it("Markdown сохраняет прогресс и выводит цитаты как текст", () => {
  const result = formatReport(
    {
      summary: "Релиз",
      tasks: [
        {
          title: "Позвонить",
          quote: "Анна, позвони\n<img>",
          assignee: "Анна",
          deadline: null,
        },
      ],
    },
    [true],
    true,
  );
  expect(result).toContain("- [x] Позвонить — Анна");
  expect(result).toContain("> Анна, позвони \\<img\\>");
  expect(result).not.toContain("null");
});
