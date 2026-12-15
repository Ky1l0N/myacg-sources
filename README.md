# MyACG 轻小说搜索源（2026-12-15 维护版）

这是一个基于 [MyACGSourceRepository](https://github.com/ylk2534246654/MyACGSourceRepository) 的维护分支，保留了上游源文件，并重点更新了轻小说相关搜索源。代码使用 MyACG 的 JS 源格式，许可证仍为 Apache-2.0。

> 本仓库不是上游官方发布。上游 README 已保存在 [README.upstream.md](README.upstream.md)。

GitHub 仓库：<https://github.com/Ky1l0N/myacg-sources>  
MyACG 存储库地址（直接用于导入，任选其一）：  
`https://cdn.jsdelivr.net/gh/Ky1l0N/myacg-sources@main/repository.json`（jsDelivr 镜像，本次测试网络可用）  
`https://github.com/Ky1l0N/myacg-sources/raw/main/repository.json`（GitHub 地址，部分网络可能超时）

## 本次更新内容

### 新增的轻小说源（6 本书源 + 1 个网页搜索快捷源）

| 文件 | 站点 | 能力 |
| --- | --- | --- |
| `sources/轻之国度.js` | 轻之国度 | 搜索、详情、目录；章节在网站阅读器中打开 |
| `sources/轻之文库.js` | 轻之文库 | 搜索、详情、目录、站内解析正文 |
| `sources/SF轻小说.js` | SF轻小说（菠萝包） | 搜索、详情、目录；章节在网站阅读器中打开 |
| `sources/刺猬猫.js` | 刺猬猫 | 搜索、详情、目录；章节在网站阅读器中打开 |
| `sources/カクヨム.js` | カクヨム | 搜索、详情、目录、站内解析正文 |
| `sources/次元姬.js` | 次元姬 | 搜索、详情、目录；章节在网站阅读器中打开 |
| `sources/哔哩轻小说-网页搜索.js` | 哔哩轻小说 | type 1 网页搜索快捷源：返回主站和镜像两个搜索入口，在内置浏览器中手动完成验证码 |

哔哩轻小说当前网页端主站已更新为 `https://www.bilinovel.com/`（镜像 `https://www.bilinovel.net/`，旧 PC 站 `https://www.linovelib.com/`）。关键词搜索目前需要图片验证码，搜索函数不能代替用户完成验证，因此这个源不抓取搜索结果，只负责把关键词带到主站和镜像的搜索页并在内置浏览器中打开。原来的书籍源 `哔哩轻小说.js` 保持禁用。

### 刷新的既有轻小说源

- `ESJZone.js`：版本 3 → 4，刷新更新时间。
- `轻小说文库.js`：版本 3 → 4，刷新更新时间。
- `铅笔小说.js`：版本 4 → 5，刷新更新时间。
- `哔哩轻小说.js`：版本 10 → 11，但仍保留 `enableInvalid: true`。该站当前搜索页有人机验证，未强行启用；网页搜索快捷源见上表。

以上三个正常源只升级了版本/时间标记，逻辑与上游当前版本一致。

### 仓库清单

- `repository.json` 目前共 60 个可导入条目，已追加本次新增的轻小说源。
- 原清单中当前失效的 `动漫星球`、`哔哩轻小说`、`读一读小说网` 已移出导入清单。
- 其余类别（漫画、动漫、网盘等）保持上游当前 master 的内容。
- 完整文件共 146 个 `.js`，其中部分未列入 `repository.json`（上游同样如此，用于保留/历史目的）。
- 本次新增的 7 个源都写入了指向本 GitHub 仓库和 jsDelivr 镜像的 `syncList` 和 `readmeUrlList`，可以逐个源自动同步；3 个本次刷新的既有源继续沿用上游的同步地址。

## 兼容性

- 随任务提供的 APK：package `yx.myacg.plus`，versionName `1.5.1.2_beta`，versionCode `20240216`。
- 本次新增源的 `minMyACG` 为 `20240122`，低于该 APK 的 versionCode；配套的既有源最低兼容版本也均满足。
- **APK 未修改**。MyACG 的源是外置导入的，安装包里没有这些源文件；直接改包需要重新签名、会导致不能覆盖安装，而且无法自动把新源带进去。需要更新的是 App 里的源仓库，而不是 APK。
- 如果以后出现更新的 MyACG 客户端，建议同步升级；当前脚本只使用旧版本已支持的 httpRequest / Jsoup 接口和 `contentProcessType: 2`。

## 导入方法

### 方式 A：通过 GitHub 仓库导入（推荐）

本仓库已上传到 GitHub，直接导入：

1. 打开 MyACG → **搜索源管理**；
2. 右上角菜单 → **存储库** → 右上角 **＋**；
3. 填入下面两个地址之一（哪个能打开就用哪个）：

   ```text
   https://cdn.jsdelivr.net/gh/Ky1l0N/myacg-sources@main/repository.json
   https://github.com/Ky1l0N/myacg-sources/raw/main/repository.json
   ```

   本次测试网络里 `raw.githubusercontent.com` 和 GitHub `/raw/` 地址都超时，jsDelivr 镜像可用。GitHub 仓库已经上传；换一个网络环境后 GitHub 地址也许能打开，两个地址都可以试。

4. 保存后，在仓库列表中导入或启用需要的源。

如果 GitHub 在你的网络里打不开，也可以让电脑和手机处于同一局域网，临时用本目录验证：

```powershell
# 在 myacg-sources 目录执行
python -m http.server 8080
```

然后给手机填入 `http://<电脑的局域网IP>:8080/repository.json`（Windows 防火墙可能需要放行 Python）。这只是本地测试方式，电脑关机后不可用。

### 方式 B：不托管，逐文件剪贴板导入

打开 `sources/` 下需要的 `.js` 文件，复制全部代码，在 MyACG 的搜索源管理里使用剪贴板导入。适合只添加少量源或先试用。

## 使用说明

- **站内阅读器模式**（`contentProcessType: 2`）：轻之国度、SF轻小说、刺猬猫、次元姬的章节正文由网站自己的阅读器加载。登录、付费章节、网站内目录切换都在这层浏览器里完成，源本身不绕过登录/付费。
- **站内解析模式**（`contentProcessType: 1`）：轻之文库、カクヨム在当前测试中可以直接提取正文；ESJ Zone、轻小说文库、铅笔小说沿用上游实现。
- **哔哩轻小说网页搜索**：点开搜索结果后进入内置浏览器；首次可能需要输入图片验证码，通过后 30 分钟内搜索免验证。该源不绕过验证码。
- 带登录要求的站点（ESJ Zone、轻小说文库、SF轻小说、刺猬猫等）可能需要先在对应网站登录。MyACG 源支持登录的会使用源自己的登录流程；使用内嵌浏览器的则在网页里登录。
- 轻之国度当前页面默认只把首卷章节放进初始数据，因此本源的目录只显示一个站内阅读器入口；进入网页阅读器后可以继续使用站方的完整目录。
- 次元姬的目录页体积较大（约 1.8MB），首次打开详情会稍慢。
- 详细站点清单见 [docs/lightnovel-sites.md](docs/lightnovel-sites.md)；验证记录见 [docs/VALIDATION.md](docs/VALIDATION.md)。

## 已知限制

- 哔哩轻小说搜索页需要人机验证：旧书籍源保持禁用并从导入清单移除，改用新的网页搜索快捷源（用户手动完成验证码）。
- 真白萌（Cloudflare/登录）、轻小说机翻机器人、部分日文 Web 小说站点没有在本次测试环境中取得可稳定验证的公开接口，因此暂未编写对应源。
- 本次验证是在本地用模拟 MyACG 的 JavaUtils/Jsoup 兼容层完成的，覆盖真实搜索和详情抓取；内嵌 WebView 的最终阅读表现仍需在手机上实际点一次。
- 哔哩轻小说网页搜索源使用主站 `www.bilinovel.com`，并同时给出镜像 `www.bilinovel.net` 的入口；本次测试网络无法连接主站，但镜像的搜索页能看到“搜索验证”页。若主站打不开，可以直接用镜像入口。

## 上游与致谢

- 上游仓库：[ylk2534246654/MyACGSourceRepository](https://github.com/ylk2534246654/MyACGSourceRepository)
- 搜索源开发手册：[看云](https://www.kancloud.cn/ylk2534246654/myacg/3014260) / [Wiki](https://github.com/ylk2534246654/MyACGSourceRepository/wiki/%E6%90%9C%E7%B4%A2%E6%BA%90%E5%BC%80%E5%8F%91%E6%89%8B%E5%86%8C)
- 原仓库作者与源作者信息保留在每个源文件的 manifest 和 [README.upstream.md](README.upstream.md) 中。

## 许可

Apache License 2.0。原始代码版权归上游作者所有；本分支的新增/修改部分同样按 Apache-2.0 提供。
