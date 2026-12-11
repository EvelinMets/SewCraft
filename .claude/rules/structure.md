# Структура проекта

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

Общие UI-компоненты берите из `components/ui.tsx`, не дублируйте.
