# Architecture Context

## Події на головній

[Головна](../app/(front)/page.tsx) передає в [EVENTS_QUERY](../app/(front)/events/queries.ts) ті самі параметри часу та використовує ту саму умову актуальності CURRENT, що й каталог. Один запит повертає дві незалежні вибірки з опублікованих записів із назвою, датою та slug. Обидві впорядковано за моментом початку, потім за _id.

- `upcoming` містить до трьох записів. Зображення перевіряється за наявністю файлу. Спільний [EventPoster](../app/(front)/events/components/EventPoster.tsx) використовує повний кадр, ImageWithFallback та PhotoViewer.
- `important` містить перший актуальний запис із `event.isImportant == true` або null. Він може бути поза трійкою. Поле булеве й необов’язкове, для нових записів початкове значення false. Відсутність поля рівнозначна вимкненню.

Обидві частини рендеряться на сервері. Інтервал ISR головної 60 с. Після публікації чи завершення строку наступні запити оновлюють кеш. Уже відкрита вкладка не перемикає записи за таймером. [Інструкція для Studio](ui-context.md#афіші-20-на-головній).

## Каталог подій

[Сторінка /events](../app/(front)/events/page.tsx) використовує серверну пагінацію. [Запити](../app/(front)/events/queries.ts) отримують однакові `today` і `now`. Перший повертає загальну кількість записів, кількість актуальних і ID найближчого актуального запису з датою від початку поточної доби за Києвом. Враховано обидва типи, бо анонс зустрічі в Studio може бути оголошенням. Оголошення за попередні дні з чинним дедлайном залишаються в календарі.

Другий запит ставить цей ID першим, далі сортує актуальні записи від найближчої дати, архів від найновішої, за рівної дати сортує за `_id`. GROQ повертає тільки зріз `[$start...$end]` по шість записів. Виділена подія займає одне місце першої сторінки. [EventCalendar](../app/(front)/events/components/EventCalendar.tsx) виключає її з рядків, групує решту за київським місяцем і роком окремо для календаря й архіву. Архів починається на сторінці `floor(current / 6) + 1`, якщо є минулі записи. Посилання «До архіву» враховує цей номер.

Номер сторінки проходить [спільну перевірку](../lib/pagination.ts). Перша адреса — `/events`, наступні — `/events?page=2` тощо. Переходи вказують на `#events-list` або `#archive`. Адреса зберігає позицію в каталозі за незмінного складу подій. Після нових публікацій чи зміни статусу склад сторінок може змінитися. Перевірки — [пагінація](../scripts/check-pagination.ts) і [афіші](../scripts/check-event-images.tsx).

## Новини окремого служіння

На `/ministries/[slug]` серверний `MINISTRY_NEWS_QUERY` відбирає до п’яти записів за `$slug in ministries[]->slug.current`, від найновіших, із сортуванням за `_id asc` за однакової дати. Враховано всі зв’язки новини, видалені слабкі посилання не дають збігу. `MinistryNews` виводить перший матеріал зі вступом та до чотирьох коротких. Порожня добірка не створює секцію.

## Каталог новин

`/news` читає з URL `category`, `ministry` та `page`. За наявності `ministry` вибірка й підрахунок використовують ті самі зв’язки, що й сторінка служіння. Назва служіння та перехід до всіх новин замінюють загальні рубрики й бічну добірку. Параметр служіння має пріоритет над рубрикою, зберігається у пагінації, canonical і переході на першу сторінку. Невідоме служіння повертає на `/news`.

У загальному каталозі працюють рубрики. Серверні запити в `app/(front)/news/queries.ts` відбирають шість публікацій на сторінку за `publishedAt desc, _id asc`. Фільтр використовує точне значення `news.mainCategory`. Із десяти останніх матеріалів відкидаємо ID поточної сторінки й показуємо до чотирьох інших. За порожньої добірки колонка не створюється.

`NEWS_CATEGORIES_QUERY` читає лише основну категорію кожної новини та необов’язковий масив рядків `siteSettings.newsCategoryOrder`. Функція `categoryList` на сервері рахує кількість для всього архіву, прибирає невикористані пріоритети й додає решту рубрик за українською абеткою. Матеріали без категорії входять у «Усі новини». Браузер отримує готові назви й числа. Дані публікацій і фільтрація залишаються на сервері. Міграція не потрібна.

## Афіша й Журнал на головній

`homepage.servicePoster` і `homepage.newsMagazine` — необов’язкові об’єкти в `HOMEPAGE_QUERY`. Для кожного порожнього або відсутнього підпису компоненти беруть текст із `lib/home-updates.ts`. Міграція не потрібна. `ServicePoster` отримує адресу та нормалізовані зустрічі через `getSiteSettings()`. Спільні правила `serviceSchedule` для розкладу й JSON-LD збережені.

`NEWS_QUERY` відбирає максимум п’ять новин із заголовком, датою й адресою за `publishedAt desc, _id asc`. `NewsMagazine` виводить вступ лише першого матеріалу, використовує `ImageWithFallback` і пропускає порожню добірку. Каталог і `MINISTRY_NEWS_QUERY` мають власні запити.

`HomeUpdatesInput` використовує ті самі компоненти й стилі в `HomeSectionPreview`. Запити до опублікованих налаштувань або новин виконуються лише після відкриття перегляду. [Як редагувати](ui-context.md#афіша-й-журнал-на-головній).

## Хто ми на головній

`homepage.ourVision` — необов’язковий об’єкт. `getHomepage()` та `OurVisionInput` використовують `initialVision` із `lib/our-vision.ts` лише за відсутності об’єкта. Початкові знімки посилаються на два наявні оригінали Sanity. Міграція не потрібна. Після першого збереження очищені поля залишаються порожніми. Без заголовка, вступу й місії або при `visible: false` секція не рендериться.

`OurVision` і його стилі спільні для сайту й перегляду чернетки. З «Листом» спільні формат абзаців, декоратор `accent`, рендеринг виділених слів та оформлення надзаголовка. `HomeSectionPreview` також використовується в «Житті громади». `HOMEPAGE_QUERY` перевіряє доступність кожного з двох зображень, а `visionPath` перевіряє внутрішній шлях у Studio та під час рендерингу. [Інструкція редактора](ui-context.md#хто-ми-на-головній).

## Життя громади

`homepage.communityLife` — масив трьох `communityBlock`. Один об’єкт містить необов’язкове `image` із точкою фокуса й обов’язкові `title`, `description`, `secondTitle`, `secondDescription`. Порядок задає редактор. `HOMEPAGE_QUERY` перевіряє наявність фото, `getHomepage()` не підставляє демонстраційні дані. `CommunityLife` та `community-life.css` спільні для сайту й [перегляду в Studio](ui-context.md#життя-громади-на-головній).

Одноразова міграція з шести карток виконується через `pnpm run migrate:community-life`. Без параметрів скрипт читає стан і ревізію. `--write <ревізія>` додає блоки за ключами старих карток (0+1, 2+5, 3+4) та завантажує три погоджені фото. Зберігає попереднє поле до розгортання. Після перевірки Production повторно прочитайте ревізію. `--cleanup <нова-ревізія>` звіряє всі тексти й прибирає тільки `whatYouFind`. Скрипт зупиняється за наявності чернетки чи зміни ревізії. Перед відкатом на версію зі старими картками відновіть лише це поле з історії документа або резервної копії. Старі файли медіатеки залишаються.

## Лист пастора

`homepage.pastorGreeting` — необов’язковий об’єкт у групі «Вітання пастора». Спільний шаблон `lib/pastor-letter.ts` використовують Studio та `getHomepage()`, якщо немає об’єкта. Після його появи порожні поля не заповнюються повторно. `visible: false` або відсутність змісту приховує секцію. Міграція не потрібна.

`HOMEPAGE_QUERY` повертає лист і `greetingProfile` одним запитом. Автоматичний вибір — перший за порядком непочесний старший пастор. У режимах `member` та `custom` використовується слабке посилання на `teamMember`. Видалений профіль не підміняється іншим. Посилання формується з поточного slug, окреме фото має пріоритет. Активи перевіряються перед створенням URL.

Головна і Studio використовують спільні `PastorGreeting` та `pastor-letter.css`. Клієнтський перегляд `PastorLetterInput` відображає чернетку, підвантажує опублікований профіль і змінює ширину контейнера. [Редагування та три формати](ui-context.md#лист-пастора-на-головній).

## Літопис церкви

Сторінка `/history` паралельно читає `pageHeroes.historyHero` і опублікований документ `historyPage` з однойменним фіксованим ID. Оновлення сторінки через ISR з інтервалом 60 секунд. [Запит](../app/(front)/history/queries.ts) повертає масив `events[]` з полями `_key`, `year`, `title`, `description`, `photos[]`. Це окремі записи літопису. Календар `event` і текст `aboutPage.historyParagraphs` залишаються незалежними.

До першої публікації [сервер](../app/(front)/history/history.ts) показує чотири записи з [початкових даних](../lib/history-data.ts) та три локальні фото громади біля «Сьогодні». Шаблон Studio створює лише тексти. Після публікації джерелом є документ цілком, без домішування початкових фото чи видалених подій. Studio вимагає хоча б одну подію. Якщо в опублікованих даних немає придатних рядків, блок прихований. Сортування стабільне за спаданням року, «Сьогодні» має пріоритет.

У [схемі](../sanity/schemaTypes/historyPage.ts) `photos[]` містить до 10 зображень із необов’язковими `caption` та `alt`. Для пакетного додавання застосовано `GalleryInput`. Перевіряємо посилання та розміри ресурсу після розіменування. Клієнту передаємо готові URL мініатюр і повнорозмірних фото. Клієнтський `Chronicle` керує відкритим рядком, `PhotoViewer` відкриває альбом. Серверний `Panorama` використовує фасад з `/about`. Перевірки в [check-history.tsx](../scripts/check-history.tsx).

## Галерея служіння й віровчення

**Сторінка /about.** Схема `sanity/schemaTypes/aboutPage.ts` зберігає у `aboutPage.beliefs[]` обов’язкові `title` і `text`, ключ Sanity `_key` та необов’язковий рядок `iconKey`. Масив не має ліміту в десять елементів. `ABOUT_PAGE_QUERY` → `getAboutPage()` → серверний компонент `Beliefs`. Він використовує `_key` як React key. Порядок зберігається. Записи без ключа, заголовка або тексту пропускаємо. Якщо не залишилося жодного повного запису, діє попереднє правило відновлення всього списку з `ABOUT_FALLBACK`. Очищення масиву не приховає секцію.

**Вибір символу.** Studio та сайт використовують спільний [реєстр](../lib/belief-symbols.ts) і [SVG-компонент](../components/BeliefSymbol.tsx). Явний вибір редактора має пріоритет. Для старих записів без вибору зіставляємо сталі ключі `belief-0`…`belief-9` з полем `legacyKey`, незалежно від заголовка й місця в масиві. Для нових записів без вибору та невідомих значень показуємо гілочку. Зміни контенту потрапляють на сайт через ISR із 60-секундним інтервалом ревалідації. Міграція наявного документа не потрібна. Не запускайте `seed:about` для оновлення символів, бо він замінює документ.

**[Путівник на /about](ui-context.md#путівник-на-about).** Один запит `ABOUT_PAGE_QUERY` повертає документ і `ministryCount` з тим самим фільтром, що й каталог `MINISTRIES_QUERY`. Обидві сторінки мають ISR 60 с. Якщо критерії каталогу зміняться, оновіть і підрахунок. [getAboutPage](../lib/about.ts) підставляє кількість, включно з нулем, лише для `stats[].fromCatalog`. Інші числа й підписи походять зі Studio. Для production 31 грудня 2026 позначено наявний пункт `stat-2` без зміни інших чисел, заповнено три фото, внутрішні адреси й день. Не запускайте для цього повторне наповнення всього документа.

Фото `expectPhoto`, `leadershipPhoto`, `ctaPhoto` проєктуються лише для наявних ресурсів. `PhotoViewer` відкриває оригінал групового фото. Внутрішні адреси перевіряються на вході та під час читання. Розклад і адресу [AboutGuide](../app/(front)/about/AboutGuide.tsx) отримує з уже завантажених налаштувань сторінки.

**Цінності на /about.** [Сторінка](../app/(front)/about/page.tsx) виводить `aboutPage.values[]` єдиним списком у порядку [getAboutPage()](../lib/about.ts). Позиція в списку визначає номер, `iconKey` — символ. Для невідомого ключа використовується серце. Усі картки мають однаковий градієнт. У схемі збережено приховане поле `featured` для сумісності з наявними документами. Значення не впливає на відображення. Міграція і повторне наповнення не потрібні.

**Служіння.** На `/ministries/[slug]` після перевірки активів `PhotoGalleryGrid` бере перші сім фото з `galleryPhotos`. Лише для заголовка вибирає до двох різних `thumbUrl` з цієї мозаїки. `AlbumPrint` повторно використовує ті самі URL. Відбитки не входять до `viewerPhotos` окремими елементами. Основне фото та вся галерея залишаються доступними в початковому порядку. Нових запитів GROQ, полів служіння або копій зображень у Sanity немає.

## Контакти · Візит

Сторінка `/contact` використовує наявні `getSiteSettings()` і `getPageHeroes()` з ISR 60 с. Координати для Google Maps і маршруту беруться з одного `geo`. Сервер повертає всі перевірені записи `serviceSchedule` у порядку Studio. Клієнтський `ContactSchedule` додає одну позначку за допомогою `nextServiceIndex` за часом Europe/Kyiv, оновлює вибір на межі хвилини й при поверненні на вкладку. Часова позначка не потрапляє в статичний HTML. Без JavaScript весь розклад залишається доступним. Схема Sanity та запити збережені.

## Контактна форма C1 (2026-10-25)

`/contact/components/ContactForm` → page-local `actions.ts` (Server Action) → Zod-validation/honeypot → адреса одержувача з серверного env або `getSiteSettings()` → `delivery.ts` (server-only) → Upstash REST EVAL (атомарні ліміти між instances) → Resend HTTP API. Ключі тільки в server env, plain-text лист, visitor email лише Reply-To. Звернення не зберігаються у CMS/browser/application logs; Redis має тільки HMAC keys/counts із TTL. Конфігурація відсутня/сервіс не відповідає → помилка, без удаваного успіху. Докладно: `docs/contact-form.md`; реальний email/Redis QA потребує конфігурації. Нових Sanity-схем або API routes немає.

## Studio: пакетний вибір наявних фото (2026-10-25)

`news.gallery` має `GalleryInput` із двома кнопками: native multiple upload через `onSelectFile` і `Select — вибрати фото зі Studio`. Другий шлях відкриває `GalleryAssetPicker`: `useClient` поточного Studio workspace + параметризований `defineQuery` до `sanity.imageAsset`, пошук за originalFilename, стабільне сортування й порції по 40. Це окремий picker для масиву; `sanity-plugin-media` 4.3.6 у single-image source одразу повертає один asset і не реалізує потрібний multi-select. Вибрані assets додаються одним native `onInsert` (унікальні `_key`, image `_type`, weak asset refs, `skipInitialValue`, `open:false`); масив цілком не перезаписується. Основне image-поле лишається одиночним. Власних токенів, API routes чи CMS-клієнта для upload немає.

`event-source-polyfill@1.0.31` має відтворюваний pnpm patch у `patches/`: лише його recoverable heartbeat message `No activity within … Reconnecting.` логовано як warning, щоб Next dev overlay не перекривав Studio. Події error/reconnect, retry/backoff та справжні мережеві/HTTP помилки збережено. Патч не усуває мережеві розриви й не вимикає live sync.

### Studio: пакетний вибір наявних фото (2026-10-25)

`news.gallery` має `GalleryInput` із двома кнопками: native multiple upload через `onSelectFile` і `Select — вибрати фото зі Studio`. Другий шлях відкриває `GalleryAssetPicker`: `useClient` поточного Studio workspace + параметризований `defineQuery` до `sanity.imageAsset`, пошук за originalFilename, стабільне сортування й порції по 40. Це окремий picker для масиву; `sanity-plugin-media` 4.3.6 у single-image source одразу повертає один asset і не реалізує потрібний multi-select. Вибрані assets додаються одним native `onInsert` (унікальні `_key`, image `_type`, weak asset refs, `skipInitialValue`, `open:false`); масив цілком не перезаписується. Основне image-поле лишається одиночним. Власних токенів, API routes чи CMS-клієнта для upload немає.

`event-source-polyfill@1.0.31` має відтворюваний pnpm patch у `patches/`: лише його recoverable heartbeat message `No activity within … Reconnecting.` логовано як warning, щоб Next dev overlay не перекривав Studio. Події error/reconnect, retry/backoff та справжні мережеві/HTTP помилки збережено. Патч не усуває мережеві розриви й не вимикає live sync.

## Stack

| Layer       | Technology                      | Role                                      |
| ----------- | ------------------------------- | ----------------------------------------- |
| Framework   | Next.js 16 (App Router) + TS    | SSG/SSR, routing, React Server Components |
| CMS         | Sanity v4                       | Контент, медіа, вбудоване Studio (+ `sanity-plugin-media` — бібліотека ассетів) |
| CMS Client  | next-sanity + @sanity/image-url | GROQ-запити, генерація URL зображень      |
| Styling     | Tailwind CSS v4 + globals.css   | Utility-first + кастомна дизайн-система   |
| Types       | Sanity TypeGen                  | Автогенерація TS-типів з GROQ-запитів     |
| Deploy      | Vercel                          | CI/CD, edge functions, preview            |
| Fonts       | Local WOFF2: Poppins, Roboto, Playfair Display (`public/fonts/`, `app/fonts.css`) | [Спільні стилі](../app/headings.css) для сторінок і переглядів секцій у Studio. Шрифти завантажуються локально |

## System Boundaries

- `app/(front)/` — Публічні сторінки (homepage, news, ministries, history)
- `app/(front)/components/` — Компоненти ТІЛЬКИ для homepage
- `app/(front)/news/components/` — Компоненти ТІЛЬКИ для сторінок новин
- `app/(front)/events/` — [каталог подій](#каталог-подій) з EventCalendar і EventsPagination та окрема сторінка `/events/[slug]`.
  - Запити календаря отримують `today` (київська північ у UTC) та `now` з одного моменту часу. У GROQ визначаємо актуальність до пагінації. Деталь і список використовують однаковий вираз `CURRENT`. Для JSON-LD `Event` потрібна актуальна подія з явно заданою назвою церкви або її повною адресою з `getSiteSettings()`. Інші місця з вільного поля показуємо як текст без підстановки адреси церкви.
- Для подій `lib/utils.ts` використовує `Europe/Kyiv`. На головній `startOfKyivDay(now)` дає київську північ у UTC для `$today`. У `EVENTS_QUERY` порівняння через `dateTime()` залишає подію до кінця її київської доби, а оголошення — до `activeUntil` включно або до `startDate`, якщо дедлайн відсутній.
- `app/(front)/ministries/components/` — Компоненти ТІЛЬКИ для списку служінь
- `app/(front)/ministries/[slug]/components/` — Компоненти для деталей служіння
- `app/(front)/team/components/` — Компоненти для сторінки команди (TeamSection, HonorarySection, TeamPhotoBanner, TeamMemberCard)
- `app/(front)/**/queries.ts` — GROQ-запити, локальні для кожної сторінки
- `app/studio/` — Sanity Studio (не модифікувати вручну)
- `components/` — Спільні компоненти (Header, Footer, HeroGradientImage, PageHero, PageIntro, PlaceholderPage, NotFoundView, **PortableTextBody** — рендер Portable Text-тіла для детальних сторінок news/event/ministry/team, мапить блоки на типографіку сайту, fallback на `<p>` для legacy-рядка)
- [`ChurchFooter`](../components/ChurchFooter.tsx) — серверний компонент. Спільний `SITE_SETTINGS_QUERY` читає `siteSettings.footerMinistries[]->` у порядку редактора та `homepage.ourVision.heading` для гасла. `getSiteSettings()` передає їх разом із контактами, розкладом і соцмережами. Окремого запиту футера немає. Добірка містить до п’яти унікальних слабких посилань на `ministry`. Видалені документи, пусті назви та записи без slug пропускаються. Порядок каталогу незалежний. [Правила редагування](ui-context.md#футер--зелений-покажчик).
- `app/not-found.tsx` — глобальний 404 для незіставлених URL (додає Header/Footer вручну, бо root layout без хрому); `app/(front)/not-found.tsx` — 404 для `notFound()` усередині сайту (хром із (front)-layout); `app/(front)/error.tsx` — error-межа сегмента (Client Component)
- `components/sections/` — Спільні секційні компоненти
- `components/ui/` — Базові UI-компоненти (MinistryCard)
- `sanity/lib/` — Sanity client, image helper, спільні запити, згенеровані типи
- Сторінки служінь. GROQ перевіряє наявність документа зображення через `asset->url`. Перед побудовою URL для карток, портретів, новин і галереї `hasImageAsset` перевіряє формат посилання Sanity. У переглядач потрапляють тільки доступні за даними CMS фотографії. Помилки завантаження обробляє `ImageWithFallback`.
- `sanity/lib/queries.ts` — ТІЛЬКИ спільні GROQ-запити (використовуються 2+ сторінками)
- `sanity/schemaTypes/objects/richText.ts` — `richTextBlocks`: ЄДИНЕ означення Portable Text-тулбару (заголовки H2–H4+цитата = розмір тексту, жирний/курсив/підкреслення, списки, посилання, вбудовані зображення з alt), спільне для body-полів news/event/ministry/teamMember. Excerpt-поля (`text`/`description`/`shortDescription`) лишаються простим текстом для карток/SEO.
- `pageHeroes` — **singleton** для фонів [розділів сайту](ui-context.md#вступи-сторінок). `getPageHeroes()` читає вісім полів через `PAGE_HEROES_QUERY` з revalidate 60 та резервними файлами в `public/images`. Дев’ять сторінок передають потрібний фон у `PageHero`. Поле `mediaHero` спільне для /media та /media/photos. Окремі матеріали отримують фотографії з власних записів, використовують `PageIntro` і не запитують `pageHeroes`. На /privacy той самий світлий вступ. Попереднє поле `privacyHero` залишене в схемі як приховане, вилучене з запиту. Міграції немає.
- `sanity/schemaTypes/` — Sanity-схеми документів (siteSettings, homepage, pageHeroes, aboutPage, historyPage, ministry, news, event, teamMember). `siteSettings` — **singleton** (один документ): редагується контент-менеджером у /studio, тримає NAP, розклад, соцмережі (масив `{platform,url,label}` — додаються/сортуються без розробника, платформи з реєстру `lib/social.ts`), OG-дефолти. `homepage` — **singleton**: редагований контент головної (групи: `hero` (статичний банер), [`ourVision`](#хто-ми-на-головній) (розворот із місією та двома фото), [`pastorGreeting`](#лист-пастора) (лист пастора), `testimonials` (свідчення — цитата/ім'я/підпис/рейтинг/опц. фото), `faq` (запитання/відповідь — живить акордеон + FAQPage JSON-LD), [`communityLife`](#життя-громади) (три блоки з фото та двома темами)). (Статистика церкви живе в `aboutPage`, не тут — рендериться лише на /about.) `event` — події **та** оголошення (одна модель, поле `type`): `startDate` (datetime, для сортування/показу/Event JSON-LD), `activeUntil` (опц. дедлайн), `location`, `description` (анонс), `body` (повний текст). «Актуальність» для головної залежить від типу: `подія` показується поки `startDate >= $today` (видима ввесь свій день, далі зникає — `activeUntil` для подій ІГНОРУЄТЬСЯ); `оголошення` — поки `coalesce(activeUntil, startDate) >= $now`. `page.tsx` передає обидва параметри (`now`, `today`). Детальна сторінка `подія` віддає Event JSON-LD. `aboutPage` — **singleton**: увесь редагований контент сторінки /about (заголовки секцій + контент): hero-заголовок, «хто ми»+місія, історія-абзаци, віровчення[], цінності[] (символ, заголовок і текст), «чого очікувати»[] (іконка через `TagInput` — обери зі списку АБО впиши будь-який FA-клас), керівництво, статистика (заголовки + числа `stats[]` value/label), фінальний CTA. Поля пласкі (whoPreTitle, denomination, historyParagraphs, beliefs[], values[], stats[]…), згруповані по секціях. Джерела чисел і маршрути описано вище у «Путівнику». Читається через `getAboutPage()`
- `lib/` — Загальні утиліти: `utils.ts` (`formatDate`, `formatEventDate`, `jsonLdHtml` — екранує `<` для безпечного вставлення JSON-LD у `<script>`), `site.ts` (`SITE_URL`), `church.ts` (типізований FALLBACK + форма даних церкви), `site-settings.ts` (`getSiteSettings()` — читає Sanity-singleton `siteSettings` і зливає поверх дефолтів `church.ts`; ЄДИНА точка доступу до даних церкви для UI та JSON-LD; також віддає похідний `openingHours[]` — служіння з днем+`time`+`endTime`, UA-день мапиться на schema.org-англ. — який живить `openingHoursSpecification` у homepage Church JSON-LD), `social.ts` (реєстр соцмереж: платформа → іконка/колір/назва; ЄДИНЕ джерело для дропдауна у схемі та рендеру в header/footer), `homepage.ts` (`getHomepage()` — читає Sanity-singleton `homepage`, повертає `hero` + `ourVision` + `pastorGreeting` + `greetingProfile` + `testimonials` + `faq` + `communityLife` + `featuredSermon`; HomeHero використовує кадрування і точку фокуса Sanity. Масив `heroSlides` приховано в Studio для відновлення. `pnpm run seed:homepage` перевіряє третє фото. Параметр `--write <revision>` додає відсутній hero лише до перевіреної ревізії без чернетки. Для «Життя громади» перевіряємо кожну тему окремо. Для FAQ використовуються лише заповнені пари запитань і відповідей із CMS. `FAQSplit` виводить секцію та FAQPage JSON-LD разом або пропускає обидва. Свідчення беруться лише з CMS за наявності імені й цитати. Збіги з текстами `testimonials-data.ts` відсіюються, порожня секція не рендериться), `home-hero.ts` + `testimonials-data.ts` + `faq-data.ts` + `about-data.ts` (чисті типізовані дефолти — без Sanity-залежностей, спільні для helper-ів та seed-скриптів; `about-data.ts` — типізований fallback + канонічна ФОРМА всього контенту /about (`ABOUT_FALLBACK: AboutContent`): історія, віровчення, цінності, «чого очікувати», статистика (числа), заголовки секцій, CTA), `about.ts` (`getAboutPage()` — читає Sanity-singleton `aboutPage` і зливає поверх `ABOUT_FALLBACK` ПОЛЕ-ЗА-ПОЛЕМ: порожній CMS-рядок/масив → дефолт; патерн як `getSiteSettings()`)
- `public/images/` — Статичні зображення (hero-фони, іконки)
- `next.config.ts` — `images.remotePatterns` (cdn.sanity.io) + `headers()`: security-заголовки в enforce (nosniff, Referrer-Policy, X-Frame-Options, HSTS, Permissions-Policy) на всіх маршрутах та CSP у **Report-Only** (`/studio` виключено; перемкнути в enforce після runtime-смоук — див. `context/master-plan.md` → C2)
- `sanity/components/` — кастомні Studio-інпути: **`TagInput`** (обери зі списку `schemaType.options.list` АБО впиши своє — вільний текст ЗБЕРІГАЄТЬСЯ через `set/unset`; reusable для tag/category-полів: `event.tag`, `news.mainCategory`, `news.categories`; замінив зламаний `CategoryInput`), `QuoteBlock`

## Storage Model

- **Фото новин**: `news.image` — обов’язкове image-поле з перевіркою asset; `news.gallery` — необов’язковий масив до 10 image-елементів із необов’язковим `alt`. Asset кожного доданого елемента обов’язковий. Detail-запит через `defineQuery` відбирає до 10 наявних assets та проєктує dimensions/LQIP; сторінка будує єдину групу основного й додаткових фото. `NewsPhotoGallery` — Server Component із клієнтськими `PhotoViewer`-тригерами, пропускаються відсутні assets/розміри. `GalleryInput` у Studio додає multiple file picker і делегує кожен файл у штатний `onSelectFile({file, schemaType, assetSource})`; source з `Uploader` береться з `useFormBuilder().__internal.image.assetSources`, з урахуванням `directUploads`, як у native Sanity upload target. Sanity контролює прогрес, помилки, initial items і patches. **Sanity 4.22 не передає `onUpload` для image/object arrays** — не використовувати його як умову доступності чи upload callback. Добірка понад вільні місця або з непідтримуваним файлом відхиляється цілком до початку upload. Старі новини без gallery сумісні, міграція не потрібна. Галерея `/media/photos` лишається агрегатом `ministry.gallery`.
- **Повнорозмірні фото**: `sanity/lib/image.ts` → `originalImageUrl()` повертає повну роздільність asset, ігнорує crop/hotspot, встановлює `q=100`; без resize/auto-format. Фото на детальних news/event/ministry/team, у переглядачах фотогалерей і Portable Text використовують цей URL + `Image unoptimized`, без другого стиснення Next. Публічний CDN усе одно кодує JPEG; це не побітовий оригінал (`dlRaw` вимагає авторизації, не виносити токени на фронтенд). `PhotoViewer` — спільний клієнтський button-wrapper; відкриває `ImageLightbox` із групою `PhotoItem[]` і потрібним індексом. Переглядач використовує native modal `dialog` у top layer (працює всередині transformed-карток), Esc/бекдроп/закриття, ←/→ й екранні кнопки, лічильник, блокування scroll і повернення фокусу. Індекс живе всередині переглядача. Фонові hero, navigation-картки й відео мають окреме компонування. Повнорозмірні файли значно важчі; lazy loading збережено.
- **Sanity Content Lake**: Весь динамічний контент (новини, служіння, події, текстові описи)
- **Sanity CDN**: Медіа-файли (фотографії, зображення галерей)
- **`public/`**: Статичні ресурси (hero-фони, логотип, іконки, фото пастора)

## Caching and Revalidation Model

- **Incremental Static Regeneration (ISR)**. У production-збірці головна, статичні розділи, згенеровані профілі та служіння, а також `/sitemap.xml` мають інтервал ревалідації 60 с. Після спливу інтервалу запит може отримати попередню версію (`STALE`), поки триває фонове оновлення. Локально на головній і в карті сайту наступний запит після оновлення отримав `HIT`.
- **Пряме опитування API (Bypass CDN)**: Клієнт Sanity налаштований з `useCdn: false`, щоб під час фонової регенерації Next.js отримував найсвіжіші опубліковані зміни безпосередньо з Live API, оминаючи затримки кешу CDN.
- **Рендеринг на запит**. Next.js позначає `/media`, `/news`, `/events`, `/news/[slug]` і `/events/[slug]` як динамічні (`ƒ`). Медіатека читає з `searchParams` фільтри й пошук, списки новин і подій — параметри пагінації. Локально `next start` віддає HTML цих списків із `Cache-Control: private, no-cache, no-store, max-age=0, must-revalidate`. Заголовки HTML не визначають кешування окремих запитів до Sanity.

## Auth and Access Model

- Публічний сайт — авторизація користувачів відсутня
- Sanity Studio (`/studio`) — доступ через Sanity Dashboard (окремий логін)
- Контент-менеджер оновлює дані через Studio без участі розробника

## Invariants

1. Весь динамічний контент живе ТІЛЬКИ в Sanity — жодних hardcoded даних для CMS-типів
2. GROQ-запити визначаються через `defineQuery()` з `next-sanity` — для TypeGen сумісності
3. Спільні компоненти (`components/`) НІКОЛИ не імпортують з page-level директорій (`app/(front)/components/`)
4. Page-level компоненти НЕ виносяться в `components/` без підтвердження переиспользування на 2+ сторінках
5. Кириличний текст записується ТІЛЬКИ через інструменти редагування — НІКОЛИ через PowerShell pipe/Out-File
6. `npm run build` ПОВИНЕН проходити перед кожним push/deploy
7. Sanity TypeGen (`npm run typegen`) запускається при зміні GROQ-запитів або Sanity-схем
8. CSS-кольори використовують ТІЛЬКИ токени з `globals.css` (`--color-primary`, `--gradient-start/end`) — жодних raw hex
9. Відповідальні за служіння зв'язуються як **масив weak references** до `teamMember` (`ministry.leaders[]` — кілька осіб на служіння) — дозволяє видаляти служителів без блокування, фронтенд відсіює null усередині масиву та профілі без імені чи slug і ховає блок за відсутності чинних записів (одна або кілька осіб з портретами й переходами на профіль у порядку Studio)
10. Усі `reference`-поля в Sanity-схемах ЗАВЖДИ використовують `weak: true` — фронтенд-компоненти ОБОВ'ЯЗКОВО перевіряють `null` перед рендером referenced-даних
11. Дані церкви (NAP, розклад, соцмережі, гео) для UI та JSON-LD ЗАВЖДИ читаються через `getSiteSettings()` (`lib/site-settings.ts`) — Sanity-singleton `siteSettings` із fallback на `lib/church.ts`, крім розкладу. `lib/service-schedule.ts` перевіряє день і час у Studio й на сайті. Для переходу через північ потрібне `endsNextDay`. У JSON-LD передаємо тільки повні інтервали, які можна однозначно показати парою годин. Client Components не фетчать самі: layout/сторінка (Server Component) фетчить і передає `settings` пропсами (напр. `ChurchHeader`). Singleton-інваріант: рівно один документ `siteSettings` (enforced у `structure.ts` + `sanity.config.ts` document.actions)
12. **Серверний пошук/фільтр великих колекцій**: для типів, що ростуть до тисяч (наразі `mediaItem`), пошук/фільтр/пагінація — на СЕРВЕРІ через GROQ (`match` + токенізований префікс `toMatchQuery`; порожній параметр = `''` → гілка `select(...,true)` без фільтра). **Початковий рендер** — Server Component із `searchParams` (прямий лінк/SEO). **Інтерактивна зміна фільтра** (таб/спікер/пошук) — НЕ навігація, а Server Action (`searchMedia → {cards,total}`) у `useTransition`, що оновлює лише грид (cross-fade); URL синхронізується шалов (`history.replaceState`). Підвантаження («Завантажити ще») — Server Action (`loadMoreMedia`), клієнт акумулює. Спільний трансформер raw→card живе в `lib/` (одне джерело правди для сторінки й екшенів). НЕ фетчити всю колекцію на клієнт для in-memory фільтрування; НЕ робити повну навігацію заради зміни фільтра. Для [відеотеки](ui-context.md#відеотека--сітка) під час початкового рендера окремий `MEDIA_CATEGORIES_QUERY` проєктує фіксований параметр `$categories` у вісім рядків з назвою, підписом та кількістю. Порожня назва охоплює весь архів. Підрахунок у Sanity не залежить від пошуку й проповідника. Під час зміни фільтрів Server Action оновлює тільки результати та їхню кількість.
13. Абсолютні URL (metadataBase, sitemap, JSON-LD `item`/`url`) ЗАВЖДИ походять із `lib/site.ts` → `SITE_URL` — ЖОДНОГО захардкодженого домену в коді. Порядок визначення: `NEXT_PUBLIC_SITE_URL` → `VERCEL_PROJECT_PRODUCTION_URL` (авто-домен Vercel, само-оновлюється на власний домен після під'єднання) → дефолт `https://newlife.church` (лише для локального/не-Vercel білда). `SITE_URL` читається ТІЛЬКИ в Server Components
