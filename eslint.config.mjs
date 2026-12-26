import js from "@eslint/js";
import globals from "globals";
import json from "@eslint/json";
import { defineConfig, globalIgnores } from "eslint/config";

export default defineConfig([
	globalIgnores(["app/**", "package-lock.json"]),
	{
		files: ["src/**/*.{js,mjs,cjs}"],
		plugins: { js },
		extends: ["js/recommended"],
		languageOptions: { globals: globals.browser },
	},
	{
		files: ["webpack.config.js"],
		plugins: { js },
		extends: ["js/recommended"],
		languageOptions: { globals: globals.node },
	},
	{
		files: ["package.json"],
		plugins: { json },
		language: "json/json",
		extends: ["json/recommended"],
	},
]);
