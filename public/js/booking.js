// ===== R4 · Проверка формы записи на тест-драйв =====
// При отправке страница не перезагружается (preventDefault).
// Неправильные поля получают сообщение рядом с собой.
// Final: если всё верно — отправляем заявку на сервер (POST /api/bookings).
const form = document.querySelector("#bookingForm");
const successMessage = document.querySelector("#successMessage");
const serverError = document.querySelector("#serverError");
const submitButton = form.querySelector("button[type='submit']");
const carSelect = document.querySelector("#car");

// ===== Final · Список машин в выпадающем меню берётся из базы =====
// Так новая машина, добавленная на admin.html, сразу появляется в форме.
async function loadCarOptions() {
  try {
    const response = await fetch("/api/cars");
    if (!response.ok) {
      throw new Error("Server answered " + response.status);
    }
    const cars = await response.json();
    cars.forEach((car) => {
      const option = document.createElement("option");
      option.value = car.name;
      option.textContent = car.name;
      carSelect.append(option);
    });
  } catch (error) {
    console.error(error);
    showError("car", "Не удалось загрузить список машин. Обновите страницу.");
  }
}

loadCarOptions();

// Показывает ошибку под полем
function showError(fieldId, message) {
  const input = document.querySelector("#" + fieldId);
  const error = document.querySelector("#" + fieldId + "Error");
  input.classList.add("invalid");
  error.textContent = message;
}

// Убирает ошибку у поля
function clearError(fieldId) {
  const input = document.querySelector("#" + fieldId);
  const error = document.querySelector("#" + fieldId + "Error");
  input.classList.remove("invalid");
  error.textContent = "";
}

// Проверяет все поля. Возвращает true, если ошибок нет.
function validateForm() {
  let isValid = true;

  // form.elements.name, а не form.name: form.name — это имя самой формы
  const name = form.elements.name.value.trim(); // trim: одни пробелы = пусто
  const email = form.email.value.trim();
  const phone = form.phone.value.trim();
  const car = form.car.value;
  const date = form.date.value;
  const age = form.age.value.trim();

  // Имя
  if (name === "") {
    showError("name", "Пожалуйста, введите имя.");
    isValid = false;
  } else {
    clearError("name");
  }

  // Email: что-то@что-то.что-то
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (email === "") {
    showError("email", "Пожалуйста, введите email.");
    isValid = false;
  } else if (!emailPattern.test(email)) {
    showError("email", "Введите email вида name@mail.kz.");
    isValid = false;
  } else {
    clearError("email");
  }

  // Телефон: +7 и 10 цифр (пробелы и дефисы разрешены)
  const phoneDigits = phone.replace(/[\s-]/g, "");
  const phonePattern = /^\+7\d{10}$/;
  if (phone === "") {
    showError("phone", "Пожалуйста, введите телефон.");
    isValid = false;
  } else if (!phonePattern.test(phoneDigits)) {
    showError("phone", "Введите телефон вида +7 700 123 45 67.");
    isValid = false;
  } else {
    clearError("phone");
  }

  // Автомобиль
  if (car === "") {
    showError("car", "Выберите автомобиль.");
    isValid = false;
  } else {
    clearError("car");
  }

  // Дата: не в прошлом
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (date === "") {
    showError("date", "Выберите дату.");
    isValid = false;
  } else if (new Date(date + "T00:00") < today) {
    showError("date", "Выберите дату начиная с сегодняшней.");
    isValid = false;
  } else {
    clearError("date");
  }

  // Возраст: проверка по теме — водить можно с 18 лет
  const ageNumber = Number(age);
  if (age === "") {
    showError("age", "Пожалуйста, введите возраст.");
    isValid = false;
  } else if (!Number.isInteger(ageNumber) || ageNumber < 18 || ageNumber > 100) {
    showError("age", "Тест-драйв доступен только с 18 лет.");
    isValid = false;
  } else {
    clearError("age");
  }

  return isValid;
}

// ===== Final · Отправка заявки на сервер =====
form.addEventListener("submit", async (event) => {
  event.preventDefault(); // страница не перезагружается
  successMessage.classList.add("hidden");
  serverError.classList.add("hidden");

  // Сначала проверка в браузере — с ошибками на сервер не отправляем
  if (!validateForm()) {
    return;
  }

  // Объект с данными формы; age — число, как ждёт сервер
  const booking = {
    name: form.elements.name.value.trim(),
    email: form.email.value.trim(),
    phone: form.phone.value.trim(),
    car: form.car.value,
    date: form.date.value,
    age: Number(form.age.value)
  };

  submitButton.disabled = true; // защита от двойного клика
  try {
    const response = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(booking)
    });
    const data = await response.json();

    if (!response.ok) {
      // Сервер вернул 400 или 500 — показываем его сообщение
      serverError.textContent = "Ошибка: " + data.error;
      serverError.classList.remove("hidden");
      return;
    }

    // textContent — текст пользователя не выполняется как HTML (защита от XSS)
    successMessage.textContent = "Спасибо, " + data.name + "! Вы записаны на тест-драйв " + data.car + ".";
    successMessage.classList.remove("hidden");
    form.reset();
  } catch (error) {
    // Сервер не отвечает (выключен или нет сети)
    console.error(error);
    serverError.textContent = "Сервер не отвечает. Попробуйте позже.";
    serverError.classList.remove("hidden");
  } finally {
    submitButton.disabled = false;
  }
});
