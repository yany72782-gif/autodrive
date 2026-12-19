// ===== R1 · Бургер-меню =====
// На телефоне кнопка ☰ открывает и закрывает меню.
// Клик по ссылке в открытом меню закрывает его.
const burger = document.querySelector("#burger");
const nav = document.querySelector("#nav");

burger.addEventListener("click", () => {
  nav.classList.toggle("open");
});

const navLinks = nav.querySelectorAll("a");
navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    nav.classList.remove("open");
  });
});

// ===== R2 · Тёмная / светлая тема =====
// Кнопка переключает класс "dark" на <body>.
// Выбор сохраняется в localStorage (как строка "dark" или "light")
// и применяется на каждой странице, даже после перезагрузки.
const themeBtn = document.querySelector("#themeBtn");

function applyTheme(theme) {
  if (theme === "dark") {
    document.body.classList.add("dark");
    themeBtn.textContent = "☀️";
  } else {
    document.body.classList.remove("dark");
    themeBtn.textContent = "🌙";
  }
}

// При загрузке страницы берём сохранённую тему
const savedTheme = localStorage.getItem("theme");
applyTheme(savedTheme);

themeBtn.addEventListener("click", () => {
  const isDark = document.body.classList.contains("dark");
  const newTheme = isDark ? "light" : "dark";
  localStorage.setItem("theme", newTheme);
  applyTheme(newTheme);
});
