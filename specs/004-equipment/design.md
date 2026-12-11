# Моё оборудование: дизайн

Статус: утверждено (ретроспективно)

## Данные
- `Equipment`: `id`, `name`, `description`, `photo?`, `manual?: StoredFile`, `category: 'machine' | 'foot'`, `notes`, `createdAt`.
- Ключ `sewcraft.equipment`.
- Отличия от PROJECT_SPEC.md: две категории вместо пяти; добавлено поле `manual`.
- Совместимость: `CATEGORIES[i.category] ?? 'Другое'`, иконка по умолчанию 🧷.
- Seed: карточка A150 подставляется один раз через флаг `sewcraft.seed.a150.v2` в `lib/data.ts`. Фото `/equipment/a150.webp` и мануал `/equipment/manual-ru.pdf` лежат в `public/` и подставляются путём (`StoredFile.data`), а не data URL. Чтобы обновить карточку, поднимите версию флага.

## Интерфейс
- `pages/Equipment.tsx`: фильтр-«таблетки», сетка карточек, модалки просмотра и редактирования.
- `components/ManualViewer.tsx`: просмотр PDF через pdf.js (legacy-сборка ради Safari) с поиском. Загрузку закрывать через `task.destroy()`.

## Риски
- Мануал 2,2 МБ в публичном репозитории.
- pdf.js: не менять на обычную сборку.

## Проверка
- Открыть карточку A150, прочитать мануал, найти слово. Добавить свою лапку с фото и отфильтровать.
