-- Создаёт таблицы с нуля. Старые таблицы (если есть) удаляются.
DROP TABLE IF EXISTS bookings;
DROP TABLE IF EXISTS cars;

-- Карточки автомобилей для каталога
CREATE TABLE cars (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  category    VARCHAR(20)  NOT NULL CHECK (category IN ('sedan', 'suv', 'sport', 'electric')),
  price       INTEGER      NOT NULL CHECK (price > 0),
  year        INTEGER      NOT NULL CHECK (year BETWEEN 1990 AND 2030),
  engine      VARCHAR(50)  NOT NULL,
  color       VARCHAR(7)   NOT NULL DEFAULT '#457b9d',
  description TEXT         NOT NULL DEFAULT ''
);

-- Заявки на тест-драйв из формы booking.html
CREATE TABLE bookings (
  id         SERIAL PRIMARY KEY,
  name       VARCHAR(100) NOT NULL,
  email      VARCHAR(100) NOT NULL,
  phone      VARCHAR(20)  NOT NULL,
  car        VARCHAR(100) NOT NULL,
  date       DATE         NOT NULL,
  age        INTEGER      NOT NULL CHECK (age BETWEEN 18 AND 100),
  created_at TIMESTAMP    NOT NULL DEFAULT NOW()
);
