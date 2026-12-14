# 工作台 1207 Demo

桌面端 HTML 原型。克隆仓库或解压 GitHub 下载的 ZIP 后，用浏览器打开根目录的 [index.html](index.html) 即可体验。预览不需要安装依赖，建议窗口尺寸为 1440 × 900。

- [设计系统](design-system.html) 包含设计变量、共享组件、图标和审计结果。
- [单文件分享版](工作台-1207-Demo-分享版.html) 是交接时的预览快照。后续开发以 index.html 及其引用的源码为准，修改源码不会自动更新快照。
- 任务、审批和扩展安装使用本地模拟数据，浏览器中的个人操作记录不会随 Git 同步。

## 参与开发

1. 接受仓库邀请后，克隆仓库。从更新后的主分支新建自己的工作分支。
2. 先阅读 [协作规范](AGENTS.md)。页面、状态与样式从 index.html、demo.js 和 styles.css 开始查看。
3. 修改后在桌面浏览器验证相关页面。提交工作分支并发起 Pull Request，注明改动和验证结果。

如需通过本地服务预览，可在仓库根目录运行以下命令，访问 http://127.0.0.1:8000/ 。

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

## 文件和素材

| 路径 | 用途 |
| --- | --- |
| assets/ | 页面引用的图片、设计案例、图标、Bot 动画和侧栏交互 |
| source-materials/ | Bot 动作库、角色动画、侧栏与输入框转场接入包、插件工具箱 Blender 源文件和导出素材 |
| components/ | 共用样式、组件注册表、生成的图标和设计系统数据 |
| tokens/ | Figma 变量快照、语义变量和导出文件 |
| icons/、scripts/ | 本地图标库、管理工具、同步与检查脚本 |
| docs/ | [设计规范](docs/DESIGN.md)、[组件说明](docs/COMPONENTS.md)、[图标指南](docs/ICONS.md) |

source-materials 中的原始素材供编辑和参考。更新动效时，请同步更新页面实际引用的 assets 文件。IconPark 的许可见 [LICENSE](assets/IconPark-LICENSE.txt)。

## 检查与同步

开发工具需要 Node.js 20 或更高版本。在修改设计变量、组件或映射后，运行以下命令并检查生成文件的变化。

```sh
node scripts/sync-ds.mjs
node scripts/audit-ds.mjs
node --test scripts/icons.test.mjs
```

macOS 可以运行「启动图标管理.command」维护图标，其他系统可以运行 `node scripts/icons.mjs serve 0 --open`。
