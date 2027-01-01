# 手繪 QR 產生器

網站：<https://andice0107.github.io/agent-skill-catalog/qr/>

把網址變成手繪風的 QR Code。可以寫中文標語、挑學校和台灣的圖案、換顏色、用彩色筆，也可以放進自己畫的圖。做好可以存圖片、向量圖、影片，或直接列印。每一張都會先檢查掃不掃得到。

- **打的內容不會傳出去。** 全部在自己的電腦或手機裡處理，沒有後台、沒有流量統計，也不連到別的網站。
- **不用上網也能用。** 整個網站就是 `index.html` 這一個檔案，存到電腦裡，點兩下就能打開。
- 學生的姓名、照片、成績等個人資料，不要做成 QR。

## 檔案

| 檔案 | 說明 |
|---|---|
| `index.html` | 整個網站。由原始檔打包出來，不要直接改 |
| `preview.png` | 把網址傳到 LINE 時顯示的圖 |
| `THIRD-PARTY-LICENSES.txt` | 用到的公開程式和資料的授權全文 |

要更新時，從技能 `qr-code-maker` 重新打包，把新檔放進這個資料夾、開 PR，合併後大約一分鐘生效。

## 授權和來源

- 手繪引擎改自 Arman Khan 的 [Doodle QR](https://github.com/iarmankhan/doodle-qr)（MIT 授權），加上中文字、新圖案和其他功能。
- 存影片用 [mp4-muxer](https://github.com/Vanilagy/mp4-muxer)（MIT），檢查掃不掃得到用 [jsQR](https://github.com/cozmo/jsQR)（Apache-2.0）。
- 中文字形來自教育部筆順資料（[g0v 整理](https://github.com/g0v/zh-stroke-data)，CC0）和全字庫正楷體（政府資料開放授權）。

授權全文在 `THIRD-PARTY-LICENSES.txt`，網頁最下面的「授權說明」也看得到。
