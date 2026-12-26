const path = require("path");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const MiniCssExtractPlugin = require("mini-css-extract-plugin");

module.exports = (_env, argv) => {
	const isDev = argv.mode === "development";
	const isProd = argv.mode === "production";
	const filename = (ext) =>
		isDev ? `[name].${ext}` : `[name].[contenthash].${ext}`;

	return {
		mode: argv.mode ?? "development",
		context: path.resolve(__dirname, "src"),
		entry: "./js/script.js",
		output: {
			filename: `./js/${filename("js")}`,
			assetModuleFilename: isDev
				? "img/[name][ext]"
				: "img/[name].[contenthash][ext]",
			path: path.resolve(__dirname, "app"),
			clean: true,
			publicPath: "",
		},
		devServer: {
			historyApiFallback: true,
			open: true,
			compress: true,
			hot: true,
			port: 3000,
		},
		optimization: { splitChunks: { chunks: "all" } },
		plugins: [
			new HtmlWebpackPlugin({
				template: path.resolve(__dirname, "src/index.html"),
				filename: "index.html",
				minify: { collapseWhitespace: isProd },
			}),
			new MiniCssExtractPlugin({ filename: `./css/${filename("css")}` }),
		],
		devtool: isProd ? false : "source-map",
		module: {
			rules: [
				{ test: /\.html$/, loader: "html-loader" },
				{
					test: /\.css$/i,
					use: [
						MiniCssExtractPlugin.loader,
						{ loader: "css-loader", options: { url: false } },
					],
				},
				{
					test: /\.(?:jpe?g|png|gif|svg|ico)$/i,
					type: "asset/resource",
				},
			],
		},
	};
};
