export type Lang = "en" | "ru";

export interface Dict {
  skipToContent: string;
  nav: { hero: string; about: string; stack: string; projects: string; contact: string; getInTouch: string; openMenu: string; closeMenu: string; replay: string; primary: string; mobile: string; language: string; themeToLight: string; themeToDark: string };
  intro: { loading: string; skip: string; label: string };
  hero: { kicker: string; lead: string; viewProjects: string; aboutStack: string; statusOpen: string; localTime: string; basedIn: string; focusLabel: string; focusItems: string[]; repos: string; stars: string };
  about: { label: string; title: string; focus: string; repos: string; stars: string; followers: string; p2pTitle: string; p2pText: string; languages: string; live: string; cache: string; snapshot: string; openProfile: string; highlights: string[]; summary: string };
  stack: { label: string; hintIdle: string; hintPaused: string; roles: Record<string, string>; focus: string };
  projects: { label: string; title: string; filterLabel: string; all: string; loading: string; empty: string; showAll: string; demo: string; code: string; viewCode: string; preview: string; keyHighlights: string; close: string; categories: Record<string, string> };
  palette: { open: string; placeholder: string; empty: string; navGroup: string; projectsGroup: string; actionsGroup: string; copyEmail: string; move: string; select: string; close: string };
  contact: { label: string; title: string; text: string; copied: string; mail: string; footerNote: string };
}

