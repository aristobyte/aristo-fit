import { EN_GB } from "../en-gb";

export const units = {
  years: "лет",
  centimetres: "см",
  kilograms: "кг",
  kilometres: "км",
  minutes: "мин",
  hours: "ч",
  millilitres: "мл",
  litres: "л",
  kilojoules: "кДж",
  milligrams: "мг",
  calories: "ккал",
  grams: "г",
};
const yesNo = { yes: "Да", no: "Нет" };
export const questions = {
  about: {
    title: "О вас",
    intro: "Укажите ваши параметры. Любое поле можно оставить пустым.",
    age: { label: "Возраст" },
    sex: {
      label: "Пол",
      options: { female: "Женский", male: "Мужской", undisclosed: "Предпочитаю не указывать" },
    },
    height: { label: "Рост" },
    weight: { label: "Текущий вес" },
    goal: { label: "Целевой вес" },
    waist: { label: "Обхват талии" },
  },
  movement: {
    title: "Движение и тренировки",
    intro: "Вспомните обычную неделю, включая время вне спортзала.",
    activity: {
      label: "Активность в рабочее время",
      options: {
        seated: "В основном сижу",
        standing: "Часто на ногах",
        physical: "Физический труд",
      },
    },
    steps: {
      label: "Шагов в день",
      options: {
        low: "Менее 5 000",
        moderate: "5 000–9 999",
        high: "10 000–14 999",
        veryHigh: "15 000 и более",
      },
    },
    training: {
      label: "Основная активность",
      options: {
        strength: "Силовые тренировки",
        cardio: "Кардио",
        mixed: "Смешанные тренировки",
        sports: "Спорт",
        walking: "Ходьба",
        none: "Без регулярных тренировок",
      },
    },
    sessions: { label: "Тренировок в неделю" },
    duration: { label: "Длительность тренировки" },
  },
  routine: {
    title: "Ваш режим",
    intro: "Выберите ближайшее время для обычного буднего дня.",
    wake: { label: "Подъём" },
    lunch: { label: "Обеденный перерыв" },
    workout: { label: "Начало тренировки", options: { varies: "По-разному" } },
    bed: { label: "Отход ко сну" },
    sleep: { label: "Сон за ночь" },
  },
  habits: {
    title: "Пищевые привычки",
    intro: "Как выглядит ваш обычный день?",
    meals: {
      label: "Предпочтительный режим питания",
      options: {
        large: "Реже, большими порциями",
        frequent: "Чаще, небольшими порциями",
        either: "Без предпочтений",
      },
    },
    hunger: {
      label: "Когда вы больше всего голодны?",
      options: { morning: "Утром", afternoon: "Днём", evening: "Вечером", varies: "По-разному" },
    },
    drinks: { label: "Воды в день" },
    coffee: { label: "Чашек кофе в день", options: { tenPlus: "10+" } },
    tracking: {
      label: "Учёт питания",
      options: { new: "Только начинаю", past: "Уже вёл учёт", current: "Веду учёт сейчас" },
    },
  },
  cooking: {
    title: "Еда и готовка",
    intro: "Сохраните предпочтения для будущего планирования питания.",
    diet: {
      label: "Стиль питания",
      options: {
        any: "Без предпочтений",
        vegetarian: "Вегетарианство",
        vegan: "Веганство",
        pescatarian: "Пескетарианство",
        other: "Другое",
      },
    },
    cuisine: {
      label: "Любимая кухня",
      options: {
        italian: "Итальянская",
        chinese: "Китайская",
        polish: "Польская",
        mediterranean: "Средиземноморская",
        indian: "Индийская",
        mexican: "Мексиканская",
        mixed: "Разная",
        other: "Другая",
      },
    },
    prep: {
      label: "Режим готовки",
      options: { fresh: "Готовлю каждый день", batch: "Готовлю заранее", mixed: "И так, и так" },
    },
    minutes: {
      label: "Время на готовку",
      options: {
        quick: "Менее 15 мин",
        short: "15–30 мин",
        medium: "30–60 мин",
        long: "Более часа",
      },
    },
    scale: { label: "Кухонные весы", options: yesNo },
  },
  dietary: {
    title: "Особенности питания",
    intro:
      "Необязательно, хранится на этом устройстве. Рецепты не учитывают аллергии или медицинские ограничения.",
    allergies: {
      label: "Есть аллергия или непереносимость продуктов?",
      options: { ...yesNo, undisclosed: "Предпочитаю не указывать" },
    },
    health: {
      label: "Есть особенности здоровья, влияющие на питание?",
      options: { ...yesNo, undisclosed: "Предпочитаю не указывать" },
    },
  },
  targets: {
    ...EN_GB.targets,
    calories: { label: "Энергия" },
    protein: { label: "Белок" },
    carbs: { label: "Углеводы" },
    fat: { label: "Жиры" },
    fibre: { label: "Клетчатка" },
    water: { label: "Вода" },
  },
};
