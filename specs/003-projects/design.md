# Мои проекты: дизайн

Статус: утверждено (ретроспективно)

## Данные
- `Project` (`types.ts`): `id`, `title`, `description`, `photos: string[]` (data URL), `patterns: StoredFile[]`, `fabricId?`, `notes`, `createdAt`, `updatedAt`.
- Ключ `sewcraft.projects`, список.
- Отличия от PROJECT_SPEC.md: нет `status`; выкройки хранятся как `StoredFile` (имя, тип, размер, данные), а не как пути.
- Старые записи без `status` не ломаются, поле просто не читается.

## Интерфейс
- `pages/Projects.tsx`: сетка карточек, поиск, модалка просмотра (`PhotoCarousel`) и модалка редактирования.
- `FileDrop` для загрузки. Фото сжимаются `imageToDataUrl`. Выкройки ограничены `MAX_PATTERN_BYTES` (1,5 МБ), скачивание через `downloadFile`.

## Риски
- Лимит LocalStorage ~5 МБ: много фото и выкроек быстро его исчерпают.

## Проверка
- Создать проект с фото и выкройкой, найти поиском, скачать выкройку, удалить.
