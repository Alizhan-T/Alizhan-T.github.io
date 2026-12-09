export interface ProjectCaseMeta {
  cover: string;
  highlightsEn?: string[];
  highlightsRu?: string[];
}

const LOCAL_COVERS: Record<string, ProjectCaseMeta> = {
  "firewatch-ai": {
    cover: "/projects/firewatch-ai.jpg",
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
};

const REMOTE_SHOWCASE_REPOS = new Set([
  "bmi-calculator-node",
  "crud-blog-api",
  "swift-coursework",
  "numerical-methods-python",
]);

export function getProjectMedia(repoName: string): ProjectCaseMeta | null {
  const key = repoName.toLowerCase();
  if (LOCAL_COVERS[key]) return LOCAL_COVERS[key];
  if (REMOTE_SHOWCASE_REPOS.has(key)) {
    return {
      cover: `https://raw.githubusercontent.com/Alizhan-T/${encodeURIComponent(repoName)}/main/assets/showcase.jpg`,
    };
  }
  return null;
}
