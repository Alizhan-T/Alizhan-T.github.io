export type Lang = "en" | "ru";

export interface Dict {
  skipToContent: string;
  nav: {
    overview: string;
    projects: string;
    experience: string;
    skills: string;
    contact: string;
    pdfCv: string;
    search: string;
    openMenu: string;
    closeMenu: string;
    themeToLight: string;
    themeToDark: string;
    language: string;
  };
  hero: {
    downloadCv: string;
    viewProjects: string;
    copyEmail: string;
    copied: string;
    astanaTime: string;
    specTitle: string;
    repos: string;
    stars: string;
    followers: string;
    liveSync: string;
    cachedSync: string;
    snapshotSync: string;
  };
  projects: {
    eyebrow: string;
    title: string;
    subtitle: string;
    flagshipLabel: string;
    archiveLabel: string;
    all: string;
    categories: Record<string, string>;
    caseStudy: string;
    liveDemo: string;
    sourceCode: string;
    problemLabel: string;
    architectureLabel: string;
    stackLabel: string;
    close: string;
    empty: string;
    showAll: string;
  };
  experience: {
    eyebrow: string;
    title: string;
    subtitle: string;
    workHeading: string;
    educationHeading: string;
    languagesHeading: string;
  };
  skills: {
    eyebrow: string;
    title: string;
    subtitle: string;
    repoLanguages: string;
    repoLanguagesNote: string;
  };
  contact: {
    eyebrow: string;
    title: string;
    text: string;
    copyEmail: string;
    copied: string;
    openPdf: string;
    archiveLabel: string;
    archiveTitle: string;
    locationFooter: string;
  };
  resume: {
    modalTitle: string;
    modalHint: string;
    printButton: string;
    close: string;
    summaryHeading: string;
    experienceHeading: string;
    projectsHeading: string;
    skillsHeading: string;
    educationHeading: string;
    languagesHeading: string;
  };
  palette: {
    placeholder: string;
    empty: string;
    navGroup: string;
    projectsGroup: string;
    actionsGroup: string;
    openPdf: string;
    copyEmail: string;
    toggleTheme: string;
    switchLang: string;
    openM5Archive: string;
    move: string;
    select: string;
    close: string;
  };
}

