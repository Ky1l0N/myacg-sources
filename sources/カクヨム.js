function manifest() {
	return JSON.stringify({
		//@NonNull 搜索源 ID 标识，设置后不建议更改
		id: 1797266205,

		//最低兼容MyACG版本
		minMyACG: 20240122,

		//优先级 1~100，数值越大越靠前
		priority: 50,

		//启用失效
		enableInvalid: false,

		//@NonNull 搜索源名称
		name: "カクヨム",

		//搜索源作者
		author: "MyACG轻小说源整理",

		//搜索源版本号
		version: 1,

		//自述文件网址
		readmeUrlList: [
			"https://raw.githubusercontent.com/Ky1l0N/myacg-sources/main/README.md",
			"https://cdn.jsdelivr.net/gh/Ky1l0N/myacg-sources@main/README.md",
		],

		//搜索源自动同步更新网址
		syncList: {
			"Github": "https://raw.githubusercontent.com/Ky1l0N/myacg-sources/main/sources/カクヨム.js",
			"jsDelivr": "https://cdn.jsdelivr.net/gh/Ky1l0N/myacg-sources@main/sources/カクヨム.js",
		},

		//最近更新时间
		lastUpdateTime: 1797266200,

		//类别（4:书籍）
		type: 4,

		//内容处理方式：1 = 站内解析正文
		contentProcessType: 1,

		//分组
		group: ["轻小说", "日文"],

		//@NonNull 详情页的基本网址
		baseUrl: baseUrl,

		//全局 HTTP 请求头列表
		httpRequestHeaderList: {
			"user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
			"accept-language": "ja,en;q=0.9"
		}
	});
}

var baseUrl = "https://kakuyomu.jp";

/**
 * 搜索
 * @param {string} key
 * @return {[{name, author, lastUpdateTime, summary, coverUrl, url}]}
 */
function search(key) {
	var url = JavaUtils.urlJoin(baseUrl, "/search?q=" + encodeURIComponent(key));
	var result = [];
	var response = JavaUtils.httpRequest(url);
	if (response.code() == 200) {
		var state = getApolloState(response.body().string());
		if (state == null) {
			return JSON.stringify(result);
		}
		for (var stateKey in state) {
			if (stateKey.indexOf("Work:") !== 0) {
				continue;
			}
			var work = state[stateKey];
			if (work == null || work.title == null) {
				continue;
			}
			var author = getWorkAuthor(state, work);
			var coverUrl = work.adminSquareImageUrl;
			if (coverUrl == null || coverUrl === "") {
				coverUrl = work.promotionalImageUrl;
			}
			if (coverUrl == null || coverUrl === "") {
				coverUrl = work.adminCoverImageUrl;
			}
			if (coverUrl == null || coverUrl === "") {
				coverUrl = "https://cdn-static.kakuyomu.jp/works/" + work.id + "/ogimage.png";
			}
			if (coverUrl == null) {
				coverUrl = "";
			}
			result.push({
				name: work.title,
				author: author,
				lastUpdateTime: work.lastEpisodePublishedAt == null ? "" : work.lastEpisodePublishedAt,
				summary: work.introduction == null ? (work.catchphrase == null ? "" : work.catchphrase) : work.introduction,
				coverUrl: coverUrl,
				url: baseUrl + "/works/" + work.id
			});
		}
	}
	return JSON.stringify(result);
}

/**
 * 详情
 * @return {string}
 */
