"use client";
import { useRef, useState } from "react";
import {
  AudioLines,
  CircleHelp,
  FileText,
  Sparkles,
  Paperclip,
  Trash2,
  LockKeyhole,
  LoaderCircle,
  X,
  RotateCw,
  FileInput,
} from "lucide-react";
import { limit, output, type Result } from "../schema";
import { Paper, Plane } from "../Art";

import { Report } from "../Report";
const example =
  "Договорились выпустить первую версию в пятницу. Аня подготовит макет, Борис проверит форму.";
export default function Page() {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [invalid, setInvalid] = useState(false);
  const [result, setResult] = useState<Result>();
  const help = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const [fileError, setFileError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [reading, setReading] = useState(false);
  async function load(files: FileList | null) {
    if (busy || reading || !files?.length) return;
    const file = files[0];
    if (files.length !== 1 || !/[.](txt|md)$/i.test(file.name))
      return setFileError("Выберите один файл .txt или .md");
    if (file.size > limit * 4)
      return setFileError("В файле должно быть до 30 000 символов");
    setReading(true);
    try {
      const content = new TextDecoder("utf-8", { fatal: true })
        .decode(await file.arrayBuffer())
        .replace(/\r\n?/g, "\n");
      if (!content.trim()) return setFileError("В файле нет текста");
      if (content.length > limit)
        return setFileError("В файле больше 30 000 символов");
      if (content.includes("\0")) throw Error();
      if (
        text.trim() &&
        text !== content &&
        !window.confirm("Заменить текущий текст и сбросить итоги?")
      )
        return;
      change(content);
    } catch {
      setFileError("Не удалось прочитать файл. Сохраните его в UTF-8.");
    } finally {
      setReading(false);
    }
  }
  function change(value: string) {
    setFileError("");
    setText(value);
    setInvalid(false);
    setError("");
    setResult(undefined);
  }
  async function run() {
    if (busy || reading) return;
    if (!text.trim() || text.length > limit) {
      setInvalid(true);
      field.current?.focus();
      return;
    }
    if (window.matchMedia?.("(max-width: 900px)").matches)
      panel.current?.scrollIntoView({ block: "nearest" });
    setBusy(true);
    setError("");
    setResult(undefined);
    try {
      const response = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
        signal: AbortSignal.timeout(55000),
      });
      const data = await response.json();
      if (!response.ok && typeof data.error === "string") setError(data.error);
      else setResult(output.parse(data));
    } catch {
      setError(
        "Не удалось получить ответ. Проверьте соединение и повторите попытку.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <header>
        <nav>
          <strong>
            <i>
              <AudioLines />
            </i>
            Итоги
          </strong>
          <button onClick={() => help.current?.showModal()}>
            <CircleHelp />
            Как это работает
          </button>
        </nav>
      </header>
      <main>
        <section>
          <h1>
            Итоги <em>встречи</em>
          </h1>
          <p>
            Вставьте текст встречи, чтобы получить краткое резюме и список
            задач.
          </p>
          <Plane />
        </section>
        <div className="grid items-start gap-[18px] min-[901px]:grid-cols-2 min-[901px]:gap-6">
          <article
            className={dragging ? "drag" : ""}
            onDragOver={(e) => {
              if (e.dataTransfer.types.includes("Files")) {
                e.preventDefault();
                if (!busy) setDragging(true);
              }
            }}
            onDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null))
                setDragging(false);
            }}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              load(e.dataTransfer.files);
            }}
          >
            <div className="bar">
              <h2>
                <FileText />
                Текст встречи
              </h2>
              <button
                disabled={busy || reading}
                onClick={() => {
                  change(text ? "" : example);
                  field.current?.focus();
                }}
              >
                {text ? (
                  <>
                    <Trash2 />
                    Очистить
                  </>
                ) : (
                  <>
                    <FileInput />
                    Вставить пример
                  </>
                )}
              </button>
            </div>
            <textarea
              ref={field}
              aria-label="Текст встречи"
              readOnly={busy || reading}
              aria-invalid={invalid}
              placeholder="Вставьте сюда расшифровку разговора…"
              value={text}
              onChange={(e) => change(e.target.value)}
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === "Enter") run();
              }}
            />
            <input
              type="file"
              hidden
              ref={picker}
              accept=".txt,.md"
              onChange={(e) => {
                load(e.target.files);
                e.target.value = "";
              }}
            />
            {fileError && (
              <p role="alert" className="fileError">
                {fileError}
              </p>
            )}
            <div className="counter">
              {!invalid && (
                <button
                  disabled={busy || reading}
                  title="Выберите или перетащите файл .txt или .md"
                  onClick={() => picker.current?.click()}
                >
                  <Paperclip />
                  Загрузить файл
                </button>
              )}
              {invalid && (
                <span role="alert">
                  {text.trim() ? "Сократите текст" : "Введите текст встречи"}
                </span>
              )}
              <span>{text.length.toLocaleString("ru")} / 30 000</span>
            </div>
            <button
              className="primary"
              disabled={busy || reading}
              onClick={run}
            >
              {busy ? (
                <>
                  <LoaderCircle className="spin" />
                  Обрабатываем…
                </>
              ) : error ? (
                <>
                  <RotateCw />
                  Повторить
                </>
              ) : (
                <>
                  <Sparkles />
                  Подвести итоги
                </>
              )}
            </button>
          </article>
          <article ref={panel} className="out" aria-live="polite">
            <div className="bar">
              <h2>
                <Sparkles />
                Результат
              </h2>
            </div>
            {busy ? (
              <div className="loading" role="status">
                <div className="processing">
                  <AudioLines />
                  Выделяем решения и ищем цитаты…
                </div>
                <b />
                <b />
                <b />
                <b />
              </div>
            ) : error ? (
              <div className="empty" role="alert">
                <h3>Не удалось подвести итоги</h3>
                <p>{error}</p>
              </div>
            ) : result ? (
              <Report data={result} />
            ) : (
              <div className="empty">
                <Paper />
                <h3>Здесь появятся итоги</h3>
                <p>
                  Добавьте текст встречи и нажмите
                  <br />
                  «Подвести итоги»
                </p>
              </div>
            )}
          </article>
        </div>
        <footer>
          <LockKeyhole />
          Приложение не сохраняет текст встреч
        </footer>
      </main>
      <dialog ref={help}>
        <button aria-label="Закрыть" onClick={() => help.current?.close()}>
          <X />
        </button>
        <h2>Как это работает</h2>
        <p>
          Вставьте текст, перетащите файл .txt или .md в поле ввода или
          попробуйте пример. Нажмите «Подвести итоги» или Ctrl + Enter.
        </p>
        <p>
          Сервер передаст текст языковой модели. Не отправляйте конфиденциальные
          данные.
        </p>
        <p>
          Проверьте резюме, исполнителей и сроки. Модель может ошибаться.
          Откройте «Источник», чтобы сверить цитату. Скачайте итоги в Markdown
          до изменения текста или перезагрузки страницы.
        </p>
      </dialog>
    </>
  );
}
