# 验证记录（2026-12-15）

验证使用 Node.js 编写的 MyACG 兼容层：实现 `JavaUtils.httpRequest`、`urlJoin`、`response.code()`、`body().cssDocument()` 以及 Jsoup 风格的 `select/selectFirst/absUrl/text/attr/outerHtml`，通过真实网络请求运行源文件。

## 新增源（6 本书源 + 1 个网页搜索快捷源）

| 源文件 | 查询 | 搜索结果 | 目录 | 正文 |
| --- | --- | ---: | --- | --- |
| 轻之国度.js | 魔法禁书目录 | 20 | 1 个目录，1 个阅读器入口（站方首卷） | `contentProcessType: 2`，打开站内阅读器 |
| 轻之文库.js | 魔法禁书目录 | 4 | 1 个目录，29 章 | `article-text` 解析成功，实测另一章正文 4644 字符 |
| SF轻小说.js | 魔法禁书目录 | 13 | 1 个目录，224 章 | `contentProcessType: 2`，打开站内阅读器 |
| 刺猬猫.js | 崩坏 | 10 | 1 个目录，211 章 | `contentProcessType: 2`，打开站内阅读器 |
| カクヨム.js | 異世界 | 20 | 1 个目录，43 话 | `widget-episodeBody` 解析成功，首话 7064 字符 |
| 次元姬.js | 异世界 | 10 | 22 个卷分组，658 章 | `contentProcessType: 2`，打开站内阅读器 |
| 哔哩轻小说-网页搜索.js | 魔法禁书目录 | 2（主站 bilinovel.com + 镜像 bilinovel.net 入口） | —（type 1，不是书籍源） | 返回搜索 URL，需在内置浏览器中手动完成图片验证码 |

## 其他检查

- 所有新增源的 `manifest()` 均可解析；source id 唯一，`minMyACG` 为 `20240122`。
- 源仓库 `repository.json` 共 60 个条目，条目对应的 `.js` 文件全部存在；本次已从清单移除 3 个标记为失效的条目。
- 提供的 `MyACG.apk`：package `yx.myacg.plus`，versionName `1.5.1.2_beta`，versionCode `20240216`。本次未修改 APK。新源的 `minMyACG: 20240122` 低于该 versionCode。
- 导航站：首页轻小说区 20 张卡片，分类归档页 20 张卡片，站点 id 唯一；旧域名 `lightnovel.us` 已从站内清除。
- 仓库上传后，在当前测试网络里直接访问 `raw.githubusercontent.com` 和 GitHub `/raw/` 地址超时，jsDelivr 镜像可以读取到仓库内容；MyACG 导入时优先尝试 jsDelivr 地址。

## 已知限制

- 轻之国度当前站点的初始书目数据只默认载入首卷章节，所以源目录只显示该阅读器入口；进入站内阅读器后可使用站方的完整目录。
- 哔哩轻小说当前网页端主站为 `www.bilinovel.com`，镜像 `www.bilinovel.net`，旧 PC 站为 `www.linovelib.com`。搜索页需要人机验证，旧书籍源保持禁用；替代的手动网页搜索源会返回主站和镜像两个入口，验证码由用户在内置浏览器中完成。本次测试网络无法连接 bilinovel.com，但镜像 bilinovel.net 的搜索页返回了“搜索验证”。
- 真白萌、轻小说机翻机器人、部分日文站点没有本次可验证的公开接口，未强行编写源。
- 站内阅读器模式的源依赖 Android WebView 加载网页；上面的测试验证了搜索、详情、目录和章节 URL，不替代真机上的最终点击阅读测试。
