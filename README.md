# alizhan-t.github.io

Личный сайт Алижана Толеухана: [alizhan-t.github.io](https://alizhan-t.github.io/)

Одни и те же кубики собираются в M5, портрет, карту, MacBook и четыре проекта. Чистый WebGL 2, без библиотек и сборки.

- Короткая версия для работодателя: [alizhan-t.github.io/#brief](https://alizhan-t.github.io/#brief)
- Резюме: [русский](cv/alizhan-toleukhan-ru.pdf), [English](cv/alizhan-toleukhan-en.pdf)
- Прошлая версия с M5: [m5-showroom](https://alizhan-t.github.io/m5-showroom/)

## Запуск

```sh
python3 -m http.server 8000
```

Открой http://localhost:8000. Просто открыть файл двойным щелчком не получится: браузер не даст прочитать картинки.

## Что где менять

- `index.html`: тексты и стили. Русский текст внутри тега, английский в атрибуте `data-en`.
- `film.js`: сцены, анимация и порядок показа (`ORDER`).
- `code.js`: код, который печатается на экране MacBook. Куски взяты из AliSnow, MINDAIL и AliSpi.
- `img/portrait.webp`: портрет. Новое фото: `python3 tools/portrait.py photo.jpg`.
- `cv/`: резюме. Тексты в `tools/cv.py`, пересборка: `python3 tools/cv.py`.

Если на устройстве нет WebGL 2 или включено уменьшение движения, сайт показывает обычную страницу без анимации.
