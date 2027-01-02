# Собирает PDF-резюме на двух языках в cv/. Запуск из корня: python3 tools/cv.py
# Нужно: pip install playwright && playwright install chromium
import asyncio,os
from playwright.async_api import async_playwright
G='https://github.com/Alizhan-T/'
T={'ru':dict(n='Алижан Толеухан',r='Разработчик iOS и macOS, нативные приложения с ИИ',m='Астана, Казахстан, UTC+5. Удалённо или с переездом',s='Делаю приложения для iPhone и Mac на Swift и подключаю к ним ИИ. Серверную часть пишу сам, на Python и Node.js. Учусь на Software Engineering в Astana IT University, выпуск в 2027.',
 hp='Проекты',he='Опыт',hs='Навыки',hd='Образование',hl='Языки и условия',
 p=[('FireWatch-AI','FireWatch-AI','Приложение для iPhone: живые камеры Казахстана на карте, модель ищет в кадре огонь и дым.','SwiftUI, MapKit, AVPlayer, Core ML, FastAPI, YOLOv8, Docker'),
 ('APEX','APEX','Помощник на рабочем столе Mac: голосом и текстом ставит напоминания, рассказывает о письмах, управляет компьютером. Речь распознаёт сам Mac, на сложное отвечает Claude.','Swift, AppKit, Speech, Core Audio, WebKit, Claude Code, GitHub Actions'),
 ('AliSnow','AliSnow','Приложение для Mac: снег ложится на окна и папки, семь режимов погоды на видеокарте.','Swift, Metal, SwiftUI, AppKit'),
 ('MINDAIL','mind-os','Карта проектов и заметок для Mac, Windows, Linux и браузера, синхронизация с GitHub.','JavaScript, Electron, GitHub Actions'),
 ('AliSpi','AliSpi','Приложение для Mac: умеет искать на десяти языках, отвечает со ссылками на источники.','Python, FastAPI, WebSockets, SwiftUI')],
 e=[('Куратор-координатор, JAS EDUCATION','2025 – сейчас','Сверх основной работы сделал CRM для кураторов: посещаемость, расписание, отчёты KPI в Telegram. Веб-версия и мобильное приложение на Node.js, Express и React Native.'),
 ('P2P-торговля USDT','2024 – 2026','Ежедневные сделки, анализ спредов, контроль рисков.')],
 k=[('iPhone и Mac','Swift, SwiftUI, AppKit, Metal, Core Data, Combine, MapKit, Core ML, Speech, XCTest'),('Веб и десктоп','JavaScript, TypeScript, React, Node.js, Express, MongoDB, Electron'),('Сервер и ИИ','Python, FastAPI, YOLOv8, NumPy, Docker, GitHub Actions')],
 d='Astana IT University, бакалавриат Software Engineering, 2024 – 2027',l='Английский B2–C1, русский и казахский родные. Оплата из-за рубежа: на счёт или в USDT.'),
'en':dict(n='Alizhan Toleukhan',r='iOS and macOS engineer, native AI apps',m='Astana, Kazakhstan, UTC+5. Remote or relocation',s='I build iPhone and Mac apps in Swift and connect them to AI. I write the backend myself, in Python and Node.js. I study Software Engineering at Astana IT University and graduate in 2027.',
 hp='Projects',he='Experience',hs='Skills',hd='Education',hl='Languages and terms',
 p=[('FireWatch-AI','FireWatch-AI','iPhone app: live cameras across Kazakhstan on a map, a model looks for fire and smoke.','SwiftUI, MapKit, AVPlayer, Core ML, FastAPI, YOLOv8, Docker'),
 ('APEX','APEX','Mac desktop assistant: by voice or text it sets reminders, sums up mail and controls the computer. Speech is recognized on the Mac, and Claude answers harder questions.','Swift, AppKit, Speech, Core Audio, WebKit, Claude Code, GitHub Actions'),
 ('AliSnow','AliSnow','Mac app: snow settles on windows and folders, seven weather modes run on the GPU.','Swift, Metal, SwiftUI, AppKit'),
 ('MINDAIL','mind-os','A map of projects and notes for Mac, Windows, Linux and the browser, with GitHub sync.','JavaScript, Electron, GitHub Actions'),
 ('AliSpi','AliSpi','Mac app: searches the web in up to ten languages and answers with citations.','Python, FastAPI, WebSockets, SwiftUI')],
 e=[('Curator-coordinator, JAS EDUCATION','2025 to now','On top of the main job, built a CRM for curators: attendance, class schedule and KPI reports sent to Telegram. Web and mobile versions in Node.js, Express and React Native.'),
 ('P2P trading in USDT','2024 to 2026','Daily deals, spread analysis and risk control.')],
 k=[('iPhone and Mac','Swift, SwiftUI, AppKit, Metal, Core Data, Combine, MapKit, Core ML, Speech, XCTest'),('Web and desktop','JavaScript, TypeScript, React, Node.js, Express, MongoDB, Electron'),('Backend and AI','Python, FastAPI, YOLOv8, NumPy, Docker, GitHub Actions')],
 d='Astana IT University, Bachelor’s in Software Engineering, 2024 to 2027',l='English B2–C1, native Russian and Kazakh. I can be paid from abroad, by bank transfer or in USDT.')}
