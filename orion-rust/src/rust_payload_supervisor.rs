//! Adapter between the installed payload selector and API supervisor.
//!
//! Registered in the production path: `lifecycle.rs` primes the adapter
//! after base database setup, and `SystemApiBackend` reuses it for trial ACK and
//! rollback transitions. Selection builds a complete API command; it does
//! not launch a process. The supervisor owns the ACK/health/listener gate
//! and calls `settle_trial(true)` only after that gate.

use crate::rust_api_supervisor::ApiCommand;
use crate::rust_payload::{
    acknowledge_installed_trial, rollback_installed_trial, select_installed_payload,
    BuiltinPayloadCrypto, InstalledSelection, PayloadError,
};
use serde::Deserialize;
use std::fs;
use std::io::Read;
use std::path::{Path, PathBuf};

#[derive(Debug)]
pub enum AdapterError {
    Payload(PayloadError),
    InvalidRuntime,
    InvalidCommand,
    NoSelectedTrial,
    SettleRejected,
}

impl From<PayloadError> for AdapterError {
    fn from(value: PayloadError) -> Self {
        Self::Payload(value)
    }
}

impl std::fmt::Display for AdapterError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            Self::Payload(PayloadError::SelectionWriteFailed(Some(code))) => write!(
                f,
                "payload selection failed: {}",
                std::io::Error::from_raw_os_error(*code)
            ),
            Self::Payload(error) => write!(f, "payload selection failed: {}", error.message()),
            Self::InvalidRuntime => f.write_str("selected runtime is incomplete"),
            Self::InvalidCommand => f.write_str("API command has no unique entrypoint argument"),
            Self::NoSelectedTrial => f.write_str("there is no selected payload trial to settle"),
            Self::SettleRejected => f.write_str("payload state rejected trial settlement"),
        }
    }
}

impl std::error::Error for AdapterError {}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct BuildFile {
    tag: String,
    #[serde(default)]
    commit: String,
    #[serde(default)]
    built_at: String,
}

#[derive(Deserialize)]
struct ApiPackage {
    version: String,
}

/// State adapter for one supervisor run. Keep `public_key_pem` absent when a
/// runtime has no update key: baseline selection remains valid, while any
/// pending/active payload requiring verification falls back through payload.cjs
/// compatible state transitions.
pub struct PayloadSupervisorAdapter {
    runtime_root: PathBuf,
    data_dir: PathBuf,
    public_key_pem: Option<Vec<u8>>,
    entrypoint_index: usize,
    selected_trial_tag: Option<String>,
}

impl PayloadSupervisorAdapter {
    pub fn new(
        runtime_root: impl Into<PathBuf>,
        data_dir: impl Into<PathBuf>,
        public_key_pem: Option<Vec<u8>>,
        entrypoint_index: usize,
    ) -> Self {
        Self {
            runtime_root: runtime_root.into(),
            data_dir: data_dir.into(),
            public_key_pem,
            entrypoint_index,
            selected_trial_tag: None,
        }
    }

    /// Select and verify an installed version, then return the full command for
    /// that version. `entrypoint_index` explicitly identifies the Node main-file
    /// argument so the adapter never guesses which argument to replace.
    pub fn select_application(
        &mut self,
        template: &ApiCommand,
    ) -> Result<ApiCommand, AdapterError> {
        let crypto = BuiltinPayloadCrypto;
        let selection = select_installed_payload(
            &self.runtime_root,
            &self.data_dir,
            self.public_key_pem.as_deref(),
            &crypto,
        )?;
        let command = command_for_selection(template, &selection, self.entrypoint_index)?;
        self.selected_trial_tag = command.trial.then(|| command.build_tag.clone());
        Ok(command)
    }

    /// Called by the API supervisor after its readiness gate. On success the
    /// gate must already have checked exact UI ACK, HTTP success, database=ok,
    /// and (on Windows) listener ownership by the API Job.
    pub fn settle_trial(&mut self, succeeded: bool) -> Result<(), AdapterError> {
        let tag = self
            .selected_trial_tag
            .as_deref()
            .ok_or(AdapterError::NoSelectedTrial)?;
        let settled = if succeeded {
            acknowledge_installed_trial(&self.data_dir, Some(tag), true, true)?
        } else {
            rollback_installed_trial(&self.data_dir)?
        };
        if !settled {
            return Err(AdapterError::SettleRejected);
        }
        self.selected_trial_tag = None;
        Ok(())
    }
}