export const DICT: Record<Lang, Dict> = {
  en: {
    skipToContent: "Skip to content",
    nav: { hero: "Hero", about: "About", stack: "Stack", projects: "Projects", contact: "Contact", getInTouch: "Get in Touch", openMenu: "Open menu", closeMenu: "Close menu", replay: "Replay Intro", primary: "Primary navigation", mobile: "Mobile navigation", language: "Language", themeToLight: "Switch to light theme", themeToDark: "Switch to dark theme" },
    intro: { loading: "LOADING", skip: "SKIP", label: "Intro animation" },
    hero: { kicker: "Astana, KZ · iOS & Full-Stack", lead: "I build fast native iOS apps, practical web tools, and real-time computer vision systems.", viewProjects: "View Projects", aboutStack: "About & Stack", statusOpen: "Open to iOS & Full-Stack roles", localTime: "Astana time", basedIn: "Astana IT University · UTC+5", focusLabel: "Currently Shipping", focusItems: ["FireWatch-AI · HLS camera map & YOLOv8", "jas-crm · Internal curator CRM (prod)", "KitchenApp · Offline-first SwiftUI"], repos: "Repos", stars: "Stars" },
    about: { label: "I · About", title: "Background", focus: "What I work on", repos: "Repositories", stars: "Total Stars", followers: "Followers", p2pTitle: "Crypto & P2P Markets", p2pText: "Hands-on experience with P2P crypto markets and USDT liquidity — day-to-day execution, spread analysis, and risk discipline.", languages: "Repository Languages", live: "GitHub API", cache: "GitHub Cached", snapshot: "Synced Snapshot", openProfile: "Open GitHub profile", highlights: ["Native iOS apps in SwiftUI, MVVM, Core Data, MapKit, and AVPlayer", "Full-stack web and backend services with TypeScript, React, Node.js, and FastAPI", "Computer vision pipelines (YOLOv8) and Solidity smart contracts", "Turning messy workflows into fast, reliable software that ships"], summary: "Software Engineering student at AITU. I turn complex workflows into clean native apps and working internal tools — from live HLS camera feeds on iPhone to production curator CRMs." },
    stack: { label: "II · Tech Stack", hintIdle: "Click a card to pause", hintPaused: "Paused · click the card again to resume", roles: {}, focus: "Focus" },
    projects: { label: "III · Selected Works", title: "Projects", filterLabel: "Filter projects by discipline", all: "All", loading: "Loading Alizhan-T repositories from GitHub API...", empty: "No public repositories in this category yet.", showAll: "Show all projects", demo: "Demo", code: "Code", viewCode: "View source code on GitHub", preview: "Preview", keyHighlights: "Architecture & Highlights", close: "Close", categories: {} },
    palette: { open: "Command menu", placeholder: "Jump to section, project, or action...", empty: "No matching commands.", navGroup: "Navigation", projectsGroup: "Projects", actionsGroup: "Quick Actions", copyEmail: "Copy email", move: "navigate", select: "open", close: "close" },
    contact: { label: "IV · Contact", title: "Get in touch", text: "Looking for an iOS (SwiftUI) or Full-Stack engineer, or want to talk through a product idea? Message me on Telegram or email — I reply fast.", copied: "Copied", mail: "Mail", footerNote: "Astana, Kazakhstan" },
  },
  ru: {
    skipToContent: "Перейти к содержимому",
    nav: { hero: "Главная", about: "Обо мне", stack: "Стек", projects: "Проекты", contact: "Контакты", getInTouch: "Связаться", openMenu: "Открыть меню", closeMenu: "Закрыть меню", replay: "Повторить интро", primary: "Основная навигация", mobile: "Мобильная навигация", language: "Язык", themeToLight: "Включить светлую тему", themeToDark: "Включить тёмную тему" },
    intro: { loading: "ЗАГРУЗКА", skip: "ПРОПУСТИТЬ", label: "Анимация-интро" },
    hero: { kicker: "Астана, KZ · iOS и Full-Stack", lead: "Делаю быстрые нативные iOS-приложения, рабочие веб-сервисы и инструменты на компьютерном зрении.", viewProjects: "Смотреть проекты", aboutStack: "Обо мне и стек", statusOpen: "Открыт к офферам и задачам", localTime: "Время в Астане", basedIn: "Astana IT University · UTC+5", focusLabel: "В работе и проде", focusItems: ["FireWatch-AI · HLS-камеры и YOLOv8", "jas-crm · Внутренняя CRM для кураторов", "KitchenApp · Офлайн-приложение на SwiftUI"], repos: "Репо", stars: "Звёзды" },
    about: { label: "I · Обо мне", title: "Опыт и подход", focus: "Чем занимаюсь", repos: "Репозитории", stars: "Звёзды", followers: "Подписчики", p2pTitle: "Крипто и P2P-рынки", p2pText: "Практический опыт в P2P-торговле и работе с ликвидностью USDT — живая работа со спредами, аналитикой и риск-менеджментом.", languages: "Языки в репозиториях", live: "GitHub API", cache: "Кэш GitHub", snapshot: "Сохранённый снимок", openProfile: "Открыть профиль GitHub", summary: "Учусь на Software Engineering в AITU. Превращаю сложные рабочие процессы в чистый нативный софт — от живых HLS-потоков на iPhone до внутренних CRM-систем.", highlights: ["Нативный iOS: SwiftUI, MVVM, Core Data, MapKit и AVPlayer", "Веб и бэкенд: TypeScript, React, Node.js, FastAPI и MongoDB", "Компьютерное зрение (YOLOv8) и смарт-контракты на Solidity", "Фокус на понятный код, быстрый отклик интерфейса и доведённые до релиза продукты"] },
    stack: { label: "II · Стек", hintIdle: "Нажмите на карточку, чтобы остановить", hintPaused: "Пауза · нажмите на карточку ещё раз, чтобы продолжить", roles: { python: "ИИ · CV", swift: "iOS", nodejs: "БЭКЕНД", flutter: "МОБАЙЛ", solidity: "WEB3", docker: "DEVOPS" }, focus: "Выбрать" },
    projects: { label: "III · Избранные работы", title: "Проекты", filterLabel: "Фильтр проектов по направлению", all: "Все", loading: "Загружаю репозитории Alizhan-T из GitHub API...", empty: "В этой категории пока нет публичных репозиториев.", showAll: "Показать все проекты", demo: "Демо", code: "Код", viewCode: "Открыть исходный код на GitHub", preview: "Подробнее", keyHighlights: "Архитектура и детали", close: "Закрыть", categories: { "AI & Vision": "ИИ и CV", "Web3 & Blockchain": "Web3 и блокчейн", "Mobile (iOS / Flutter)": "Мобильные", "Full-Stack Web": "Full-Stack веб" } },
    palette: { open: "Быстрые команды", placeholder: "Поиск по секциям, проектам и действиям...", empty: "Ничего не найдено.", navGroup: "Навигация", projectsGroup: "Проекты", actionsGroup: "Действия", copyEmail: "Скопировать почту", move: "выбор", select: "открыть", close: "закрыть" },
    contact: { label: "IV · Контакты", title: "Написать мне", text: "Ищете iOS- или Full-Stack разработчика, или хотите обсудить задачу? Пишите в Telegram или на почту — отвечаю быстро.", copied: "Скопировано", mail: "Почта", footerNote: "Астана, Казахстан" },
  },
};

