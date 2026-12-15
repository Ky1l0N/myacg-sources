function manifest() {
	return JSON.stringify({
		//@NonNull 搜索源 ID 标识，设置后不建议更改
		id: 1797266201,

		//最低兼容MyACG版本
		minMyACG: 20240122,

		//优先级 1~100，数值越大越靠前
		priority: 70,

		//启用失效
		enableInvalid: false,

		//@NonNull 搜索源名称
		name: "轻之国度",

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
			"Github": "https://raw.githubusercontent.com/Ky1l0N/myacg-sources/main/sources/轻之国度.js",
			"jsDelivr": "https://cdn.jsdelivr.net/gh/Ky1l0N/myacg-sources@main/sources/轻之国度.js",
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

var baseUrl = "https://www.lightnovel.fun";

/**
 * 搜索
 * @param {string} key
 * @return {[{name, author, lastUpdateTime, summary, coverUrl, url}]}
 */
function search(key) {
	var url = JavaUtils.urlJoin(baseUrl, "/search?keyword=" + encodeURIComponent(key));
	var result = [];
	var response = JavaUtils.httpRequest(url);
	if (response.code() == 200) {
		var document = response.body().cssDocument();
		var elements = document.select("article.search-book-row");
		for (var i = 0; i < elements.size(); i++) {
			var element = elements.get(i);
			var link = element.selectFirst("a.search-book-link");
			if (link == null) {
				continue;
			}
			var titleElement = element.selectFirst("h2");
			var descElement = element.selectFirst(".search-book-desc");
			var updateElement = element.selectFirst(".metric.update");
			var coverElement = element.selectFirst(".search-book-cover img");
			var author = "";
			var metaElements = element.select(".search-book-meta span");
			for (var j = 0; j < metaElements.size(); j++) {
				var metaText = metaElements.get(j).text();
				if (metaText.indexOf("作者：") === 0) {
					author = metaText.replace("作者：", "").trim();
					break;
				}
			}
			result.push({
				name: titleElement == null ? link.text() : titleElement.text(),
				author: author,
				lastUpdateTime: updateElement == null ? "" : updateElement.text(),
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
	var response = JavaUtils.httpRequest(url);
	if (response.code() != 200) {
		return null;
	}
	var html = response.body().string();
	var document = response.body().cssDocument();
	var payload = parseNuxtPayload(html);
	if (payload == null || payload.data == null) {
		return null;
	}

	var state = null;
	for (var key in payload.data) {
		if (key.indexOf("pc-book-detail-") === 0 && payload.data[key] != null && payload.data[key].book != null) {
			state = payload.data[key];
			break;
		}
	}
	if (state == null) {
		return null;
	}

	var book = state.book;
	var catalog = state.catalog == null ? [] : state.catalog;
	var tocs = [];
	for (var i = 0; i < catalog.length; i++) {
		var volume = catalog[i];
		if (volume == null) {
			continue;
		}
		var chapters = [];
		var volumeChapters = volume.chapters == null ? [] : volume.chapters;
		for (var j = 0; j < volumeChapters.length; j++) {
			var chapter = volumeChapters[j];
			if (chapter == null || chapter.id == null) {
				continue;
			}
			chapters.push({
				name: chapter.title == null ? "全卷" : chapter.title,
				url: JavaUtils.urlJoin(baseUrl, "/reader/" + book.bookId + "/" + chapter.id)
			});
		}
		if (chapters.length > 0) {
			tocs.push({
				name: volume.title == null ? "目录" : volume.title,
				chapters: chapters
			});
		}
	}
	if (tocs.length === 0) {
		return null;
	}

	var lastUpdateTime = "";
	if (book.lastUpdateTime != null) {
		lastUpdateTime = String(book.lastUpdateTime);
	} else if (book.updatedAt != null) {
		lastUpdateTime = String(book.updatedAt);
	} else if (state.latestChapter != null && state.latestChapter.updatedAt != null) {
		lastUpdateTime = String(state.latestChapter.updatedAt);
	}

	return JSON.stringify({
		name: book.title == null ? document.selectFirst("h1").text() : book.title,
		author: book.author == null ? "" : book.author,
		lastUpdateTime: lastUpdateTime,
		summary: book.summary == null ? "" : book.summary,
		coverUrl: book.cover == null ? "" : book.cover,
		enableChapterReverseOrder: false,
		tocs: tocs
	});
}

/**
 * 解析 Nuxt 的扁平化 __NUXT_DATA__
 */
function parseNuxtPayload(html) {
	var match = html.match(/<script[^>]*id="__NUXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
	if (match == null) {
		return null;
	}
	var raw;
	try {
		raw = JSON.parse(match[1]);
	} catch (e) {
		return null;
	}
	if (!Array.isArray(raw) || raw.length < 2) {
		return null;
	}
	var meta = raw[1];
	if (meta == null || typeof meta.data !== "number") {
		return null;
	}

	var cache = {};
	function isWrapper(value) {
		if (!Array.isArray(value) || value.length !== 2 || typeof value[1] !== "number") {
			return false;
		}
		var tag = value[0];
		return tag === "ShallowReactive" || tag === "Reactive" || tag === "Ref" ||
			tag === "ShallowRef" || tag === "EmptyRef" || tag === "EmptyShallowRef";
	}
	function resolve(index) {
		if (typeof index !== "number") {
			return index;
		}
		if (index < 0) {
			return null;
		}
		if (Object.prototype.hasOwnProperty.call(cache, index)) {
			return cache[index];
		}
		var value = raw[index];
		if (value == null || typeof value !== "object") {
			cache[index] = value;
			return value;
		}
		if (isWrapper(value)) {
			var wrapped = resolve(value[1]);
			cache[index] = wrapped;
			return wrapped;
		}
		if (Array.isArray(value)) {
			var list = [];
			cache[index] = list;
			for (var i = 0; i < value.length; i++) {
				list.push(resolve(value[i]));
			}
			return list;
		}
		var object = {};
		cache[index] = object;
		for (var key in value) {
			if (Object.prototype.hasOwnProperty.call(value, key)) {
				object[key] = resolve(value[key]);
			}
		}
		return object;
	}

	return { data: resolve(meta.data) };
}
