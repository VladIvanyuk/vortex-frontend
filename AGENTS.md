# VORTEX — фронтенд

Фронтенд любительской лиги по CS2 на Next.js с App Router, TypeScript и Tailwind CSS.

## Работа с проектом

- Перед каждой задачей сверяй требования с [единым планом VORTEX](../PRODUCT_PLAN.md). В ТЗ и ревью ссылайся на номер и название этапа. Если корневой файл недоступен, сообщи об отсутствии плана. Согласованные изменения требований вноси в общий план.

- Перед работой прочитай `../AGENTS.md`, если он доступен. Проверь состояние Git и сохрани изменения пользователя.
- Соблюдай учебный режим из корневого AGENTS.md. Команды запуска и самостоятельных проверок выполняет пользователь. После обсуждения плана агент реализует только один небольшой шаг за ответ, объясняет изменения и их причины, затем ждёт явного сигнала пользователя для продолжения. В конце задачи подводит короткий итог. Добавлять изменения в индекс и создавать локальный коммит с pre-commit можно только по явной просьбе пользователя.
- Используй npm. Для первого запуска см. [README](README.md). В `.env.local` укажи `NEXT_PUBLIC_API_URL=/api/v1` для браузера и `API_INTERNAL_URL=http://localhost:3001/api/v1` для сервера Next.js. Открывай сайт через Nginx на `http://localhost`. Адрес сайта должен совпадать с `FRONTEND_ORIGIN` бэкенда. Для повторного запуска используй `npm run dev`.
- Создавай компоненты, утилиты, каталоги и архитектурные слои только тогда, когда они нужны для текущей задачи. Выноси общую логику по мере появления повторяющегося кода.
- Форматируй код через `npm run format`, проверяй без записи через `npm run format:check`. Правила задаёт `.prettierrc.json`, исключения — `.prettierignore`. В VS Code и Cursor используй расширение `esbenp.prettier-vscode` для форматирования при сохранении.
- Оставляй страницы серверными компонентами. Выноси интерактивные элементы и работу с браузерными API в клиентские компоненты.
- Для проверки кода используй `npm run lint`, для проверки сборки — `npm run build`. Укажи, какие проверки прошли и что осталось непроверенным.
- Для каждой новой функции агент пишет или обновляет автоматизированные тесты по критериям приёмки. Тесты доступны через `npm test`, полный набор проверок — через `npm run check`. После настройки по README pre-commit запускает тот же набор.

## Архитектура

- Группируй тесты Jest в локальной папке `tests/` каждого модуля. Например, тесты схем и запросов авторизации храни в `features/auth/tests/`, а тесты общего HTTP-клиента — в `lib/api/tests/`. Используй имена `*.test.ts` или `*.test.tsx` и импортируй функции тестирования из `@jest/globals`.

Следуй разделу «Роли, полномочия и кабинеты» [плана VORTEX](../PRODUCT_PLAN.md). Используй общие страницы команд и матчей с доступными действиями, отдельные макеты организатора, модератора и администратора. Переключение кабинетов сохраняет сессию. Не передавай закрытые данные в публичный интерфейс.

Используй Feature-Based Architecture с отдельными принципами Feature-Sliced Design (FSD). Next.js отвечает за маршрутизацию, рендеринг и взаимодействие с пользователем. Отдельное приложение NestJS предоставляет REST API. Сверяй запросы, ответы и ошибки с контрактом OpenAPI бэкенда по мере его появления.

- В `app/` размещай маршруты, макеты и страницы. На странице загружай начальные данные и собирай интерфейс из компонентов. Группы маршрутов вроде `(public)`, `(auth)` и `(dashboard)` вводи, когда разделам нужны разные макеты или организация навигации.
- В `features/<область>/` собирай код одной функции продукта. Например, в `features/matches/` держи запросы матчей, форму отправки счёта, схему валидации и хук мутации. Выделяй `api/`, `components/`, `schemas/`, `hooks/` и `types/` по мере необходимости.
- В `components/ui/` храни базовые элементы, в `components/layout/` — общие части макета, в `lib/api/` — общую HTTP-логику. Выноси переиспользуемые хуки в `hooks/`. Общий код не должен зависеть от `features/` или `app/`.
- Собирай независимые функции на уровне страницы. Избегай прямых зависимостей от внутренних файлов соседней функции. Не вводи полную иерархию слоёв FSD заранее.
- Обращайся к данным лиги через API NestJS. Окончательная проверка прав, правил BO3 и переходов состояния, а также расчёт таблицы выполняются на бэкенде. Не подключай Prisma к Next.js.

Разбивай сквозные сценарии на учебные шаги и согласуй изменения с бэкендом. В первом сценарии капитан отправляет счёт, соперник подтверждает увиденную версию, зритель видит официальный итог и обновлённую таблицу. При конфликте версии загрузи актуальный счёт и запроси новое подтверждение.

## Стек интерфейса и данных

- Используй shadcn/ui (Base UI, пресет `base-nova`), Tailwind CSS 4 и иконки `lucide-react`. Постоянная тёмная тема и токены заданы в `app/globals.css`, правила цветов — в [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md). Добавляй компоненты в `components/ui` через `npx shadcn add <имя>` при первом использовании.
- Для форм используй React Hook Form и Zod. Передавай `zodResolver(schema)` из `@hookform/resolvers/zod` в `useForm`. Для обычных полей используй `register`, для управляемых — `Controller`. Связывай `FieldLabel`, `Input` и `FieldError` через идентификаторы и `aria-describedby`. Сервер повторно проверяет данные и права.
- Загружай начальные данные в серверных компонентах через нативный `fetch`. Для HTTP-запросов к API из браузера используй Axios. Для клиентских запросов, мутаций и кеша используй TanStack Query. После успешной мутации обновляй затронутые данные. Не повторяй подтверждение устаревшей версии автоматически.
- В `app/providers.tsx` подключены QueryClientProvider, React Query Devtools для разработки и Toaster из Sonner. Вызывай `toast` из `sonner` для уведомлений. Ошибки полей показывай в форме.
- При подключении входа учитывай HTTP 204 без тела и передачу cookie через `withCredentials`. После успеха переходи на главную `/` без уведомления. Различай ошибки по `code`. Статус 403 возможен и при отклонении Origin, и при неподтверждённой почте.
- Для конфликтов регистрации определяй поле по HTTP 409 и стабильному `code` из этапа 01 плана. Используй `message` только для отображения.
- Состояние интерфейса храни локально в React, фильтры и пагинацию — в URL. Не дублируй серверный кеш в сторе. Zustand и TanStack Table пока не используем.

## Навыки

Для кода Next.js используй `$vortex-frontend`, для дизайна, адаптивности и доступности — `$vortex-ui-design`. При реализации нового интерфейса используй оба. Файлы находятся в `.agents/skills/<имя>/SKILL.md`. При изменении контракта API сверься с бэкендом по правилам `../AGENTS.md`, если он доступен.

Условия выбора Next.js, React и тестовых навыков описаны в `vortex-frontend`, Tailwind и доступности — в `vortex-ui-design`. При замедлении страницы начни с `$next-performance`. Сверяй сторонние инструкции с установленным Next.js. Не устанавливай глобальные инструменты и не обновляй Next.js в рамках обычной проверки UI.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->
