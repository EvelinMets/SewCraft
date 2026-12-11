# Основа приложения и главная: дизайн

Статус: утверждено (ретроспективно)

## Подход
React 19 + TypeScript + Vite + Tailwind CSS v4 + react-router-dom. Одностраничное приложение с маршрутами `/`, `/measurements`, `/projects`, `/equipment`, `/fabrics` внутри общего `Layout`.

## Данные
- Хранилище: LocalStorage через `useLocalStorage` (`lib/storage.ts`), с ошибкой при переполнении (лимит ~5 МБ).
- Хуки данных: `useMeasurements`, `useProjects`, `useEquipment`, `useFabrics` в `lib/data.ts`.
- Ключи: `sewcraft.measurements`, `sewcraft.projects`, `sewcraft.equipment`, `sewcraft.fabrics`.

## Интерфейс
- `Layout`: липкая шапка (белая, с размытием), навигация-«таблетки», контент `max-w-6xl`.
- Общие компоненты в `components/ui.tsx`: Button, Card, Modal, Field, Input, Select, Textarea, PageHeader, Empty, ErrorBanner.
- Дизайн по fancysmth.com: белый фон, кремовые вложенные блоки (`bg-cream`), карточки `rounded-2xl`, шрифт Manrope. Цвета через `@theme` в `index.css`.

## Отличия от PROJECT_SPEC.md
- Палитра: вместо исходных hex используются токены `@theme` (cream, sand, accent, ink, muted, line, rose).
- Хранение: выбран LocalStorage, фото и файлы кодируются в data URL.

## Риски
- Лимит LocalStorage: фото сжимаются (`imageToDataUrl`), выкройки ограничены 1,5 МБ.

## Проверка
- Открыть каждый маршрут, проверить подсветку навигации и счётчики на главной.
