# 专属生日惊喜

赛博朋克风格的 3D 粒子蛋糕生日祝福页，支持鼠标/触摸互动与底部相册悬浮效果。

## 目录结构

```
birthday-surprise/
├── index.html          # 主页面
├── css/
│   └── style.css       # 界面样式
├── js/
│   └── cake-particles.js   # Three.js 粒子蛋糕与交互
├── assets/
│   └── images/         # 放置真实照片（见下方）
└── README.md
```

## 本地预览

在项目根目录 `birthday-surprise` 下启动静态服务器（任选其一）：

```bash
# Python
python -m http.server 8080

# Node（需已安装 npx）
npx serve .
```

浏览器打开：`http://localhost:8080`

> 若直接用 `file://` 打开 `index.html`，部分浏览器对本地图片路径有限制，建议使用上面的本地服务器。

## 替换为真实照片

将 4 张 JPG/PNG 放入 `assets/images/`，命名为：

- `photo-1.jpg`
- `photo-2.jpg`
- `photo-3.jpg`
- `photo-4.jpg`

未放置照片时，页面会自动回退到 picsum 占位图。

## 自定义文案

编辑 `index.html` 中 `.header` 区域的标题与副标题即可。

## 依赖

- [Three.js r128](https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js)（CDN，需联网）
