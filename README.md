# ImageToolkit

纯前端图片工具集合网站。所有处理均在浏览器本地完成，图片不会上传到服务器。

## 快速开始

```bash
npm install
npm run start
```

浏览器打开终端显示的本地地址（通常为 `http://localhost:5173`）。

## 技术栈

| 类别 | 技术 |
|------|------|
| 框架 | React 19 + Vite 8 + TypeScript |
| UI | shadcn/ui + Tailwind CSS v4（液态玻璃暗黑主题） |
| 路由 | react-router-dom |
| 状态 | Zustand（图片上传、处理结果、进度） |
| 动效 | GSAP + ScrollTrigger（首页） |
| 共享流水线 | Canvas 2D API + `URL.createObjectURL` / `FileReader` |

---

## 功能模块总览

各工具统一流程：**上传图片 → 调节参数 → Canvas / WASM 处理 → 预览 → 下载或复制**。下表按模块归纳功能与实现原理。

### 1. 基础几何编辑

| 功能 | 路由 | 能力说明 | 实现原理 | 核心实现 |
|------|------|----------|----------|----------|
| 图片裁剪 | `/tools/crop` | 自由选区、缩放与拖动 | `react-easy-crop` 计算裁剪区域像素坐标，再用 `drawImage` 将选区绘制到新 Canvas | `cropUtils.ts`、`CropTool.tsx` |
| 大小调整 | `/tools/resize` | 按像素改宽高，可锁定比例 | 创建目标尺寸 Canvas，`drawImage` 缩放绘制整图 | `canvas.resizeImage` |
| 旋转与翻转 | `/tools/transform` | 90° / 180° 旋转，水平/垂直翻转 | `translate` 到中心后 `rotate` / `scale(-1)`，再 `drawImage`；支持基于上一次结果连续变换 | `transform.applyTransform` |
| 圆角处理 | `/tools/round-corner` | 可调圆角半径，最大可输出正圆 | `roundRect` + `clip` 后绘制；半径达上限时对非正方形先居中裁切再圆形裁剪 | `canvas.applyRoundCorners`、`applyCircularImage` |

### 2. 色彩与滤镜

| 功能 | 路由 | 能力说明 | 实现原理 | 核心实现 |
|------|------|----------|----------|----------|
| 转黑白 | `/tools/grayscale` | 彩色转灰度 | `ctx.filter = 'grayscale(100%)'` 后绘制 | `canvas.applyGrayscale` |
| 对比度与滤镜 | `/tools/filters` | 亮度/对比度/饱和度/模糊/色相 + 9 种预设 | 将预设与手动参数拼成 CSS `filter` 字符串（如 `contrast() brightness() sepia()`），一次性作用于 `drawImage` | `filters.applyImageFilters` |
| 色彩提取 | `/tools/colors` | 主色 + 调色板，复制 HEX | Canvas 可读后，用 ColorThief 在像素上做颜色量化与聚类 | `colorthief`（`getColorSync` / `getPaletteSync`） |

### 3. 格式、编码与体积

| 功能 | 路由 | 能力说明 | 实现原理 | 核心实现 |
|------|------|----------|----------|----------|
| 格式转换 | `/tools/convert` | PNG / JPEG / WebP / **ICO** | 栅格格式：`canvas.toBlob(mime, quality)`；ICO：多尺寸正方形 PNG 写入 ICO 容器（PNG-in-ICO，Vista+） | `export.canvasToBlob`、`ico.imageToIco` |
| 图片压缩 | `/tools/compress` | 限制最长边 + 质量，减小体积 | 先按比例缩小 Canvas 尺寸，再 `toBlob` 输出 JPEG/WebP/PNG | `compress.compressImage` |
| 转 Base64 | `/tools/base64` | Data URL 或纯 Base64 | 经 Canvas 转码为 Blob 后 `FileReader.readAsDataURL`，或按需去掉 `data:*;base64,` 前缀 | `base64.imageToBase64` |

### 4. 创意与风格化

| 功能 | 路由 | 能力说明 | 实现原理 | 核心实现 |
|------|------|----------|----------|----------|
| 转像素画 | `/tools/pixel-art` | 可调像素宽高分辨率 | 先 `imageSmoothingEnabled = false` 缩到目标像素网格，再最近邻放大回原图尺寸，形成块状像素 | `pixelArt.applyPixelArt` |
| 背景消除 | `/tools/remove-bg` | AI 抠图，透明 PNG | 懒加载 `@imgly/background-removal`，ONNX 模型在浏览器通过 WebAssembly 推理，输出带 Alpha 的 PNG | `removeBackground.ts`（动态 `import`） |

### 5. 合成、标注与元数据

| 功能 | 路由 | 能力说明 | 实现原理 | 核心实现 |
|------|------|----------|----------|----------|
| 添加水印 | `/tools/watermark` | 文字或图片水印，位置与透明度 | 在原图 Canvas 上 `globalAlpha` 后绘制文字（含阴影）或缩放水印图，按九宫格计算坐标 | `watermark.applyWatermark` |
| EXIF 信息 | `/tools/exif` | 查看拍摄参数、相机、GPS 等 | 直接解析原始 `File` 二进制中的 EXIF 段，不经过 Canvas | `exifr`（`exif.parseExifFromFile`） |

---

## 共享架构

| 模块 | 职责 | 说明 |
|------|------|------|
| `imageStore`（Zustand） | 原图 / 结果 / 进度 / 错误 | `URL.createObjectURL` 管理预览地址，切换工具时 `reset` |
| `useImageProcessor` | 统一处理入口 | 封装 loading、toast、错误与 `setResult` |
| `ToolWorkspace` | 工具页布局 | 上传区 + 参数面板 + 预览 + 下载栏 |
| `lib/image/canvas.ts` | Canvas 工具函数 | 创建画布、缩放、圆角、灰度等 |
| `lib/image/export.ts` | 导出 | `canvasToBlob`、`triggerDownload`、文件名生成 |
| 首页 | 展示与导航 | GSAP 入场/滚动动效 + 工具卡片网格 |

```mermaid
flowchart LR
  Upload[上传 File] --> Store[Zustand Store]
  Store --> Tool[各工具 UI]
  Tool --> Process[Canvas / WASM / exifr]
  Process --> Blob[Blob / Base64 / EXIF 表]
  Blob --> Out[下载 / 复制 / 预览]
```

---

## 依赖与许可说明

| 依赖 | 用途 | 许可注意 |
|------|------|----------|
| `@imgly/background-removal` | 背景消除 | **AGPL-3.0**；商用需评估 [IMG.LY 许可](https://img.ly) |
| `exifr` | EXIF 解析 | MIT |
| `colorthief` | 色彩提取 | MIT |
| `react-easy-crop` | 裁剪交互 | MIT |
| `gsap` | 首页动画 | 标准许可见官网 |

首次使用「背景消除」时，需从 CDN 下载约 **30MB** ONNX 模型，之后由浏览器缓存。

## 隐私

除背景消除模型下载外，无任何图片数据发送至第三方服务器；上传、处理、下载全程在本地完成。

## 许可

本项目代码见仓库 [LICENSE](./LICENSE)。第三方组件请遵循各自许可（尤其含 AGPL 的 background-removal）。
