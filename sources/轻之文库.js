function manifest() {
	return JSON.stringify({
		//@NonNull 搜索源 ID 标识，设置后不建议更改
		id: 1797266202,

		//最低兼容MyACG版本
		minMyACG: 20240122,

		//优先级 1~100，数值越大越靠前
		priority: 60,

		//启用失效
		enableInvalid: false,

		//@NonNull 搜索源名称
		name: "轻之文库",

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
			"Github": "https://raw.githubusercontent.com/Ky1l0N/myacg-sources/main/sources/轻之文库.js",
			"jsDelivr": "https://cdn.jsdelivr.net/gh/Ky1l0N/myacg-sources@main/sources/轻之文库.js",
		},

		//最近更新时间
		lastUpdateTime: 1797266200,

		//类别（4:书籍）
		type: 4,

		//内容处理方式：1 = 站内解析正文
		contentProcessType: 1,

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

var baseUrl = "https://www.linovel.net";

/**
 * 搜索
 * @param {string} key
 * @return {[{name, author, lastUpdateTime, summary, coverUrl, url}]}
 */
function search(key) {
	var url = JavaUtils.urlJoin(baseUrl, "/search/?kw=" + encodeURIComponent(key));
	var result = [];
	var response = JavaUtils.httpRequest(url);
	if (response.code() == 200) {
		var document = response.body().cssDocument();
		var elements = document.select("a.search-book");
		for (var i = 0; i < elements.size(); i++) {
			var element = elements.get(i);
			var href = element.absUrl("href");
			if (href.indexOf("/book/") === -1) {
				continue;
			}
			var nameElement = element.selectFirst(".book-name");
			if (nameElement == null) {
				continue;
			}
			var extraElement = element.selectFirst(".book-extra");
			var author = "";
			var lastUpdateTime = "";
			if (extraElement != null) {
				var extra = extraElement.text();
				var separator = extra.indexOf("丨");
				if (separator !== -1) {
					author = extra.substring(0, separator).trim();
					lastUpdateTime = extra.substring(separator + 1).trim();
				} else {
					author = extra.trim();
				}
			}
			var introElement = element.selectFirst(".book-intro");
			var coverElement = element.selectFirst(".book-cover img");
			result.push({
				name: nameElement.text(),
				author: author,
				lastUpdateTime: lastUpdateTime,
				summary: introElement == null ? "" : introElement.text(),
				coverUrl: coverElement == null ? "" : coverElement.absUrl("src"),
				url: href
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
	var idMatch = url.match(/\/book\/(\d+)\.html/);
	if (idMatch == null) {
		idMatch = url.match(/\/book\/(\d+)/);
	}
	if (idMatch == null) {
		return null;
	}
	var bookId = idMatch[1];
	var response = JavaUtils.httpRequest(url);
	if (response.code() != 200) {
		return null;
	}
	var document = response.body().cssDocument();

	var nameElement = document.selectFirst(".book-title");
	if (nameElement == null) {
		nameElement = document.selectFirst("h1");
	}
	if (nameElement == null) {
		return null;
	}
	var author = "";
	var authorElement = document.selectFirst(".breadcrumb a[href*='/user/info']");
	if (authorElement != null) {
		author = authorElement.text().replace(/的作品$/, "").replace(/作品$/, "").trim();
	}
	if (author === "") {
		var authorLink = document.selectFirst("a[href*='/user/info']");
		if (authorLink != null) {
			author = authorLink.text().replace(/的作品$/, "").replace(/作品$/, "").trim();
		}
	}

	var summary = "";
	var introElement = document.selectFirst(".section.introduction");
	if (introElement != null) {
		summary = introElement.text();
		if (summary.indexOf("简介") === 0) {
			summary = summary.substring(2).trim();
		}
	}
	if (summary === "") {
		var description = document.selectFirst("meta[name='description']");
		if (description != null) {
			summary = description.attr("content");
		}
	}

	var lastUpdateTime = "";
	var updateElement = document.selectFirst(".book-last-update");
	if (updateElement != null) {
		lastUpdateTime = updateElement.text().replace("更新于", "").trim();
	}
	var coverElement = document.selectFirst(".book-cover img");
	var tocs = getTocs(document, bookId);
	if (tocs.length === 0) {
		return null;
	}

	return JSON.stringify({
		name: nameElement.text(),
		author: author,
		lastUpdateTime: lastUpdateTime,
		summary: summary,
		coverUrl: coverElement == null ? "" : coverElement.absUrl("src"),
		enableChapterReverseOrder: false,
		tocs: tocs
	});
}

/**
 * 目录
 */
function getTocs(document, bookId) {
	var links = document.select(".chapter-list-wrp a[href*='/book/']");
	var chapters = [];
	var seen = {};
	for (var i = 0; i < links.size(); i++) {
		var link = links.get(i);
		var chapterUrl = link.absUrl("href");
		if (chapterUrl == null) {
			continue;
		}
		if (chapterUrl.indexOf("/book/" + bookId + "/") === -1) {
			continue;
		}
		if (!/\/book\/\d+\/\d+\.html/.test(chapterUrl)) {
			continue;
		}
		var chapterName = link.text().replace(/\s+/g, " ").trim();
		if (chapterName === "" || seen[chapterUrl] === true) {
			continue;
		}
		seen[chapterUrl] = true;
		chapters.push({
			name: chapterName,
			url: chapterUrl
		});
	}
	if (chapters.length === 0) {
		return [];
	}
	return [{
		name: "目录",
		chapters: chapters
	}];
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
	var contentElement = document.selectFirst(".article-text");
	if (contentElement == null) {
		return null;
	}
	return contentElement.outerHtml();
}
