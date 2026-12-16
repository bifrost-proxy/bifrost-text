# Bdoc

Bdoc 是一款面向 macOS 和 Windows 的本地 Markdown 编辑器。你可以在同一窗口用标签页切换文档，也可以打开笔记文件夹，搜索关键词并跳到对应文件。编辑器资源随应用一起安装，日常阅读和编辑可离线使用。

[下载最新版本](https://github.com/bifrost-proxy/bifrost-text/releases/latest) · [查看所有版本](https://github.com/bifrost-proxy/bifrost-text/releases) · [反馈问题](https://github.com/bifrost-proxy/bifrost-text/issues)

## 能做什么

- **编辑 Markdown**　直接在文档中编辑标题、粗体、引用、任务列表、表格和代码块。首次启动会打开 `示例.md`，可以用它试写和保存。
- **切换文档**　标签页与窗口标题栏合为一行。macOS 的窗口按钮在左上角，Windows 的在右上角。拖动空白区域可移动窗口。
- **查找笔记**　在目录树中浏览文件，或跨文件搜索正文。搜索支持区分大小写、全词匹配和正则表达式，可通过相对路径区分同名文件。

### 当前版本的文件读写范围

| 操作 | macOS · Apple 芯片 | Windows · x64 |
| --- | --- | --- |
| 编辑示例文档，保存后重新打开 | 支持 | 支持 |
| 浏览和搜索本地文件夹 | 只读 | 只读 |
| 单独打开、编辑和保存本地文件 | 支持 UTF-8 Markdown 和文本文件 | 暂不支持 |

在 macOS 上，要修改从搜索结果找到的文件，请用「文件 → 打开…」单独打开它。保存时，Bdoc 会检查磁盘上的原文件是否已被其他程序改动，避免覆盖外部修改。**退出前请手动保存**，尤其是 Windows 版，关闭窗口时不会提示未保存的更改。

## 下载安装

从下表下载对应的 ZIP。解压后即可使用，无需安装开发工具。发布页中的 `Source code` 是供开发者使用的源码。

| 平台 | 下载最新版本 | 解压后打开 |
| --- | --- | --- |
| macOS · Apple 芯片（M 系列） | [bifrost-text-macos-arm64.zip](https://github.com/bifrost-proxy/bifrost-text/releases/latest/download/bifrost-text-macos-arm64.zip) | `bifrost-text.app` |
| Windows · x64 | [bifrost-text-windows-x64.zip](https://github.com/bifrost-proxy/bifrost-text/releases/latest/download/bifrost-text-windows-x64.zip) | `bifrost-text.exe` |

### macOS

1. 双击 ZIP 解压，将 `bifrost-text.app` 拖入「应用程序」文件夹。系统可能显示应用名称 **Bdoc**。
2. 双击启动。当前版本使用本地临时签名，未经 Apple 公证。如果系统提示无法验证开发者，请先核对下载来源和文件校验值，再按 [Apple 的安全打开指南](https://support.apple.com/zh-cn/102445) 操作。
3. 按 `⌘O` 打开本地文件，按 `⌘S` 保存。按 `⇧⌘O` 打开文件夹，再按 `⇧⌘F` 搜索其中的笔记。

### Windows

1. 右键点击 ZIP，选择「全部解压」，将解压后的文件放在一个固定目录。
2. 双击 `bifrost-text.exe`。如果提示缺少 WebView2，请从 [微软官方下载页](https://developer.microsoft.com/en-us/microsoft-edge/webview2/) 安装 **Evergreen WebView2 Runtime** 后重新启动。
3. 先在示例文档中试写。要浏览自己的笔记，请选择「打开文件夹」，选取本地磁盘上的普通文件夹。当前不支持网络共享和仅存储在云端的占位文件。

<details>
<summary>如何校验下载的 ZIP</summary>

在同一版本的发布页下载 `SHA256SUMS.txt`，在 ZIP 所在目录运行对应命令，核对输出与清单中同名文件的 SHA-256 值。若不一致，请勿运行。

macOS 终端

```sh
shasum -a 256 bifrost-text-macos-arm64.zip
```

Windows PowerShell

```powershell
Get-FileHash .\bifrost-text-windows-x64.zip -Algorithm SHA256
```

</details>

## 数据与更新

示例文档、设置和草稿保存在本机。macOS 的工作区位于 `~/Library/Application Support/bifrost-text Review/`，Windows 位于 `%LOCALAPPDATA%\BifrostText\offline-preview\state\`。通过文件夹选择器授予的访问权限只在当前会话有效。

当前版本未启用自动更新、图片上传和外部命令。升级前请保存文档并退出应用，再从发布页下载新版并替换旧应用。

## 从源码构建

仓库包含 [Web UI 资源和校验清单](WebAssets/README.md)。在 Apple 芯片 Mac 上安装 Xcode 命令行工具、Python 3.9+ 和 Rust 后，进入仓库根目录运行以下命令。每次构建需指定尚不存在的输出路径。

```sh
./build.sh "$PWD/build/Bdoc.app"
open "$PWD/build/Bdoc.app"
```

Windows 构建和测试见 [Windows 开发说明](Desktop/Windows/README.md)。[GitHub Actions](https://github.com/bifrost-proxy/bifrost-text/actions/workflows/ci-release.yml) 会在两个平台解压并启动应用，验证编辑、保存、重开和文件夹搜索。发布标签须与 [VERSION](VERSION) 一致，详见 [发布流程](.github/workflows/README.md)。

## 许可与来源

Bdoc 自有代码采用 [MIT 许可证](LICENSE)。随附的 Web UI 来自 Inkora 0.3.2 发行资源，字体及第三方组件保留各自的许可条款，详见 [第三方声明](WebAssets/NOTICE)。
