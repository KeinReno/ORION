# Task 03 — Windows Installer & Release Engineering

Дата среза: 2026-11-29. Статус относится к указанной ниже базе и локальной Windows-среде.

## Статусы

| Результат | Статус | Основание |
|---|---|---|
| `WINDOWS_CI_GREEN` | **NOT VERIFIED — CI FAILED** | Clean Windows run `46286950410`: installer job прошёл; обязательный Runtime gate корректно упал из-за 7 тестов (47 passed, 7 failed, 8 ignored). |
| `INSTALLER_BUILT` | **PASS (LOCAL + CLEAN CI)** | Локальный полный build прошёл; clean-runner job создал NSIS `.exe`, PE MZ и SHA-256 артефакта перепроверены после скачивания. |
| `INSTALLER_VERIFIED` | **NOT VERIFIED** | Установка, запуск и persistence-check в изолированной Windows-среде не выполнены. Windows Sandbox отсутствует; Hyper-V `Get-VM` отклонён политикой авторизации. |

Общий вердикт: **PARTIAL_ACCEPT**. Общий workflow CI `46286950421` тоже красный на `pnpm lint` из-за существующих lint-ошибок в задачах 01/04/05; эти файлы вне ownership Task 03. SmartScreen не проверялся и не считается устранённым: установщик без Authenticode-подписи.

## Исходная точка и область изменений

- Исходный PR #112 head/base этого worktree: `a19972b45ebbd1bdbc58cdfa2536f4eec197960e`.
- Рабочая ветка: `codex/windows-installer-pr112-d-drive`.
- Работал в отдельном worktree на D:, оставив исходный C:-worktree и его изменения нетронутыми.
- Изменены только workflow, installer script и этот журнал. Rust Runtime, бизнес-логика, API-контракты и данные не изменялись.
- Изменения Runtime с агентом 02 не требовались.

### Изменённые пути

- `.github/workflows/verify-windows.yml`
- `.github/workflows/release.yml`
- `scripts/build-desktop-installer.mjs`
- `tasks/06-refinement/README.md`
- `tasks/06-refinement/03-release.md`

## Реализация

`verify-windows.yml` теперь продолжает независимые Rust-проверки после отказа отдельного шага, сохраняет их логи и в конце агрегирует исходы в обязательный gate. Проверяются форматирование Runtime и Tauri, Clippy Runtime production/tests и Tauri all-targets, затем тесты обоих crates. Исправлен путь Tauri-лога на корень репозитория: из `apps/desktop/src-tauri` используется `../../../src-tauri-test.log`.

Installer job пишет Cargo target в отдельный `RUNNER_TEMP` каталог, проверяет ровно один непустой `*-setup.exe`, сигнатуру PE `MZ`, вычисляет SHA-256 и публикует установщик, лог и sidecar как artifact.

`release.yml` использует Rust `1.100.0`, отдельный Cargo target, те же проверки выходного установщика и SHA sidecar. Node остаётся на CI-версии `24`, pnpm закреплён на `9.12.0`.

`build-desktop-installer.mjs` генерирует Prisma Client штатной командой `pnpm db:generate` до сборки API, задаёт неиспользуемый при генерации fallback `DATABASE_URL`, разрешает `@embedded-postgres/windows-x64` через package exports вместо версии/пути внутри `.pnpm`, и уважает `CARGO_TARGET_DIR` для Runtime.

## Проверки на Windows

Среда: Windows x64, Node `22.14.0`, pnpm `9.12.0`, Cargo/Rust `1.100.0`, .NET SDK `9.0.203`. CI использует Node `24`; полная сборка на Node 24 здесь не выполнялась.

| Команда / этап | Результат |
|---|---|
| `pnpm install --frozen-lockfile` | PASS, локальная установка на D: |
| `pnpm db:generate` из installer script | PASS, Prisma Client v5.22.0 |
| `cargo fmt --check` для Runtime и Tauri | PASS |
| `cargo clippy --locked --lib --bins -- -D warnings` | PASS |
| `cargo clippy --locked --tests` | PASS, существующие предупреждения test targets |
| `cargo clippy --locked --all-targets` для Tauri | PASS, существующие предупреждения Tauri |
| `cargo test --locked` для Runtime | PASS — 76 passed, 0 failed, 18 ignored |
| `cargo test --locked` для `src-tauri` | PASS — 8 passed, 0 failed |
| `pnpm --filter @orion/api build` | PASS |
| `pnpm build:desktop-export` | PASS — 60 статических страниц |
| Habitat `windows-smoke.mjs` | PASS — stdin, argv, descendant termination, abort |
| Полный `node scripts/build-desktop-installer.mjs` | PASS, exit 0 |
| `node --check scripts/build-desktop-installer.mjs` | PASS |
| YAML parse `verify-windows.yml`, `release.yml` | PASS |
| `git diff --check` | PASS |

Логи команд и manifest хранятся в отдельном task-каталоге на D::

```text
D:\ORION-Release-Engineering\pr112-a19972b-2026-11-29\evidence\installer-build-final.log
D:\ORION-Release-Engineering\pr112-a19972b-2026-11-29\evidence\tauri-tests.log
D:\ORION-Release-Engineering\pr112-a19972b-2026-11-29\evidence\runtime-tests.log
D:\ORION-Release-Engineering\pr112-a19972b-2026-11-29\evidence\runtime-clippy-production.log
D:\ORION-Release-Engineering\pr112-a19972b-2026-11-29\evidence\runtime-clippy-tests.log
D:\ORION-Release-Engineering\pr112-a19972b-2026-11-29\evidence\tauri-clippy.log
D:\ORION-Release-Engineering\pr112-a19972b-2026-11-29\evidence\installer-manifest.json
D:\ORION-Release-Engineering\pr112-a19972b-2026-11-29\evidence\installer.sha256
```

