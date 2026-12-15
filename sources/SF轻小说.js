function manifest() {
	return JSON.stringify({
		//@NonNull 搜索源 ID 标识，设置后不建议更改
		id: 1797266203,

		//最低兼容MyACG版本
		minMyACG: 20240122,

		//优先级 1~100，数值越大越靠前
		priority: 65,

		//启用失效
		enableInvalid: false,

		//@NonNull 搜索源名称
		name: "SF轻小说",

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
			"Github": "https://raw.githubusercontent.com/Ky1l0N/myacg-sources/main/sources/SF轻小说.js",
			"jsDelivr": "https://cdn.jsdelivr.net/gh/Ky1l0N/myacg-sources@main/sources/SF轻小说.js",
		},

		//最近更新时间
		lastUpdateTime: 1797266200,

		//类别（4:书籍）
		type: 4,

		//内容处理方式：2 = 使用内部浏览器加载网站阅读器
		contentProcessType: 2,

		//分组
		group: ["轻小说", "小说"],

		//@NonNull 详情页的基本网址
		baseUrl: baseUrl,

		//全局 HTTP 请求头列表
		httpRequestHeaderList: {
			"user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
			"accept-language": "zh-CN,zh;q=0.9"
		}
	});
}

var baseUrl = "https://book.sfacg.com";
var mobileBaseUrl = "https://m.sfacg.com";
var searchBaseUrl = "https://s.sfacg.com";

/**
 * 搜索
 * @param {string} key
 * @return {[{name, author, lastUpdateTime, summary, coverUrl, url}]}
 */
function search(key) {
	var url = JavaUtils.urlJoin(searchBaseUrl, "/?Key=" + encodeURIComponent(key) + "&S=1&SS=0");
	var result = [];
	var response = JavaUtils.httpRequest(url);
	if (response.code() == 200) {
		var document = response.body().cssDocument();
		var elements = document.select('ul[style*="width:100%"]');
		for (var i = 0; i < elements.size(); i++) {
			var element = elements.get(i);
			var link = element.selectFirst('a[href*="/Novel/"]');
			if (link == null) {
				continue;
			}
			var href = link.absUrl("href");
			var idMatch = href.match(/\/Novel\/(\d+)/);
			if (idMatch == null) {
				continue;
			}

			var author = "";
			var summary = "";
			var lastUpdateTime = "";
			var listItems = element.select("li");
			var infoItem = null;
			for (var j = 0; j < listItems.size(); j++) {
				var item = listItems.get(j);
				if (item.attr("class").indexOf("Conjunction") === -1) {
					infoItem = item;
					break;
				}
			}
			if (infoItem != null) {
				var info = infoItem.text();
				var marker = info.indexOf("综合信息：");
				if (marker !== -1) {
					var rest = info.substring(marker + 5).trim();
					var slash = rest.indexOf("/");
					if (slash !== -1) {
						author = rest.substring(0, slash).trim();
						var after = rest.substring(slash + 1);
						var dateMatch = after.match(/^(\d{4}\/\d{1,2}\/\d{1,2}(?:\s+\d{1,2}:\d{2}:\d{2})?)\s*([\s\S]*)$/);
						if (dateMatch != null) {
							lastUpdateTime = dateMatch[1];
							summary = dateMatch[2].trim();
						} else {
							summary = after.trim();
						}
					} else {
						summary = rest;
					}
				}
			}

			var coverElement = element.selectFirst("li.Conjunction img");
			result.push({
				name: link.text(),
				author: author,
				lastUpdateTime: lastUpdateTime,
				summary: summary,
				coverUrl: coverElement == null ? "" : coverElement.absUrl("src"),
				url: "https://book.sfacg.com/Novel/" + idMatch[1] + "/"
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
	var idMatch = url.match(/\/Novel\/(\d+)/);
	if (idMatch == null) {
		return null;
	}
	var bookId = idMatch[1];
	var pageUrl = JavaUtils.urlJoin(mobileBaseUrl, "/b/" + bookId + "/");
	var response = JavaUtils.httpRequest(pageUrl);
	if (response.code() != 200) {
		return null;
	}
	var document = response.body().cssDocument();

	var titleElement = document.selectFirst(".book_newtitle");
	if (titleElement == null) {
		titleElement = document.selectFirst(".book_info h2");
	}
	var infoElement = document.selectFirst(".book_info3");
	var author = "";
	var lastUpdateTime = "";
	if (infoElement != null) {
		var infoText = infoElement.text();
		var slash = infoText.indexOf("/");
		if (slash !== -1) {
			author = infoText.substring(0, slash).trim();
		}
		var dateMatch = infoText.match(/\d{2}-\d{2}-\d{2}\s+\d{2}:\d{2}/);
		if (dateMatch != null) {
			lastUpdateTime = dateMatch[0];
		}
	}
	var summaryElement = document.selectFirst(".book_profile .book_bk_qs1");
	var coverElement = document.selectFirst(".book_info img");
	var tocs = getTocs(bookId);
	if (tocs.length === 0) {
		return null;
	}

	var name = "";
	if (titleElement != null) {
		name = titleElement.text();
	} else {
		var pageTitle = document.selectFirst("title");
		if (pageTitle != null) {
			name = pageTitle.text().replace(/\s*-\s*小说全文阅读.*$/, "").trim();
		}
	}

	return JSON.stringify({
		name: name,
		author: author,
		lastUpdateTime: lastUpdateTime,
		summary: summaryElement == null ? "" : summaryElement.text(),
		coverUrl: coverElement == null ? "" : coverElement.absUrl("src"),
		enableChapterReverseOrder: false,
		tocs: tocs
	});
}

/**
 * 目录
 */
function getTocs(bookId) {
	var response = JavaUtils.httpRequest(JavaUtils.urlJoin(mobileBaseUrl, "/i/" + bookId + "/"));
	var tocs = [];
	if (response.code() != 200) {
		return tocs;
	}
	var document = response.body().cssDocument();
	var links = document.select('a[href*="/c/"]');
	var chapters = [];
	var seen = {};
	for (var i = 0; i < links.size(); i++) {
		var link = links.get(i);
		var chapterUrl = link.absUrl("href");
		if (chapterUrl == null || chapterUrl.indexOf("/c/") === -1 || seen[chapterUrl] === true) {
			continue;
		}
		var chapterName = link.text().trim();
		if (chapterName === "") {
			continue;
		}
		seen[chapterUrl] = true;
		chapters.push({
			name: chapterName,
			url: chapterUrl
		});
	}
	if (chapters.length > 0) {
		tocs.push({
			name: "目录",
			chapters: chapters
		});
	}
	return tocs;
}
