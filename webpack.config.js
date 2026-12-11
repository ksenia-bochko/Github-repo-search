const path = require("path");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const MiniCssExtractPlugin = require("mini-css-extract-plugin");
const CopyWebpackPlugin = require("copy-webpack-plugin");
const CssMinimizerWebpackPlugin = require("css-minimizer-webpack-plugin");
const TerserWebpackPlugin = require("terser-webpack-plugin");
const ImageMinimizerPlugin = require("image-minimizer-webpack-plugin");

const json = require("./package.json");
const project_name = json.name;
const isDev = process.argv.includes("development");
const isProd = !isDev;

const filename = (ext) =>
	isDev ? `[name].${ext}` : `[name].[contenthash].${ext}`;
const optimization = () => {
	const configObj = {
		splitChunks: {
			chunks: "all",
		},
	};

	if (isProd) {
		configObj.minimizer = [
			new CssMinimizerWebpackPlugin(),
			new TerserWebpackPlugin(),
			new ImageMinimizerPlugin({
				minimizer: {
					implementation: ImageMinimizerPlugin.imageminMinify,
					options: {
						// Lossless optimization with custom option
						// Feel free to experiment with options for better result for you
						plugins: [
							["gifsicle", { interlaced: true }],
							["jpegtran", { progressive: true }],
							["optipng", { optimizationLevel: 5 }],
						],
					},
				},
			}),
		];
	}
	return configObj;
};

const plugins = () => {
	const basePlugins = [
		new HtmlWebpackPlugin({
			template: path.resolve(__dirname, "src/index.html"),
			filename: "index.html",
			minify: {
				collapseWhitespace: isProd,
			},
		}),
		new MiniCssExtractPlugin({
			filename: `./css/${filename("css")}`,
		}),
		new CopyWebpackPlugin({
			patterns: [
				{
					from: path.resolve(__dirname, "src/assets"),
					to: path.resolve(__dirname, "app/assets"),
				},
			],
		}),
	];

	return basePlugins;
};

module.exports = {
	mode: isDev ? "development" : "production",
	context: path.resolve(__dirname, "src"),
	entry: "./js/script.js",
	output: {
		filename: `./js/${filename("js")}`,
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
	optimization: optimization(),
	plugins: plugins(),
	devtool: isProd ? false : "source-map",
	module: {
		rules: [
			{
				test: /\.html$/,
				loader: "html-loader",
			},
			{
				test: /\.css$/i,
				use: [
					MiniCssExtractPlugin.loader,
					{
						loader: "css-loader",
						options: {
							url: false,
						},
					},
				],
			},

			{
				test: /\.js$/i,
				exclude: /node_modules/,
				use: ["babel-loader"],
			},
			{
				test: /\.(?:|jpe?g|png|gif|svg|ico)$/i,
				type: "asset/resource",
				generator: {
					filename: () => {
						return isDev ? "img/[name][ext]" : "img/[name].[contenthash][ext]";
					},
				},
			},
		],
	},
};