/// Convert the verified installed selection into the process command consumed
/// by `rust_api_supervisor`. `program`, args other than the explicit entrypoint,
/// base environment, and network/profile settings remain from the immutable
/// launcher template; executable path, cwd, web assets and build tag follow the
/// selected application root.
fn command_for_selection(
    template: &ApiCommand,
    selection: &InstalledSelection,
    entrypoint_index: usize,
) -> Result<ApiCommand, AdapterError> {
    let api = selection.root.join("api");
    let main = api.join("dist").join("main.js");
    let web = selection.root.join("web");
    for directory in [&selection.root, &api, &api.join("dist"), &web] {
        check_path(directory, true)?;
    }
    check_path(&main, false)?;
    check_path(&web.join("index.html"), false)?;
    let mut command = template.clone();
    let arg = command
        .args
        .get_mut(entrypoint_index)
        .ok_or(AdapterError::InvalidCommand)?;
    *arg = main.into_os_string();
    command.cwd = api.clone();
    let build: BuildFile = read_runtime_json(&selection.root.join("build.json"))?;
    if let Some(id) = selection.id.as_deref() {
        if !crate::rust_payload::tag_is_valid(&build.tag)
            || id.rsplit_once('-').map(|(tag, _)| tag) != Some(build.tag.as_str())
        {
            return Err(AdapterError::InvalidRuntime);
        }
    }
    command.build_tag = build.tag.clone();
    let package: ApiPackage = read_runtime_json(&api.join("package.json"))?;
    set_env(&mut command, "APP_VERSION", package.version);
    set_env(&mut command, "ORION_BUILD_TAG", build.tag);
    set_env(&mut command, "ORION_BUILD_COMMIT", build.commit);
    set_env(&mut command, "ORION_BUILD_TIME", build.built_at);
    set_env(
        &mut command,
        "ORION_API_PACKAGE_JSON",
        api.join("package.json").display().to_string(),
    );
    command.web_dist = Some(web);
    command.trial = selection.trial;
    command.payload_failure = if selection.failed.is_some() {
        "Обновление не прошло проверку запуска. Восстановлена предыдущая версия приложения.".into()
    } else {
        String::new()
    };
    Ok(command)
}

fn check_path(path: &Path, directory: bool) -> Result<(), AdapterError> {
    let metadata = fs::symlink_metadata(path).map_err(|_| AdapterError::InvalidRuntime)?;
    #[cfg(windows)]
    {
        use std::os::windows::fs::MetadataExt;
        const FILE_ATTRIBUTE_REPARSE_POINT: u32 = 0x400;
        if metadata.file_attributes() & FILE_ATTRIBUTE_REPARSE_POINT != 0 {
            return Err(AdapterError::InvalidRuntime);
        }
    }
    if (directory && metadata.is_dir()) || (!directory && metadata.is_file()) {
        Ok(())
    } else {
        Err(AdapterError::InvalidRuntime)
    }
}

fn read_runtime_json<T: serde::de::DeserializeOwned>(path: &Path) -> Result<T, AdapterError> {
    const MAX_METADATA_BYTES: u64 = 1024 * 1024;
    check_path(path, false)?;
    let file = fs::File::open(path).map_err(|_| AdapterError::InvalidRuntime)?;
    let mut bytes = Vec::new();
    file.take(MAX_METADATA_BYTES + 1)
        .read_to_end(&mut bytes)
        .map_err(|_| AdapterError::InvalidRuntime)?;
    if bytes.len() as u64 > MAX_METADATA_BYTES {
        return Err(AdapterError::InvalidRuntime);
    }
    serde_json::from_slice(&bytes).map_err(|_| AdapterError::InvalidRuntime)
}

