---
title: The constellation quiz
section: how-to
order: 7
description: The demo's quiz page. Name a constellation in the Western, Japanese or Chinese sky, choose a style and level, or enter your latitude to practise the evening sky.
---

[日本語](ja/constellation-quiz.md)

The demo's `quiz.html` shows a chart of the stars around one constellation with six choices below it. The correct choice turns green. A wrong choice shakes (unless reduced motion is on) and the page shows the answer. **Next question** shows another. While the page is open, it keeps your score and streak and lists each constellation you missed below the question, with its picture and a link to its page.

- **Style** sets the difficulty: *Plain* (stars only, the hardest), *Stars and lines* (with the constellation's figure) or *Annotated* (with the figure and the names of neighbouring figures in the selected culture). The Western chart also shows IAU boundaries. The answer's name is never on the chart.
- **Level** sets which constellations are asked about: *Bright 12* (the twelve whose figure stars give the most light), *Bright 30* or *All 88*. The five wrong choices come from the same level.
- **Culture** asks about another sky: *Japanese* or *Chinese mansions*. The levels, lines and names are those of that sky, and the address keeps `culture` (`japanese` or `chinese`; the default is Western).

  | Culture | What is asked | Names shown |
  |---|---|---|
  | Japanese | the 88 constellations as Japan names and draws them, and its traditional star patterns with at least three stars in the catalogue and two lines | Japanese or English; an old pattern also has its reading, 昴 (すばる) |
  | Chinese mansions | Chinese figures with at least three stars in the catalogue and two lines: the Twenty-Eight Mansions, then the star officials (see below) | Traditional characters, with the English name where the data has one and otherwise pinyin |

  On the Japanese page, a Chinese figure shows Wikidata's Japanese label where there is one (two of them, 庫楼 and 文昌, corrected). Otherwise it shows the Traditional name, with each character that has a standard Japanese form written that way (參 as 参, 攝 as 摂 and so on). This keeps the forms consistent, so the answer cannot be guessed from the shape of a character. 婁, 畢, 觜, 軫, 張 and 氐 are the same in Japanese and stay as they are, as do 礪 and 瀆, the standard print forms. 鱉 is written 鼈 and 廁 is written 厠, forms that every phone can display, and 螣蛇 is written 騰蛇, the form Japanese readers know.
- **The Chinese levels**, in order:

  | Level | Contents |
  |---|---|
  | *Bright 12* and *All 21* | the Twenty-Eight Mansions that have at least three stars in the catalogue (the other 7 have fewer) |
  | *Small mansions (7)* | those other 7, with a different question (see below) |
  | *Purple Forbidden (16)*, *Supreme Palace (2)*, *Heavenly Market (8)* | star officials (asterisms) whose enclosure Wikidata names |
  | *Star officials 1* to *4* | 24 each, brightest first |

  - The Supreme Palace level asks about its two figures and fills the six choices with other officials. The two also remain in their original star official levels so that old links still work.
  - A figure whose name is shared by another asterism (the old lists have two 五諸侯) is not asked about, because neither choice would be clearly right.
  - **Small mansions** (角, 氐, 虛, 室, 壁, 婁 and 觜) have only one or two stars in the catalogue, too few for a figure. The question is "Which mansion holds the ringed star?" The chart shows a fixed field (20 degrees from the centre spans 42 per cent of the short side, so the short side covers about 48 degrees), centred on the middle of the mansion's available stars. Only those stars are ringed. Stars of other mansions are drawn faintly around them, with lines in *Stars and lines* and with lines and names in *Annotated*. The six choices are the right mansion and the five others of the 28 nearest to it in the sky. This is a separate level, not mixed into *All 21*, because the question and chart differ and old addresses keep their meaning. The question never calls the ringed star "determinative", because 氐 and 觜 have no star numbered 1 in the data and the Wikidata numbers are not relied on.
  - A star official's enclosure is the one Wikidata says it is part of (`partOf` in the data, from the dump `data-sources/chinese-constellations-wikidata.jsonl`, read 2026-11-17). The Purple Forbidden level now includes the Left Wall and the Interior Seats of the Five Emperors, 16 figures in all.
  - On the Japanese page, a mansion or official with a Wikidata Japanese label shows it, for example 虚宿 and 参宿. There are 38 such labels. They are Wikidata's except for two corrections, 庫楼 and 文昌, and no native reader has checked them yet. The others show the Traditional name with its characters in Japanese forms.
  - The address keeps `level` (`12`, `88`, `small-mansions`, `purple-forbidden`, `supreme-palace`, `heavenly-market` or `officials-1` to `officials-4`). The old Chinese `level=88` still means the 21 mansions, so older links ask the same questions.
  - The enclosure and star official levels need six visible figures. The Supreme Palace level needs one visible Palace figure and six visible officials for the choices.
- **Sky** limits the quiz to what you can see, by **latitude** and month. Type a whole number of degrees from -90 to 90 (north is positive), or choose *My location*. A decimal is rounded, and a number out of range is rejected and the previous value kept.
  - When you first enter a latitude or use *My location*, the quiz uses your device's current month. *Any month* covers the whole year.
  - A constellation is included if more than half of the stars in its figure are more than 10 degrees above the horizon at 21:00 on the 15th of the month, calculated with the package's `horizontal`. So the Southern Cross is never asked about in the north, and Orion is not asked about for a July evening.
  - If fewer than six full mansions are visible, the choices include other full mansions. Levels with too few figures in that sky are not offered.
  - The address keeps `lat` (whole degrees) and `month` (1 to 12, or 0 for any). Old question links and embeds with no month still use any month. The older `hemisphere=north` or `south` still works, as latitude 40 or -40, and `lat` takes precedence. An empty value means the whole sky.
  - **My location** asks your device for your position only when you press it, and uses only the latitude, rounded to a whole degree. The position is not saved, not written to the address (not even the rounded latitude, so a copied link or frame code does not carry it, as on the Tonight and My sky pages), not stored and not sent anywhere. It is gone when you reload. Type the latitude to keep it in the address. If you deny permission or the device cannot find your location, the page says so and keeps the previous latitude.
- **Put it in your page**: the panel under the quiz gives the frame code, `<iframe src=".../embed-quiz.html?level=88&style=lines&kid=1">`, at 320, 480 or 640 pixels wide. The embed page is the quiz without its controls. Its address sets `style`, `level`, `kid=1`, `lat` (or the older `hemisphere`), `month` and `lang=ja`. It does not write to its address, and the code never contains the question.
- The five wrong choices are names that are easy to confuse with the answer: up to three neighbouring constellations, then constellations named in the same period, then others from the level. The arrow keys move among the six names (up and down by a row), and the keys 1 to 6 answer.
- **Kid mode** (a button beside the level) makes every button at least 56 px tall, makes the six names larger still and uses simpler wording ("Which star picture is this?", "Yes! It is Orion!", *Easy*, *Medium*, *Hard*). In Japanese kid mode, all 28 mansion names in the choices and feedback have kana readings above them. The address keeps `kid=1`.
- The address keeps `style` (`lines` or `annotated`; the default is plain), `level` (`30` or `88`; the default is Bright 12) and `q`, the question: the constellation's position in the list of 88, starting at 1 (`quiz.html?q=60&level=88`). Reloading or sharing the link therefore gives the same question, answer and wrong choices. The choices are derived from the question, not drawn at random, so comparing two loads cannot reveal the answer. The address never contains the constellation's name, but the answer is not secret: a number can be looked up. `c=Ori`, typed by hand, asks about a chosen constellation. The quiz is meant for classrooms and families, not for testing.

The chart is drawn once per question by the package's `chart()`, centred with `centreOfConstellation` and zoomed to fit the figure. Nothing moves and nothing is redrawn while you think. The keys 1 to 6 choose a name. After an answer, focus moves to **Next question**, and then to the first name. It works on a phone, with the names in two or three columns, and the Japanese page shows the names in Japanese.