export const DICT: Record<Lang, Dict> = {
  en: {
    skipToContent: "Skip to content",
    nav: {
      overview: "Overview",
      projects: "Projects",
      experience: "Experience",
      skills: "Skills",
      contact: "Contact",
      pdfCv: "PDF CV",
      search: "Search",
      openMenu: "Open menu",
      closeMenu: "Close menu",
      themeToLight: "Switch to light theme",
      themeToDark: "Switch to dark theme",
      language: "Language",
    },
    hero: {
      downloadCv: "View / Print PDF CV",
      viewProjects: "Selected Works",
      copyEmail: "Copy email",
      copied: "Email copied",
      astanaTime: "Astana",
      specTitle: "Engineering Profile",
      repos: "Public Repos",
      stars: "GitHub Stars",
      followers: "Followers",
      liveSync: "Live GitHub",
      cachedSync: "Cached",
      snapshotSync: "Verified Snapshot",
    },
    projects: {
      eyebrow: "01 · Selected Engineering",
      title: "Shipped Products & Open Source",
      subtitle:
        "Flagship builds with architecture notes, followed by my complete public repository index synced directly with GitHub.",
      flagshipLabel: "Flagship Builds",
      archiveLabel: "All Repositories",
      all: "All",
      categories: {
        "Apple & Native": "Apple / Swift",
        "AI & Systems": "AI & Systems",
        "Full-Stack Web": "Full-Stack Web",
      },
      caseStudy: "Details",
      liveDemo: "Live App",
      sourceCode: "GitHub",
      problemLabel: "Context & Goal",
      architectureLabel: "Architecture & Key Engineering",
      stackLabel: "Technologies",
      close: "Close",
      empty: "No repositories in this filter yet.",
      showAll: "Show all repositories",
    },
    experience: {
      eyebrow: "02 · Experience & Education",
      title: "Background",
      subtitle:
        "Combining shipped production internal software, public Apple & AI engineering, and strong academic foundations.",
      workHeading: "Experience",
      educationHeading: "Education",
      languagesHeading: "Languages",
    },
    skills: {
      eyebrow: "03 · Technical Capabilities",
      title: "Stack & Tooling",
      subtitle:
        "Core languages, frameworks, and systems I ship production code with — backed by public repositories.",
      repoLanguages: "GitHub Language Share",
      repoLanguagesNote: "Computed from active public repositories",
    },
    contact: {
      eyebrow: "04 · Contact",
      title: "Let's build something solid.",
      text: "Open to iOS, macOS, and Full-Stack engineering roles, internships, and product collaborations. Telegram or email is the fastest way to reach me.",
      copyEmail: "Copy email",
      copied: "Copied",
      openPdf: "Print / Save PDF CV",
      archiveLabel: "Previous edition",
      archiveTitle: "BMW M5 Showroom",
      locationFooter: "Astana, Kazakhstan",
    },
    resume: {
      modalTitle: "Curriculum Vitae — A4 Print Preview",
      modalHint: "Clean ATS-friendly layout · Save as PDF in the print dialog",
      printButton: "Print / Save PDF",
      close: "Close",
      summaryHeading: "Summary",
      experienceHeading: "Experience",
      projectsHeading: "Selected Projects",
      skillsHeading: "Technical Skills",
      educationHeading: "Education",
      languagesHeading: "Languages",
    },
    palette: {
      placeholder: "Jump to section, project, or action...",
      empty: "No matching commands.",
      navGroup: "Navigation",
      projectsGroup: "Projects",
      actionsGroup: "Actions",
      openPdf: "Open print-ready PDF CV",
      copyEmail: "Copy email address",
      toggleTheme: "Toggle light / dark theme",
      switchLang: "Switch language (EN / RU)",
      openM5Archive: "Open archived BMW M5 Showroom",
      move: "navigate",
      select: "open",
      close: "close",
    },
  },

  ru: {
    skipToContent: "Перейти к содержимому",
    nav: {
      overview: "Обзор",
      projects: "Проекты",
      experience: "Опыт",
      skills: "Стек",
      contact: "Контакты",
      pdfCv: "PDF CV",
      search: "Поиск",
      openMenu: "Открыть меню",
      closeMenu: "Закрыть меню",
      themeToLight: "Светлая тема",
      themeToDark: "Тёмная тема",
      language: "Язык",
    },
    hero: {
      downloadCv: "Открыть / Скачать PDF CV",
      viewProjects: "Смотреть проекты",
      copyEmail: "Скопировать почту",
      copied: "Почта скопирована",
      astanaTime: "Астана",
      specTitle: "Инженерный профиль",
      repos: "Репозитории",
      stars: "Звёзды GitHub",
      followers: "Подписчики",
      liveSync: "GitHub Live",
      cachedSync: "Кэш",
      snapshotSync: "Актуальный снимок",
    },
    projects: {
      eyebrow: "01 · Избранные работы",
      title: "Продукты и Open Source",
      subtitle:
        "Ключевые инженерные проекты с разбором архитектуры и полный каталог публичных репозиториев, синхронизированный с GitHub.",
      flagshipLabel: "Флагманские проекты",
      archiveLabel: "Все репозитории",
      all: "Все",
      categories: {
        "Apple & Native": "Apple / Swift",
        "AI & Systems": "ИИ и системы",
        "Full-Stack Web": "Full-Stack веб",
      },
      caseStudy: "Подробнее",
      liveDemo: "Открыть",
      sourceCode: "GitHub",
      problemLabel: "Задача и идея",
      architectureLabel: "Архитектура и детали реализации",
      stackLabel: "Технологии",
      close: "Закрыть",
      empty: "В этой категории пока нет репозиториев.",
      showAll: "Показать все проекты",
    },
    experience: {
      eyebrow: "02 · Опыт и образование",
      title: "Бэкграунд",
      subtitle:
        "Практический опыт создания внутренних прод-инструментов, нативных приложений под Apple, систем ИИ и крепкая академическая база.",
      workHeading: "Опыт",
      educationHeading: "Образование",
      languagesHeading: "Языки",
    },
    skills: {
      eyebrow: "03 · Технический стек",
      title: "Инструменты и компетенции",
      subtitle:
        "Языки, фреймворки и технологии, на которых я регулярно пишу и довожу продукты до релиза.",
      repoLanguages: "Языки в репозиториях GitHub",
      repoLanguagesNote: "Рассчитано по активным публичным проектам",
    },
    contact: {
      eyebrow: "04 · Контакты",
      title: "Открыт к сильным задачам и командам.",
      text: "Ищу интересные роли в iOS, macOS и Full-Stack разработке, стажировки и продуктовые проекты. Быстрее всего отвечаю в Telegram и на почту.",
      copyEmail: "Скопировать почту",
      copied: "Скопировано",
      openPdf: "Сохранить PDF-резюме",
      archiveLabel: "Прошлая версия",
      archiveTitle: "BMW M5 Showroom",
      locationFooter: "Астана, Казахстан",
    },
    resume: {
      modalTitle: "Резюме (CV) — Предпросмотр A4",
      modalHint: "Чистая структура для HR и ATS · выберите «Сохранить как PDF» в окне печати",
      printButton: "Печать / Сохранить PDF",
      close: "Закрыть",
      summaryHeading: "О себе",
      experienceHeading: "Опыт работы и практика",
      projectsHeading: "Ключевые проекты",
      skillsHeading: "Технические навыки",
      educationHeading: "Образование",
      languagesHeading: "Языки",
    },
    palette: {
      placeholder: "Поиск по секциям, проектам и действиям...",
      empty: "Ничего не найдено.",
      navGroup: "Навигация",
      projectsGroup: "Проекты",
      actionsGroup: "Действия",
      openPdf: "Открыть PDF-резюме для печати",
      copyEmail: "Скопировать email",
      toggleTheme: "Переключить светлую / тёмную тему",
      switchLang: "Сменить язык (RU / EN)",
      openM5Archive: "Открыть архивную версию BMW M5",
      move: "выбор",
      select: "открыть",
      close: "закрыть",
    },
  },
};

