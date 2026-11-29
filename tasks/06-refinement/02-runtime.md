# Task 02 — Rust Runtime & Windows Security Contracts

**Текущий статус:** `LOCAL_VERIFIED / HOSTED_CONFIRMATION_PENDING`
**Проверенный base:** `38b8d70f2fce1bb43e0d8416cafb6c62e8039b35` (`experiment/orion-rust-foundation`)
**Рабочая ветка:** `codex/rust-runtime-security-contracts`
**Рабочая область:** `D:\orion-work\worktrees\orion-runtime-contracts-task02`
**Ограничение:** чистый GitHub-hosted Windows run для исправленного кандидата ещё не выполнен; `RUST_RUNTIME_VERIFIED` пока не заявляется.

## Результат исследования

Исходный чистый runner [CI run 46247278818](https://github.com/KeinReno/ORION/actions/runs/46247278818), merge SHA `ea1b7b47d27aa162613b2d2a64d430ec1019fcaa`, воспроизвёл семь ошибок: две проверки нового ACL-каталога, одну проверку `SystemRoot` и четыре последующих `PoisonError`. На runner прошли rustfmt и оба Clippy шага; Tauri тест был пропущен после падения `orion-rust`.

### RT-01 — ACL и владелец

- `ensure_private_dir` сначала создавал каталог с ACL родителя, а затем отдельным вызовом `icacls` снимал наследование. На hosted runner повторная проверка обнаруживала в новом каталоге разрешение неизвестному принципалу. Ошибка относится к подготовке каталога в продуктовой реализации: защита зависела от унаследованного DACL и не была задана атомарно при создании.
- Создание перенесено на `CreateDirectoryW` с явным self-relative security descriptor: protected DACL (`D:P`), владелец — SID текущего пользователя, права — только текущий пользователь, SYSTEM и Administrators. Новый каталог проверяется сразу после создания; при несовпадении его пустой каталог удаляется, а существующий объект не исправляется и не переписывается.
- Проверка существующего каталога теперь читает owner SID вместе с DACL. Неизвестный владелец или разрешение принципалу вне контракта отклоняется без изменения ACL. Тест моделирует родительский каталог с наследуемой выдачей Everyone и отдельно проверяет отказ после добавления Everyone к целевому каталогу.
- Два hosted прогона локализовали остаточный дефект: Windows SDDL-сериализатор возвращает SID текущего пользователя как алиас `LA` (Local Administrator), тогда как `whoami` возвращает числовой SID. Прежний парсер сравнивал их буквально и отвергал собственный grant. Теперь `LA` резолвится обратно в SID через Win32; он считается текущим пользователем только при точном совпадении. Сам алиас не добавлен в общий allowlist. Перепроверка подтверждена [таблицей SDDL SID strings Microsoft Learn](https://learn.microsoft.com/en-us/windows/win32/secauthz/sid-strings), где `LA` указан как Local administrator.
- Контракт согласуется с [ADR-0047](../../docs/adr/ADR-0047-agent-connection-owner-control.md) и Microsoft: [Access Control](https://learn.microsoft.com/en-us/windows/win32/secauthz/access-control), [CreateDirectoryW](https://learn.microsoft.com/en-us/windows/win32/api/winbase/nf-winbase-createdirectory), [Security descriptor control flags](https://learn.microsoft.com/en-us/windows/win32/secauthz/security-descriptor-control). В частности, `CreateDirectory` принимает security descriptor при создании; при NULL DACL наследуется от родителя, а protected DACL исключает унаследованные grants.

### RT-02 — Environment block

- Код формирования inherited block уже использовал `GetEnvironmentStringsW`, сохранял drive pseudo-variables, UTF-16, двойной NUL и флаг `CREATE_UNICODE_ENVIRONMENT`; отдельного дефекта передачи `SystemRoot` не обнаружено.
- Hosted runner публиковал ключ как `SYSTEMROOT`, а тест искал точный текст `SystemRoot=`. Это была ошибочная регистрозависимая проверка теста при регистронезависимом контракте Windows. Теперь тест находит имя без учёта регистра и сравнивает фактическое значение с родительским.
- Isolated helper явно получает только `SystemRoot` из родителя, чтобы запустить Windows test harness; секретная переменная по-прежнему проверяется на отсутствие. При ограничении изоляции эта переменная не передаётся автоматически.
- Сверено с Microsoft: [Changing Environment Variables](https://learn.microsoft.com/en-us/windows/win32/procthread/changing-environment-variables), [CreateProcessW](https://learn.microsoft.com/en-us/windows/win32/api/processthreadsapi/nf-processthreadsapi-createprocessw), [GetEnvironmentStringsW](https://learn.microsoft.com/en-us/windows/win32/api/processenv/nf-processenv-getenvironmentstringsw).

### RT-03 — PoisonError и ignored tests

- В исходном параллельном прогоне первое падение `inherited_environment_preserves_parent_vars...` удерживало `TEST_ENV_LOCK` во время panic; следующие четыре теста получали `PoisonError`. Mutex poisoning не подавлялся и `.lock().unwrap()` сохранён.
- После исправления сравнения имён и isolated helper четыре зависимых теста прошли по одному, затем прошли вместе с остальными тестами в параллельном полном прогоне.
- Восемь ignored-тестов не включались принудительно. Два требуют подготовленного packaged PostgreSQL/runtime и Node; шесть — помощники тестового бинаря (`windows_test_parent_helper`, `windows_test_grandchild_helper`, `windows_test_must_not_run`, `windows_test_exit_with_code`, `windows_test_report_environment`, `windows_test_write_standard_streams`), которые вызываются соответствующими проверками через `--ignored` с контролируемым окружением.

## Изменённые файлы

- `orion-rust/src/lifecycle.rs` — атомарное создание каталога, последующая проверка ACL/owner и fixture с широким родительским grant.
- `orion-rust/src/windows_acl.rs` — Win32 создание с protected DACL и чтение owner SID.
- `orion-rust/src/supervisor.rs` — регистронезависимая проверка `SystemRoot` и явное разрешение для isolated test harness.

Workflow, Tauri source и продуктовые UI-файлы не менялись. Секреты, глобальные настройки Codex и чужие worktree не изменялись.

## Проверки

| Проверка | Результат | Условия |
|---|---|---|
| `cargo fmt --check` | PASS | Rust 1.100.0, Windows host |
| `cargo clippy --locked --lib --bins -- -D warnings` | PASS | Windows host |
| `cargo clippy --locked --tests` | PASS | Присутствуют существующие предупреждения тестовых targets; команда не требует `-D warnings` |
| `cargo test --locked` | PASS | Полный параллельный прогон, все запущенные тесты успешны; 8 ожидаемых ignored; отдельные test-runner subprocess helper tests завершены родительскими проверками |
| Три RT-01/RT-02 регрессии | PASS | Изолированные точечные прогоны |
| Четыре supervisor теста из RT-03 | PASS | Изолированные точечные прогоны после исправления первопричины |
| `apps/desktop/src-tauri`: `cargo test --locked` | PASS | Сначала build script остановился из-за отсутствующего `resources/`; повтор выполнен с временным пустым каталогом конфигурационного bundle resource. Он удалён после проверки, что каталог остался пустым. Это не packaged-runtime acceptance. |
| GitHub-hosted Windows run `46313580186` (`3bf2e4f8351139d5365c6cb91c208409c9e64ae0`) | FAIL | На validation-ветке поверх PR #112: fmt и оба Clippy шага прошли; `cargo test --locked` дал 52 passed, 3 failed, 8 ignored. Упали ACL-тесты нового профиля (`native_acl_check...`, `secrets_config...`, `concurrent_secret_creation...`); `SystemRoot`, supervisor/job и environment тесты прошли. src-tauri пропущен из-за падения Runtime. Стек ACL пока локализован до allow ACE с принципалом вне allowlist; точный SID будет вынесен в сообщение ошибки и проверен повторно. |
| GitHub-hosted Windows run `46314719385` (`d419de90507994b602c8a0bf747484788b064268`) | FAIL, диагностический | fmt и оба Clippy шага прошли; тот же набор 3 ACL-тестов упал. Новая диагностика раскрыла principal `LA`, который является alias local Administrator, а не широкой группой. src-tauri пропущен после падения Runtime. |
| Локальный полный Rust прогон после разрешения SDDL alias | PASS | `cargo fmt --check`; `cargo clippy --locked --lib --bins -- -D warnings`; `cargo clippy --locked --tests`; `cargo test --locked` — все активные targets прошли, 8 ожидаемых ignored. Лог: `D:\orion-work\runtime-task02-validation\full-rust-validation.log`. |
| Локальный `apps/desktop/src-tauri` | PASS | `cargo test --locked`, 8/8. Временный пустой `resources/` fixture создан только для учёта bundle path, проверен пустым и удалён; target расположен на D:. |
| Точечная проверка SDDL alias и ACL fixture | PASS | `cargo test --locked windows_acl::tests::sddl_local_administrator_alias_matches_only_its_resolved_sid`; `cargo test --locked lifecycle::tests::native_acl_check_accepts_private_directory_and_rejects_broad_grant`. |
| GitHub-hosted installer job того же run | FAIL, вне RT-01/02 | Два Windows job запускаются одним существующим workflow. Installer job упал отдельно; это не заменяет и не объясняет Runtime ACL result. CI workflow не менялся. |

Build outputs, Cargo target и временные файлы находились на D:. Логи текущего checkout: `D:\orion-work\runtime-task02\cargo-test-final.log`, `D:\orion-work\runtime-task02\cargo-clippy-tests-final.log` и `D:\orion-work\runtime-task02\tauri-cargo-test-fixture.log`.

## Следующий обязательный гейт

Hosted run выявил несовпадение форматирования SID: SDDL alias `LA` был ошибочно принят за посторонний grant. Исправление разрешает его через Win32 в числовой SID и сравнивает именно SID владельца; тест также подтверждает отказ для любого другого SID и для deny ACE. Полные локальные runtime/Tauri проверки после изменения проходят. Осталось получить чистый hosted Windows PASS на новом commit. Валидирующая ветка `refinement/runtime-task02-validation` основана на PR #112 (`a19972b`) и содержит поверх него только файлы этого задания; оригинальная ветка PR и workflow не менялись. Текущий результат ещё не `RUST_RUNTIME_VERIFIED`.
