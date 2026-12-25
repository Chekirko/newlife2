# UI Context

## Хто ми на головній

«Розворот» стоїть перед «Листом» на білому фоні. Надзаголовок має спільний із «Листом» стиль з рискою, до 640 px він центрований між двома рисками. Заголовок використовує шрифт заголовків сайту, вступ і посилання — Roboto, місія — Playfair Display. До 700 px фото йдуть після вступу, від 700 px стоять поруч зі вступом над місією, від 1000 px займають праву колонку навпроти всього тексту.

У **Studio → Головна сторінка → Хто ми** натисніть «Додати “Хто ми” до чернетки», якщо поле ще порожнє. Перед публікацією можна переглянути й початковий варіант.

1. Задайте надзаголовок, заголовок з одного абзацу, вступ, підпис і текст місії. У заголовку, вступі та місії виділіть слова й натисніть «А» для зеленого акценту. Повторне натискання знімає виділення.
2. Змініть текст і внутрішню адресу посилання, наприклад `/about` або `/contact#map`. Очистіть одне з полів, щоб прибрати перехід.
3. Замініть велике чи мале фото, перевірте точку фокуса й опис для читачів екрана. Якщо лишається одне фото, воно займає весь кадр. Без фото текст займає одну колонку.
4. Натисніть «Телефон», «Планшет» або «Комп’ютер» для перегляду чернетки. Повторне натискання закриває перегляд. Перемикач «Показувати секцію» приховує весь блок без втрати вмісту. «Відновити початковий варіант» після підтвердження замінює налаштування тільки цього блоку в чернетці.

## Життя громади на головній

У Studio відкрийте «Головна сторінка» → «Що ви знайдете» → «Життя громади». У кожному з трьох блоків змінюйте одне спільне фото, два заголовки та два описи. Щоб перемістити пару разом із фото, перетягніть цілий блок. Встановіть точку фокуса на важливій частині фото. Заголовок секції та вступ задані в компоненті.

Кнопки «Телефон», «Планшет» і «Комп’ютер» показують поточну чернетку на 390, 820 і 1366 px. Повторне натискання згортає перегляд. Перевірте обидва описи й кадрування перед публікацією. Вибір із двох фото у [дослідному макеті](../docs/community-life.html) замінено одним полем на блок.

