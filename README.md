# 智联物流管理平台

银犁冷链智脑一体化数字物流管理平台，是一个基于 Vue 3、TypeScript、Vite 和 Element Plus 构建的冷链物流运营管理系统前端。

项目当前使用本地 Mock 数据演示完整业务流程，不依赖后端服务，可直接作为前端作品展示或二次开发基础。

## 在线访问

GitHub Pages 部署完成后可访问：

**https://xirneJ.github.io/Logistics-Management-1/**

## 功能模块

- 经营驾驶舱与数字大屏
- 订单、仓储、库存与月台管理
- 车辆调度、配送任务、运输线路与智能选车
- 冷链追踪、温控监测与批次追溯
- 能源消耗、光伏储能与碳排放分析
- 异常事件中心与处理记录
- 客户服务、费用估算与评价管理
- AI 决策、风险分析、补货提醒与运营报告
- 系统用户、仓库、车辆、温区与参数管理

## 技术栈

- Vue 3
- TypeScript
- Vite
- Vue Router（Hash 路由）
- Pinia
- Element Plus
- ECharts
- Three.js

## 本地运行

环境要求：

- Node.js 20 或更高版本
- npm 10 或更高版本

```bash
npm ci
npm run dev
```

打开 `http://localhost:5173/`。

Windows 用户也可以双击 `启动服务器.bat` 自动启动并打开页面。

## 构建与检查

```bash
npm run typecheck
npm run build
npm run preview
```

生产构建产物位于 `dist/`，该目录不会提交到 Git。

## 目录结构

```text
.
├─ .github/workflows/     # GitHub Pages 自动部署
├─ src/
│  ├─ components/         # 通用组件与业务组件
│  ├─ composables/        # 组合式函数
│  ├─ data/               # 静态业务数据
│  ├─ mock/               # 演示数据
│  ├─ router/             # 路由配置
│  ├─ stores/             # Pinia 状态管理
│  ├─ styles/             # 全局样式与主题
│  ├─ types/              # TypeScript 类型
│  ├─ utils/              # 工具函数
│  └─ views/              # 页面视图
├─ index.html
├─ package.json
├─ tsconfig.json
└─ vite.config.ts
```

## GitHub Pages 部署

推送到 `main` 分支后，`.github/workflows/deploy-pages.yml` 会自动执行：

1. 安装锁定版本依赖
2. TypeScript 类型检查
3. 构建生产版本
4. 上传并发布到 GitHub Pages

如需手动重新部署，可在 GitHub 仓库的 **Actions** 页面运行 `Deploy to GitHub Pages` 工作流。

## 说明

- 本项目为前端演示系统，业务数据来自 `src/mock/` 与 `src/data/`。
- 页面使用 Hash 路由，刷新任意业务页面不会产生服务器 404。
- 本地调试归档、构建产物、依赖目录和日志均已通过 `.gitignore` 排除。
