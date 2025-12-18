# StellarMind - 星想

**灵光一闪汇成星光 · Light Up Your Learning Universe**

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-1.5-brightgreen.svg)](PRODUCT_OVERVIEW.md)

---

## 🌟 项目简介

StellarMind 是一个**沉浸式GenUI学习平台**，通过 3D 星空可视化、AI 生成内容和知识图谱，为用户提供前所未有的探索式学习体验。

### 核心功能
*   **🔤 单词学习 (Word Mode)**: 音标、词源、故事、测验（Flash Card）
*   **📘 百科知识 (Knowledge Mode)**: 可视化动画、详细讲解、知识点测验
*   **🎓 通识教育 (Liberal Arts Mode)**: 跨学科视角分析、现实现象探索

---

## 🚀 快速开始

### 环境要求
*   Python 3.8+
*   Node.js 16+
*   Google Gemini API Key

### 安装步骤

1.  **克隆仓库**
    ```bash
    git clone https://github.com/YOUR_USERNAME/stellarmind.git
    cd stellarmind
    ```

2.  **安装依赖**
    
    **后端**：
    ```bash
    cd backend
    pip install -r requirements.txt
    ```
    
    **前端**：
    ```bash
    npm install
    ```

3.  **配置环境变量**
    
    在项目根目录创建 `.env.local` 文件：
    ```env
    GEMINI_API_KEY=your_api_key_here
    ```

4.  **启动服务**
    
    **一键启动**（推荐）：
    ```bash
    python3 start_stellarmind.py
    ```
    
    **或分别启动**：
    ```bash
    # 后端
    cd backend && python3 -m uvicorn main:app --reload --port 8000
    
    # 前端
    npm run dev
    
    # Fogsight (可选)
    cd fogsight-service && python3 -m uvicorn app:app --port 5001 --reload
    ```

5.  **访问应用**
    
    打开浏览器访问：`http://localhost:3000`

---

## 📖 功能特色

### 1. 星空交互式界面
*   3D 可旋转星空背景
*   可点击的推荐星星（黄色）
*   模式切换时的视角跃迁动画

### 2. 多模态学习
*   **文本**：双语释义、详细讲解
*   **图片**：AI 生成的视觉记忆图
*   **视频**：场景演示、知识动画
*   **测验**：Flash Card 互动式测验

### 3. 知识图谱可视化
*   D3.js 力导向布局
*   自动扩散相关节点
*   无限深度探索

---

## 🛠️ 技术栈

### 前端
*   React 18 + TypeScript
*   Tailwind CSS
*   D3.js
*   Canvas API (3D 星空)

### 后端
*   FastAPI (Python)
*   Google Gemini 2.0 Flash
*   Google Imagen 4.0
*   Fogsight (知识点动画引擎)

---

## 📁 项目结构

```
stellarmind/
├── backend/                 # FastAPI 后端服务
│   ├── main.py             # API 路由
│   ├── services.py         # 核心服务（Gemini 调用）
│   ├── word_service.py     # 单词学习服务
│   ├── liberal_arts_service.py # 通识教育服务
│   └── demo_*.py           # Demo 数据模块
├── components/              # React 组件
│   ├── StarField.tsx       # 3D 星空背景
│   ├── WordPanel.tsx       # 单词学习面板
│   ├── KnowledgePanel.tsx  # 知识面板
│   ├── LiberalArtsPanel.tsx# 通识教育面板
│   └── ...
├── static/                  # 静态资源
│   ├── demo/               # Demo 数据（图片、视频、动画）
│   ├── demo-data.json      # Word/Knowledge Demo 配置
│   └── liberal-arts-demo.json # Liberal Arts Demo 配置
├── fogsight-service/        # Fogsight 动画引擎（可选）
├── PRODUCT_OVERVIEW.md      # 产品功能文档
├── start_stellarmind.py     # 一键启动脚本
└── README.md               # 本文档
```

---

## 🎬 Demo 展示

项目内置了丰富的 Demo 数据，无需 API 配额即可体验完整功能：

**Word Mode**:
*   `apple` (苹果) - 完整的单词学习、故事、测验
*   扩展词汇：`fruit`, `tree`, `red`, `sweet`, `healthy`

**Knowledge Mode**:
*   `勾股定理` - Fogsight 动画演示

**Liberal Arts Mode**:
*   `舌头舔冰` - 多学科视角分析
*   `洋葱流泪` - 跨学科现象解析

---

## 📝 License

MIT License

---

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

---

## 💡 未来计划

*   [ ] 移动端适配
*   [ ] 离线模式 (PWA)
*   [ ] 多人协作学习
*   [ ] 更多 AI 模型集成

---

**Made with ❤️ and ✨ by StellarMind Team**

