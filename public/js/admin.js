// ===== Final · Админ-панель =====
// 1) список заявок (GET /api/bookings)
// 2) форма добавления машины (POST /api/cars)
// 3) список машин с кнопкой "Удалить" (DELETE /api/cars/:id)
// Всё выводится через createElement и textContent — без innerHTML.

const bookingsStatus = document.querySelector("#bookingsStatus");
const bookingsTable = document.querySelector("#bookingsTable");
const bookingsBody = document.querySelector("#bookingsBody");

const carForm = document.querySelector("#carForm");
const carSuccess = document.querySelector("#carSuccess");
const carError = document.querySelector("#carError");

const carsStatus = document.querySelector("#carsStatus");
const carsList = document.querySelector("#carsList");

// Форматирует цену: 18500000 → "18 500 000 ₸"
function formatPrice(price) {
  return price.toLocaleString("ru-RU") + " ₸";
}

// Форматирует время отправки: "20.12.2026, 14:05"
function formatDateTime(value) {
  return new Date(value).toLocaleString("ru-RU", {
    day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit"
  });
}

// ===== Блок 1 · Заявки =====
async function loadBookings() {
  bookingsStatus.textContent = "Загрузка…";
  bookingsStatus.classList.remove("hidden", "status-error");

  try {
    const response = await fetch("/api/bookings");
    if (!response.ok) {
      throw new Error("Server answered " + response.status);
    }
    const bookings = await response.json();

    bookingsBody.textContent = "";
    bookings.forEach((booking) => {
      const row = document.createElement("tr");
      const values = [
        formatDateTime(booking.created_at),
        booking.name,
        booking.email,
        booking.phone,
        booking.car,
        booking.date,
        booking.age
      ];
      values.forEach((value) => {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.append(cell);
      });
      bookingsBody.append(row);
    });

    if (bookings.length === 0) {
      bookingsStatus.textContent = "Заявок пока нет.";
      bookingsTable.classList.add("hidden");
    } else {
      bookingsStatus.classList.add("hidden");
      bookingsTable.classList.remove("hidden");
    }
  } catch (error) {
    console.error(error);
    bookingsStatus.textContent = "Не удалось загрузить заявки. Проверьте, что сервер запущен.";
    bookingsStatus.classList.add("status-error");
  }
}

// ===== Блок 3 · Машины с кнопкой "Удалить" =====
function createCarItem(car) {
  const item = document.createElement("li");
  item.classList.add("admin-item");

  const text = document.createElement("span");
  text.textContent = car.name + " · " + car.year + " · " + formatPrice(car.price);

  const deleteButton = document.createElement("button");
  deleteButton.classList.add("delete-btn");
  deleteButton.textContent = "Удалить";
  deleteButton.addEventListener("click", () => deleteCar(car, item));

  item.append(text, deleteButton);
  return item;
}

async function loadCars() {
  carsStatus.textContent = "Загрузка…";
  carsStatus.classList.remove("hidden", "status-error");

  try {
    const response = await fetch("/api/cars");
    if (!response.ok) {
      throw new Error("Server answered " + response.status);
    }
    const cars = await response.json();

    carsList.textContent = "";
    cars.forEach((car) => carsList.append(createCarItem(car)));

    if (cars.length === 0) {
      carsStatus.textContent = "В каталоге нет машин.";
    } else {
      carsStatus.classList.add("hidden");
    }
  } catch (error) {
    console.error(error);
    carsStatus.textContent = "Не удалось загрузить машины. Проверьте, что сервер запущен.";
    carsStatus.classList.add("status-error");
  }
}

async function deleteCar(car, item) {
  if (!confirm("Удалить " + car.name + " из каталога?")) {
    return;
  }

  try {
    const response = await fetch("/api/cars/" + car.id, { method: "DELETE" });
    // 204 — удалено; 404 — машины уже нет в базе
    if (response.status === 204 || response.status === 404) {
      item.remove();
    } else {
      throw new Error("Server answered " + response.status);
    }
  } catch (error) {
    console.error(error);
    alert("Не удалось удалить машину. Попробуйте ещё раз.");
  }
}

// ===== Блок 2 · Добавление машины =====
carForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  carSuccess.classList.add("hidden");
  carError.classList.add("hidden");

  // Короткая проверка в браузере; полная проверка — на сервере (400 с сообщением)
  if (carForm.carName.value.trim() === "" || carForm.carEngine.value.trim() === "" ||
      Number(carForm.carPrice.value) <= 0) {
    carError.textContent = "Заполните название, цену и двигатель.";
    carError.classList.remove("hidden");
    return;
  }

  const newCar = {
    name: carForm.carName.value.trim(),
    category: carForm.carCategory.value,
    price: Number(carForm.carPrice.value),
    year: Number(carForm.carYear.value),
    engine: carForm.carEngine.value.trim(),
    color: carForm.carColor.value,
    description: carForm.carDescription.value.trim()
  };

  try {
    const response = await fetch("/api/cars", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newCar)
    });
    const data = await response.json();

    if (!response.ok) {
      carError.textContent = "Ошибка: " + data.error;
      carError.classList.remove("hidden");
      return;
    }

    carSuccess.textContent = data.name + " добавлен в каталог.";
    carSuccess.classList.remove("hidden");
    carForm.reset();
    loadCars(); // обновляем список ниже
  } catch (error) {
    console.error(error);
    carError.textContent = "Сервер не отвечает. Попробуйте позже.";
    carError.classList.remove("hidden");
  }
});

loadBookings();
loadCars();
