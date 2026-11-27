# 明信片工坊

选择一张照片，添加标题或留言，挑选版式，再下载 1500 × 1000 像素的 PNG 明信片。支持最多 20 MB 的 JPG、PNG 和 WebP 照片。照片和文字都在浏览器里处理。

## 在本地打开

如果安装了 JDK 18 或更新版本，在项目目录里启动本地预览服务。

```powershell
jwebserver -b 127.0.0.1 -p 8790
```

启动后在浏览器打开 [本地预览](http://127.0.0.1:8790/)。

## 项目结构

| 文件 | 职责 |
| --- | --- |
| `index.html` | 定义选图、版式、文字输入、预览和下载控件。 |
| `style.css` | 定义网页的颜色、排版和移动端布局。 |
| `app.js` | 读取照片、处理用户操作、在 Canvas 上画出明信片并导出 PNG。 |
| `assets/sample.jpg` | 首次打开时使用的示例照片，由内置 ImageGen 生成。 |
| `.nojekyll` | 让 GitHub Pages 直接发布静态文件。 |

## 手动验证

1. 打开页面，确认能看到示例明信片。
2. 选择一张自己的照片，切换三种版式，再编辑标题和留言。预览应随操作更新。
3. 下载并打开 `postcard.png`，确认内容和预览一致。

## 发布

这个项目可以由 GitHub Pages 直接托管。将项目推送到 GitHub 后，在仓库的 **Settings → Pages** 中选择 **Deploy from a branch**，然后选择 `main` 分支和 `/(root)` 目录。发布成功后，Pages 设置页会显示公开地址。[GitHub Pages 发布文档](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

<details>
<summary>示例照片的 ImageGen 提示词</summary>

Photorealistic editorial travel photograph for a postcard design tool. Landscape 3:2 1536x1024. The Cinque Terre village of Manarola, Italy, seen from the coastal footpath with warm pastel peach, terracotta yellow and cream buildings stacked on a rugged rocky headland at the left and center, turquoise-blue Mediterranean water and gentle surf, softly hazy clear pale-blue sky, sea extending to the right, a trace of sea haze and natural vintage 35mm film grain. Late afternoon sun from the upper right, sunny summer, crisp readable architectural detail and lightly muted colors, like an analog European vacation photo, realistic photographic medium and colors. Frame the buildings and rocky coastline within the central band so a wide horizontal center crop at 2:1 works. No close people, no borders, no designed text, no lettering or watermark. The asset is the photo only, edge-to-edge.

</details>