fn set_env(command: &mut ApiCommand, name: &str, value: String) {
    let folded = name.to_ascii_lowercase();
    command
        .base_env
        .retain(|key, _| key.to_string_lossy().to_ascii_lowercase() != folded);
    command.base_env.insert(name.into(), value.into());
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::ffi::OsString;
    use std::time::{SystemTime, UNIX_EPOCH};

    fn temp() -> PathBuf {
        let stamp = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap()
            .as_nanos();
        let root = std::env::temp_dir().join(format!("orion-payload-adapter-{stamp}"));
        fs::create_dir_all(root.join("api/dist")).unwrap();
        fs::create_dir_all(root.join("web")).unwrap();
        fs::write(root.join("api/dist/main.js"), "").unwrap();
        fs::write(root.join("api/package.json"), r#"{"version":"1.2.3"}"#).unwrap();
        fs::write(root.join("web/index.html"), "").unwrap();
        fs::write(root.join("build.json"), r#"{"tag":"v1.2.3"}"#).unwrap();
        root
    }

    #[test]
    fn command_switches_all_application_paths_and_preserves_launcher_environment() {
        let root = temp();
        let mut template = ApiCommand::new("node.exe", "old/api", "data", 4400);
        template.args = vec![OsString::from("old/api/dist/main.js")];
        template
            .base_env
            .insert("DATABASE_URL".into(), "preserve".into());
        let selection = InstalledSelection {
            root: root.clone(),
            id: Some("v1.2.3-abcdef0123456789".into()),
            trial: true,
            failed: None,
        };
        let command = command_for_selection(&template, &selection, 0).unwrap();
        assert_eq!(command.program, template.program);
        assert_eq!(command.cwd, root.join("api"));
        assert_eq!(
            command.args[0],
            root.join("api")
                .join("dist")
                .join("main.js")
                .into_os_string()
        );
        assert_eq!(
            command.web_dist.as_deref(),
            Some(root.join("web").as_path())
        );
        assert_eq!(command.build_tag, "v1.2.3");
        assert!(command.trial);
        assert_eq!(
            command.base_env.get(std::ffi::OsStr::new("DATABASE_URL")),
            Some(&std::ffi::OsString::from("preserve"))
        );
        assert_eq!(
            command.base_env.get(std::ffi::OsStr::new("APP_VERSION")),
            Some(&std::ffi::OsString::from("1.2.3"))
        );
        fs::remove_dir_all(root).unwrap();
    }

    #[test]
    fn rejects_changed_payload_tag_and_oversized_build_metadata() {
        let root = temp();
        let mut template = ApiCommand::new("node.exe", "old/api", "data", 4400);
        template.args.push(OsString::from("old/api/dist/main.js"));
        let selection = InstalledSelection {
            root: root.clone(),
            id: Some("v1.2.3-abcdef0123456789".into()),
            trial: true,
            failed: None,
        };
        fs::write(root.join("build.json"), r#"{"tag":"v1.2.4"}"#).unwrap();
        assert!(matches!(
            command_for_selection(&template, &selection, 0),
            Err(AdapterError::InvalidRuntime)
        ));
        let oversized = format!(
            r#"{{"tag":"v1.2.3","commit":"{}"}}"#,
            "x".repeat(1024 * 1024)
        );
        fs::write(root.join("build.json"), oversized).unwrap();
        assert!(matches!(
            command_for_selection(&template, &selection, 0),
            Err(AdapterError::InvalidRuntime)
        ));
        fs::remove_dir_all(root).unwrap();
    }

    #[test]
    fn trial_settlement_uses_selected_tag_and_can_only_happen_once() {
        use crate::rust_payload::{
            read_selection_state, write_selection_state_atomic, SelectionState,
        };
        let root = temp();
        let id = "v1.2.3-abcdef0123456789";
        let state = SelectionState {
            trial: Some(id.into()),
            ..SelectionState::default()
        };
        let mut adapter = PayloadSupervisorAdapter::new(&root, &root, None, 0);

        for succeeded in [true, false] {
            write_selection_state_atomic(&root, &state).unwrap();
            adapter.selected_trial_tag = Some("v1.2.3".into());
            fs::write(root.join("build.json"), r#"{"tag":"v1.2.4"}"#).unwrap();

            adapter.settle_trial(succeeded).unwrap();
            let settled = read_selection_state(&root).unwrap();
            if succeeded {
                assert_eq!(settled.active.as_deref(), Some(id));
            } else {
                assert_eq!(settled.failed.as_deref(), Some(id));
            }
            assert!(matches!(
                adapter.settle_trial(succeeded),
                Err(AdapterError::NoSelectedTrial)
            ));
        }
        fs::remove_dir_all(root).unwrap();
    }

    #[test]
    fn invalid_entrypoint_or_missing_assets_fail_closed() {
        let root = temp();
        let template = ApiCommand::new("node.exe", "old/api", "data", 4400);
        let selection = InstalledSelection {
            root: root.clone(),
            id: None,
            trial: false,
            failed: None,
        };
        assert!(matches!(
            command_for_selection(&template, &selection, 0),
            Err(AdapterError::InvalidCommand)
        ));
        fs::remove_file(root.join("web/index.html")).unwrap();
        let mut template = template;
        template.args.push(OsString::from("old/api/dist/main.js"));
        assert!(matches!(
            command_for_selection(&template, &selection, 0),
            Err(AdapterError::InvalidRuntime)
        ));
        fs::remove_dir_all(root).unwrap();
    }
}
