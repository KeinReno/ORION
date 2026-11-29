# Task 03 — Windows Installer & Release Engineering

Дата среза: 2026-11-29. Статус относится к указанной ниже базе и локальной Windows-среде.

## Статусы

| Результат | Статус | Основание |
|---|---|---|
| `WINDOWS_CI_GREEN` | **NOT VERIFIED** | Workflow обновлён, но GitHub Actions для этих изменений не запускался. Локальные проверки не считаются clean CI. |
| `INSTALLER_BUILT` | **LOCAL PASS** | Полный `scripts/build-desktop-installer.mjs` завершился с кодом 0 и собрал NSIS `.exe`; PE-заголовок и SHA-256 проверены. |
| `INSTALLER_VERIFIED` | **NOT VERIFIED** | Установка, запуск и persistence-check в изолированной Windows-среде не выполнены. Windows Sandbox отсутствует; Hyper-V `Get-VM` отклонён политикой авторизации. |

Общий вердикт: **PARTIAL_ACCEPT**. SmartScreen не проверялся и не считается устранённым: установщик без Authenticode-подписи.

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

1. Запустить `verify-windows.yml` на точном review commit и получить итоговый green run; только тогда отметить `WINDOWS_CI_GREEN`.
2. Получить отдельную изолированную Windows VM/Sandbox, выполнить install/start/profile/auth/restart/data/upgrade/shutdown сценарии и сохранить evidence; только тогда отметить `INSTALLER_VERIFIED`.
3. До проверки подписи не заявлять устранение SmartScreen.
