# Self-hosted Windows runner для ORION CI

Windows runtime and Tauri checks run on the Windows runner.

## Одноразовая регистрация (5 минут, требует браузер владельца)

1. Открыть https://github.com/KeinReno/ORION/settings/actions/runners/new
2. Выбрать **Windows / x64**. GitHub покажет блок команд — выполнить их в
   PowerShell. Сводка (токен подставит сам GitHub в показанных командах):

   ```powershell
   mkdir C:\actions-runner; cd C:\actions-runner
   Invoke-WebRequest -Uri https://github.com/actions/runner/releases/download/v2.329.0/actions-runner-win-x64-2.329.0.zip -OutFile runner.zip
   Expand-Archive runner.zip -DestinationPath .
   .\config.cmd --url https://github.com/KeinReno/ORION --token <ТОКЕН_ИЗ_UI> --labels windows --unattended
   ```

   Важно: при вопросе о labels оставить `windows` (workflow выбирает runner по
   `runs-on: [self-hosted, windows]`).
3. Установить как службу, чтобы переживал перезагрузку:

   ```powershell
   .\svc.cmd install
   .\svc.cmd start
   ```

4. Проверка: в Settings → Actions → Runners runner должен быть «Idle».
   Первый push ветки `experiment/**` или ручной запуск
   `CI (self-hosted Windows)` подтвердит работу.

## Требования к машине

- Windows 10/11 x64 (есть).
- Node 24 и pnpm ставятся самими actions (`setup-node`, `pnpm/action-setup`) —
  вручную не нужно.
- Rust ставится шагом `dtolnay/rust-toolchain@stable`; чтобы ускорить прогоны,
  можно один раз поставить rustup на машину.
- WebView2 уже есть на машине (Tauri-сборки выполнялись локально).
- Порт 15433 должен быть свободен во время прогона (локальный PostgreSQL
  поднимается скриптом `pnpm db:up` без Docker).

## Runner trust boundary

ORION is public. This workflow runs on pushes to `master` and `experiment/**`,
or by manual dispatch on those branches. Pull requests do not trigger it.
Review branch write access and keep self-hosted runners isolated from
developer credentials and working data. This workflow's trigger restrictions
apply to this workflow. They do not restrict other workflows that can select
the same repository runner.

## Windows checks

Rust formatting, tests, and Clippy run before application checks. The workflow
then starts a disposable PostgreSQL cluster on port 15433 and runs the API,
Web, and Tauri checks.
