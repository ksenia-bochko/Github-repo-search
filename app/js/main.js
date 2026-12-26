/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

/***/ "./css/style.css"
/*!***********************!*\
  !*** ./css/style.css ***!
  \***********************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
// extracted by mini-css-extract-plugin


/***/ }

/******/ 	});
/************************************************************************/
/******/ 	// The module cache
/******/ 	const __webpack_module_cache__ = {};
/******/ 	
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/ 		// Check if module is in cache
/******/ 		const cachedModule = __webpack_module_cache__[moduleId];
/******/ 		if (cachedModule !== undefined) {
/******/ 			return cachedModule.exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		const module = __webpack_module_cache__[moduleId] = {
/******/ 			// no module.id needed
/******/ 			// no module.loaded needed
/******/ 			exports: {}
/******/ 		};
/******/ 	
/******/ 		// Execute the module function
/******/ 		if (!(moduleId in __webpack_modules__)) {
/******/ 			delete __webpack_module_cache__[moduleId];
/******/ 			const e = new Error("Cannot find module '" + moduleId + "'");
/******/ 			e.code = 'MODULE_NOT_FOUND';
/******/ 			throw e;
/******/ 		}
/******/ 		__webpack_modules__[moduleId](module, module.exports, __webpack_require__);
/******/ 	
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/ 	
/************************************************************************/
/******/ 	/* webpack/runtime/make namespace object */
/******/ 	// define __esModule on exports
/******/ 	__webpack_require__.r = (exports) => {
/******/ 		Object.defineProperties(exports, { [Symbol.toStringTag]: { value: 'Module' }, __esModule: { value: true } });
/******/ 	};
/******/ 	
/************************************************************************/
let __webpack_exports__ = {};
// This entry needs to be wrapped in an IIFE because it needs to be isolated against other modules in the chunk.
(() => {
/*!**********************!*\
  !*** ./js/script.js ***!
  \**********************/
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _css_style_css__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ../css/style.css */ "./css/style.css");


// ============================================================
// 1. ССЫЛКИ НА DOM-ЭЛЕМЕНТЫ
// ============================================================

const search = document.querySelector("#search");
const suggestions = document.querySelector("#suggestions");
const repositories = document.querySelector("#repositories");
const repositoriesCount = document.querySelector(".repositories__count");

// ============================================================
// 2. СОСТОЯНИЕ ПРИЛОЖЕНИЯ
//    Данные, которые живут между вызовами функций.
// ============================================================

let requestId = 0;
let savedRepos = [];

// ============================================================
// 3. УТИЛИТЫ
// ============================================================

function debounce(fn, delay) {
	let timer;
	return function (...args) {
		clearTimeout(timer);
		timer = setTimeout(() => {
			fn(...args);
		}, delay);
	};
}

// ============================================================
// 4. ХРАНИЛИЩЕ (localStorage)
// ============================================================

function saveToStorage() {
	try {
		localStorage.setItem("savedRepos", JSON.stringify(savedRepos));
	} catch (error) {
		console.error("Не удалось сохранить список репозиториев:", error);
	}
}

function loadFromStorage() {
	try {
		const raw = localStorage.getItem("savedRepos");
		if (raw === null) return;

		const parsed = JSON.parse(raw);
		if (!Array.isArray(parsed)) return;

		savedRepos = parsed.filter(
			(repo) =>
				repo &&
				typeof repo.name === "string" &&
				typeof repo.owner === "string" &&
				typeof repo.description === "string" &&
				typeof repo.avatarUrl === "string" &&
				Number.isFinite(repo.stars),
		);
		savedRepos.forEach((repo) => {
			repositories.append(createRepositoryElement(repo));
		});
	} catch (error) {
		console.error("Не удалось загрузить сохранённые репозитории:", error);
	}
}

// ============================================================
// 5. API — загрузка репозиториев с GitHub
// ============================================================

async function fetchRepos(query) {
	try {
		const response = await fetch(
			`https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&per_page=5`,
		);

		if (!response.ok) {
			throw new Error(`HTTP ${response.status}`);
		}

		const data = await response.json();

		return data.items.map((item) => ({
			name: item.full_name,
			description:
				item.description?.replace(/^:[a-z0-9_+-]+:\s*/i, "") ?? "Без описания",
			owner: item.owner.login,
			stars: item.stargazers_count,
			avatarUrl: item.owner.avatar_url,
		}));
	} catch (error) {
		console.error(error.message);
		return null;
	}
}

// ============================================================
// 6. РЕНДЕР ПОДСКАЗОК (карточка в результатах поиска)
// ============================================================

function createNewElement(repo) {
	const card = document.createElement("article");
	card.className = "suggestions__card";

	const cardIcon = document.createElement("i");
	cardIcon.className = "fa-regular fa-file-lines suggestions__icon";

	const cardInfo = document.createElement("div");
	cardInfo.className = "suggestions__card_info";

	const cardTitle = document.createElement("h3");
	cardTitle.className = "suggestions__title";
	cardTitle.textContent = repo.name;

	const cardDescription = document.createElement("p");
	cardDescription.className = "suggestions__description";
	cardDescription.textContent = repo.description;

	const starsBlock = document.createElement("div");
	starsBlock.className = "suggestions__stars";

	const starsIcon = document.createElement("i");
	starsIcon.className = "fa-solid fa-star";

	const numberOfStars = document.createElement("span");
	numberOfStars.textContent = repo.stars;

	card.append(cardIcon, cardInfo, starsBlock);
	cardInfo.append(cardTitle, cardDescription);
	starsBlock.append(starsIcon, numberOfStars);

	card.addEventListener("click", () => {
		const isDuplicate = savedRepos.some((r) => r.name === repo.name);
		if (isDuplicate) return;

		repositories.append(createRepositoryElement(repo));
		search.value = "";
		suggestions.innerHTML = "";
		savedRepos.push(repo);
		saveToStorage();
		updateCount();
	});

	return card;
}

// ============================================================
// 7. РЕНДЕР СОХРАНЁННЫХ РЕПОЗИТОРИЕВ
// ============================================================

function createRepositoryElement(repo) {
	const card = document.createElement("article");
	card.className = "repository-card";

	const logo = document.createElement("img");
	logo.className = "repository-card__logo";
	logo.src = repo.avatarUrl;
	logo.alt = repo.owner;
	logo.loading = "lazy";

	const info = document.createElement("div");
	info.className = "repository-card__info";

	const title = document.createElement("h3");
	title.textContent = repo.name;

	const description = document.createElement("p");
	description.textContent = repo.description;

	const meta = document.createElement("div");
	meta.className = "repository-card__meta";

	const owner = document.createElement("span");
	const ownerIcon = document.createElement("i");
	ownerIcon.className = "fa-solid fa-user-group";
	owner.append(ownerIcon, repo.owner);

	const stars = document.createElement("span");
	const starsIcon = document.createElement("i");
	starsIcon.className = "fa-solid fa-star";
	stars.append(starsIcon, repo.stars);

	meta.append(owner, stars);

	const button = document.createElement("button");
	button.className = "repository-card__remove";
	button.type = "button";

	const icon = document.createElement("i");
	icon.className = "fa-solid fa-trash-can";
	button.append(icon, "Удалить");

	info.append(title, description, meta);
	card.append(logo, info, button);

	return card;
}

// ============================================================
// 8. ПОИСК
// ============================================================

async function handleSearch(str) {
	if (str === "" || str.length < 2) {
		suggestions.innerHTML = "";
		return;
	}

	suggestions.innerHTML = "<p class='suggestions__status'>Загрузка…</p>";

	const currentRequest = ++requestId;
	const items = await fetchRepos(str);

	if (currentRequest !== requestId) return;

	if (items === null) {
		suggestions.innerHTML =
			"<p class='suggestions__status' role='status'>Не удалось загрузить результаты. Попробуйте ещё раз.</p>";
		return;
	}

	if (items.length === 0) {
		suggestions.innerHTML =
			"<p class='suggestions__status'>Ничего не найдено</p>";
		return;
	}

	suggestions.innerHTML = "";
	items.forEach((repo) => suggestions.appendChild(createNewElement(repo)));
}

// ============================================================
// 9. СЧЁТЧИК
// ============================================================

function updateCount() {
	repositoriesCount.textContent = repositories.children.length;
}

// ============================================================
// 10. ОБЁРНУТЫЕ ФУНКЦИИ
// ============================================================

const debounceSearch = debounce(handleSearch, 400);

// ============================================================
// 11. ОБРАБОТЧИКИ СОБЫТИЙ
// ============================================================

search.addEventListener("input", () => {
	debounceSearch(search.value);
});

repositories.addEventListener("click", (event) => {
	if (event.target.closest(".repository-card__remove") !== null) {
		const card = event.target.closest(".repository-card");
		const name = card.querySelector("h3").textContent;

		savedRepos = savedRepos.filter((r) => r.name !== name);
		saveToStorage();

		card.remove();
		updateCount();
	}
});

// ============================================================
// 12. ИНИЦИАЛИЗАЦИЯ
// ============================================================

loadFromStorage();
updateCount();

})();

/******/ })()
;
//# sourceMappingURL=main.js.map