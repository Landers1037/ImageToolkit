import type { ComponentType } from 'react'
import {
  Crop,
  Maximize2,
  Eraser,
  Squircle,
  FileImage,
  Palette,
  Contrast,
  Binary,
  Grid3x3,
  RotateCw,
  SlidersHorizontal,
  FileDown,
  Stamp,
  Info,
} from 'lucide-react'
import { CropTool } from '@/tools/crop/CropTool'
import { ResizeTool } from '@/tools/resize/ResizeTool'
import { RemoveBgTool } from '@/tools/remove-bg/RemoveBgTool'
import { RoundCornerTool } from '@/tools/round-corner/RoundCornerTool'
import { ConvertTool } from '@/tools/convert/ConvertTool'
import { ExtractColorsTool } from '@/tools/colors/ExtractColorsTool'
import { GrayscaleTool } from '@/tools/grayscale/GrayscaleTool'
import { Base64Tool } from '@/tools/base64/Base64Tool'
import { PixelArtTool } from '@/tools/pixel-art/PixelArtTool'
import { TransformTool } from '@/tools/transform/TransformTool'
import { FiltersTool } from '@/tools/filters/FiltersTool'
import { CompressTool } from '@/tools/compress/CompressTool'
import { WatermarkTool } from '@/tools/watermark/WatermarkTool'
import { ExifTool } from '@/tools/exif/ExifTool'

export type ToolDefinition = {
  id: string
  title: string
  description: string
  icon: ComponentType<{ className?: string }>
  component: ComponentType
}

export const tools: ToolDefinition[] = [
  {
    id: 'crop',
    title: '图片裁剪',
    description: '自由裁剪图片区域，支持缩放与拖动',
    icon: Crop,
    component: CropTool,
  },
  {
    id: 'resize',
    title: '大小调整',
    description: '按像素调整图片宽高，可锁定比例',
    icon: Maximize2,
    component: ResizeTool,
  },
  {
    id: 'transform',
    title: '旋转与翻转',
    description: '顺时针/逆时针旋转 90°、180°，水平或垂直翻转',
    icon: RotateCw,
    component: TransformTool,
  },
  {
    id: 'filters',
    title: '对比度与滤镜',
    description: '调节亮度、对比度、饱和度，应用预设滤镜',
    icon: SlidersHorizontal,
    component: FiltersTool,
  },
  {
    id: 'compress',
    title: '图片压缩',
    description: '缩小尺寸并降低质量，减小文件体积',
    icon: FileDown,
    component: CompressTool,
  },
  {
    id: 'watermark',
    title: '添加水印',
    description: '文字或图片水印，可调位置与透明度',
    icon: Stamp,
    component: WatermarkTool,
  },
  {
    id: 'exif',
    title: 'EXIF 信息',
    description: '查看相机、拍摄参数、GPS 等元数据',
    icon: Info,
    component: ExifTool,
  },
  {
    id: 'remove-bg',
    title: '背景消除',
    description: 'AI 智能抠图，浏览器本地处理',
    icon: Eraser,
    component: RemoveBgTool,
  },
  {
    id: 'round-corner',
    title: '圆角处理',
    description: '为图片添加圆角，支持输出正圆',
    icon: Squircle,
    component: RoundCornerTool,
  },
  {
    id: 'convert',
    title: '格式转换',
    description: 'PNG、JPEG、WebP、ICO 图标格式互转',
    icon: FileImage,
    component: ConvertTool,
  },
  {
    id: 'colors',
    title: '色彩提取',
    description: '提取主色与调色板，一键复制色值',
    icon: Palette,
    component: ExtractColorsTool,
  },
  {
    id: 'grayscale',
    title: '转黑白',
    description: '将彩色图片转换为黑白效果',
    icon: Contrast,
    component: GrayscaleTool,
  },
  {
    id: 'base64',
    title: '转 Base64',
    description: '将图片编码为 Data URL 或纯 Base64 字符串',
    icon: Binary,
    component: Base64Tool,
  },
  {
    id: 'pixel-art',
    title: '转像素画',
    description: '按像素分辨率生成块状像素风格图片',
    icon: Grid3x3,
    component: PixelArtTool,
  },
]

export const toolMap = Object.fromEntries(tools.map((t) => [t.id, t])) as Record<
  string,
  ToolDefinition
>

export function getToolById(id: string | undefined) {
  if (!id) return undefined
  return toolMap[id]
}
