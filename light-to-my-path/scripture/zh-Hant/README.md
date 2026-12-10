# 遊戲中使用的經文（繁體中文）

這裡是本遊戲顯示的全部經文，按聖經當代譯本開放資源的許可證（CC BY-SA 4.0）公開發佈。每次構建關卡時自動生成，和遊戲裡的內容一致。

## 來源

The original work by Biblica, Inc. is available for free at www.biblica.com and open.bible.

文本取自 eBible.org 的 `cmncbt`，合併經節的範圍取自同一版本的 USFM 文件。

```
Biblica® 聖經，當代譯本™開放資源
版權所有©1979, 2005, 2007, 2012, 2023 Biblica, Inc.
Biblica® Open Chinese Contemporary Bible™ (Traditional Script)
Copyright © 1979, 2005, 2007, 2012, 2023 by Biblica, Inc.
“Biblica” 是國際聖經協會在美國專利和商標局注冊的商標。獲得授權使用。
“Biblica” is a trademark registered in the United States Patent and Trademark Office by Biblica, Inc. Used with permission.
```

## 許可證

下面這些文件裡的經文（改動後的作品）按知識共享 姓名標示-相同方式分享 4.0 國際授權條款發佈：https://creativecommons.org/licenses/by-sa/4.0/deed.zh-hant 。改動後的文本不再使用 Biblica® 商標作書名。遊戲的程式、美術和我們自己寫的說明文字不屬於改動後的作品，不在此許可之內。

## 我們做的改動

1. 去掉詩歌分行時的空格（原文用空格分行，遊戲裡連排）。
2. 單獨引用詩篇第 1 節時，去掉混在這一節開頭的詩篇標題（書架上讀整篇時保留）。
3. 單獨引用一節或幾節時，去掉因為截取而配不上對的引號。
4. 有些地方只摘錄一節裡的一部分，或用「……」略去中間的話。
5. 少數人名裡的間隔號「‧」統一成「·」。

我們沒有改動經文的字詞。

## 文件

- `chapters.tsv`：遊戲書架上可以閱讀的 185 章全文，共 4759 條（合併的經節算一條），格式是「出處<Tab>經文」。
- `changes.tsv`：其中文字或排版有改動的 878 條，列出原文和遊戲裡的樣子。
- `quotes.tsv`：關卡裡的 669 處引用（過關經文、對話氣泡、讀經過關的題），是遊戲裡實際顯示的樣子。
