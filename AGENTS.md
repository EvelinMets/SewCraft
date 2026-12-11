# SewCraft — инструкции для агентов

Личное швейное приложение для одного пользователя: мерки, проекты, оборудование, справочник тканей. Без сервера и авторизации, все данные хранятся в браузере. Интерфейс и тексты — на русском. Исходное ТЗ: `PROJECT_SPEC.md`.

## Стек и команды

React 19 + TypeScript + Vite + Tailwind CSS v4 + react-router-dom + pdfjs-dist.

- `npm run dev` — dev-сервер (http://127.0.0.1:5173)
- `npm run build` — `tsc -b` + `vite build`
- Тестов и линтера нет. Перед тем как сказать «готово», запускайте `npx tsc -b` и смотрите результат в браузере.

## Структура

```
src/
  main.tsx              роутинг (BrowserRouter): /, /measurements, /projects, /equipment, /fabrics
  types.ts              все типы данных
  index.css             Tailwind v4: тема задаётся через @theme (цвета cream/sand/accent/ink/muted/line/rose)
  lib/
    storage.ts          useLocalStorage (+ ошибка переполнения), uid, now, fmtDate
    data.ts             хуки useMeasurements/useProjects/useEquipment/useFabrics + заготовка Brother A150
    files.ts            сжатие фото, StoredFile, скачивание
    seedFabrics.ts      предзаполненный справочник тканей
  components/
    ui.tsx              Button, Card, Modal, Field, Input, Select, Textarea, PageHeader, Empty
    BodyFigures.tsx     силуэты + линии мерок; silhouettes.ts — пути из dols.svg
    ManualViewer.tsx    просмотр PDF-руководства с поиском (pdf.js)
    PhotoCarousel.tsx, FileDrop.tsx, Layout.tsx
  pages/                Dashboard, Measurements, Projects, Equipment, Fabrics
public/equipment/       фото машинки и мануал (раздаются как статика)
```

## Данные

Всё в LocalStorage, ключи: `sewcraft.measurements`, `sewcraft.projects`, `sewcraft.equipment`, `sewcraft.fabrics`.

- Лимит браузера около 5 МБ. Фото сжимаются (`imageToDataUrl`), PDF-выкройки ограничены 1,5 МБ (`MAX_PATTERN_BYTES`).
- Крупные неизменяемые файлы (мануал машинки) кладите в `public/` и ссылайтесь по пути, не в LocalStorage. `StoredFile.data` подходит и для data URL, и для пути.
- Карточка Brother A150 подставляется один раз при загрузке (`data.ts`, флаг `sewcraft.seed.a150.v2`). Чтобы подставить новую версию, поднимите версию флага.
- Если меняете форму данных, учитывайте уже сохранённые записи у пользователя: поля, которых нет в старых данных, должны обрабатываться (пример: старые категории оборудования показываются как «Другое»).

## Дизайн

Ориентир — fancysmth.com: белый фон страницы, бежево-кремовые вложенные блоки, закруглённые карточки (`rounded-2xl`) с мягкими тенями, крупные жирные заголовки без засечек (Manrope), много воздуха. Используйте токены из `@theme`, не хардкодьте цвета. Карточки белые, вложенные блоки внутри них — `bg-cream`.

## Особенности

- **Силуэты мерок** (`BodyFigures.tsx`): координаты линий (`Y`, `FRONT`, `SIDE`) подобраны под рисунок из `silhouettes.ts` в системе 490×589. При замене силуэтов их нужно перекалибровать по скриншоту.
- **pdf.js**: подключена *legacy*-сборка (`pdfjs-dist/legacy/build/...`) ради совместимости с Safari. Не меняйте на обычную. Закрывайте загрузку через `task.destroy()`, а не `doc.destroy()`.
- **Проверка в браузере без Playwright**: headless Chrome через CDP (`--remote-debugging-port`). Режим `--virtual-time-budget` не дожидается воркера pdf.js, ждите реальным временем.
- На macOS `sed -i` требует аргумент `-i ''`.

## Правила работы

- Статуса у проектов нет (убран намеренно). Категорий оборудования две: «Швейная машинка» и «Лапка».
- Не выкладывайте в публичный репозиторий больше, чем нужно: в `public/equipment/` лежит мануал Brother.
- Изменения коммитятся и пушатся в `main` автоматически Stop-хуком (`.claude/settings.json`) в конце каждого ответа. Сообщение коммита: `Auto: <дата время>`. Вручную коммитить не нужно, но осмысленное сообщение для крупной правки можно дать самому. Репозиторий: https://github.com/EvelinMets/SewCraft.
