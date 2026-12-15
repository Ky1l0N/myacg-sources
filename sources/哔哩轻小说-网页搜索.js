function manifest() {
	return JSON.stringify({
		//@NonNull 搜索源 ID 标识，设置后不建议更改
		id: 1797310282,

		//最低兼容MyACG版本
		minMyACG: 20240122,

		//优先级 1~100，数值越大越靠前
		priority: 40,

		//启用失效
		enableInvalid: false,

		//@NonNull 搜索源名称
		name: "哔哩轻小说（网页搜索）",

		//搜索源作者
		author: "MyACG轻小说源整理",

		//搜索源版本号
		version: 2,

		//自述文件网址
		readmeUrlList: [
			"https://raw.githubusercontent.com/Ky1l0N/myacg-sources/main/README.md",
			"https://cdn.jsdelivr.net/gh/Ky1l0N/myacg-sources@main/README.md",
		],

		//搜索源自动同步更新网址
		syncList: {
			"Github": "https://raw.githubusercontent.com/Ky1l0N/myacg-sources/main/sources/哔哩轻小说-网页搜索.js",
			"jsDelivr": "https://cdn.jsdelivr.net/gh/Ky1l0N/myacg-sources@main/sources/哔哩轻小说-网页搜索.js",
		},

		//最近更新时间
		lastUpdateTime: 1797311152,

		//类别（1:网页）
		type: 1,

		//内容处理方式：2 = 使用内部浏览器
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

// 当前网页端主站是 https://www.bilinovel.com；镜像 https://www.bilinovel.net
// 旧 PC 站 https://www.linovelib.com 仍可作为人工备用入口
var baseUrl = "https://www.bilinovel.com";
var searchSites = [
	{ name: "主站", baseUrl: "https://www.bilinovel.com", favicon: "www.bilinovel.com" },
	{ name: "镜像", baseUrl: "https://www.bilinovel.net", favicon: "www.bilinovel.net" }
];

/**
 * 搜索
 *
 * 哔哩轻小说的关键词搜索有图片验证码，MyACG 无法在搜索函数里代替用户完成。
 * 这个源只返回“打开搜索页”的快捷结果，由用户在内置浏览器中手动完成验证码。
 * 同时给出当前主站和镜像入口。
 *
 * @param {string} key
 * @return {[{name, summary, coverUrl, url}]}
 */
function search(key) {
	var result = [];
	for (var i = 0; i < searchSites.length; i++) {
		var site = searchSites[i];
		result.push({
			name: "在哔哩轻小说（" + site.name + "）搜索「" + key + "」",
			summary: "点击后在内置浏览器打开搜索结果；首次可能需要输入图片验证码。",
			coverUrl: "https://api.iowen.cn/favicon/" + site.favicon + ".png",
			url: JavaUtils.urlJoin(site.baseUrl, "/search.html?searchkey=" + encodeURIComponent(key))
		});
	}
	return JSON.stringify(result);
}
