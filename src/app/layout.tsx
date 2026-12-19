import "@fontsource-variable/manrope";
import "../style.css";
export const metadata = { title: "Итоги — резюме и задачи встречи" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
