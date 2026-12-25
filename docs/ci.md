# Автоматичні перевірки (C4)

Workflow: `.github/workflows/ci.yml`, job **Quality checks**.

- Запускається для pull request у `master`, push у `master` та вручну.
- Робота йде в окремих `codex/*` гілках; після завершення завдання — commit і push. Для CI перед злиттям потрібен PR у `master`.
- Один Ubuntu job на Node.js 24, pnpm із `package.json#packageManager`. Кешується pnpm store; інсталяція — `--frozen-lockfile`. Застарілий запуск того самого PR скасовується, ліміт — 15 хвилин.
- Послідовність: install → lint → Sanity/Next typegen + TypeScript → наявні регресії → production build. Якщо ранній крок падає, збірка не витрачає час.
- У CI після генерації типів виконується `pnpm exec next build`, щоб не повторювати Sanity `prebuild`. Звичайна локальна й Vercel-команда лишається `pnpm run build` із `prebuild`.

## Локально

```sh
pnpm install --frozen-lockfile
pnpm run lint
pnpm run typecheck
pnpm test
pnpm run build
```

На Windows довгі команди запускати через `cmd /c`, наприклад `cmd /c "pnpm run build"`.

`typecheck` створює ігноровані Git файли `schema.json`, `sanity/lib/sanity.types.ts`, `next-env.d.ts` і Next route types; працює також після чистого checkout. ESLint перевіряє код застосунку, Studio та скриптів; generated output і приклади агентських skills виключено. Помилки й warnings блокують lint.

## Дані й доступи

CI використовує лише публічні `NEXT_PUBLIC_SANITY_PROJECT_ID=n4j5141g` та `NEXT_PUBLIC_SANITY_DATASET=production`. Build читає публічний контент Sanity; це також перевірка інтеграції, тому недоступність CMS може зупинити збірку. Секрети Sanity/Vercel, CMS write token і YouTube API key для CI не потрібні. Без YouTube key live-перевірка використовує наявний fallback без витрат квоти.

