import type { PortfolioProject } from "./githubParser";

export type ProjectGlyph =
  | "flame"
  | "utensils"
  | "sparkles"
  | "graduation"
  | "cloud"
  | "bag"
  | "globe"
  | "snowflake"
  | "activity"
  | "file"
  | "terminal"
  | "chart"
  | "cpu"
  | "layers"
  | "smartphone"
  | "code";

export interface ProjectIconBadge {
  glyph: ProjectGlyph;
  background: string;
}

export interface ProjectCaseMeta {
  cover?: string;
  icon?: string;
  badge?: ProjectIconBadge;
  highlightsEn?: string[];
  highlightsRu?: string[];
}

const LOCAL_COVERS: Record<string, ProjectCaseMeta> = {
  "firewatch-ai": {
    cover: "/projects/firewatch-ai.jpg",
    icon: "/projects/icons/firewatch-ai.png",
    badge: {
      glyph: "flame",
      background: "linear-gradient(135deg, #111827 0%, #EA580C 100%)",
    },
    highlightsEn: [
      "Native SwiftUI + MapKit interface covering live public cameras across Kazakhstan",
      "Low-latency HLS streaming via AVPlayer with automatic stream health probing",
      "Optional Python FastAPI + YOLOv8 pipeline for real-time fire and smoke detection",
    ],
    highlightsRu: [
      "Нативный интерфейс на SwiftUI + MapKit с живыми камерами по городам Казахстана",
      "Плавный HLS-стриминг через AVPlayer с автоматической проверкой доступности потоков",
      "Опциональный бэкенд на Python FastAPI + YOLOv8 для детекции огня и дыма в реальном времени",
    ],
  },
  kitchenapp: {
    cover: "/projects/kitchenapp.jpg",
    icon: "/projects/icons/kitchenapp.png",
    badge: {
      glyph: "utensils",
      background: "linear-gradient(135deg, #291B0E 0%, #EA580C 100%)",
    },
    highlightsEn: [
      "Clean MVVM architecture in SwiftUI with reactive Combine state flows",
      "Offline-first Core Data persistence for saved recipes and collections",
      "Real-time community comments and sync powered by Firebase Realtime Database",
    ],
    highlightsRu: [
      "Чистая архитектура MVVM на SwiftUI с реактивным потоком данных Combine",
      "Офлайн-избранное и локальное хранение рецептов в Core Data",
      "Живые обсуждения блюд и синхронизация через Firebase Realtime Database",
    ],
  },
  multiversewiki: {
    cover: "/projects/multiversewiki.jpg",
    icon: "/projects/icons/multiversewiki.png",
    badge: {
      glyph: "sparkles",
      background: "linear-gradient(135deg, #061A2B 0%, #10B981 100%)",
    },
    highlightsEn: [
      "Native iOS explorer with async/await API client and instant character filtering",
      "Core Data local cache so browsed characters and favorites stay available offline",
      "Unit-tested ViewModels and modular SwiftUI design system",
    ],
    highlightsRu: [
      "Нативный iOS-справочник с асинхронным API-клиентом и мгновенным поиском персонажей",
      "Локальный кэш в Core Data для работы избранного без интернета",
      "Покрытые юнит-тестами ViewModel и аккуратные SwiftUI-компоненты",
    ],
  },
  smartcampus: {
    cover: "/projects/smartcampus.jpg",
    icon: "/projects/icons/smartcampus.png",
    badge: {
      glyph: "graduation",
      background: "linear-gradient(135deg, #172554 0%, #3B82F6 100%)",
    },
    highlightsEn: [
      "Modular campus utility suite built for Astana IT University students",
      "Clean role-based access and structured schedule/facility workflows",
      "Fast responsive layout engineered for daily academic use",
    ],
    highlightsRu: [
      "Модульное приложение для навигации и сервисов кампуса Astana IT University",
      "Ролевая модель доступа и удобная работа с расписанием и аудиториями",
      "Быстрый и понятный интерфейс для ежедневного использования студентами",
    ],
  },
  weatherapp_aitu: {
    cover: "/projects/weatherapp_aitu.jpg",
    icon: "/projects/icons/weatherapp_aitu.png",
    badge: {
      glyph: "cloud",
      background: "linear-gradient(135deg, #0284C7 0%, #1D4ED8 100%)",
    },
    highlightsEn: [
      "Native SwiftUI weather app with 7-day forecast, WMO weather icons, and km/h–mph toggle",
      "Offline snapshot caching so the last forecast loads instantly without network",
      "Verified with Swift Testing suite running on iOS Simulator",
    ],
    highlightsRu: [
      "Нативное iOS-приложение погоды на SwiftUI: прогноз на 7 дней, WMO-иконки и переключение единиц",
      "Кэширование последнего снимка погоды для мгновенного запуска офлайн",
      "Проверено тестами Swift Testing в симуляторе iOS",
    ],
  },
  alizhmarket: {
    cover: "/projects/alizhmarket.jpg",
    badge: {
      glyph: "bag",
      background: "linear-gradient(135deg, #065F46 0%, #10B981 100%)",
    },
    highlightsEn: [
      "Full-stack marketplace connecting local farmers directly with buyers",
      "Vendor dashboard, product catalog management, shopping cart, and order workflow",
      "RESTful backend on Node.js + Express with structured MongoDB models",
    ],
    highlightsRu: [
      "Full-stack маркетплейс «от фермера к покупателю» с личными кабинетами продавцов",
      "Каталог товаров, корзина, оформление и отслеживание заказов",
      "REST API бэкенд на Node.js + Express и структурированные модели MongoDB",
    ],
  },
  "city-dashboard": {
    cover: "/projects/city-dashboard.jpg",
    badge: {
      glyph: "globe",
      background: "linear-gradient(135deg, #1E3A8A 0%, #0EA5E9 100%)",
    },
    highlightsEn: [
      "Live city explorer combining weather, currency, news, and interactive Leaflet/OSM map",
      "Parallel Promise.allSettled loading with zero-config OpenStreetMap fallback",
      "XSS-safe DOM rendering and Node.js automated test suite",
    ],
    highlightsRu: [
      "Живой дашборд любого города: погода, курсы валют, новости и интерактивная карта Leaflet/OSM",
      "Параллельная загрузка API через Promise.allSettled с zero-config фолбэком на OpenStreetMap",
      "Безопасный рендер DOM без XSS и автотесты на Node.js",
    ],
  },
  alisnow: {
    badge: {
      glyph: "snowflake",
      background: "linear-gradient(135deg, #0C4A6E 0%, #38BDF8 100%)",
    },
    highlightsEn: [
      "macOS 14+ menu-bar app: desktop weather overlay rendered with Metal and SwiftUI",
      "7 GPU-accelerated modes with snow physics on windows and folders",
      "Cursor carving, Reading Focus mode and a seasonal Santa's snowplow",
    ],
    highlightsRu: [
      "Приложение в строке меню macOS 14+: погодный оверлей на рабочем столе на Metal и SwiftUI",
      "7 режимов с ускорением на GPU и физикой снега на окнах и папках",
      "«Расчистка» снега курсором, режим фокуса для чтения и сезонный снегоуборщик Санты",
    ],
  },
};

