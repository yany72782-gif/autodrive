// Элементы страницы каталога
const cardsContainer = document.querySelector("#cards");
const searchInput = document.querySelector("#search");
const sortSelect = document.querySelector("#sort");
const filterButtons = document.querySelectorAll(".filter-btn");
const emptyMessage = document.querySelector("#emptyMessage");
const loadingMessage = document.querySelector("#loadingMessage");
const loadError = document.querySelector("#loadError");

// Машины приходят с сервера (из базы данных), пока — пустой массив
let cars = [];

// Текущее состояние: выбранная категория
let currentCategory = "all";

// Перевод категорий для карточек
const categoryNames = {
  sedan: "Седан",
  suv: "Кроссовер",
  sport: "Спорт",
  electric: "Электро"
};

// Форматирует цену: 18500000 → "18 500 000 ₸"
function formatPrice(price) {
  return price.toLocaleString("ru-RU") + " ₸";
}

// ===== R3 · Карточки из данных =====
// Создаёт одну карточку автомобиля через createElement.
function createCard(car) {
  const card = document.createElement("div");
  card.classList.add("card");

  const img = document.createElement("div");
  img.classList.add("card-img");
  img.style.background = car.color;
  img.textContent = "🚗";

  const body = document.createElement("div");
  body.classList.add("card-body");

  const title = document.createElement("h3");
  title.textContent = car.name;

  const info = document.createElement("p");
  info.textContent = categoryNames[car.category] + " · " + car.year + " · " + car.engine;

  const price = document.createElement("p");
  price.classList.add("price");
  price.textContent = formatPrice(car.price);

  body.append(title, info, price);
  card.append(img, body);

  // Клик по карточке открывает модальное окно (доп. фича)
  card.addEventListener("click", () => openModal(car));

  return card;
}

// ===== Сортировка (доп. фича) =====
// Возвращает новый отсортированный массив по цене или названию.
function sortCars(list) {
  const sorted = [...list]; // копия, чтобы не менять исходный массив
  const mode = sortSelect.value;

  if (mode === "price-asc") {
    sorted.sort((a, b) => a.price - b.price);
  } else if (mode === "price-desc") {
    sorted.sort((a, b) => b.price - a.price);
  } else if (mode === "name-asc") {
    sorted.sort((a, b) => a.name.localeCompare(b.name));
  } else if (mode === "name-desc") {
    sorted.sort((a, b) => b.name.localeCompare(a.name));
  }
  return sorted;
}

// R3 · Фильтрует по поиску и категории, сортирует и рисует карточки.
function renderCards() {
  const query = searchInput.value.trim().toLowerCase();

  const filtered = cars.filter((car) => {
    const matchesSearch = car.name.toLowerCase().includes(query);
    const matchesCategory = currentCategory === "all" || car.category === currentCategory;
    return matchesSearch && matchesCategory;
  });

  const result = sortCars(filtered);

  cardsContainer.textContent = ""; // очищаем старые карточки
  result.forEach((car) => {
    cardsContainer.append(createCard(car));
  });

  // Сообщение "ничего не найдено"
  if (result.length === 0) {
    emptyMessage.classList.remove("hidden");
  } else {
    emptyMessage.classList.add("hidden");
  }
}

// Поиск: перерисовываем при каждом вводе
searchInput.addEventListener("input", renderCards);

// Сортировка: перерисовываем при смене варианта
sortSelect.addEventListener("change", renderCards);

// Фильтр по категориям
filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filterButtons.forEach((btn) => btn.classList.remove("active"));
    button.classList.add("active");
    currentCategory = button.dataset.category;
    renderCards();
  });
});

// ===== Модальное окно (доп. фича) =====
// Открывается по клику на карточку, закрывается кнопкой ×,
// кликом по тёмному фону и клавишей Esc.
const modal = document.querySelector("#modal");
const modalClose = document.querySelector("#modalClose");
const modalImg = document.querySelector("#modalImg");
const modalTitle = document.querySelector("#modalTitle");
const modalInfo = document.querySelector("#modalInfo");
const modalDesc = document.querySelector("#modalDesc");
const modalPrice = document.querySelector("#modalPrice");

function openModal(car) {
  modalImg.style.background = car.color;
  modalImg.textContent = "🚗";
  modalTitle.textContent = car.name;
  modalInfo.textContent = categoryNames[car.category] + " · " + car.year + " · " + car.engine;
  modalDesc.textContent = car.description;
  modalPrice.textContent = formatPrice(car.price);
  modal.classList.remove("hidden");
}

function closeModal() {
  modal.classList.add("hidden");
}

modalClose.addEventListener("click", closeModal);

// Клик по фону (но не по самому окну)
modal.addEventListener("click", (event) => {
  if (event.target === modal) {
    closeModal();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeModal();
  }
});

// ===== Final · Загрузка карточек с сервера =====
// fetch просит у сервера GET /api/cars, await ждёт ответа, не блокируя страницу.
// Пока ждём — видно "Загрузка…", если сервер не ответил — сообщение об ошибке.
async function loadCars() {
  loadingMessage.classList.remove("hidden");
  loadError.classList.add("hidden");

  try {
    const response = await fetch("/api/cars");
    // response.ok — true только для статусов 200–299; 500 и 404 fetch ошибкой не считает
    if (!response.ok) {
      throw new Error("Server answered " + response.status);
    }
    cars = await response.json();
    renderCards();
  } catch (error) {
    console.error(error);
    loadError.classList.remove("hidden");
  } finally {
    loadingMessage.classList.add("hidden");
  }
}

// Первая загрузка при открытии страницы
loadCars();