### GitHub Actions на commit `c87e373ee88e1d7508a6aaa03bb988832aad99bf`

- [Clean Windows verifier run 46286950410](https://github.com/KeinReno/ORION/actions/runs/46286950410): NSIS installer job — PASS; Rust Runtime job — FAIL на обязательном агрегирующем gate.
- [General CI run 46286950421](https://github.com/KeinReno/ORION/actions/runs/46286950421): install, Prisma generation/migration и typecheck — PASS; `pnpm lint` — FAIL на ранее существовавших ошибках в `tasks/01-refinement/architect-perf-stage04.mjs`, `tasks/01-refinement/run-tauri-dev.cjs`, `tasks/04-ux/regression/accessibility-modes.spec.ts` и harness CJS-файлах `tasks/05-engineering/technical-poc/harness/`. Последующие jobs были пропущены.
- Rust diagnostics artifact скачан в `D:\ORION-Release-Engineering\pr112-a19972b-2026-11-29\evidence\ci-rust-c87e373`. `cargo fmt`, оба Clippy шага, Tauri Clippy и Tauri tests прошли. Runtime: 47 passed, 7 failed, 8 ignored. Два lifecycle test завершились сообщением об ACL-разрешении общей группе; env-preservation test не нашёл точное `SystemRoot=` в отчёте hosted runner, после чего четыре теста с общим poisoned mutex также упали. Продуктовый Runtime не изменялся.
- Clean-runner установщик commit `c87e373`: 100,535,794 bytes, SHA-256 `72ffd4d36c82d0d21b3878de90170ea4605f85b670507a05e79a8df5f2abae59`, PE MZ — PASS, Authenticode — `NotSigned`. Артефакт скачан, SHA-256 сверена с sidecar.

Следующий workflow-only commit `a2824536aa3b19382c1c48d7e065a24293617382` закрепил Node `24.22.3` и ограничил ACL task temp каталога пользователем runner, SYSTEM и Administrators; `SystemRoot` также передавался в точном написании. Обе Windows jobs успешно установили закреплённый Node.

- [Clean Windows run 46288452306](https://github.com/KeinReno/ORION/actions/runs/46288452306): Installer job — PASS; Rust aggregate gate — FAIL. Runtime cargo test повторил результат 47 passed, 7 failed, 8 ignored. ACL проверки по-прежнему сообщают о разрешении общей группе; env-preservation по-прежнему не видит точную строку `SystemRoot=`, ещё четыре теста падают после poisoned mutex. Workflow-only настройки не устранили эти Runtime failures; нужен разбор владельцем Runtime, а не ослабление gate.
- Clean-runner установщик commit `a2824536`: 100,524,055 bytes, SHA-256 `5b2b50deec289acb25a5c26b12508dbdeef711ef4e41aaa24ba77060cbe96b5a`, PE MZ — PASS, Authenticode — `NotSigned`. SHA-256 артефакта повторно сверена с опубликованным sidecar. Evidence: `D:\ORION-Release-Engineering\pr112-a19972b-2026-11-29\evidence\ci-installer-a2824536`.

Runtime tests initially failed when a C:-checkout used TEMP on D: (`EPERM` from Node `chmod`). Повторный тест в D:-checkout с TEMP на D: прошёл 76/0/18. Первый полный Next export из C:-checkout при pnpm virtual store на D: также показал Windows cross-drive resolution `./D:/...`; повтор на D: прошёл. Эти пробы не меняли продуктовый код.

В одном раннем прерванном `pnpm deploy` часть пакетов попала в существующий общий `D:\.pnpm-store`; данные оставлены без очистки. Итоговая сборка использовала отдельный `pnpm-store` внутри каталога задачи.

## Установщик и ограничения приёмки

- Файл: `D:\ORION-Release-Engineering\pr112-a19972b-2026-11-29\cargo-target\installer-d\release\bundle\nsis\ORION Rust_0.2.8_x64-setup.exe`
- Размер: `98,507,465` байт.
- SHA-256: `2b62d5765f5eda5391ced3d425aaa3a3cb2a838978f84efee142947d14547c66`.
- PE MZ header: PASS.
- Authenticode: `NotSigned`.

Не проверялись чистая установка, запуск приложения, инициализация PostgreSQL/runtime, регистрация профиля, авторизация, перезапуск и сохранность данных, upgrade поверх предыдущей версии, штатное завершение процессов. Сборку не устанавливали в пользовательский профиль.

## Следующие обязательные шаги

1. Повторно запустить `verify-windows.yml` после workflow-only ACL/environment уточнения; проверить исчезновение CI temp ACL и `SystemRoot` failures. Оставшиеся Runtime test failures требуют согласования с владельцем Runtime до изменения его исходников. Только green run закрывает `WINDOWS_CI_GREEN`.
2. Получить отдельную изолированную Windows VM/Sandbox, выполнить install/start/profile/auth/restart/data/upgrade/shutdown сценарии и сохранить evidence; только тогда отметить `INSTALLER_VERIFIED`.
3. До проверки подписи не заявлять устранение SmartScreen.