const REMOTE_SHOWCASE_META: Record<string, ProjectCaseMeta> = {
  "bmi-calculator-node": {
    badge: {
      glyph: "activity",
      background: "linear-gradient(135deg, #9F1239 0%, #F97316 100%)",
    },
    highlightsEn: [
      "Express web app computing BMI metrics with instant category classification",
      "Clean server-side validation and responsive minimalist interface",
    ],
    highlightsRu: [
      "Веб-приложение на Node.js + Express для расчёта индекса массы тела и категорий",
      "Серверная валидация ввода и аккуратный адаптивный интерфейс",
    ],
  },
  "crud-blog-api": {
    badge: {
      glyph: "file",
      background: "linear-gradient(135deg, #1E293B 0%, #4F46E5 100%)",
    },
    highlightsEn: [
      "Full CRUD REST API built with Node.js, Express, and MongoDB",
      "Structured controllers, schema validation, and clean error handling",
    ],
    highlightsRu: [
      "Полноценный CRUD REST API на Node.js, Express и MongoDB",
      "Структурированные контроллеры, валидация схем и обработка ошибок",
    ],
  },
  "swift-coursework": {
    badge: {
      glyph: "terminal",
      background: "linear-gradient(135deg, #C2410C 0%, #FB923C 100%)",
    },
    highlightsEn: [
      "Collection of Swift algorithms, value-type modeling, and iOS foundations",
      "Protocol-oriented design patterns and clean unit-tested exercises",
    ],
    highlightsRu: [
      "Подборка практических задач и алгоритмов на Swift и основах iOS",
      "Протокольно-ориентированный подход и чистая архитектура кода",
    ],
  },
  "numerical-methods-python": {
    badge: {
      glyph: "chart",
      background: "linear-gradient(135deg, #0F172A 0%, #2563EB 100%)",
    },
    highlightsEn: [
      "Numerical analysis algorithms in Python for root finding, interpolation, and integration",
      "Clear mathematical implementations with reproducible verification scripts",
    ],
    highlightsRu: [
      "Реализация численных методов на Python: поиск корней, интерполяция и интегрирование",
      "Наглядные математические алгоритмы и воспроизводимые расчёты",
    ],
  },
};

export function getProjectMedia(repoName: string): ProjectCaseMeta | null {
  const key = repoName.toLowerCase();
  if (LOCAL_COVERS[key]) return LOCAL_COVERS[key];
  if (REMOTE_SHOWCASE_META[key]) {
    return {
      ...REMOTE_SHOWCASE_META[key],
      cover: `https://raw.githubusercontent.com/Alizhan-T/${encodeURIComponent(repoName)}/main/assets/showcase.jpg`,
    };
  }
  return null;
}

export function getFallbackBadge(category: PortfolioProject["category"]): ProjectIconBadge {
  switch (category) {
    case "AI & Vision":
      return {
        glyph: "cpu",
        background: "linear-gradient(135deg, #111827 0%, #EA580C 100%)",
      };
    case "Web3 & Blockchain":
      return {
        glyph: "layers",
        background: "linear-gradient(135deg, #312E81 0%, #7C3AED 100%)",
      };
    case "Mobile (iOS / Flutter)":
      return {
        glyph: "smartphone",
        background: "linear-gradient(135deg, #0C4A6E 0%, #0284C7 100%)",
      };
    default:
      return {
        glyph: "code",
        background: "linear-gradient(135deg, #0F172A 0%, #0052A5 100%)",
      };
  }
}
