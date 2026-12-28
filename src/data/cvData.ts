export interface ExperienceEntry {
  id: string;
  period: string;
  role: string;
  organization: string;
  location: string;
  badge: string;
  summary: string;
  bullets: string[];
  stack: string[];
}

export interface EducationEntry {
  period: string;
  degree: string;
  institution: string;
  location: string;
  details: string[];
}

export interface SkillPillar {
  id: string;
  title: string;
  subtitle: string;
  items: string[];
}

export interface CvLocaleData {
  roleTitle: string;
  availability: string;
  locationShort: string;
  headline: string;
  summary: string;
  profileSpecs: ReadonlyArray<{ label: string; value: string }>;
  experience: ExperienceEntry[];
  education: EducationEntry;
  skillPillars: SkillPillar[];
  languagesSpoken: ReadonlyArray<{ name: string; level: string }>;
}

export const ARCHIVE_LINKS = {
  m5Showroom: "https://alizhan-t.github.io/m5-showroom/",
  m5Repo: "https://github.com/Alizhan-T/m5-showroom",
} as const;

export const CV_DATA: Record<"en" | "ru", CvLocaleData> = {
  en: {
    roleTitle: "iOS, macOS & Full-Stack Software Engineer",
    availability: "Open to iOS, macOS & Full-Stack roles",
    locationShort: "Astana, KZ · UTC+5",
    headline:
      "Building fast native Apple apps, local-first developer tools, and full-stack AI systems that ship.",
    summary:
      "Software Engineering student at Astana IT University focused on craft, performance, and reliable architecture — from GPU-accelerated Metal overlays and SwiftUI apps to offline-first workspaces and Python/FastAPI computer vision pipelines.",
    profileSpecs: [
      { label: "Education", value: "Astana IT University · B.Sc. Software Engineering" },
      { label: "Primary", value: "Swift / SwiftUI · Metal · TypeScript · Python" },
      { label: "Focus", value: "Native Apple Apps · Local-First Tools · AI / CV" },
      { label: "Location", value: "Astana, Kazakhstan · Remote & Relocation open" },
    ],
    experience: [
      {
        id: "jas-crm",
        period: "2025 – Present",
        role: "Full-Stack Engineer · Internal Operations CRM",
        organization: "JAS EDU (Production Internal Platform)",
        location: "Astana, KZ",
        badge: "Production",
        summary:
          "Architected and shipped an internal CRM and KPI monitoring suite used daily by education curators across web and mobile workflows.",
        bullets: [
          "Built end-to-end attendance tracking, class scheduling, curator messaging, and automated ExcelJS + Telegram KPI reporting.",
          "Designed a resilient Node.js / Express proxy backend paired with web and Expo React Native interfaces to cut manual reporting friction.",
          "Owned deployment, operational reliability, and iterative workflow improvements directly with non-technical staff.",
        ],
        stack: ["JavaScript", "Node.js", "Express", "React Native", "ExcelJS", "Telegram API"],
      },
      {
        id: "open-source",
        period: "2024 – Present",
        role: "Independent Product & Open-Source Engineer",
        organization: "Public Engineering Portfolio · github.com/Alizhan-T",
        location: "Astana, KZ",
        badge: "17+ Public Repos",
        summary:
          "Design, engineer, and release open-source Apple applications, desktop productivity tools, and computer vision / web research systems.",
        bullets: [
          "Shipped mind-os — a local-first Markdown workspace and orbital project graph running on macOS, Windows, Linux (Electron), and the browser with zero-overwrite GitHub Sync.",
          "Built FireWatch-AI (iOS 17+ SwiftUI + MapKit + HLS streaming + FastAPI/YOLOv8 fire detection) and AliSnow (macOS 14+ Metal GPU weather overlay with 7 shader modes).",
          "Engineered Arachnid — a 10-language async research crawler (FastAPI + WebSockets) paired with a 60–120fps native macOS SwiftUI/AppKit knowledge graph and wireframe IK overlay.",
        ],
        stack: ["SwiftUI", "Metal", "Core ML", "TypeScript", "Python", "FastAPI", "YOLOv8"],
      },
      {
        id: "p2p-markets",
        period: "2024 – 2026",
        role: "P2P Crypto & Liquidity Operations",
        organization: "Independent Market Operations",
        location: "Remote",
        badge: "FinTech / Risk",
        summary:
          "Hands-on execution in P2P crypto markets and USDT liquidity management with strict analytical and risk discipline.",
        bullets: [
          "Managed daily spread analysis, pricing adjustments, and fast counterparty settlement workflows under tight SLA constraints.",
          "Applied quantitative risk controls, order verification checklists, and cash-flow accounting across volatile market sessions.",
        ],
        stack: ["USDT Liquidity", "Spread Analysis", "Risk Discipline", "Operations"],
      },
    ],
    education: {
      period: "2024 – 2027 (Expected)",
      degree: "B.Sc. in Software Engineering",
      institution: "Astana IT University (AITU)",
      location: "Astana, Kazakhstan",
      details: [
        "Core focus: Native iOS Engineering (SwiftUI, MVVM, Core Data), Algorithms & Data Structures, Full-Stack Web Architecture, Numerical Methods, and Software Quality Assurance.",
        "Multiple coursework and capstone builds expanded into full tested open-source repositories with XCTest, Swift Testing, and node:test suites.",
      ],
    },
    skillPillars: [
      {
        id: "apple",
        title: "Apple Platforms",
        subtitle: "iOS 17+ & macOS 14+ native craft",
        items: [
          "Swift",
          "SwiftUI",
          "AppKit",
          "Metal",
          "Core Data",
          "Combine",
          "MapKit",
          "AVPlayer / HLS",
          "Core ML",
          "MVVM",
          "XCTest / Swift Testing",
        ],
      },
      {
        id: "web",
        title: "Frontend & Desktop",
        subtitle: "Fast interfaces & local-first apps",
        items: [
          "TypeScript",
          "React 19",
          "JavaScript (ES2024)",
          "Vite",
          "Tailwind CSS",
          "Electron",
          "Canvas / SVG Graphs",
          "PWA / Local-First",
        ],
      },
      {
        id: "backend",
        title: "Backend & Data",
        subtitle: "APIs, real-time sockets & auth",
        items: [
          "Python",
          "FastAPI",
          "Node.js",
          "Express 5",
          "WebSockets",
          "REST APIs",
          "MongoDB / Mongoose",
          "Firebase",
          "JWT & RBAC",
        ],
      },
      {
        id: "systems",
        title: "AI, Vision & Tooling",
        subtitle: "Applied ML pipelines & shipping",
        items: [
          "YOLOv8",
          "Computer Vision",
          "Async Crawling",
          "NumPy / SciPy",
          "Docker",
          "Git & GitHub Actions",
          "Testing & QA",
        ],
      },
    ],
    languagesSpoken: [
      { name: "Russian", level: "Native" },
      { name: "Kazakh", level: "Native" },
      { name: "English", level: "Professional Working (B2–C1)" },
    ],
  },

  ru: {
    roleTitle: "iOS, macOS и Full-Stack разработчик",
    availability: "Открыт к предложениям: iOS, macOS, Full-Stack",
    locationShort: "Астана, KZ · UTC+5",
    headline:
      "Создаю быстрые нативные приложения под Apple, local-first инструменты и full-stack сервисы с ИИ, которые доходят до релиза.",
    summary:
      "Студент Software Engineering в Astana IT University. Фокус на чистой архитектуре, высокой скорости интерфейса и доведённых продуктах — от GPU-оверлеев на Metal и SwiftUI-приложений до офлайн-воркспейсов и пайплайнов компьютерного зрения на FastAPI + YOLOv8.",
    profileSpecs: [
      { label: "Образование", value: "Astana IT University · B.Sc. Software Engineering" },
      { label: "Основной стек", value: "Swift / SwiftUI · Metal · TypeScript · Python" },
      { label: "Специализация", value: "Нативный Apple · Local-First · AI / CV" },
      { label: "Локация", value: "Астана, Казахстан · Удалённо / Релокация" },
    ],
    experience: [
      {
        id: "jas-crm",
        period: "2025 – н.в.",
        role: "Full-Stack разработчик · Внутренняя CRM-система",
        organization: "JAS EDU (Продакшн-инструмент)",
        location: "Астана, KZ",
        badge: "В проде",
        summary:
          "Спроектировал и запустил внутреннюю CRM-систему и трекер KPI для ежедневной работы кураторов в веб- и мобильном формате.",
        bullets: [
          "Реализовал учёт посещаемости, расписание, коммуникацию кураторов и автоматическую отчётность KPI (ExcelJS + Telegram).",
          "Собрал отказоустойчивый прокси-бэкенд на Node.js / Express с веб-интерфейсом и мобильным приложением на Expo React Native.",
          "Вёл внедрение, поддержку и регулярные улучшения процессов напрямую по обратной связи команды.",
        ],
        stack: ["JavaScript", "Node.js", "Express", "React Native", "ExcelJS", "Telegram API"],
      },
      {
        id: "open-source",
        period: "2024 – н.в.",
        role: "Независимый продуктовый и Open-Source разработчик",
        organization: "Публичное портфолио · github.com/Alizhan-T",
        location: "Астана, KZ",
        badge: "17+ публичных репо",
        summary:
          "Проектирую, разрабатываю и публикую нативные приложения для iOS/macOS, десктоп-инструменты и системы компьютерного зрения.",
        bullets: [
          "Выпустил mind-os — local-first рабочее пространство для Markdown-заметок и проектов на орбитальном графе (macOS, Windows, Linux, Web) с безопасной синхронизацией через GitHub.",
          "Разработал FireWatch-AI (iOS 17+ SwiftUI + MapKit + живые HLS-камеры + детекция огня на FastAPI/YOLOv8) и AliSnow (macOS 14+ Metal GPU погодный оверлей с 7 шейдерными режимами).",
          "Собрал Arachnid (crawler) — 10-язычный асинхронный исследовательский краулер (FastAPI + WebSockets) с нативным macOS-интерфейсом, графом знаний и Q&A по цитатам.",
        ],
        stack: ["SwiftUI", "Metal", "Core ML", "TypeScript", "Python", "FastAPI", "YOLOv8"],
      },
      {
        id: "p2p-markets",
        period: "2024 – 2026",
        role: "P2P-торговля и управление ликвидностью",
        organization: "Независимая практика на крипторынках",
        location: "Удалённо",
        badge: "FinTech / Риски",
        summary:
          "Практический опыт на P2P-рынках и работе с ликвидностью USDT с упором на аналитику спредов и дисциплину риск-менеджмента.",
        bullets: [
          "Ежедневный анализ спредов, корректировка котировок и быстрая обработка расчётов в условиях жёстких таймингов.",
          "Системный риск-контроль, чек-листы верификации сделок и учёт оборотного капитала на волатильном рынке.",
        ],
        stack: ["USDT-ликвидность", "Анализ спредов", "Риск-менеджмент", "Операции"],
      },
    ],
    education: {
      period: "2024 – 2027 (ожидаемый выпуск)",
      degree: "Бакалавр Software Engineering",
      institution: "Astana IT University (AITU)",
      location: "Астана, Казахстан",
      details: [
        "Ключевые направления: нативная iOS-разработка (SwiftUI, MVVM, Core Data), алгоритмы и структуры данных, full-stack веб-архитектура, численные методы и тестирование ПО.",
        "Учебные и проектные задачи доведены до полноценных open-source репозиториев с документацией и автотестами (XCTest, Swift Testing, node:test).",
      ],
    },
    skillPillars: [
      {
        id: "apple",
        title: "Экосистема Apple",
        subtitle: "Нативный iOS 17+ и macOS 14+",
        items: [
          "Swift",
          "SwiftUI",
          "AppKit",
          "Metal",
          "Core Data",
          "Combine",
          "MapKit",
          "AVPlayer / HLS",
          "Core ML",
          "MVVM",
          "XCTest / Swift Testing",
        ],
      },
      {
        id: "web",
        title: "Фронтенд и десктоп",
        subtitle: "Быстрые интерфейсы и local-first",
        items: [
          "TypeScript",
          "React 19",
          "JavaScript (ES2024)",
          "Vite",
          "Tailwind CSS",
          "Electron",
          "Canvas / SVG графы",
          "PWA / Local-First",
        ],
      },
      {
        id: "backend",
        title: "Бэкенд и данные",
        subtitle: "API, WebSockets и авторизация",
        items: [
          "Python",
          "FastAPI",
          "Node.js",
          "Express 5",
          "WebSockets",
          "REST API",
          "MongoDB / Mongoose",
          "Firebase",
          "JWT и RBAC",
        ],
      },
      {
        id: "systems",
        title: "ИИ, CV и инфраструктура",
        subtitle: "Прикладной ML и доведение до прода",
        items: [
          "YOLOv8",
          "Computer Vision",
          "Асинхронный краулинг",
          "NumPy / SciPy",
          "Docker",
          "Git и GitHub Actions",
          "Автотесты и QA",
        ],
      },
    ],
    languagesSpoken: [
      { name: "Русский", level: "Родной" },
      { name: "Казахский", level: "Родной" },
      { name: "Английский", level: "Рабочий профессиональный (B2–C1)" },
    ],
  },
};
