---
paths:
  - "src/lib/**"
  - "src/types.ts"
  - "src/pages/**"
---

# Данные

Всё в LocalStorage, ключи: `sewcraft.measurements`, `sewcraft.projects`, `sewcraft.equipment`, `sewcraft.fabrics`.

- Лимит браузера около 5 МБ. Фото сжимаются (`imageToDataUrl`), PDF-выкройки ограничены 1,5 МБ (`MAX_PATTERN_BYTES`).
- Крупные неизменяемые файлы (мануал машинки) кладите в `public/` и ссылайтесь по пути, не в LocalStorage. `StoredFile.data` подходит и для data URL, и для пути.
- Карточка Brother A150 подставляется один раз при загрузке (`data.ts`, флаг `sewcraft.seed.a150.v2`). Чтобы подставить новую версию, поднимите версию флага.
- При смене формы данных старые записи пользователя должны продолжать работать: отсутствующие поля обрабатывайте (пример: старые категории оборудования показываются как «Другое»). См. skill `/data-migration`.