export const RU_PROJECT_DESCRIPTIONS: Record<string, string> = {
  "mind-os":
    "Local-first Markdown-пространство для проектов и следующих шагов на едином орбитальном графе (macOS, Windows, Linux и Web).",
  "FireWatch-AI":
    "Нативная iOS 17+ карта живых камер Казахстана с HLS-стримингом и опциональной детекцией огня и дыма на Core ML и FastAPI + YOLOv8n.",
  AliSnow:
    "Нативный погодный оверлей для macOS 14+ на Metal и SwiftUI: 7 GPU-режимов, физика снега на окнах и папках, расчистка курсором и Reading Focus.",
  crawler:
    "10-язычный асинхронный исследовательский краулер (12+ источников) с нативным macOS-интерфейсом, графом знаний и IK-оверлеем.",
  KitchenApp:
    "Офлайн-приложение с рецептами под iOS: SwiftUI, MVVM, Core Data кэш, Kingfisher, Firebase Auth и отзывы в реальном времени.",
  SmartCampus:
    "Система контроля доступа кампуса на Swift и SwiftUI: полиморфная модель RBAC с явным отзывом прав, iOS-клиент, macOS CLI и Swift Testing.",
  MultiverseWiki:
    "Нативный iOS-справочник «Рика и Морти» на SwiftUI, MVVM, офлайн CRUD в Core Data, Firebase Auth и тестах XCTest.",
  WeatherApp_AITU:
    "Нативное iOS-приложение погоды на SwiftUI (MVVM) с Open-Meteo: прогноз на 7 дней, °C/°F, офлайн-кэш и Swift Testing.",
  alizhmarket:
    "Full-stack маркетплейс «от фермера к покупателю» с JWT RBAC авторизацией, CRUD каталога, корзиной и заказами (Node.js, Express, MongoDB).",
  "city-dashboard":
    "Интерактивный дашборд города: геокодинг 2GIS + Nominatim, карты Leaflet, сводки Википедии и актуальные курсы валют.",
  "numerical-methods-python":
    "Модульный пакет численных методов на Python: аппроксимация, интерполяция, решатели ОДУ RK4 и модель эпидемии SIR на NumPy/SciPy.",
  "crud-blog-api":
    "Защищённый REST API блога на Node.js, Express 5 и MongoDB: поиск без ReDoS, XSS-защита и тесты на node:test.",
  "swift-coursework":
    "Три консольных приложения на Swift (студенты, задачи, контакты) со строгой валидацией и E2E-тестами.",
  "bmi-calculator-node":
    "Калькулятор ИМТ по стандарту ВОЗ и валидируемый JSON REST API на Node.js и Express 5.",
};

export function detectInitialLang(): Lang {
  try {
    const saved = window.localStorage.getItem("cv_lang");
    if (saved === "en" || saved === "ru") return saved;
  } catch {
    // ignore storage errors
  }
  const nav = (navigator.languages?.[0] ?? navigator.language ?? "en").toLowerCase();
  return /^(ru|kk|be|uk)/.test(nav) ? "ru" : "en";
}
