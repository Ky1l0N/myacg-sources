function manifest() {
	return JSON.stringify({
		//@NonNull 搜索源 ID 标识，设置后不建议更改
		id: 1797266204,

		//最低兼容MyACG版本
		minMyACG: 20240122,

		//优先级 1~100，数值越大越靠前
		priority: 60,

		//启用失效
		enableInvalid: false,

		//@NonNull 搜索源名称
		name: "刺猬猫",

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
			"Github": "https://raw.githubusercontent.com/Ky1l0N/myacg-sources/main/sources/刺猬猫.js",
			"jsDelivr": "https://cdn.jsdelivr.net/gh/Ky1l0N/myacg-sources@main/sources/刺猬猫.js",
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

var baseUrl = "https://www.ciweimao.com";

/**
 * 搜索
 * @param {string} key
 * @return {[{name, author, lastUpdateTime, summary, coverUrl, url}]}
 */
function search(key) {
	var url = JavaUtils.urlJoin(baseUrl, "/get-search-book-list/0-0-0-0-0-0/" +
		encodeURIComponent("全部") + "/" + encodeURIComponent(key) + "/1");
	var result = [];
	var response = JavaUtils.httpRequest(url);
	if (response.code() == 200) {
		var document = response.body().cssDocument();
		var elements = document.select("li[data-book-id]");
		for (var i = 0; i < elements.size(); i++) {
			var element = elements.get(i);
			var link = element.selectFirst(".tit a");
			if (link == null) {
				link = element.selectFirst(".cover");
			}
			if (link == null) {
				continue;
			}
			var name = link.text().trim();
			if (name === "") {
				name = link.attr("title");
			}
			if (name == null || name === "") {
				continue;
			}

			var author = "";
			var lastUpdateTime = "";
			var paragraphs = element.select("p");
			for (var j = 0; j < paragraphs.size(); j++) {
				var paragraph = paragraphs.get(j).text().trim();
				if (paragraph.indexOf("小说作者：") === 0) {
					author = paragraph.replace("小说作者：", "").trim();
				} else if (paragraph.indexOf("最近更新：") === 0) {
					var updateText = paragraph.replace("最近更新：", "").trim();
					var parts = updateText.split(" / ");
					lastUpdateTime = parts[0].trim();
				}
			}

			var descElement = element.selectFirst(".desc");
			var coverElement = element.selectFirst(".cover img");
			result.push({
				name: name,
				author: author,
				lastUpdateTime: lastUpdateTime,
				summary: descElement == null ? "" : descElement.text(),
				coverUrl: coverElement == null ? "" : coverElement.absUrl("src"),
				url: link.absUrl("href")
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
	var bookIdMatch = url.match(/\/book\/(\d+)/);
	if (bookIdMatch == null) {
		return null;
	}
	var bookId = bookIdMatch[1];
	var response = JavaUtils.httpRequest(url);
	if (response.code() != 200) {
		return null;
	}
	var document = response.body().cssDocument();

	var nameElement = document.selectFirst("meta[property='og:novel:book_name']");
	var authorElement = document.selectFirst("meta[property='og:novel:author']");
	var descElement = document.selectFirst("meta[property='og:description']");
	var coverElement = document.selectFirst("meta[property='og:image']");

	var name = nameElement == null ? "" : nameElement.attr("content");
	if (name == null || name === "") {
		var heading = document.selectFirst("h1");
		if (heading != null) {
			name = heading.text().replace(/\s+著$/, "").trim();
		}
	}
	var author = authorElement == null ? "" : authorElement.attr("content");
	var summary = descElement == null ? "" : descElement.attr("content");
	if (summary == null) {
		summary = "";
	}
	summary = summary.replace(/\s+/g, " ").trim();

	var lastUpdateTime = "";
	var updateElement = document.selectFirst(".update-time");
	if (updateElement != null) {
		var updateText = updateElement.text();
		var dateMatch = updateText.match(/\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}/);
		if (dateMatch != null) {
			lastUpdateTime = dateMatch[0];
		}
	}

	var tocs = getTocs(bookId);
	if (tocs.length === 0) {
		return null;
	}

	return JSON.stringify({
		name: name,
		author: author == null ? "" : author,
		lastUpdateTime: lastUpdateTime,
		summary: summary,
		coverUrl: coverElement == null ? "" : coverElement.attr("content"),
		enableChapterReverseOrder: false,
		tocs: tocs
	});
}

/**
 * 目录
 */
function getTocs(bookId) {
	var url = JavaUtils.urlJoin(baseUrl, "/chapter-list/" + bookId + "/book_detail");
	var response = JavaUtils.httpRequest(url);
	var tocs = [];
	if (response.code() != 200) {
		return tocs;
	}
	var document = response.body().cssDocument();
	var links = document.select(".book-chapter-list a[href*='/chapter/']");
	var chapters = [];
	var seen = {};
	for (var i = 0; i < links.size(); i++) {
		var link = links.get(i);
		var chapterUrl = link.absUrl("href");
		if (chapterUrl == null || chapterUrl.indexOf("/chapter/") === -1) {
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
	if (chapters.length > 0) {
		tocs.push({
			name: "目录",
			chapters: chapters
		});
	}
	return tocs;
}
