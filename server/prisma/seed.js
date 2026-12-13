import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("password123", 10);

  // Демо-пользователь
  const demoUser = await prisma.user.upsert({
    where: { email: "demo@example.com" },
    update: {},
    create: { email: "demo@example.com", passwordHash, name: "Demo User" },
  });

  // Демо-квизы
  const quizzes = [
    {
      title: "Основы JavaScript",
      description: "Проверь базовые знания языка",
      questions: [
        {
          text: "Что вернёт typeof null?",
          options: [
            { text: '"null"', isCorrect: false },
            { text: '"object"', isCorrect: true },
            { text: '"undefined"', isCorrect: false },
            { text: '"number"', isCorrect: false },
          ],
        },
        {
          text: "Какой метод добавляет элемент в конец массива?",
          options: [
            { text: "push()", isCorrect: true },
            { text: "pop()", isCorrect: false },
            { text: "shift()", isCorrect: false },
            { text: "unshift()", isCorrect: false },
          ],
        },
        {
          text: "Что такое замыкание (closure)?",
          options: [
            {
              text: "Функция, запоминающая своё лексическое окружение",
              isCorrect: true,
            },
            { text: "Способ закрыть браузер", isCorrect: false },
            { text: "Цикл for", isCorrect: false },
            { text: "Тип данных", isCorrect: false },
          ],
        },
      ],
    },
    {
      title: "Основы React",
      description: "Хуки, компоненты, состояние",
      questions: [
        {
          text: "Какой хук используется для побочных эффектов?",
          options: [
            { text: "useState", isCorrect: false },
            { text: "useEffect", isCorrect: true },
            { text: "useContext", isCorrect: false },
            { text: "useReducer", isCorrect: false },
          ],
        },
        {
          text: "Что возвращает useState?",
          options: [
            { text: "Только значение", isCorrect: false },
            { text: "Массив из значения и функции-сеттера", isCorrect: true },
            { text: "Объект", isCorrect: false },
            { text: "Функцию", isCorrect: false },
          ],
        },
      ],
    },
    {
      title: "Основы Node.js",
      description: "Event loop, модули, Express",
      questions: [
        {
          text: "Что такое npm?",
          options: [
            { text: "Менеджер пакетов", isCorrect: true },
            { text: "Фреймворк", isCorrect: false },
            { text: "База данных", isCorrect: false },
            { text: "Язык программирования", isCorrect: false },
          ],
        },
        {
          text: "Какой модуль используется для создания HTTP-сервера?",
          options: [
            { text: "http", isCorrect: true },
            { text: "fs", isCorrect: false },
            { text: "path", isCorrect: false },
            { text: "os", isCorrect: false },
          ],
        },
      ],
    },
  ];

  for (const quizData of quizzes) {
    const existing = await prisma.quiz.findFirst({
      where: { title: quizData.title },
    });
    if (existing) continue;

    await prisma.quiz.create({
      data: {
        title: quizData.title,
        description: quizData.description,
        questions: {
          create: quizData.questions.map((q, qi) => ({
            text: q.text,
            order: qi,
            options: {
              create: q.options.map((o, oi) => ({
                text: o.text,
                isCorrect: o.isCorrect,
                order: oi,
              })),
            },
          })),
        },
      },
    });
  }

  console.log("Seed completed. Demo user: demo@example.com / password123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