На телефоні до 699 px діє Б «Фото збоку». Фото завширшки 29% стоїть праворуч, ліворуч, праворуч. Від 700 px фотографія та описи утворюють дві колонки зі зміною сторін, від 1100 px пропорція кадру 1,44. Шрифти й кольори головної, масштаб версії 3. Усі заповнені теми видно одразу. [Структура даних](architecture.md#життя-громади).

## Лист пастора на головній

[Погоджена версія 2](../docs/pastor-letter-v2.html) між «Хто ми» та розкладом. Фон `#f7f8f9`, портрет у білій рамці з оливковою гілочкою, заголовок Playfair Display, текст Roboto. До 640 px портрет над текстом. На 640–1099 px портрет поруч із заголовком і вступом, абзаци й підпис під ними. Від 1100 px портрет поруч з усім листом. Без фото текст займає одну колонку.

**Studio → Головна сторінка → Вітання пастора.** Під час першого редагування натисніть «Додати лист до чернетки», якщо є така кнопка. До першої публікації поля на сайті діє початковий лист.

1. Відредагуйте надзаголовок, заголовок, вступ і текст. Заголовок має один абзац. У заголовку, вступі й тексті виділіть слова й натисніть курсивну «А» для зеленого акценту. Повторне натискання прибирає акцент.
2. Залиште автоматичний вибір старшого пастора, виберіть служителя з команди, введіть власний підпис або вимкніть підпис. Для власного підпису виберіть профіль, якщо потрібне посилання. Адресу змінюють у профілі служителя. Вимкнення посилання залишає ім’я без стрілки.
3. Окреме фото в листі замінює портрет лише на головній. Для власного підпису й режиму без підпису використовується лише окреме фото. Портрет і цілу секцію можна приховати незалежно.
4. «Переглянути лист» показує чернетку з опублікованим профілем у трьох форматах. «Відновити початковий лист» замінює всі налаштування листа в чернетці після підтвердження. Перед публікацією перевірте й інші зміни в документі головної.

## Літопис на /history

Обрано №1 «Літопис» із [другого макета](../docs/history-archive.html). Заголовок «Роки і люди» набрано Playfair Display, слово «і люди» зеленим курсивом. Зліва направо йдуть рік, гілка, заголовок події з перемикачем і альбом. Від 781 px один альбом закріплено праворуч під шапкою. До 780 px фото стоять під текстом своєї події. До 560 px дата переходить над назвою. Панорама Борислава завжди ціла внизу. Вона не позначає конкретних дат.

Спочатку розгорнута перша подія. Enter, пробіл або натискання рядка відкриває чи згортає опис. Одночасно відкрита одна подія. Мініатюри змінюють вибране фото, натискання великого знімка відкриває спільний переглядач. Коли фотографій немає, на широкому екрані праворуч видно підписаний малюнок сучасного фасаду, на вузькому залишається сам текст.

Кожен рядок має пагін фіксованої висоти та стебло, яке займає залишок висоти. На довгих відрізках з’являється додаткова пара листків. Кількість подій не впливає на розмір панорами чи листя. Перемикачі варіантів і довжини архіву належать лише макету. [Інструкція для редактора](../docs/history.md).

## Галерея служіння й віровчення

Власник вибрав Г1 «Альбом» і В4 «Дім + символи» в [макеті](../docs/gallery-beliefs.html). Перемикачі та демонстраційні фото належать лише макету.

### «Альбом» на /ministries/[slug]

Заголовок H3 «Фотогалерея» центрований над мозаїкою. Playfair Display, курсив 600, 29 px до 700 px включно, далі 39 px. Зліва два нахилені відбитки 58 × 46 px з білою рамкою, ширшим нижнім полем і легкою тінню. На вузьких екранах масштаб відбитків 82 %. Зеленої бічної смуги немає.

Відбитки показують перші дві різні світлини мозаїки. Якщо є одна, показуємо один відбиток. Помилка завантаження прибирає відповідний відбиток. Це декор без кнопок і без озвучення. Коли немає придатних фото, пропускаємо весь блок. Для новин і загальної фототеки залишаються їхні власні заголовки.

### «Дім + символи» на /about

Вступ містить надзаголовок, H2 у Playfair Display 600, посилання на віровчення УЦХВЄ та контур фасаду з оригінальним логотипом. З 901 px вступ залишається ліворуч під шапкою, праворуч дві колонки пунктів. На 701–900 px вступ і малюнок стоять поруч над списком. До 700 px включно вступ центрований, список одноколонковий.

Зелений контурний символ 42 × 42 px стоїть поруч із H3 (21 px, напівжирний). Пояснення Roboto 15 px з міжрядковим інтервалом 1,65 займає всю ширину колонки. Розділювачі тонкі, без тіней, кольорових верхніх смуг і рамок карток. Порядок читання по рядках збігається зі Studio. Символи та фасад приховані від скринрідерів.

**Як редагувати.** У Studio відкрийте «Сторінка “Про нас”» → «Віровчення» → «Пункти віровчення». Додайте пункт, заповніть заголовок і текст, за бажанням виберіть «Символ». Перевірте піктограму в списку, перетягніть пункт на потрібне місце та опублікуйте документ. Для зміни відбитків галереї впорядкуйте фото у відповідному служінні. [Правила вибору символів і резервних даних](architecture.md#галерея-служіння-й-віровчення).

## Повернення до медіатеки

Після «Назад» або «Вперед» фільтри `/media` мають відповідати адресі. Якщо параметри `category`, `speaker` або `q` відрізняються від параметрів збереженої серверної добірки, галерея повторює пошук. Пряме відкриття узгодженої сторінки обходиться без повторного запиту.

Для перевірки ввести «Дух» і впродовж 350 мс вибрати «Проповіді». Запам’ятати порядок карток, перейти на головну через хлібні крихти, натиснути «Назад». Звірити поле, активну категорію, кількість і порядок відео з прямим відкриттям отриманого посилання.

## Клавіатурна навігація в шапці

Перший Tab показує «Перейти до вмісту». Enter переносить фокус на `main#main-content`. Прихована після прокрутки верхня смуга та закриті меню мають `inert`. Обидві версії шапки використовують `nav` з назвою «Основна навігація».

На комп’ютері Escape повертає фокус на кнопку відкритого підменю. На мобільному Escape закриває всю навігацію й повертає фокус на «Відкрити меню». Вихід клавішею Tab за межі шапки закриває мобільне меню.

## Сторінки списків новин і подій

На вузькому екрані спочатку йде основний список, за ним бічна панель. Панель не повторює записи з поточної сторінки. Мобільне прев’ю афіші вміщується по висоті без обрізання.

Спершу показуємо актуальні події від найближчої, потім архів від найновішої. Позначка «Архів» є на картці та в деталях. Для події межа проходить опівночі за Києвом, для оголошення — за `activeUntil` або `startDate`. Дата новини теж відображається за Києвом.

Якщо номер сторінки неправильний або такої сторінки вже немає, відкривається початок відповідного списку. У новинах зберігаємо вибрану категорію. Порожня перша сторінка залишається доступною з поясненням.

## Контактна форма

Коли JavaScript вимкнено, замість полів форми показуємо пояснення та пряме посилання на публічну пошту з налаштувань сайту. При помилці надсилання з JavaScript введені дані залишаються у формі.

## Обкладинки відео

На `/media` назви карток і повідомлення «Нічого не знайдено» мають рівень H2 під H1 сторінки. Кожна картка містить одну кнопку на всю площу. Її `aria-labelledby` посилається на окремий видимий заголовок. Порядок кнопок у сітці визначає, куди переходить фокус після довантаження.

Медіатека й «Актуальне слово» використовують `MediaCover`. Спочатку показуємо фото редактора, потім пробуємо обкладинки YouTube у розмірах HQ та MQ. Якщо нічого не завантажилося, показуємо заглушку. Для розпізнаного відео залишаємо кнопку відтворення навіть без фото. Без розпізнаного відео картка зберігає текст, але не відкриває програвач.

## Фото новин

Якщо фото відсутнє або не завантажується, на головній, у списку новин та в блоці «Останні новини» показуємо заглушку з іконкою. На сторінці новини без обкладинки пропускаємо її перегляд, зберігаємо текст і доступні фото галереї.

## Фото подій

На головній, у списку подій та в блоці «Інші події» замість відсутнього фото показуємо наявну заглушку з іконкою. Посилання з картки зберігає назву події. На сторінці події без головного фото пропускаємо фото й кнопку перегляду. Текст залишається доступним.

## Щотижневий розклад богослужінь

На головній, у шапці, футері та контактах показуємо лише записи з відомим днем і правильним часом початку. За помилки в часі завершення залишаємо початок. Для нічної зустрічі на головній біля часу завершення пишемо «наступного дня». Якщо немає придатних записів, на головній показуємо «Уточніть час богослужінь» і кнопку «Контакти» до `/contact`. В інших місцях години приховуємо.

## Фото на сторінках служінь

Картки, обкладинка, портрети відповідальних і новини використовують `ImagePlaceholder`, коли фото немає. Ім’я й посилання на профіль залишаються доступними. Галерея пропускає видалені фото. Якщо завантаження завершилося помилкою, `PhotoViewer` вимикає кнопку збільшення і позначає її «Фото недоступне».

## Контактна форма C1 (2026-10-25)

На `/contact` збережено наявну картку й grid. Усі 4 поля мають видимі labels, required/maxLength; ім’я/email — autocomplete. Server field errors зв’язані через aria-invalid/aria-describedby, фокус повертається до першого проблемного поля після розблокування fieldset. Pending блокує всі поля й кнопку; текст кнопки «Надсилається...». Успіх оголошується через persistent role=status лише після прийняття Resend; помилка — role=alert, введений текст зберігається. Honeypot прихований і виключений з Tab. Статуси використовують наявні theme tokens; жодного таймера приховування повідомлення. Коротка примітка пояснює передачу даних церкві для відповіді.

## Theme

Light theme. Clean, modern church website aesthetic. White/light gray backgrounds with green accent colors. Frosted-glass effects on hero sections. Professional but warm and inviting feel.

## Colors

All components must use CSS custom property tokens from `globals.css` — no hardcoded hex values.

| Role              | CSS Variable         | Value     |
| ----------------- | -------------------- | --------- |
| Primary           | `--color-primary`    | `#4cbd89` |
| Primary text / focus | `--color-primary-text` | `#216e4e` (6.17:1 on white; 5.46:1 on gray-200) |
| Gradient start    | `--gradient-start`   | `#97c74e` |
| Gradient end      | `--gradient-end`     | `#2ab9a5` |
| Page background   | white                | `#ffffff` |
| Surface / section | `--color-gray-100`   | `#f7f8f9` |
| Border            | `--border-color`     | `rgba(0,0,0,0.1)` |
| Text primary      | `--color-gray-800`   | `#343a40` |
| Text body         | `--color-gray-600`   | `#6b7177` (AA on white and 4.64:1 on gray-100, used for testimonial positions and news tags) |
| Text muted        | `--color-gray-500`   | `#6f757a` (AA on white, only 4.39:1 on gray-100) |
| Success           | `--color-success`    | `#28a745` |
| Danger            | `--color-danger`     | `#dc3545` |
| Warning           | `--color-warning`    | `#ffc107` |

### Brand Gradient

```css
background: linear-gradient(150deg, var(--gradient-end) 0%, var(--gradient-start) 50%, var(--gradient-end) 100%);
background-size: 260% 100%;
```

Use `.bg-grad` utility class for decorative backgrounds (bright gradient `--gradient-start/end`).

**Readable gradient** (`--gradient-btn-start: #4e7d2a` → `--gradient-btn-end: #1c7e70`) is shared by `.btn-grad`, `.btn-outline-grad` hover, and `.bg-grad-readable` for text-bearing CTA blocks, badges, active tabs and pagination. White text contrast at the stops is 4.89:1 / 4.92:1. Keep text fully opaque and avoid fading the whole surface on hover. `.gradient-text` uses these darker stops too (≥4.60:1 on gray-100).

Bright `.bg-grad` remains for decoration. Ministry card captions use an **opaque** `.bg-grad-readable` banner so photos cannot reduce white text contrast.

`.all-text-white` colors the wrapper and headings/paragraphs, not every descendant: white buttons retain dark labels (`gray-800` on white = 11.51:1).

## Logo

- The church's original EPS mark is converted to transparent SVG paths in `public/images/logo-dark.svg` and `logo-white.svg`. Preserve the handwritten lettering, cross, and «церква м. Борислав» inscription; do not substitute initials or a typeset name. The EPS's black page backdrop is removed, and the viewBox is cropped to the artwork.
- `ChurchHeader` uses the dark mark (gray-800) on white, 56px tall at all breakpoints. `ChurchFooter` uses the white mark, 224px wide with `max-w-full`. Both use `next/image` with intrinsic dimensions 1203×461; the header image has `priority`. Both logo links point home and have an explicit accessible name.
- Main content accounts for the fixed top bar (44px) plus header padding (24px) and its contents: 56px logo on mobile, 96px nav at `lg` (80px line height + 16px link padding). `app/(front)/layout.tsx` uses `pt-[124px] lg:pt-[164px]` so page content starts below the header.

## Accessibility (WCAG 2.2 AA)

- Green text and hover states on light surfaces use `text-primary-text` / `--color-primary-text`; retain `text-primary` for bright decorative accents on dark surfaces. Avoid reducing text opacity on hover.
- Global `:focus-visible` outline (2px `--color-primary-text`, 2px offset) is defined in the base layer; its white 2px halo is unlayered so utility shadows cannot hide it. Form fields retain the outline and an opaque dark green focus border; never re-add `outline:none`/`ring-0` without a visible replacement.
- `prefers-reduced-motion: reduce` damps animations/transitions globally.
- Skip-link (`Перейти до вмісту`) targets `<main id="main-content">` in `app/(front)/layout.tsx`.
- Header nav: active item gets `aria-current="page"` (via `usePathname()`); the "Про нас" dropdown is a keyboard-operable disclosure (`aria-haspopup`/`aria-expanded`, opens on click+hover, closes on Escape/blur); mobile toggle has `aria-expanded`. The closed mobile menu is inert. Escape returns focus to the toggle. Moving focus outside the header closes the menu. Decorative `<i class="fa…">` icons are `aria-hidden="true"`.
- «Що ви знайдете» зникає разом із заголовком за відсутності повних пар заголовок–опис. Без фото текст займає доступну ширину.
- Homepage FAQ uses grouped native `details` and `summary` with the first answer open initially. Without a complete question and answer, the entire section including its contact sidebar is hidden.
- «Як нас знайти» веде на `/contact#map`. Якір стоїть на спільній сітці контактів і карти з відступом під фіксовану шапку. На телефоні спочатку видно адресу, далі йдуть інші контакти, розклад і карта. На комп’ютері адреса й карта поруч.
- `PageHero` renders the background through `ImageWithFallback` and `next/image` (`fill priority`).

## Typography

- Font faces are local WOFF2 in `public/fonts/`, declared in `app/fonts.css` with the original family names, Unicode ranges and `font-display: swap`. Keep Latin/Cyrillic coverage, existing CSS tokens, source hashes and OFL licenses. Root layout preloads only the body's Roboto Latin/Cyrillic faces. Do not reintroduce `next/font/google` or a remote CSS font import: Google can return URLs that break this Next.js version's build.

| Role        | Font              | Variable         |
| ----------- | ----------------- | ---------------- |
| Headings    | Poppins           | `--font-heading` |
| Body text   | Roboto            | `--font-base`    |
| Accent/Alt  | Playfair Display  | `--font-alt`     |

- Headings: Poppins, weight 500, line-height 1.2
- Each section in `ChurchFooter` has an H2 so its level stays independent of the last heading in `main`. The `footer-title` class controls its size.
- Body: Roboto, 14px (0.875rem), line-height 1.6
- Pre-titles: Playfair Display, italic, `text-2xl`

### Цитати на детальних сторінках

- У профілі служителя (`/team/[slug]`) цитати в біографії мають оформлення №2 «Лапки». Великі зелені лапки стоять ліворуч від тексту Playfair Display. Якщо перший текстовий фрагмент уже містить цитату в парних лапках, прибираємо цю пару лише для показу. Зберігаємо авторське виділення й підпис.
- На сторінці служіння (`/ministries/[slug]`) для біблійного вірша та цитат в описі діє №4 «Гілка». Над текстом Playfair Display розміщена оливкова гілка. Окреме біблійне посилання, якщо є, стоїть під віршем курсивом Roboto. Уривки до 125 символів включно центровані, довші мають менший кегль і рівний лівий край.
- Обидва варіанти без плашки й бічної смуги. Декоративні SVG приховані від скринрідерів. На інших сторінках і в Sanity Studio оформлення залишається попереднім до окремого рішення власника.

## Border Radius

| Context           | Token          | Value  |
| ----------------- | -------------- | ------ |
| Default           | `--radius`     | `3px`  |
| Small             | `--radius-sm`  | `2px`  |
| Medium            | `--radius-md`  | `3px`  |
| Large             | `--radius-lg`  | `4px`  |
| Cards / hero      | `rounded-2xl`  | `1rem` |
| Buttons (round)   | `rounded-full` | `50%`  |

## Component Patterns

### Buttons
- Primary: `.btn .btn-grad` (gradient animated on hover)
- Outline: `.btn .btn-outline-grad` (gradient border, white fill → gradient on hover)
- CTA: `.btn .btn-white` / `.btn .btn-outline-white` on dark backgrounds
- Link: `.btn-link` (underline animation on hover)

### Section Title Pattern
```html
<div class="title text-center">
  <span class="pre-title">Pre-title text</span>
  <h2>Main Title</h2>
  <p>Description paragraph</p>
</div>
```

### Головна · HomeHero

Статичний серверний блок з одним видимим H1, фото громади й двома посиланнями на `/contact#map` та `/about`. У Studio відкрийте «Головна сторінка» → «Перший екран». Фото, точка фокуса, тексти та підписи обох кнопок редагуються у `hero`. Маршрути задано в компоненті. Для екранів до 767 px використовується кадр 4:5, для ширших — 16:9. `getImageProps` формує адаптивні варіанти напряму через Sanity CDN з якістю 90.

### Frosted Glass Hero (PageHero component)
Спільна обкладинка внутрішніх сторінок, зокрема окремих новин і подій. Мінімальна висота 350 px, від `lg` — 450 px. Довгі назви переносяться, за потреби обкладинка росте разом із текстом.

Навігація «Хлібні крихти» містить посилання на батьківські сторінки. Останній елемент без посилання має `aria-current="page"`. Роздільники приховані від читачів екрана.
```
- Background image with `bg-black/55` overlay
- Centered card with `backdrop-filter: blur(16px)`
- Gradient background: `rgba(151,199,78,0.15)` → `rgba(42,185,165,0.15)`
- White border: `rgba(255,255,255,0.22)`
- Box shadow: `0 4px 24px rgba(0,0,0,0.3)`
```

## Layout Patterns

### Три формати екрана

Вимога власника від 22 грудня 2026 року для всього сайту. Під час проєктування та перегляду сторінок окремо продумувати телефон, планшет і великий екран. Для планшета визначати розташування елементів, ширину рядка, відступи й кадрування у вертикальній та горизонтальній орієнтаціях. Між форматами зберігати плавне масштабування. Точки переходу вибирати за вмістом. [Приклад обговорення HOME-03](../docs/design/home.md#home-03--лист-пастора). Наявні сторінки ще не перевірено на відповідність цій вимозі.

### Чинне компонування

- **Select кількох наявних фото новини**: окрема повноширинна кнопка `Select — вибрати фото зі Studio`, поруч із кнопкою upload із пристрою. Обидві — Sanity UI ghost-buttons з hover/focus станами, pointer, мінімальною висотою 44px; при disabled — not-allowed. Діалог із чекбоксами, прев’ю без деформації, скороченими назвами й повним title, пошуком та «Показати ще». Позначення зберігаються між порціями/пошуком. Обрані cards підсвічені, hover має рамку; весь label-card клікабельний. На мобільному — 2 колонки, далі 3/4. Footer показує кількість і «Додати обрані». Вже додані позначено «Вже в галереї», їх не можна дублювати. Ліміт враховує наявні фото; при 10 обидві кнопки disabled. Escape/хрестик/Скасувати закривають діалог, фокус повертається до Select, якщо він доступний. Стандартний item-level Select залишається одиночним для заміни конкретного фото.

- **Select кількох наявних фото новини**: окрема повноширинна кнопка `Select — вибрати фото зі Studio`, поруч із кнопкою upload із пристрою. Обидві — Sanity UI ghost-buttons з hover/focus станами, pointer, мінімальною висотою 44px; при disabled — not-allowed. Діалог із чекбоксами, прев’ю без деформації, скороченими назвами й повним title, пошуком та «Показати ще». Позначення зберігаються між порціями/пошуком. Обрані cards підсвічені, hover має рамку; весь label-card клікабельний. На мобільному — 2 колонки, далі 3/4. Footer показує кількість і «Додати обрані». Вже додані позначено «Вже в галереї», їх не можна дублювати. Ліміт враховує наявні фото; при 10 обидві кнопки disabled. Escape/хрестик/Скасувати закривають діалог, фокус повертається до Select, якщо він доступний. Стандартний item-level Select залишається одиночним для заміни конкретного фото.

- **Доступність пакетного вибору Studio**: picker галереї новин активний за наявності native `onSelectFile` й upload-capable source. Не блокувати control через optional legacy `onUpload`, якого Sanity 4.22 не передає для image arrays. ReadOnly, 10 наявних фото або вимкнені uploads лишають control недоступним.
- **Container**: `.container-larexa` — responsive max-width container (up to 1200px)
- **Sections**: `py-12 md:py-16` default section padding (set in base styles)
- **Grid**: Flexbox-based with `-mx-4` / `px-4` columns pattern
- **Sidebar layout**: `w-full md:w-1/4` sidebar + `w-full md:w-3/4` main content
- **Cards**: `shadow-card` / `shadow-hover` with `transition-all duration-300`
- **Список новин**: `NewsCard` — `grid grid-cols-1 sm:grid-cols-2 gap-6`, картки `h-full`.
- **Фото новини** (`/news/[slug]`, `NewsPhotoGallery`): основне фото й до 10 додаткових утворюють одну групу лайтбокса. Основне фото тепер `w-full h-auto`, повний кадр. Додаткові — після тексту, перед back-link; h2 «Фотогалерея» лише за наявності фото. Мозаїка CSS columns: 1 на mobile, 2 від `sm`, 3 від `lg`; для 1/2 фото максимум 1/2 колонки. Порядок — вниз по колонці відповідно до Studio. `gap-4`, `mb-4`, `break-inside-avoid`, `rounded-xl`; тайли — клавіатурно доступні `PhotoViewer`-кнопки з cursor-zoom-in. Intrinsic dimensions, `w-full h-auto`, LQIP і lazy loading; `originalImageUrl()` дає повну роздільність + `q=100`, `unoptimized` вимикає стиснення Next. Alt із CMS або назва + номер фото. У Studio — labeled native multiple file picker «Завантажити кілька фото», лічильник вільних місць і `role=alert` для непідтримуваної/завеликої добірки, native upload progress на кожному елементі.
- **Час подій.** На головній, у списку та на сторінці події показуємо київські дату й час. У бічному списку й прев’ю Studio показуємо київську дату без часу.
- **Список подій**: `EventCard` — мозаїка CSS columns (`columns-1 sm:columns-2 gap-6`), картки `break-inside-avoid mb-6` природної висоти. Порядок читання — вниз по колонці, потім наступна. Афіші повністю видимі: URL без фіксованої висоти, `ignoreImageParams()` зберігає весь оригінал навіть за наявності crop/hotspot у CMS; `Image` має розміри з asset metadata та `w-full h-auto`, без zoom на hover. Бейдж під афішею. На `/events/[slug]` основна афіша так само має природну висоту в `max-w-3xl`. Мініатюри sidebar та головний EventsSlider мають окреме компонування.
- **Картки подій на головній (`EventsSlider`)**: контейнер фото = `aspect-[3/2]`, що збігається з доставленим фото 3:2 (`urlFor 800×533`) → `object-cover` показує все зображення без обрізки (раніше була фіксована висота → сильний кроп).
- **Порядок секцій головної** (`app/(front)/page.tsx`): Hero → **Live-банер «Наживо»** (умовно, одразу під Hero — лише під час ефіру) → Найближчі події → Хто ми (тизер місії + CTA «Дізнатися більше → /about») → [Лист пастора](#лист-пастора-на-головній) (за замовчуванням старший пастор із `teamMember`, без почесних) → **Розклад богослужінь** → Що ви знайдете → Новини → Свідчення (лише за наявності записів із CMS після відсіву демонстраційних цитат, одна або кілька карток у статичній сітці) → FAQ → **Актуальне слово** → фінальна CTA. **«Актуальне слово»** (`FeaturedSermon`) — проповідь, обрана вручну в Studio (`homepage.featuredSermon`, weak-ref на `mediaItem`, фільтр `category=="проповідь"`); якщо не обрано — фолбек на найновішу (`LATEST_SERMON_QUERY`). Одне reference-поле в singleton → дві одночасно неможливі. Обкладинка відкриває `Lightbox`; null-guard ховає секцію, якщо проповідей нема. Секція стоїть **внизу** (раніше була зверху). Секцію «Про нашу церкву» (`AboutWithStats`) **прибрано** як дубль місії; повна місія/історія/статистика йдуть на /about. Розклад піднято рано — час/місце ключові для гостя. (`AboutWithStats` лишається у `components/` для повторного використання статистики на /about.)
- **Сторінка /media** (`app/(front)/media/`): СЕРВЕРНИЙ пошук/фільтр (масштаб на тисячі відео), але керований **клієнтськи без навігації** — кнопки категорій з `aria-pressed`, вибір проповідника й пошук (debounce 350мс) викликають Server Action `searchMedia({category,speaker,q}) → {cards,total}` у `useTransition`; оновлюється **лише грид** — під час завантаження грид притлумлюється (CSS `opacity`, `motion-reduce:transition-none`), потім результати міняються на місці й яскравішають (БЕЗ ремоунту/AnimatePresence → без мерехтіння й «стале»-кадру), решта сторінки не смикається. Вибір категорії чи проповідника скасовує таймер і одразу застосовує введений текст. Застарілі відповіді пошуку та довантаження ігноруються. URL оновлюється після отримання актуальної видачі (`history.replaceState`) — лінк лишається шеровним; прямий вхід/SEO рендериться серверно з `searchParams`. **«Завантажити ще»** (`loadMoreMedia`) доакумульовує по `MEDIA_PER_PAGE=12`. Статус повідомляє про завантаження, кількість, відсутність результатів або помилку. При помилці фільтра зберігаємо попередню добірку та URL і пропонуємо повторити запит. Картки — однакові висоти; теги = некліковані чіпи; клік → `Lightbox`. Категорії (8): Всі, Трансляції, Проповіді, Пісні, Свідчення, Вірші, Програми, Різне. Для карток і «Актуального слова» пріоритет має обкладинка Sanity. Для YouTube використовуємо `hqdefault` з `object-cover` і `quality=90`. У разі помилки завантажуємо `mqdefault`.
- **Дозавантаження відео й фото**. Після Enter або пробілу на «Завантажити ще» фокус переходить на першу додану картку, зокрема після останньої порції. Якщо користувач перейшов далі під час очікування або натиснув мишею, фокус програмно не переносимо. Обидва лічильники мають `role="status"` та `aria-atomic="true"`.
- **Навігація — «Медіа» = випадаюче меню** (`components/ChurchHeader.tsx`): діти **Відео** (`/media`) і **Фото** (`/media/photos`); підхоплює наявні `DropdownMenu`/`MobileDropdown`. Активний пункт = зелений `text-primary`; **батьківський пункт теж підсвічується**, коли активний будь-який його дочірній маршрут (`isParentActive` — «Медіа» на /media[/photos], «Про нас» на /about,/history,/team). Футер (`ChurchFooter` quickLinks) теж лінкує обидва.
- **Сторінка /media/photos** (`app/(front)/media/photos/`): бенто-галерея, що **агрегує ВСІ фото з `ministry.gallery`** (єдине джерело — ті самі фото, що на сторінках служінь; новий `MINISTRY_GALLERIES_QUERY`). Сервер флетенить+шафлить (рандом, решафл per-ISR); клієнт `PhotoGallery` показує 12 і «Завантажити ще» (client slice, бо обсяг обмежений). Сітка — `grid-flow-row-dense` + фікс `auto-rows` + `object-cover` (без дисторшну, як `PhotoGalleryGrid`; кожен 6-й тайл великий `lg:col-span-2 lg:row-span-2`, причому **кожен другий великий притискається праворуч** через `idx%12===6 → lg:col-start-2` — щоб бенто не було одноманітним); LQIP blur-плейсхолдери. Клік → `ImageLightbox` (повний екран, Esc/бекдроп, ←/→ + стрілки, focus-trap, restore). **Індекс живе всередині лайтбокса** (не в сітці) → навігація не ре-рендерить галерею; видиме фото `key={index}`+`priority` (миттєвий blur), сусіди префетчаться off-screen → ◀▶ без лагу. Без видимих підписів — назва служіння лише в `alt`.
- **Сторінка служіння — новини** (`app/(front)/ministries/[slug]/`): розділ «Новини служіння» (`NewsSlider`) тепер показує **лише** новини, прив'язані до цього служіння через поле `news.ministries` (weak-references). Фільтр серверний — `MINISTRY_NEWS_QUERY` (`$slug in ministries[]->slug.current`) у тому ж `Promise.all`; null-guard `newsData.length > 0` ховає секцію, якщо прив'язаних новин нема (раніше тягнулась глобальна `NEWS_QUERY` — усі новини). Головна `NewsSlider` лишається на `NEWS_QUERY` (усі).
- **Сторінка служіння — відповідальні** (`app/(front)/ministries/[slug]/page.tsx`): `ministry.leaders[]` (масив weak-ref→`teamMember`). **1 особа** → горизонтальний card `bg-gray-50 rounded-xl p-6` з підписом «Відповідальний за служіння», круглим фото (`w-16/20`, hover-ring) та ім'ям, лінк на `/team/[slug]`. **2+** → блок `bg-gray-50 rounded-xl p-6` з підписом-`<p>` «Відповідальні за служіння» + сітка міні-карток (`grid sm:grid-cols-2 gap-4`): кругле фото `w-14` + ім'я, кожна лінк на `/team/[slug]`, hover-ring `ring-primary`, ім'я `group-hover:text-primary-text`. Перед підрахунком пропускаємо видалені профілі й записи без імені або slug. Без чинних профілів блок відсутній. (Нативні `<a>` → keyboard-доступні, глобальний `:focus-visible`.)
- **Портрети команди**. На `/team` і `/team/[slug]` відсутній або пошкоджений портрет замінює фірмова заглушка у тій самій рамці. Картка зберігає посилання на профіль. Без придатного посилання на фото профіль пропускає `Person.image` і кнопку перегляду. Якщо файл не завантажився у браузері, кнопка стає недоступною.
- **Команда — відповідальність за служіння** (`teamMember.responsibility` — масив рядків): детальна `/team/[slug]` показує **ВСІ** як pills (`border border-primary text-primary rounded-full`, по одному на рядок) + усі в Person JSON-LD `jobTitle`; загальна `/team` (`TeamSection`) показує у підписі картки **лише перший** (`raw[0]`).
- **Фотогалерея служіння — лайтбокс** (`PhotoGalleryGrid`): компактна мозаїка до 7 тайлів із `PhotoViewer`; переглядач включає всі фото галереї та основне фото служіння. Thumb/full мають повну роздільність + `q=100`, `unoptimized`; layout-кадрування мозаїки збережено, у viewer повний кадр. `MINISTRY_BY_SLUG_QUERY` проєктує dimensions основного фото й галереї, LQIP, `_key`.
- **Спільний лайтбокс** (`PhotoViewer` → `ImageLightbox`): native `dialog.showModal()` на весь viewport, напівпрозорий темний фон, фото з `object-contain` до 92vw/88vh; кнопки 48px, закриття вгорі, стрілки по боках, лічильник унизу. Esc/бекдроп закриває, ←/→ гортає, крайні кнопки disabled; фокус утримує browser modal, після закриття повертається на тригер, scroll блокується. Використовується на news/event/ministry/team detail, у rich text (окрема група inline-фото тексту), history і груповому фото команди. На `/media/photos` плитки отримують адаптивні прев’ю з Sanity CDN (`q=80`, `fit=max`, `auto=format`, ширина за `srcset` і `sizes`). Повнорозмірні `q=100` для поточного й сусідніх фото завантажуються після відкриття переглядача. Hero-фони й картки-посилання залишаються навігаційними елементами.
- **Live-банер «Наживо»** (`components/sections/LiveBanner.tsx`, спільний — головна під Hero + /media): **світла секція** у стилі сайту (`bg-gray-100`, `py-8 lg:py-12`) з пульсуючою червоною крапкою + червоний підпис «Наживо», заголовок `text-gray-800`, вбудований YouTube-плеєр (`max-w-2xl`, `rounded-2xl shadow-card`) поточного ефіру. Рендериться лише коли `getLiveVideoId(channelId)` повертає id (детекція через YouTube Data API `search.list eventType=live`, кеш 15 хв — спільна fetch-URL для обох сторінок, у межах free-quota 10k/добу). Конфіг: `siteSettings.liveStream.channelId` (+ `label`, фолбек «Пряма трансляція») у Studio + env `YOUTUBE_API_KEY`. Поза ефіром / без конфігу — нічого не додає.
- **Заглушка фото служіння** (`components/ui/ImagePlaceholder.tsx`): головне фото служіння опційне (`ministry.image` без `required`). Де фото нема — замість `<Image>` рендериться `ImagePlaceholder` (брендовий `.bg-grad` блок + декоративна біла іконка-фото `aria-hidden`, `absolute inset-0`/`w-full h-full`), у тому ж aspect-боксі (картка `MinistryCard` 4:3 під банером назви; детальна 16:9). `MinistryGrid` передає `image={item.image ? urlFor(...) : null}`. Reuse у картці й на детальній.
- **Картка новин (NewsSlider) — одна назва служіння** замість усіх додаткових категорій (раніше всі `categories` ламали картку при великій кількості). Рядок дати: `time` `shrink-0`, контейнер `min-w-0`, після роздільника один компактний `<span class="truncate max-w-[160px]" title={ministry}>` (повна назва в `title`; обрізка не деформує картку/дату). Назва = `ministries[0]->title` (додано в `NEWS_QUERY` + `MINISTRY_NEWS_QUERY`); показується лише якщо є. Спільний компонент → діє і на головній, і на сторінці служіння.
- **Медіа-бібліотека Studio** (`sanity-plugin-media`, `media()` у `sanity.config.ts`): глобальний asset source — у будь-якому полі фото кнопка «Select» відкриває бібліотеку раніше завантажених (прев'юшки, прокрутка, пошук, сортування за датою/розміром/назвою) + окрема вкладка «Media».
- **Studio-інпути категорій новин** (`sanity/components/CategoryInput.tsx`): `mainCategory` → `CategoryInput` (single `@sanity/ui` Autocomplete, патерн `SpeakerInput`); `categories` → `MultiCategoryInput` (chip-мультивибір — обрані як чіпи `tone="primary"` з кнопкою-«×» `aria-label`, додавання через Autocomplete із синтетичною «➕ створити» опцією). Опції = `schemaType.options.list` ∪ розрізнені наявні значення (`useCategoryOptions`), із додаванням нового. Замінили `TagInput`-`<datalist>` (підказки, не дропдаун) лише в `news`; `TagInput` лишається в `event`/`mediaItem`/`aboutPage`. Dev-only warning `disableTransition` (internal @sanity/ui 3.2.0) — навмисно не чіпаємо.
- **Секції /about** (`app/(front)/about/page.tsx`): PageHero → Хто ми+місія (білий, градієнт-блок місії) → Наша історія (`bg-gray-100`, наратив + лінк /history) → У що ми віримо (білий, [«Дім + символи»](#дім--символи-на-about)) → Наші цінності (**`bg-gray-100`** — stagger 3-колонки; картки `bg-white shadow-card`, акцентна — `bg-grad`; розподіл динамічний `i % 3`) → Чого очікувати (білий, icon-list `text-base`/заголовки `text-xl` + CTA /contact) → Керівництво (`bg-gray-100`, лінк /team) → Статистика (білий, `AboutWithStats` — картки цифр `rounded-2xl px-6 py-8`) → CTA-градієнт. Фони чергуються white/`bg-gray-100`. Увесь контент (вкл. числа статистики) — singleton `aboutPage` через `getAboutPage()`, fallback `lib/about-data.ts`.

## Icons

Inline SVGs where needed. **Font Awesome is self-hosted** via the `@fortawesome/fontawesome-free` npm package (CSS imported once in `app/layout.tsx`, pinned to 6.x) — no external cdnjs request. Use the same `fas`/`far`/`fab` class names; mark decorative icons `aria-hidden="true"`.
