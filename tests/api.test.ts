import { beforeEach, afterEach, expect, it, vi } from "vitest";
import { POST } from "../src/app/api/summarize/route";
const model = vi.fn();
beforeEach(() => {
  vi.stubEnv("LLM_BASE_URL", "https://example.com/v1/");
  vi.stubEnv("LLM_MODEL", "gpt-6-luna");
  vi.stubEnv("LLM_API_KEY", "test");
  vi.stubGlobal("fetch", model.mockReset());
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
async function request(text: string) {
  const res = await POST(
    new Request("http://localhost/api/summarize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    }),
  );
  return { status: res.status, body: await res.json() };
}
it.each(["", "   \n", "я".repeat(30001)])(
  "отклоняет некорректный ввод %#",
  async (text) => {
    expect((await request(text)).status).toBe(400);
    expect(model).not.toHaveBeenCalled();
  },
);
it.for([
  [],
  [{ title: "Подготовить макет", assignee: "Аня", deadline: null }],
  [{ title: "Позвонить", assignee: null, deadline: "завтра" }],
])("передаёт результат модели без дополнений %#", async (tasks) => {
  const result = {
    summary: "Релиз в пятницу.",
    tasks: tasks.map((task) => ({ ...task, quote: "Встреча" })),
  };
  model.mockResolvedValue(
    Response.json({
      choices: [{ message: { content: JSON.stringify(result) } }],
    }),
  );
  expect(await request(" Встреча ")).toEqual({ status: 200, body: result });
  const [url, opts] = model.mock.calls[0];
  expect(url).toBe("https://example.com/v1/chat/completions");
  expect(JSON.parse(opts.body)).toMatchObject({
    model: "gpt-6-luna",
    messages: [{ role: "system" }, { role: "user", content: "Встреча" }],
  });
});
it("не возвращает некорректный ответ", async () => {
  model.mockResolvedValue(
    Response.json({ choices: [{ message: { content: "{}" } }] }),
  );
  expect((await request("текст")).status).toBe(502);
});
it("обрабатывает лимит провайдера", async () => {
  model.mockResolvedValue(new Response(null, { status: 429 }));
  expect((await request("текст")).status).toBe(429);
});
it("проверяет настройки", async () => {
  vi.stubEnv("LLM_API_KEY", "");
  expect((await request("текст")).status).toBe(503);
  expect(model).not.toHaveBeenCalled();
});

it("скрывает вымышленную цитату, сохраняя задачу", async () => {
  const task = {
    title: "Позвонить",
    assignee: null,
    deadline: null,
    quote: "Позвонить завтра",
  };
  model.mockResolvedValue(
    Response.json({
      choices: [
        {
          message: {
            content: JSON.stringify({
              summary: "Обсудили звонок.",
              tasks: [task],
            }),
          },
        },
      ],
    }),
  );
  expect((await request("Нужно позвонить")).body.tasks).toEqual([
    { ...task, quote: null },
  ]);
});

it("при превышении лимита не обращается к модели", async () => {
  vi.resetModules();
  const route = await import("../src/app/api/summarize/route");
  model.mockImplementation(() =>
    Response.json({
      choices: [{ message: { content: '{"summary":"Разговор","tasks":[]}' } }],
    }),
  );
  const call = () =>
    route.POST(
      new Request("http://localhost/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: "Текст" }),
      }),
    );
  for (let i = 0; i < 20; i++) expect((await call()).status).toBe(200);
  const blocked = await call();
  expect(blocked.status).toBe(429);
  expect(Number(blocked.headers.get("Retry-After"))).toBeGreaterThan(0);
  expect(model).toHaveBeenCalledTimes(20);
});