Шрифти зберігаються локально в `public/fonts/`, із CSS у `app/fonts.css`, ліцензіями й hashes джерел. Build не звертається до Google Fonts: Next 16.1.6 може падати на extensionless URL із query parameters (див. [upstream issue](https://github.com/vercel/next.js/issues/99114)). Шрифти та build command не потребують нового пакета або зміни bundler.

Локальний тест галереї підхоплює `.env.local`, якщо файл існує. У CI він використовує змінні workflow. Повний перелік перевірок містить команда `test` у [package.json](../package.json). Зокрема, три перевірки інтеграцій працюють без записів у CMS, завантаження файлів на сервер або надсилання листів.

- `check-our-vision.tsx` — початковий розворот, акценти, внутрішні посилання, обробка порожніх полів, два фото або одне та три ширини перегляду Studio. Використовує підміну відповіді Sanity без запису в CMS.
- `check-gallery-input.tsx` — реальний Sanity callback `onSelectFile`, multiple picker, Select зі Studio, readOnly, ліміт 10 і вимкнені uploads.
- `check-studio-reconnect.mjs` — patched browser dependency, віртуальний 45-секундний heartbeat, warning/error, reconnect і cleanup без очікування реальних 45 секунд.
- `check-contact-form.ts` — серверна валідація/honeypot, HTTP contract лімітів, відмови Resend та plain-text payload. Окремий процес `tsx --conditions=react-server` для server-only модулів; mock HTTP, без mail/Redis credentials або live Redis/Lua. Конфігурація робочої форми — `docs/contact-form.md`.

Новий тестовий фреймворк, Lighthouse CI, браузерна матриця й додаткові deploy jobs не додані. Наступні тести варто вводити для конкретної регресії або нової критичної логіки.

## Злиття й Vercel

2026-10-25 за явним погодженням користувача ввімкнено й повторно перевірено захист `master`: потрібен PR, успішний **Quality checks** саме від GitHub Actions і актуальність гілки відносно master. Правила застосовуються також до адміністратора. Прямий push, force push і видалення master заблоковані.

Обов'язкових рецензентів — **0**: окремий review через **Approve** не потрібен. Після перегляду Preview й успішного CI користувач може перевести draft PR у ready та натиснути **Merge**. Автоматичного злиття не налаштовано; агент виконує merge лише за окремим запитом користувача. Сам YAML не керує branch protection — ці налаштування зберігаються в GitHub.

Vercel Git integration самостійно створює Preview після push гілки. CI не викликає Vercel API та не додає deploy. Preview може будуватися паралельно з GitHub CI; CI перевіряє готовність до злиття.

Перед злиттям зіставте SHA останнього коміту PR із результатом Quality checks і розгортанням Vercel. Після нового пушу перевірте Preview для нового SHA. [Приклад перевірки PR №5](preview-pr-5.md) містить сценарії для браузера, межі перевірки Studio та кроки після злиття.

Офіційні джерела: [setup-node і pnpm cache](https://github.com/actions/setup-node), [pnpm/action-setup](https://github.com/pnpm/action-setup), [Next typegen](https://nextjs.org/docs/app/api-reference/cli/next).

## Відкат CSP (C2)

### Перед перемиканням

1. У [Vercel → Production Deployment](https://vercel.com/chekirkos-projects/newlife2) зберегти SHA, URL розгортання і домени чинної працездатної версії з Report-Only. Звірити заголовки на публічному домені. На Hobby [Instant Rollback](https://vercel.com/docs/instant-rollback) повертає лише попереднє доступне Production-розгортання. Звичайний Preview для цього не підходить.
2. Щоб зберегти виправлення аудиту при відкаті, спочатку окремо випустити й перевірити їх з Report-Only. Потім підготувати окремий коміт для зміни режиму CSP в `next.config.ts` і відповідного очікування в `scripts/check-embed-csp.mjs`. Нинішній тест вимагає Report-Only, його треба запускати окремо після збірки.
3. Перевірити примусовий режим у Preview. Якщо браузер блокує потрібні скрипти, запити, фото, карту, відео або навігацію, зупинити випуск. Після переходу в Production повторно звірити, що у вікні Instant Rollback версія Previous збігається зі збереженою. Для перевірки закрити вікно через Cancel.

### Якщо після перемикання зламався сайт

1. **Preview.** Повернутися до працездатного URL для порівняння. Відкотити перемикання у гілці й перевірити новий Preview. Production не перемикати.
2. **Production.** За погодженням власника відкрити Instant Rollback. Звірити Previous зі збереженим розгортанням, натиснути Continue, перевірити домени й лише тоді Confirm Rollback. Ця операція повертає всю збірку з її змінними середовища. Дані Sanity залишаються поточними.
3. **Git.** У гілці від актуальної версії, що містить зміну, переглянути `git show <SHA>`. Для окремого звичайного коміту перемикання виконати `git revert --no-edit <SHA>`. Якщо коміт містить інші зміни або це злиття, точково відновити назву заголовка `Content-Security-Policy-Report-Only` і відповідне очікування тесту. Зберегти джерела Vimeo, YouTube, Google Maps і виняток Studio. Для захищеної `master` підготувати PR із Quality checks. Це також шлях відновлення, якщо потрібна версія недоступна у Vercel.
4. **Повернення до звичайних розгортань.** Після Instant Rollback нові push у `master` автоматично не отримують домени Production. Перевірити виправлену збірку та за погодженням власника просунути її через [Manage → Confirm](https://vercel.com/docs/instant-rollback#undo-a-rollback). Перевірити SHA та домени повторно.

### Як підтвердити відновлення

- Для виправлення в Git виконати `cmd /c "pnpm run build"`, потім `node scripts/check-embed-csp.mjs` і `node scripts/check-studio-reconnect.mjs`.
- Одразу після кожного перемикання перевірити GET на фактичному домені, наприклад `curl.exe -sS -D - -o NUL https://newlife2.vercel.app/history`. На `/`, `/history`, `/media` і `/contact` очікуємо HTTP 200 і лише `Content-Security-Policy-Report-Only` з двох заголовків CSP. На `/studio` та `/studio/structure` обидва відсутні. На всіх шести адресах звірити п’ять інших захисних заголовків із `next.config.ts`.
- У новій вкладці перевірити сценарій, який зламався, а також меню, фото Sanity, YouTube, Vimeo, карту й доступ до Studio. До запуску на `/robots.txt` зберігається `Disallow: /`.
