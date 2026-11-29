# personal-site

Andy 的個人網頁（自我介紹＋作品集），終端機風格。純 HTML／CSS／JavaScript，沒有框架、不用打包，放在 GitHub Pages。

## 檔案
- `index.html`：首頁（開場監控畫面、關於我、專案、技能、聯絡）
- `projects/*.html`：專案詳細頁（為什麼做、架構、功能、遇到的問題、學到的事）
- `404.html`：找不到頁面（用 `/` 開頭的絕對路徑，因為它會出現在任何路徑下）
- `assets/style.css`：全站樣式，顏色都在最上面的變數
- `assets/main.js`：捲動進度、開場打字、監控曲線、咪咪、彩蛋終端機（按 `~`）

## 本機預覽
```bash
cd ~/code/personal-site
python3 -m http.server 8400
```
用瀏覽器開 `http://localhost:8400`（VS Code 會自動轉發 port）。

## 上線（GitHub Pages）
repo 名稱用 `<帳號>.github.io`，push 到 `main` 之後，到 repo 的 Settings → Pages 選 `Deploy from a branch`、`main`、`/ (root)`。之後每次 push 大約 1 分鐘會更新。
