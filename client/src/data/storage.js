//нужно будет удалить
// это временный вариант хранения данных
[
  {
    id: "q1",
    title: "Основы JavaScript",
    description: "Проверь базовые знания языка",
    questions: [
      {
        id: "q1-1",
        text: "Что вернёт typeof null?",
        options: [
          { id: "a", text: '"null"' },
          { id: "b", text: '"object"', isCorrect: true },
          { id: "c", text: '"undefined"' },
          { id: "d", text: '"number"' },
        ],
      },
      {
        id: "q1-2",
        text: "Какой метод добавляет элемент в конец массива?",
        options: [
          { id: "a", text: "push()", isCorrect: true },
          { id: "b", text: "pop()" },
          { id: "c", text: "shift()" },
          { id: "d", text: "unshift()" },
        ],
      },
      {
        id: "q1-3",
        text: "Что такое замыкание (closure)?",
        options: [
          {
            id: "a",
            text: "Функция, запоминающая лексическое окружение",
            isCorrect: true,
          },
          { id: "b", text: "Способ закрыть браузер" },
          { id: "c", text: "Цикл for" },
          { id: "d", text: "Тип данных" },
        ],
      },
    ],
  },
  {
    id: "q2",
    title: "Основы React",
    description: "Хуки, компоненты, состояние",
    questions: [
      {
        id: "q2-1",
        text: "Какой хук используется для побочных эффектов?",
        options: [
          { id: "a", text: "useState" },
          { id: "b", text: "useEffect", isCorrect: true },
          { id: "c", text: "useContext" },
          { id: "d", text: "useReducer" },
        ],
      },
      {
        id: "q2-2",
        text: "Что возвращает useState?",
        options: [
          { id: "a", text: "Только значение" },
          { id: "b", text: "Массив [значение, сеттер]", isCorrect: true },
          { id: "c", text: "Объект" },
          { id: "d", text: "Функцию" },
        ],
      },
    ],
  },
  {
    id: "q3",
    title: "Основы Node.js",
    description: "Event loop, модули, Express",
    questions: [
      {
        id: "q3-1",
        text: "Что такое npm?",
        options: [
          { id: "a", text: "Менеджер пакетов", isCorrect: true },
          { id: "b", text: "Фреймворк" },
          { id: "c", text: "База данных" },
          { id: "d", text: "Язык программирования" },
        ],
      },
      {
        id: "q3-2",
        text: "Какой модуль создаёт HTTP-сервер?",
        options: [
          { id: "a", text: "http", isCorrect: true },
          { id: "b", text: "fs" },
          { id: "c", text: "path" },
          { id: "d", text: "os" },
        ],
      },
    ],
  },
];
