import type { ProjectDiscipline } from "./githubParser";

export type ProjectGlyph =
  | "orbit"
  | "flame"
  | "snowflake"
  | "radar"
  | "utensils"
  | "sparkles"
  | "graduation"
  | "cloud"
  | "bag"
  | "globe"
  | "activity"
  | "file"
  | "terminal"
  | "chart"
  | "cpu"
  | "smartphone"
  | "code";

export interface ProjectCaseMeta {
  cover?: string;
  coverLight?: string;
  coverDark?: string;
  icon?: string;
  platformEn?: string;
  platformRu?: string;
  year?: string;
  glyph: ProjectGlyph;
  accentBg: string;
  problemEn?: string;
  problemRu?: string;
  highlightsEn: string[];
  highlightsRu: string[];
}

const PROJECT_MEDIA: Record<string, ProjectCaseMeta> = {
  "mind-os": {
    coverLight: "/projects/mind-os-light.jpg",
    coverDark: "/projects/mind-os-dark.jpg",
    icon: "/projects/icons/mind-os.png",
    platformEn: "macOS · Win · Linux · Web",
    platformRu: "macOS · Win · Linux · Web",
    year: "2026",
    glyph: "orbit",
    accentBg: "linear-gradient(135deg, #1E293B 0%, #2563EB 100%)",
    problemEn:
      "Juggling multiple active projects in plain notes makes it hard to spot what is stalled, what has no clear next step, and how ideas connect — without locking data inside a proprietary cloud.",
    problemRu:
      "Когда ведёшь сразу несколько проектов в заметках, сложно с одного взгляда понять, что в работе, что зависло и где потерялся следующий шаг — не привязываясь к закрытому облаку.",
    highlightsEn: [
      "Orbital project map encoding live status (Active, Idea, Paused, Done), recency brightness, 7-day stall rings, and missing-next-step markers",
      "100% local-first plain .md files compatible with Obsidian vaults, wikilinks ([[Note]]), backlinks, and safe conflict-free GitHub Sync",
      "Cross-platform desktop app (Electron) and instant browser web app with Split / Graph / Editor views, Command Palette (⌘K), and EN/RU localization",
    ],
    highlightsRu: [
      "Орбитальный граф проектов: орбита отражает статус (В работе, Идея, Пауза, Готово), яркость — свежесть правок, а янтарное кольцо подсвечивает зависшие задачи",
      "Полностью local-first обычные .md файлы: совместимость с Obsidian, вики-ссылки ([[Note]]), обратные ссылки и безопасная GitHub-синхронизация без перезаписи конфликтов",
      "Кроссплатформенный десктоп (Electron) и мгновенная веб-версия с режимами Graph / Split / Editor, палитрой команд (⌘K) и языками RU/EN",
    ],
  },
  "firewatch-ai": {
    cover: "/projects/firewatch-ai.jpg",
    icon: "/projects/icons/firewatch-ai.png",
    platformEn: "iOS 17+ · FastAPI · YOLOv8",
    platformRu: "iOS 17+ · FastAPI · YOLOv8",
    year: "2026",
    glyph: "flame",
    accentBg: "linear-gradient(135deg, #1C1917 0%, #EA580C 100%)",
    problemEn:
      "Monitoring public video feeds across Kazakhstan for early fire and smoke signals requires low-latency mobile playback paired with reliable vision inference.",
    problemRu:
      "Мониторинг открытых камер по Казахстану для раннего обнаружения огня и дыма требует быстрого мобильного плеера и стабильного пайплайна компьютерного зрения.",
    highlightsEn: [
      "Native SwiftUI + MapKit interface indexing live public cameras across cities in Kazakhstan",
      "Low-latency HLS video playback via AVPlayer with automated stream availability probing",
      "Optional on-device Core ML and containerized Python FastAPI + YOLOv8n inference backend for real-time fire/smoke alerts",
    ],
    highlightsRu: [
      "Нативный интерфейс на SwiftUI + MapKit с интерактивной картой живых камер по городам Казахстана",
      "Низколатентный HLS-стриминг через AVPlayer с автоматической проверкой доступности видеопотоков",
      "Опциональный Core ML на устройстве и Docker-бэкенд на FastAPI + YOLOv8n для детекции огня и дыма в реальном времени",
    ],
  },
  alisnow: {
    cover: "/projects/alisnow.jpg",
    icon: "/projects/icons/alisnow.png",
    platformEn: "macOS 14+ · Metal GPU",
    platformRu: "macOS 14+ · Metal GPU",
    year: "2026",
    glyph: "snowflake",
    accentBg: "linear-gradient(135deg, #0F172A 0%, #0284C7 100%)",
    problemEn:
      "Desktop ambiance tools often burn CPU and interfere with real work. AliSnow delivers crisp 60–120fps native weather physics on Metal with zero workflow obstruction.",
    problemRu:
      "Большинство эффектов рабочего стола сильно грузят CPU и мешают работе. AliSnow использует Metal GPU для плавной физики погоды без влияния на рабочий процесс.",
    highlightsEn: [
      "Native macOS 14+ menu-bar application powered by Metal shaders and SwiftUI across 7 GPU-accelerated weather modes",
      "Real-time snow accumulation physics interacting with macOS windows, desktop icons, and folders",
      "Interactive cursor carving, Reading Focus mode that keeps active windows crystal clear, and seasonal snowplow mode",
    ],
    highlightsRu: [
      "Нативное менюбар-приложение под macOS 14+ на Metal-шейдерах и SwiftUI с 7 режимами погоды на GPU",
      "Реалистичная физика накопления снега на границах окон macOS и папках рабочего стола",
      "Интерактивная «расчистка» снега курсором, режим Reading Focus для чистой работы с текстом и сезонный снегоуборщик",
    ],
  },
  crawler: {
    cover: "/projects/crawler.svg",
    platformEn: "macOS · Python · FastAPI",
    platformRu: "macOS · Python · FastAPI",
    year: "2026",
    glyph: "radar",
    accentBg: "linear-gradient(135deg, #090D16 0%, #2563EB 100%)",
    problemEn:
      "Technical research is fragmented across languages and silos (GitHub, arXiv, Qiita, Habr, Reddit, Bilibili). Arachnid unifies multilingual discovery into one live visual graph.",
    problemRu:
      "Технический ресёрч разбросан по разным языкам и площадкам (GitHub, arXiv, Qiita, Habr, Reddit, Bilibili). Arachnid собирает многоязычный поиск в единый живой граф знаний.",
    highlightsEn: [
      "Async Python FastAPI + WebSocket engine expanding queries across 10 languages and 12+ open-web sources (plus 70+ SearXNG engines) in Zero-Key mode",
      "2-wave multi-hop Deep Research with live clause extraction, cross-lingual translation (EN/RU), and citation-grounded /api/ask follow-up Q&A",
      "Native macOS SwiftUI + AppKit split cyber-terminal paired with a click-through 60–120fps wireframe IK spider overlay",
    ],
    highlightsRu: [
      "Асинхронный движок на Python FastAPI + WebSockets: расширение запросов на 10 языков и 12+ источников (плюс 70+ движков SearXNG) без обязательных API-ключей",
      "Двухволновой Deep Research с извлечением ключевых фрагментов, переводом на RU/EN и ответами /api/ask со ссылками на источники",
      "Нативный macOS-клиент на SwiftUI + AppKit со split-терминалом, графом знаний и клик-сквозным 120fps IK-оверлеем",
    ],
  },
  kitchenapp: {
    cover: "/projects/kitchenapp.jpg",
    icon: "/projects/icons/kitchenapp.png",
    platformEn: "iOS · SwiftUI · Firebase",
    platformRu: "iOS · SwiftUI · Firebase",
    year: "2025",
    glyph: "utensils",
    accentBg: "linear-gradient(135deg, #291B0E 0%, #D97706 100%)",
    highlightsEn: [
      "Clean MVVM architecture in SwiftUI with Combine state bindings and Kingfisher image caching",
      "Offline-first Core Data persistence so saved recipes stay accessible without network",
      "Firebase Auth and Realtime Database reviews covered by XCTest unit tests",
    ],
    highlightsRu: [
      "Чистая архитектура MVVM на SwiftUI с реактивными потоками Combine и кэшированием изображений Kingfisher",
      "Офлайн-хранилище Core Data для сохранённых рецептов и избранного",
      "Firebase Auth, живые отзывы в Realtime Database и модульные тесты XCTest",
    ],
  },
  smartcampus: {
    cover: "/projects/smartcampus.jpg",
    icon: "/projects/icons/smartcampus.png",
    platformEn: "iOS · macOS CLI · Swift",
    platformRu: "iOS · macOS CLI · Swift",
    year: "2025",
    glyph: "graduation",
    accentBg: "linear-gradient(135deg, #172554 0%, #2563EB 100%)",
    highlightsEn: [
      "Polymorphic RBAC access-control domain model in Swift with explicit revocation semantics",
      "Dual interface: native SwiftUI iOS client and macOS command-line administrative tool",
      "Verified with a full Swift Testing automated suite",
    ],
    highlightsRu: [
      "Полиморфная ролевая модель доступа (RBAC) на Swift с явным отзывом прав",
      "Два интерфейса: нативное iOS-приложение на SwiftUI и консольный CLI-инструмент для macOS",
      "Покрыто автоматическими тестами на базе Swift Testing",
    ],
  },
  multiversewiki: {
    cover: "/projects/multiversewiki.jpg",
    icon: "/projects/icons/multiversewiki.png",
    platformEn: "iOS · SwiftUI · Core Data",
    platformRu: "iOS · SwiftUI · Core Data",
    year: "2025",
    glyph: "sparkles",
    accentBg: "linear-gradient(135deg, #064E3B 0%, #10B981 100%)",
    highlightsEn: [
      "Native iOS explorer built with async/await networking, MVVM, and instant search filtering",
      "Full Core Data offline CRUD caching paired with Firebase Authentication",
      "Unit-tested ViewModels with XCTest",
    ],
    highlightsRu: [
      "Нативный iOS-справочник на async/await, MVVM и мгновенной фильтрации персонажей",
      "Полноценный офлайн CRUD в Core Data и авторизация через Firebase Auth",
      "ViewModel покрыты юнит-тестами XCTest",
    ],
  },
  weatherapp_aitu: {
    cover: "/projects/weatherapp_aitu.jpg",
    icon: "/projects/icons/weatherapp_aitu.png",
    platformEn: "iOS · SwiftUI · Open-Meteo",
    platformRu: "iOS · SwiftUI · Open-Meteo",
    year: "2025",
    glyph: "cloud",
    accentBg: "linear-gradient(135deg, #0369A1 0%, #2563EB 100%)",
    highlightsEn: [
      "7-day WMO weather forecasts with °C/°F switching and instant offline snapshot restore",
      "Clean async MVVM networking layer verified via Swift Testing on iOS Simulator",
    ],
    highlightsRu: [
      "Прогноз погоды на 7 дней по WMO с переключением °C/°F и мгновенным офлайн-кэшем",
      "Асинхронный сетевой слой на MVVM с тестами Swift Testing в симуляторе iOS",
    ],
  },
  alizhmarket: {
    cover: "/projects/alizhmarket.jpg",
    platformEn: "Node.js · Express · MongoDB",
    platformRu: "Node.js · Express · MongoDB",
    year: "2025",
    glyph: "bag",
    accentBg: "linear-gradient(135deg, #065F46 0%, #059669 100%)",
    highlightsEn: [
      "Full-stack farmer-to-buyer marketplace with JWT role-based auth (buyer/seller)",
      "Product inventory CRUD, shopping cart, and order workflow on Express + Mongoose",
    ],
    highlightsRu: [
      "Full-stack маркетплейс с ролевой JWT-авторизацией для продавцов и покупателей",
      "CRUD каталога, корзина и цикл оформления заказов на Express + MongoDB",
    ],
  },
  "city-dashboard": {
    cover: "/projects/city-dashboard.jpg",
    platformEn: "Node.js · Leaflet · REST",
    platformRu: "Node.js · Leaflet · REST",
    year: "2025",
    glyph: "globe",
    accentBg: "linear-gradient(135deg, #1E3A8A 0%, #0EA5E9 100%)",
    highlightsEn: [
      "Combines 2GIS & Nominatim geocoding, Leaflet maps, Wikipedia summaries, and live exchange rates",
      "Parallel Promise.allSettled loading with XSS-safe rendering and automated Node tests",
    ],
    highlightsRu: [
      "Объединяет геокодинг (2GIS + Nominatim), карты Leaflet, сводки Википедии и курсы валют",
      "Параллельная загрузка API через Promise.allSettled, XSS-безопасный рендер и автотесты",
    ],
  },
  "numerical-methods-python": {
    platformEn: "Python · NumPy · SciPy",
    platformRu: "Python · NumPy · SciPy",
    year: "2025",
    glyph: "chart",
    accentBg: "linear-gradient(135deg, #1E293B 0%, #2563EB 100%)",
    highlightsEn: [
      "Curve fitting, interpolation, numerical differentiation/integration, and RK4 ODE solvers",
      "Reproducible SIR epidemic modeling and publication-quality Matplotlib charts",
    ],
    highlightsRu: [
      "Аппроксимация, интерполяция, численное дифференцирование/интегрирование и решатели ОДУ RK4",
      "Моделирование эпидемии SIR и графики на NumPy, SciPy и Matplotlib",
    ],
  },
  "crud-blog-api": {
    platformEn: "Node.js · Express 5 · MongoDB",
    platformRu: "Node.js · Express 5 · MongoDB",
    year: "2025",
    glyph: "file",
    accentBg: "linear-gradient(135deg, #1E293B 0%, #4F46E5 100%)",
    highlightsEn: [
      "Hardened RESTful CRUD API on Express 5 + Mongoose 9 with ReDoS-safe search and XSS protection",
      "Automated verification suite using native node:test",
    ],
    highlightsRu: [
      "Защищённый REST API блога на Express 5 + Mongoose 9: поиск без ReDoS и защита от XSS",
      "Покрыто тестами на встроенном node:test",
    ],
  },
  "swift-coursework": {
    platformEn: "Swift · macOS CLI",
    platformRu: "Swift · macOS CLI",
    year: "2025",
    glyph: "terminal",
    accentBg: "linear-gradient(135deg, #9A3412 0%, #EA580C 100%)",
    highlightsEn: [
      "Three interactive Swift CLI tools (Student Management, Task Tracker, Contact Manager)",
      "Strict input validation, value-type modeling, and end-to-end tests",
    ],
    highlightsRu: [
      "Три интерактивных консольных приложения на Swift со строгой валидацией и E2E-тестами",
      "Чистая объектная и протокольно-ориентированная архитектура",
    ],
  },
  "bmi-calculator-node": {
    platformEn: "Node.js · Express 5",
    platformRu: "Node.js · Express 5",
    year: "2025",
    glyph: "activity",
    accentBg: "linear-gradient(135deg, #881337 0%, #E11D48 100%)",
    highlightsEn: [
      "WHO-standard BMI calculator and validated JSON REST API with unit tests",
    ],
    highlightsRu: [
      "Калькулятор ИМТ по стандарту ВОЗ и валидируемый JSON REST API на Express 5",
    ],
  },
};

export function getProjectMedia(repoName: string): ProjectCaseMeta | null {
  return PROJECT_MEDIA[repoName.toLowerCase()] ?? null;
}

export function resolveProjectCover(
  media: ProjectCaseMeta | null,
  theme: "light" | "dark",
): string | null {
  if (!media) return null;
  if (theme === "dark" && media.coverDark) return media.coverDark;
  if (theme === "light" && media.coverLight) return media.coverLight;
  return media.cover ?? media.coverDark ?? media.coverLight ?? null;
}

export function getFallbackMeta(category: ProjectDiscipline): {
  glyph: ProjectGlyph;
  accentBg: string;
} {
  switch (category) {
    case "Apple & Native":
      return {
        glyph: "smartphone",
        accentBg: "linear-gradient(135deg, #0F172A 0%, #0284C7 100%)",
      };
    case "AI & Systems":
      return {
        glyph: "cpu",
        accentBg: "linear-gradient(135deg, #1E293B 0%, #2563EB 100%)",
      };
    default:
      return {
        glyph: "code",
        accentBg: "linear-gradient(135deg, #18181B 0%, #3F3F46 100%)",
      };
  }
}
