function manifest() {
	return JSON.stringify({
		//@NonNull 搜索源 ID 标识，设置后不建议更改
		id: 1797266206,

		//最低兼容MyACG版本
		minMyACG: 20240122,

		//优先级 1~100，数值越大越靠前
		priority: 55,

		//启用失效
		enableInvalid: false,

		//@NonNull 搜索源名称
		name: "次元姬",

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
			"Github": "https://raw.githubusercontent.com/Ky1l0N/myacg-sources/main/sources/次元姬.js",
			"jsDelivr": "https://cdn.jsdelivr.net/gh/Ky1l0N/myacg-sources@main/sources/次元姬.js",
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
			"user-agent": "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
			"accept-language": "zh-CN,zh;q=0.9"
		}
	});
}

var baseUrl = "https://m.ciyuanji.com";

/**
 * 搜索
 * @param {string} key
 * @return {[{name, author, lastUpdateTime, summary, coverUrl, url}]}
 */
function search(key) {
	var url = JavaUtils.urlJoin(baseUrl, "/search/list?keyword=" + encodeURIComponent(key));
	var result = [];
	var response = JavaUtils.httpRequest(url);
	if (response.code() == 200) {
		var data = getNextData(response.body().string());
		if (data == null || data.props == null || data.props.pageProps == null) {
			return JSON.stringify(result);
		}
		var books = data.props.pageProps.esBookList;
		if (!Array.isArray(books)) {
			return JSON.stringify(result);
		}
		for (var i = 0; i < books.length; i++) {
			var book = books[i];
			if (book == null || book.bookId == null || book.bookName == null) {
				continue;
			}
			result.push({
				name: book.bookName,
				author: book.authorName == null ? "" : book.authorName,
				lastUpdateTime: book.latestUpdateTime == null ? "" : book.latestUpdateTime,
				summary: book.notes == null ? "" : book.notes,
				coverUrl: book.imgUrl == null ? "" : book.imgUrl,
				url: baseUrl + "/bookDetails?bookId=" + book.bookId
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
	var idMatch = url.match(/bookId=(\d+)/);
	if (idMatch == null) {
		return null;
	}
	var bookId = idMatch[1];
	var response = JavaUtils.httpRequest(baseUrl + "/bookDetails?bookId=" + bookId);
	if (response.code() != 200) {
		return null;
	}
	var data = getNextData(response.body().string());
	if (data == null || data.props == null || data.props.pageProps == null || data.props.pageProps.book == null) {
		return null;
	}
	var book = data.props.pageProps.book;
	var tocs = getTocs(bookId);
	if (tocs.length === 0) {
		return null;
	}
	return JSON.stringify({
		name: book.bookName == null ? "" : book.bookName,
		author: book.authorName == null ? "" : book.authorName,
		lastUpdateTime: book.latestUpdateTime == null ? "" : book.latestUpdateTime,
		summary: book.notes == null ? "" : book.notes,
		coverUrl: book.imgUrl == null ? "" : book.imgUrl,
		enableChapterReverseOrder: false,
		tocs: tocs
	});
}

/**
 * 目录
 */
function getTocs(bookId) {
	var response = JavaUtils.httpRequest(baseUrl + "/bookDetails/catalog?bookId=" + bookId);
	if (response.code() != 200) {
		return [];
	}
	var data = getNextData(response.body().string());
	if (data == null || data.props == null || data.props.pageProps == null ||
		data.props.pageProps.bookChapter == null ||
		!Array.isArray(data.props.pageProps.bookChapter.chapterList)) {
		return [];
	}
	var chapterList = data.props.pageProps.bookChapter.chapterList.slice(0);
	chapterList.sort(function(a, b) {
		var volumeA = a == null || a.volumeSortNum == null ? 0 : Number(a.volumeSortNum);
		var volumeB = b == null || b.volumeSortNum == null ? 0 : Number(b.volumeSortNum);
		if (volumeA !== volumeB) {
			return volumeA - volumeB;
		}
		var sortA = a == null || a.sortNum == null ? 0 : Number(a.sortNum);
		var sortB = b == null || b.sortNum == null ? 0 : Number(b.sortNum);
		return sortA - sortB;
	});
	var groups = [];
	var currentTitle = null;
	var currentChapters = null;
	var seen = {};
	for (var i = 0; i < chapterList.length; i++) {
		var chapter = chapterList[i];
		if (chapter == null || chapter.chapterId == null) {
			continue;
		}
		var groupTitle = chapter.title == null || chapter.title === "" ? "目录" : chapter.title;
		if (groupTitle !== currentTitle) {
			currentTitle = groupTitle;
			currentChapters = [];
			groups.push({
				name: groupTitle,
				chapters: currentChapters
			});
		}
		var chapterUrl = baseUrl + "/chapter?chapterId=" + chapter.chapterId + "&bookId=" + bookId;
		if (seen[chapterUrl] === true) {
			continue;
		}
		seen[chapterUrl] = true;
		currentChapters.push({
			name: chapter.chapterName == null ? "第" + (i + 1) + "章" : chapter.chapterName,
			url: chapterUrl
		});
	}
	for (var j = groups.length - 1; j >= 0; j--) {
		if (groups[j].chapters.length === 0) {
			groups.splice(j, 1);
		}
	}
	return groups;
}

/**
 * 读取页面内嵌的 __NEXT_DATA__
 */
function getNextData(html) {
	var match = html.match(/<script[^>]*id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
	if (match == null) {
		return null;
	}
	try {
		return JSON.parse(match[1]);
	} catch (e) {
		return null;
	}
}