/** Russian descriptions for known repositories (others keep their GitHub description) */
export const RU_PROJECT_DESCRIPTIONS: Record<string, string> = {
  "FireWatch-AI": "Нативная iOS-карта камер и живой HLS-просмотр по Казахстану с опциональным обнаружением огня и дыма на FastAPI + YOLOv8.",
  Memechain: "Web3-платформа и смарт-контракты на Solidity для токенизации, выпуска и торговли мем-активами в блокчейне.",
  "OYU-Travel": "Кроссплатформенное приложение для путешествий по Казахстану: маршруты, интерактивные карты и офлайн-гид.",
  KitchenApp: "Нативное iOS-приложение с рецептами: офлайн-избранное на Core Data, архитектура MVVM и обсуждения блюд в Firebase.",
  MultiverseWiki: "Нативный iOS-справочник «Рика и Морти»: асинхронные запросы к API, поиск персонажей и офлайн-коллекция.",
  AliSnow: "Нативный оверлей погоды для macOS 14+ на Metal и SwiftUI: 7 режимов на GPU, физика снега на окнах и папках, «расчистка» курсором и режим фокуса для чтения.",
  "numerical-methods-python": "Модульный набор численных методов на Python: аппроксимация, интерполяция, дифференцирование и интегрирование, решатели ОДУ (RK4) и модель эпидемии SIR на NumPy, SciPy и Matplotlib.",
  "crud-blog-api": "Защищённый REST API блога на Node.js, Express 5 и MongoDB (Mongoose 9): поиск без ReDoS, XSS-безопасный интерфейс и тесты на node:test.",
  WeatherApp_AITU: "Нативное iOS-приложение погоды на SwiftUI (MVVM) с данными Open-Meteo: прогноз на 7 дней, переключение °C/°F, офлайн-кэш и тесты Swift Testing.",
  "city-dashboard": "Интерактивный дашборд города: геокодинг (2GIS + Nominatim), карты Leaflet, справка из Википедии и актуальные курсы валют.",
  "swift-coursework": "Три консольных приложения на Swift — учёт студентов, трекер задач и контакты — со строгой валидацией и end-to-end тестами.",
  "bmi-calculator-node": "Веб-калькулятор индекса массы тела по стандарту ВОЗ и JSON REST API с валидацией на Node.js и Express 5.",
  SmartCampus: "Система доступа к кампусу на Swift и SwiftUI: полиморфная RBAC-модель с явным отзывом прав, iOS-приложение, CLI для macOS и тесты Swift Testing.",
  alizhmarket: "Full-stack веб-маркетплейс «от фермера к покупателю»: кабинеты продавцов, каталог, корзина и оформление заказов.",
};

export function detectInitialLang(): Lang {
  try {
    const saved = window.localStorage.getItem("m5_lang");
    if (saved === "en" || saved === "ru") return saved;
  } catch {
    // ignore storage errors
  }
  const nav = (navigator.languages?.[0] ?? navigator.language ?? "en").toLowerCase();
  return /^(ru|kk|be|uk)/.test(nav) ? "ru" : "en";
}
