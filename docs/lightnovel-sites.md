# 轻小说网站清单

核验日期：2026-12-15。链接为本次检索/访问到的当前地址；部分站点在特定网络需要代理、注册或人机验证。  
「本包源」表示 `myacg-sources` 仓库里是否提供了对应 MyACG 搜索源。

| 站点 | 当前地址 | 语言 / 类型 | 登录 / 付费 | 本包源 | 备注 |
| --- | --- | --- | --- | --- | --- |
| 轻之国度 | <https://www.lightnovel.fun/> | 中文 · 翻译社区 / 文库 | 部分内容需登录 | 本次新增 | 搜索、详情用站内数据；目录只加载站方首卷，进入站内阅读器后可切换全书 |
| Mox.moe | <https://vol.moe/> | 电子书 | 免费，部分需注册 | — | 当前跳转到 Kmoe；epub / Kindle 推送 |
| カクヨム | <https://kakuyomu.jp/> | 日文 · 原创 / Web 小说 | 免费 | 本次新增 | 搜索、详情、目录、正文均可在 App 内解析 |
| SF轻小说（菠萝包） | <https://book.sfacg.com/> | 中文 · 正版原创 | 部分作品免费 / 付费 | 本次新增 | 章节正文由站内阅读器加载 |
| 轻之文库 | <https://www.linovel.net/> | 中文 · 原创 | 免费 | 本次新增 | 搜索、详情、目录、正文均可在 App 内解析 |
| 轻小说文库 | <https://www.wenku8.net/index.php> | 中文 · 文库 | 部分操作需登录 | 上游源 | 上游源，源内搜索/发现会要求登录 |
| 哔哩轻小说 | <https://www.bilinovel.com/> | 中文 · 文库 | 免费 | 本次新增（网页搜索） | 当前主站 bilinovel.com；镜像 bilinovel.net，旧 PC 站 linovelib.com。关键词搜索需要图片验证码，手动源会给出主站和镜像两个入口；旧书籍源保持禁用 |
| ESJ Zone | <https://www.esjzone.one/> | 中文（繁）· 翻译社区 | 注册后阅读部分内容 | 上游源 | 上游维护中的源 |
| 真白萌 | <https://masiro.me/> | 中文 · Web 翻译 / 原创 | 注册 / 积分 | — | Cloudflare 验证；本次未在测试环境直接通过 |
| 刺猬猫 | <https://www.ciweimao.com/> | 中文 · ACGN 原创 | 部分章节免费 / 付费 | 本次新增 | 章节正文由站内阅读器加载 |
| 次元姬 | <https://www.ciyuanji.com/> | 中文 · 二次元原创 | 免费 / 部分付费 | 本次新增 | 目录页约 1.8MB，首次打开稍慢 |
| 轻书架 | <https://www.acgdmzy.com/> | 中文 · 在线书架 | 邀请注册 | — | 备用入口 `lightnovel.app`，本次不稳定 |
| 轻小说机翻机器人 | <https://n.novelia.cc/> | 中文机翻 / 日文 Web 小说 | 部分需登录 | — | 本次测试网络未能直连，保留官方入口 |
| Hikarinagi | <https://www.hikarinagi.org/> | 中文 / 日文 · ACGN 社区 | 免费 | — | 社区，有轻小说条目和讨论，不是纯阅读站 |
| 铅笔小说 | <https://www.23qb.com/> | 中文 · 综合小说 | 免费 | 上游源 | 轻小说只是分类之一 |
| 小説家になろう | <https://syosetu.com/> | 日文 · Web 小说 | 免费 | — | 日本最大 Web 小说投稿站 |
| ハーメルン | <https://syosetu.org/> | 日文 · Web 小说 / 二创 | 免费 | — | 本次测试网络返回 Cloudflare 403 |
| ノベルアップ+ | <https://novelup.plus/> | 日文 · 原创 Web 小说 | 免费 | — | Hobby Japan 旗下 |
| アルファポリス | <https://www.alphapolis.co.jp/novel> | 日文 · 原创 / 出版 | 免费 / 出版 | — | AlphaPolis |
| 暁 | <https://www.akatsuki-novels.com/> | 日文 · Web 小说 | 免费 | — | 老牌日文 Web 小说站 |

## 说明

- 「上游源」是直接沿用上游当前维护的源，本次只刷新了版本号/时间标记；「本次新增」是本包新写的源。
- 通过站内阅读器加载的源（轻之国度、SF轻小说、刺猬猫、次元姬）使用 MyACG 的 `contentProcessType: 2`，章节正文、登录和付费都在网站自己的页面里处理。
- 哔哩轻小说没有可自动完成的搜索接口，所以提供的是 type 1 网页搜索快捷源：会给出当前主站 `bilinovel.com` 和镜像 `bilinovel.net` 两个搜索入口，点击后进入内置浏览器，输入验证码后使用网站自身搜索；旧书籍源保持禁用。
- 轻之国度、SF轻小说、刺猬猫、次元姬的章节页需要在 MyACG 内嵌浏览器里加载；如果网站需要登录，请在该内嵌浏览器中完成网站登录。
- 本次未实现的站点仍列入导航站；后续可以为它们补充源。
