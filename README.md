# 零钥 · 本地密码库 (ZeroKey Vault)

> 纯本地离线运行、零联网、零后门的随机密码生成器与加密密码管理工具。基于 **React + TypeScript + Rust (Tauri 2)** 构建，支持 Windows 原生独立 `.exe` 程序与安卓/跨平台单文件离线运行。

![零钥桌面端预览](docs/preview.png)

## ✨ 核心特性

- **零联网纯本地**：Windows 客户端底层通过严格 CSP 策略禁止任何外部网络请求，所有账号与密码数据仅留存于本机设备。
- **8–64 位强密码生成器**：基于加密安全随机数引擎（`crypto.getRandomValues`），支持大写字母、小写字母、数字、特殊符号及排除易混淆字符，实时计算信息熵（`约 XX 位熵`）与 4 档安全强度。
- **本地加密主密码锁（可选）**：支持开启 **PBKDF2-SHA256 (310,000 次迭代) + AES-256-GCM** 本地加密存储，并支持空闲自动锁定与复制密码后定时清空剪贴板。
- **离线安全检查**：自动检测弱密码与重复复用密码，支持一键替换为高强度随机密码。
- **分类、收藏与全局检索**：支持自定义分类、收藏夹、`Ctrl + K` 极速搜索以及多维度排序，内置深色 / 浅色双主题切换。
- **JSON 双端互通 & 浏览器导入**：支持标准 JSON 与 **AES-256-GCM 加密 JSON** 备份，实现 Windows 与安卓端自由迁移；兼容 Chrome / Edge 导出的 CSV 密码文件导入。

## 📦 直接下载使用

前往本仓库右侧的 **[Releases](../../releases)** 页面下载成品：

1. **Windows 桌面版**：下载 `ZeroKey-v1.0.0-Windows-x64.exe`（约 3.5 MB），免安装，双击直接运行。
2. **安卓 / 跨平台离线版**：下载 `ZeroKey-v1.0.0-Offline-SingleFile.html`（约 338 KB），传至手机或任意设备离线打开即可使用，支持与桌面端通过 JSON 文件双向导入导出。

## 🛠️ 本地开发与自行构建

### 环境要求
- Node.js 20+
- Rust & Cargo（仅编译 Windows 原生 `.exe` 时需要）
- Windows MSVC Build Tools（仅编译 Windows 原生 `.exe` 时需要）

### 安装依赖与开发预览
```bash
npm install
npm run dev
```

### 构建跨平台离线单文件 HTML
```bash
npm run build:single
# 产物位于 dist-standalone/index.html
```

### 构建 Windows 独立原生 `.exe`
```bash
npm run build
cd src-tauri
cargo build --release
# 产物位于 src-tauri/target/release/zerokey-vault.exe
```

## 🔒 安全架构说明

- **随机数生成**：采用拒绝采样（Rejection Sampling）+ `window.crypto.getRandomValues`，消除取模偏差。
- **加密算法**：主密码保护与加密备份均采用 Web Crypto API 原生实现的 `PBKDF2-SHA256 (310,000 iterations)` + `AES-256-GCM`（随机 16 字节盐 + 随机 12 字节 IV）。
- **开源透明**：无统计埋点、无远端字体 CDN、无云端接口，支持自行审计与编译。

## 📄 开源协议

本项目基于 [MIT License](LICENSE) 开源，欢迎自由使用、修改与分发。