function detail(url) {
	var idMatch = url.match(/\/works\/(\d+)/);
	if (idMatch == null) {
		return null;
	}
	var workId = idMatch[1];
	var response = JavaUtils.httpRequest(url);
	if (response.code() != 200) {
		return null;
	}
	var document = response.body().cssDocument();
	var state = getApolloState(response.body().string());
	if (state == null) {
		return null;
	}
	var work = state["Work:" + workId];
	if (work == null) {
		for (var stateKey in state) {
			if (stateKey.indexOf("Work:") === 0 && state[stateKey] != null && String(state[stateKey].id) === workId) {
				work = state[stateKey];
				break;
			}
		}
	}
	if (work == null) {
		return null;
	}

	var author = getWorkAuthor(state, work);
	var coverUrl = work.ogImageUrl;
	if (coverUrl == null || coverUrl === "") {
		coverUrl = work.adminCoverImageUrl;
	}
	if (coverUrl == null) {
		coverUrl = "";
	}
	var summary = work.introduction == null ? (work.catchphrase == null ? "" : work.catchphrase) : work.introduction;

	var tocGroups = [];
	var tocList = work.tableOfContentsV2;
	if (tocList != null && !Array.isArray(tocList) && tocList.__ref != null) {
		tocList = state[tocList.__ref];
	}
	if (tocList != null) {
		for (var i = 0; i < tocList.length; i++) {
			var tocItem = tocList[i];
			if (tocItem == null) {
				continue;
			}
			if (tocItem.__ref != null) {
				tocItem = state[tocItem.__ref];
			}
			if (tocItem == null) {
				continue;
			}
			var chapterList = [];
			var episodeUnions = tocItem.episodeUnions == null ? [] : tocItem.episodeUnions;
			for (var j = 0; j < episodeUnions.length; j++) {
				var episodeRef = episodeUnions[j];
				var episode = episodeRef;
				if (episodeRef != null && episodeRef.__ref != null) {
					episode = state[episodeRef.__ref];
				}
				if (episode == null || episode.id == null) {
					continue;
				}
				chapterList.push({
					name: episode.title == null ? "第" + (j + 1) + "话" : episode.title,
					url: baseUrl + "/works/" + workId + "/episodes/" + episode.id
				});
			}
			if (chapterList.length > 0) {
				var groupName = tocItem.title;
				if (groupName == null || groupName === "") {
					groupName = tocGroups.length === 0 ? "目录" : "第" + (tocGroups.length + 1) + "卷";
				}
				tocGroups.push({
					name: groupName,
					chapters: chapterList
				});
			}
		}
	}
	if (tocGroups.length === 0) {
		// 页面数据异常时，退回到目录链接
		var links = document.select("a[href*='/episodes/']");
		var fallbackChapters = [];
		var seen = {};
		for (var k = 0; k < links.size(); k++) {
			var link = links.get(k);
			var chapterUrl = link.absUrl("href");
			var chapterMatch = chapterUrl.match(/\/works\/\d+\/episodes\/(\d+)/);
			if (chapterMatch == null || seen[chapterUrl] === true) {
				continue;
			}
			seen[chapterUrl] = true;
			fallbackChapters.push({
				name: link.text().replace(/\s+/g, " ").trim(),
				url: chapterUrl
			});
		}
		if (fallbackChapters.length > 0) {
			tocGroups.push({
				name: "目录",
				chapters: fallbackChapters
			});
		}
	}
	if (tocGroups.length === 0) {
		return null;
	}

	return JSON.stringify({
		name: work.title,
		author: author,
		lastUpdateTime: work.lastEpisodePublishedAt == null ? "" : work.lastEpisodePublishedAt,
		summary: summary,
		coverUrl: coverUrl,
		enableChapterReverseOrder: false,
		tocs: tocGroups
	});
}

/**
 * 内容
 * @return {string}
 */
function content(url) {
	var response = JavaUtils.httpRequest(url);
	if (response.code() != 200) {
		return null;
	}
	var document = response.body().cssDocument();
	var bodyElement = document.selectFirst(".widget-episodeBody");
	if (bodyElement == null) {
		return null;
	}
	return bodyElement.outerHtml();
}

/**
 * 作者名
 */
function getWorkAuthor(state, work) {
	if (work.author != null && work.author.__ref != null) {
		var user = state[work.author.__ref];
		if (user != null) {
			if (user.activityName != null && user.activityName !== "") {
				return user.activityName;
			}
			if (user.name != null && user.name !== "") {
				return user.name;
			}
		}
	}
	if (work.alternateAuthorName != null) {
		return work.alternateAuthorName;
	}
	return "";
}

/**
 * 读取页面内的 __NEXT_DATA__ / Apollo 缓存
 */
function getApolloState(html) {
	var match = html.match(/<script[^>]*id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
	if (match == null) {
		return null;
	}
	try {
		var data = JSON.parse(match[1]);
		if (data.props != null && data.props.pageProps != null) {
			return data.props.pageProps.__APOLLO_STATE__;
		}
	} catch (e) {
		return null;
	}
	return null;
}
