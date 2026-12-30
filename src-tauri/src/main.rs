#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::fs;

#[tauri::command]
fn save_backup_file(filename: String, content: String) -> Result<Option<String>, String> {
    let dialog = rfd::FileDialog::new()
        .set_title("导出密匣 JSON 备份文件")
        .set_file_name(&filename)
        .add_filter("JSON 备份文件", &["json"]);

    match dialog.save_file() {
        Some(path) => {
            fs::write(&path, content.as_bytes()).map_err(|e| format!("写入文件失败: {}", e))?;
            Ok(Some(path.to_string_lossy().to_string()))
        }
        None => Ok(None),
    }
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![save_backup_file])
        .run(tauri::generate_context!())
        .expect("启动密匣本地密码库失败");
}
