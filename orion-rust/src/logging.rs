//! Структурные события запуска и остановки ORION-Rust.
//!
//! Человекочитаемый вывод остаётся в launcher.log (eprintln); сюда пишется
//! машиночитаемая копия ключевых событий — JSON Lines в
//! `<data-dir>/runtime.jsonl`: одна строка = одно событие с полями
//! ts/level/stage/msg и любыми дополнительными. Так диагностика у пользователя
//! сводится к фильтру по полям, а не к чтению простыни текста.

use std::fs::{File, OpenOptions};
use std::io::Write;
use std::path::{Path, PathBuf};
use std::sync::Mutex;

const LOG_ROTATION_BYTES: u64 = 8 * 1024 * 1024;

struct RuntimeLog {
    path: PathBuf,
    file: Option<File>,
}

static WRITER: Mutex<Option<RuntimeLog>> = Mutex::new(None);

/// Open the structured journal for the selected runtime profile.
pub fn init(data_dir: &Path) {
    if let Ok(mut guard) = WRITER.lock() {
        let path = data_dir.join("runtime.jsonl");
        *guard = None;
        let mut log = RuntimeLog { path, file: None };
        log.open_or_rotate(0);
        *guard = Some(log);
    }
}

impl RuntimeLog {
    fn open_or_rotate(&mut self, incoming_bytes: u64) {
        let current_size = self.path.metadata().map_or(0, |metadata| metadata.len());
        if current_size > 0 && current_size.saturating_add(incoming_bytes) >= LOG_ROTATION_BYTES {
            self.file = None;
            if let Err(error) = std::fs::rename(&self.path, self.path.with_extension("jsonl.1")) {
                eprintln!("Could not rotate runtime.jsonl: {error}");
            }
        }
        if self.file.is_none() {
            self.file = OpenOptions::new()
                .create(true)
                .append(true)
                .open(&self.path)
                .ok();
        }
    }
}

/// Одно структурное событие. `fields` мержится в корень записи.
pub fn event(level: &str, stage: &str, message: &str, fields: serde_json::Value) {
    event_with_writer(&WRITER, level, stage, message, fields);
}

fn event_with_writer(
    writer: &Mutex<Option<RuntimeLog>>,
    level: &str,
    stage: &str,
    message: &str,
    fields: serde_json::Value,
) {
    let Ok(mut guard) = writer.lock() else { return };
    let Some(log) = guard.as_mut() else { return };
    let mut record = serde_json::json!({
        "ts": rfc3339_now(),
        "level": level,
        "stage": stage,
        "msg": message,
    });
    if let (Some(record_map), serde_json::Value::Object(extra)) = (record.as_object_mut(), fields) {
        record_map.extend(extra);
    }
    let mut line = match serde_json::to_string(&record) {
        Ok(line) => line,
        Err(_) => return,
    };
    line.push('\n');
    log.open_or_rotate(line.len() as u64);
    if let Some(file) = log.file.as_mut() {
        let _ = file.write_all(line.as_bytes());
        let _ = file.flush();
    }
}

#[cfg(windows)]
pub(super) fn rotate_if_large(path: &Path, limit: u64) {
    if path
        .metadata()
        .is_ok_and(|metadata| metadata.len() >= limit)
    {
        if let Err(error) = std::fs::rename(path, path.with_extension("log.1")) {
            eprintln!("Could not rotate {}: {error}", path.display());
        }
    }
}

pub(super) fn rfc3339_now() -> String {
    chrono::Utc::now().to_rfc3339()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn event_without_init_is_a_noop() {
        // До init() событие не паникует и никуда не пишет.
        event_with_writer(
            &Mutex::new(None),
            "info",
            "test",
            "no-op",
            serde_json::json!({}),
        );
    }

    #[test]
    fn event_writes_json_line_with_merged_fields() {
        let root = std::path::Path::new(env!("CARGO_MANIFEST_DIR"))
            .join("target")
            .join("logging-tests")
            .join(format!("orion-logging-test-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&root);
        std::fs::create_dir_all(&root).unwrap();
        let writer = Mutex::new(Some(RuntimeLog {
            path: root.join("runtime.jsonl"),
            file: None,
        }));
        event_with_writer(
            &writer,
            "info",
            "startup",
            "probe",
            serde_json::json!({"elapsedMs": 42}),
        );
        let line = std::fs::read_to_string(root.join("runtime.jsonl")).unwrap();
        let parsed: serde_json::Value = serde_json::from_str(line.trim()).unwrap();
        assert_eq!(parsed["level"], "info");
        assert_eq!(parsed["stage"], "startup");
        assert_eq!(parsed["elapsedMs"], 42);
        assert!(parsed["ts"].is_string());
        drop(writer);
        std::fs::remove_dir_all(&root).unwrap();
    }
}
