# 游戏中使用的经文（简体中文）

这里是本游戏显示的全部经文，按圣经当代译本开放资源的许可证（CC BY-SA 4.0）公开发布。每次构建关卡时自动生成，和游戏里的内容一致。

## 来源

The original work by Biblica, Inc. is available for free at www.biblica.com and open.bible.

文本取自 eBible.org 的 `cmncbs`（2026-11 版的逐节文本），合并经节的范围取自同一版本的 USFM 文件。

```
Biblica® 圣经当代译本™开放资源
版权所有©1979, 2005, 2007, 2011, 2022 Biblica, Inc.
Biblica® Open Chinese Contemporary Bible™ (Simplified Script)
Copyright © 1979, 2005, 2007, 2011, 2022 by Biblica, Inc.
“Biblica”是国际圣经协会在美国专利和商标局注册的商标。获得授权使用。
“Biblica” is a trademark registered in the United States Patent and Trademark Office by Biblica, Inc. Used with permission.
```

## 许可证

下面这些文件里的经文（改动后的作品）按知识共享 署名-相同方式共享 4.0 国际许可协议发布：https://creativecommons.org/licenses/by-sa/4.0/deed.zh-hans 。改动后的文本不再使用 Biblica® 商标作书名。游戏的程序、美术和我们自己写的说明文字不属于改动后的作品，不在此许可之内。

## 我们做的改动

1. 去掉诗歌分行时的空格（原文用空格分行，游戏里连排）。
2. 单独引用诗篇第 1 节时，去掉混在这一节开头的诗篇标题（书架上读整篇时保留）。
3. 单独引用一节或几节时，去掉因为截取而配不上对的引号（例如一段话从前一节开始，这一节只有后引号）。
4. 有些地方只摘录一节里的一部分，或用“……”略去中间的话。
5. 少数人名里的间隔号“‧”统一成“·”。

我们没有改动经文的字词。

## 文件

- `chapters.tsv`：游戏书架上可以阅读的 185 章全文，共 4759 条（合并的经节算一条），格式是“出处<Tab>经文”。
- `changes.tsv`：其中文字或排版有改动的 874 条，列出原文和游戏里的样子。
- `quotes.tsv`：关卡里的 669 处引用（过关经文、对话气泡、读经过关的题），是游戏里实际显示的样子。
