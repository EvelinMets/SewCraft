# Технологии и команды

React 19 + TypeScript + Vite + Tailwind CSS v4 + react-router-dom + pdfjs-dist.

- `npm run dev` — dev-сервер (http://127.0.0.1:5173)
- `npm run build` — `tsc -b` + `vite build`
- Тестов и линтера нет. Перед тем как сказать «готово», запускайте `npx tsc -b` и смотрите результат в браузере (skill `/check`).
- На macOS `sed -i` требует аргумент `-i ''`.

## Проверка в браузере
Без Playwright: headless Chrome через CDP (`--remote-debugging-port`). Режим `--virtual-time-budget` не дожидается воркера pdf.js, ждите реальным временем.

## pdf.js
Подключена *legacy*-сборка (`pdfjs-dist/legacy/build/...`) ради совместимости с Safari. Не меняйте на обычную. Закрывайте загрузку через `task.destroy()`, а не `doc.destroy()`.
