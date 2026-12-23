# VORTEX

Фронтенд платформы для проведения любительских лиг по CS2.

## Локальный запуск

```bash
npm ci
npm run dev
```

Откройте [localhost:3000](http://localhost:3000).

## Проверки

- `npm run check` — форматирование, ESLint, тесты и сборка с проверкой типов.
- `npm run lint` — проверка кода через ESLint.
- `npm run format:check` — проверка форматирования без изменения файлов.
- `npm test` — Jest в окружении Node.js. Тесты `*.test.ts` и `*.test.tsx` находятся в локальной папке `tests/` каждого модуля. TypeScript обрабатывает `next/jest`, алиас `@/` задан в [jest.config.mjs](jest.config.mjs). Типы проверяются при сборке.
- `npm test -- --runTestsByPath features/auth/tests/register.mutation.test.ts` — только тесты мутации регистрации. Запросы перехватываются без обращения к серверу.
- `npm run format` — форматирование через Prettier.
- `npm run build` — сборка приложения.

## Pre-commit

Один раз для каждого клона выполните из корня фронтенда `git config --local core.hooksPath .githooks`. Git будет запускать `npm run check` перед коммитом и остановит коммит при первой ошибке. Проверки читают текущее рабочее дерево. Команда `git hook run pre-commit` запускает тот же хук вручную.

При добавлении файла хука в Git задайте ему исполняемый режим командой `git add --chmod=+x -- .githooks/pre-commit`. Режим сохранится в коммите и будет доступен в новых клонах.
