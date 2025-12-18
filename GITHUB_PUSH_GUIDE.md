# GitHub 推送指南

## 问题：权限被拒绝 (403)

您当前的 Git 配置使用的账号是 `YujiaMin08`，但仓库属于 `minyujiaricc-boop`。

---

## 解决方案（选择其一）

### ✅ 方案 1：推送到新仓库（最简单）

1.  **在 GitHub 创建新仓库**：
    *   访问 https://github.com/new
    *   仓库名：`stellarmind` 或 `ai-studio-app`
    *   可见性：Public（如果要公开展示）或 Private
    *   **不要**勾选 "Initialize with README"
    *   点击 "Create repository"

2.  **更新 remote 并推送**：
    ```bash
    cd /Users/minyujia/Documents/Projects/ai-studio-app
    
    # 移除旧 remote
    git remote remove origin
    
    # 添加新 remote（替换为您的新仓库 URL）
    git remote add origin https://github.com/YujiaMin08/stellarmind.git
    
    # 推送
    git push -u origin main
    ```

---

### 方案 2：使用 Personal Access Token

1.  **生成 Token**：
    *   访问 https://github.com/settings/tokens/new
    *   勾选 `repo` 权限
    *   生成并复制 Token

2.  **使用 Token 推送**：
    ```bash
    git push https://YOUR_TOKEN@github.com/minyujiaricc-boop/-.git main
    ```

---

### 方案 3：切换到 `minyujiaricc-boop` 账号

在终端中临时切换 Git 用户：
```bash
git config user.name "minyujiaricc-boop"
git config user.email "your_email@example.com"
```

然后尝试推送，系统会提示输入凭证。

---

## 📦 备选：下载 Demo 视频资源包

由于视频文件已从代码仓库中移除，您需要单独下载或上传 Demo 视频。

**本地视频路径**：
```
/Users/minyujia/Documents/Projects/ai-studio-app/static/demo/videos/
```

**包含的文件**：
*   apple.mp4, fruit.mp4, tree.mp4, red.mp4, sweet.mp4, healthy.mp4, coffee.mp4

**建议**：
1.  压缩为 `demo-videos.zip` 上传到云盘（Google Drive / 百度网盘）。
2.  在 README.md 中添加下载链接。

---

## ✅ 当前状态

*   **Commit SHA**: `ff0dcc8`
*   **提交大小**: 约 2 MB（移除视频后）
*   **等待推送**: 选择上述方案之一完成推送

祝您顺利上传！🚀

