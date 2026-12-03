# 月色与雪色之外

Static GitHub Pages build for the story page.

## 小说网页版 `/book/`

- 正文：`book/text/NN_章名.txt`（空行分段，`＊　＊　＊` 为场景分隔）
- 设定：`book/meta.json`（五部、每章线描物件、声明）、`book/notes.json`（卷末创作说明）
- 生成：`python3 tools/build-book.py` → `book/index.html`、`book/01.html`…`32.html`、`book/notes.html`
- 素材来自 V6.0 排版模板（月盘、叶影、深蓝竖带、窗影、线描物件），已转为 webp
