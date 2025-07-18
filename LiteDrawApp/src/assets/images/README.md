# 图片资源使用说明

## 目录结构
```
src/assets/images/
├── icons/          # 图标类图片
├── backgrounds/    # 背景图片
├── products/       # 产品图片
├── decorations/    # 装饰图片
└── examples/       # 示例图片
```

## 如何添加图片

### 1. 添加图片到对应目录
将您的图片文件放到对应的目录中，支持的格式：
- PNG (推荐)
- JPG/JPEG
- SVG (部分支持)

### 2. 图片命名规范
- 使用小写字母和连字符
- 避免特殊字符和空格
- 例：`product-bottle-1.png`、`background-gradient.jpg`

### 3. 图片尺寸建议
- 图标：24x24px 到 64x64px
- 产品图片：200x200px 到 400x400px
- 背景图片：375x667px (iPhone 8 尺寸) 或更高

### 4. 在代码中使用
```javascript
// 方法1：直接使用require
<Image source={require('../../assets/images/products/bottle-1.png')} />

// 方法2：通过图片配置文件使用
import { images } from '../../assets/images';
<Image source={images.products.bottle1} />
```

## 优化建议
1. 使用压缩工具减小图片文件大小
2. 为不同屏幕密度准备多个版本（@2x, @3x）
3. 考虑使用WebP格式（Android支持更好）