def page(l):
 t=T[l];ff=''.join(f"@font-face{{font-family:{f};font-weight:{w};src:url(fonts/{n}.woff2);unicode-range:{u}}}" for f,w,n,u in [('O',400,'onest-cyrillic-400','U+0301,U+0400-045F,U+2116'),('O',400,'onest-latin-400','U+0000-00FF,U+2000-206F'),('O',600,'onest-cyrillic-600','U+0301,U+0400-045F,U+2116'),('O',600,'onest-latin-600','U+0000-00FF,U+2000-206F')])
 return f'''<!doctype html><html lang="{l}"><head><meta charset="utf-8"><title>{t['n']}, {t['r']}</title><style>{ff}@page{{size:A4;margin:15mm 17mm}}*{{box-sizing:border-box}}body{{margin:0;font:10.5pt/1.42 O,sans-serif;color:#121418}}a{{color:inherit;text-decoration:none}}h1{{font-size:25pt;line-height:1.1;margin:0}}.r{{font-size:13pt;font-weight:600;color:#b3262f;margin:2pt 0 7pt}}p{{margin:0}}.c a{{font-weight:600;margin-right:14pt}}.s{{margin-top:8pt}}h2{{font-size:12.5pt;margin:13pt 0 5pt;padding-bottom:3pt;border-bottom:.8pt solid #b9bdc3}}.i{{margin-bottom:6.5pt;break-inside:avoid}}.i b{{font-weight:600;font-size:11pt}}.i b a+span,.y{{float:right;font-weight:400;color:#4a4f57;font-size:10pt}}.t{{color:#4a4f57;font-size:10pt}}.k{{margin-bottom:3pt}}.k b{{font-weight:600}}</style></head><body>
<h1>{t['n']}</h1><div class="r">{t['r']}</div><p class="c"><a href="mailto:toleuxan06@gmail.com">toleuxan06@gmail.com</a><a href="https://t.me/alizhnn">t.me/alizhnn</a><a href="https://github.com/Alizhan-T">github.com/Alizhan-T</a><a href="https://alizhan-t.github.io/">alizhan-t.github.io</a></p><p>{t['m']}</p><p class="s">{t['s']}</p>
<h2>{t['hp']}</h2>{''.join(f'<div class="i"><b><a href="{G}{u}">{n}</a></b><span class="y">github.com/Alizhan-T/{u}</span><p>{d}</p><p class="t">{k}</p></div>' for n,u,d,k in t['p'])}
<h2>{t['he']}</h2>{''.join(f'<div class="i"><b>{n}</b><span class="y">{y}</span><p>{d}</p></div>' for n,y,d in t['e'])}
<h2>{t['hs']}</h2>{''.join(f'<p class="k"><b>{a}:</b> {b}</p>' for a,b in t['k'])}
<h2>{t['hd']}</h2><p>{t['d']}</p><h2>{t['hl']}</h2><p>{t['l']}</p></body></html>'''
async def go():
 async with async_playwright() as p:
  b=await p.chromium.launch();g=await b.new_page()
  for l in T:
   f=os.path.abspath(f'.cv-{l}.html');open(f,'w').write(page(l));await g.goto('file://'+f);await g.wait_for_timeout(500);await g.pdf(path=f'cv/alizhan-toleukhan-{l}.pdf',prefer_css_page_size=True,print_background=True);os.remove(f)
  await b.close()
asyncio.run(go())
