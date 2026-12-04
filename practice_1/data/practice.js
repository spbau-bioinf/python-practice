/* Манифест практики: страницы, разделы, задачи и уровни. Собирает build_manifest.py. */
window.PRACTICE_MANIFEST = {
 "pages": [
  {
   "href": "t1_00.html",
   "kind": "overview",
   "number": "00",
   "name": "Обзор практики",
   "title": "Практика 1. Введение в Python",
   "sections": [],
   "tasks": [],
   "stars": []
  },
  {
   "href": "t1_01.html",
   "kind": "theory",
   "number": "01",
   "name": "Программа и алгоритм",
   "title": "Программа и алгоритм",
   "sections": [
    {
     "id": "s1",
     "title": "От задачи к исполнению"
    },
    {
     "id": "s2",
     "title": "Интерпретатор"
    },
    {
     "id": "s3",
     "title": "Три вида ошибок"
    }
   ],
   "tasks": [],
   "stars": []
  },
  {
   "href": "t1_02.html",
   "kind": "theory",
   "number": "02",
   "name": "Экосистема",
   "title": "Экосистема",
   "sections": [
    {
     "id": "s1",
     "title": "Три слоя экосистемы"
    },
    {
     "id": "s2",
     "title": "Подключение модулей"
    },
    {
     "id": "s3",
     "title": "Стиль кода: PEP 8"
    }
   ],
   "tasks": [],
   "stars": []
  },
  {
   "href": "t1_03.html",
   "kind": "theory",
   "number": "03",
   "name": "Среда и запуск",
   "title": "Среда и запуск",
   "sections": [
    {
     "id": "s1",
     "title": "Интерактивный режим и файл"
    },
    {
     "id": "s2",
     "title": "Запуск из терминала"
    },
    {
     "id": "s3",
     "title": "Редактор"
    }
   ],
   "tasks": [],
   "stars": []
  },
  {
   "href": "t1_04.html",
   "kind": "theory",
   "number": "04",
   "name": "Переменные",
   "title": "Переменные",
   "sections": [
    {
     "id": "s1",
     "title": "Присваивание"
    },
    {
     "id": "s2",
     "title": "Имя и объект"
    },
    {
     "id": "s3",
     "title": "Изменяемый объект и два имени"
    },
    {
     "id": "s4",
     "title": "Правила имен"
    }
   ],
   "tasks": [
    {
     "file": "t1_04_1_basic.py",
     "level": "exercise",
     "section": "s1",
     "id": "ex-1-basic-task",
     "title": "Упражнение 1.4.1. Два деления",
     "group": "ex-1",
     "variant": "basic"
    },
    {
     "file": "t1_04_1_medium.py",
     "level": "exercise",
     "section": "s1",
     "id": "ex-1-medium-task",
     "title": "Упражнение 1.4.1. Пересев культуры",
     "group": "ex-1",
     "variant": "medium"
    },
    {
     "file": "t1_04_1_advanced.py",
     "level": "exercise",
     "section": "s1",
     "id": "ex-1-advanced-task",
     "title": "Упражнение 1.4.1. Три цикла роста",
     "group": "ex-1",
     "variant": "advanced"
    }
   ],
   "stars": [
    {
     "file": "t1_04_star_basic.py",
     "level": "star",
     "section": "s4",
     "id": "ex-star-basic-task",
     "title": "Задача со звездочкой 1.4. Заражение культуры",
     "group": "ex-star",
     "variant": "basic"
    },
    {
     "file": "t1_04_star_medium.py",
     "level": "star",
     "section": "s4",
     "id": "ex-star-medium-task",
     "title": "Задача со звездочкой 1.4. Три стадии роста",
     "group": "ex-star",
     "variant": "medium"
    },
    {
     "file": "t1_04_star_advanced.py",
     "level": "star",
     "section": "s4",
     "id": "ex-star-advanced-task",
     "title": "Задача со звездочкой 1.4. Рост за 31 час",
     "group": "ex-star",
     "variant": "advanced"
    }
   ]
  },
  {
   "href": "t1_05.html",
   "kind": "theory",
   "number": "05",
   "name": "Типы данных",
   "title": "Типы данных",
   "sections": [
    {
     "id": "s1",
     "title": "Значение и тип"
    },
    {
     "id": "s2",
     "title": "Строки: склейка и повторение"
    },
    {
     "id": "s3",
     "title": "Явное преобразование"
    },
    {
     "id": "s4",
     "title": "Два разных отказа"
    },
    {
     "id": "s5",
     "title": "Истина и ложь"
    }
   ],
   "tasks": [
    {
     "file": "t1_05_1_basic.py",
     "level": "exercise",
     "section": "s3",
     "id": "ex-1-basic-task",
     "title": "Упражнение 1.5.1. Сумма из протокола",
     "group": "ex-1",
     "variant": "basic"
    },
    {
     "file": "t1_05_1_medium.py",
     "level": "exercise",
     "section": "s3",
     "id": "ex-1-medium-task",
     "title": "Упражнение 1.5.1. Повтор мотива",
     "group": "ex-1",
     "variant": "medium"
    },
    {
     "file": "t1_05_1_advanced.py",
     "level": "exercise",
     "section": "s3",
     "id": "ex-1-advanced-task",
     "title": "Упражнение 1.5.1. Номер следующего образца",
     "group": "ex-1",
     "variant": "advanced"
    },
    {
     "file": "t1_05_2_basic.py",
     "level": "exercise",
     "section": "s4",
     "id": "ex-2-basic-task",
     "title": "Упражнение 1.5.2. Целые микролитры",
     "group": "ex-2",
     "variant": "basic"
    },
    {
     "file": "t1_05_2_medium.py",
     "level": "exercise",
     "section": "s4",
     "id": "ex-2-medium-task",
     "title": "Упражнение 1.5.2. Целая часть из протокола",
     "group": "ex-2",
     "variant": "medium"
    },
    {
     "file": "t1_05_2_advanced.py",
     "level": "exercise",
     "section": "s4",
     "id": "ex-2-advanced-task",
     "title": "Упражнение 1.5.2. Сумма двоичных флагов",
     "group": "ex-2",
     "variant": "advanced"
    }
   ],
   "stars": [
    {
     "file": "t1_05_star_basic.py",
     "level": "star",
     "section": "s5",
     "id": "ex-star-basic-task",
     "title": "Задача со звездочкой 1.5. Длина тандемного повтора",
     "group": "ex-star",
     "variant": "basic"
    },
    {
     "file": "t1_05_star_medium.py",
     "level": "star",
     "section": "s5",
     "id": "ex-star-medium-task",
     "title": "Задача со звездочкой 1.5. Сквозная нумерация",
     "group": "ex-star",
     "variant": "medium"
    },
    {
     "file": "t1_05_star_advanced.py",
     "level": "star",
     "section": "s5",
     "id": "ex-star-advanced-task",
     "title": "Задача со звездочкой 1.5. Номер с ведущими нулями",
     "group": "ex-star",
     "variant": "advanced"
    }
   ]
  },
  {
   "href": "t1_06.html",
   "kind": "theory",
   "number": "06",
   "name": "Арифметика",
   "title": "Арифметика",
   "sections": [
    {
     "id": "s1",
     "title": "Как считается выражение"
    },
    {
     "id": "s2",
     "title": "Операторы и деление"
    },
    {
     "id": "s3",
     "title": "Остаток и отрицательные числа"
    },
    {
     "id": "s4",
     "title": "Тип результата"
    },
    {
     "id": "s5",
     "title": "Приоритет операций"
    }
   ],
   "tasks": [
    {
     "file": "t1_06_1_basic.py",
     "level": "exercise",
     "section": "s2",
     "id": "ex-1-basic-task",
     "title": "Упражнение 1.6.1. Полные кодоны",
     "group": "ex-1",
     "variant": "basic"
    },
    {
     "file": "t1_06_1_medium.py",
     "level": "exercise",
     "section": "s2",
     "id": "ex-1-medium-task",
     "title": "Упражнение 1.6.1. До полного кодона",
     "group": "ex-1",
     "variant": "medium"
    },
    {
     "file": "t1_06_1_advanced.py",
     "level": "exercise",
     "section": "s2",
     "id": "ex-1-advanced-task",
     "title": "Упражнение 1.6.1. Рамка считывания со сдвигом",
     "group": "ex-1",
     "variant": "advanced"
    },
    {
     "file": "t1_06_2_basic.py",
     "level": "exercise",
     "section": "s5",
     "id": "ex-2-basic-task",
     "title": "Упражнение 1.6.2. Средняя длина прочтения",
     "group": "ex-2",
     "variant": "basic"
    },
    {
     "file": "t1_06_2_medium.py",
     "level": "exercise",
     "section": "s5",
     "id": "ex-2-medium-task",
     "title": "Упражнение 1.6.2. Кратность разведения",
     "group": "ex-2",
     "variant": "medium"
    },
    {
     "file": "t1_06_2_advanced.py",
     "level": "exercise",
     "section": "s5",
     "id": "ex-2-advanced-task",
     "title": "Упражнение 1.6.2. Объем пробы для разведения",
     "group": "ex-2",
     "variant": "advanced"
    }
   ],
   "stars": [
    {
     "file": "t1_06_star_basic.py",
     "level": "star",
     "section": "s5",
     "id": "ex-star-basic-task",
     "title": "Задача со звездочкой 1.6. Кодоны участка",
     "group": "ex-star",
     "variant": "basic"
    },
    {
     "file": "t1_06_star_medium.py",
     "level": "star",
     "section": "s5",
     "id": "ex-star-medium-task",
     "title": "Задача со звездочкой 1.6. Планшеты для партии",
     "group": "ex-star",
     "variant": "medium"
    },
    {
     "file": "t1_06_star_advanced.py",
     "level": "star",
     "section": "s5",
     "id": "ex-star-advanced-task",
     "title": "Задача со звездочкой 1.6. Шаг назад по кольцу",
     "group": "ex-star",
     "variant": "advanced"
    }
   ]
  },
  {
   "href": "t1_07.html",
   "kind": "theory",
   "number": "07",
   "name": "Вещественные числа",
   "title": "Вещественные числа",
   "sections": [
    {
     "id": "s1",
     "title": "Почему 0.1 + 0.2 ≠ 0.3"
    },
    {
     "id": "s2",
     "title": "Сравнение с допуском"
    },
    {
     "id": "s3",
     "title": "Сравнение с нулем"
    }
   ],
   "tasks": [
    {
     "file": "t1_07_1_basic.py",
     "level": "exercise",
     "section": "s2",
     "id": "ex-1-basic-task",
     "title": "Упражнение 1.7.1. Совпадают ли массы",
     "group": "ex-1",
     "variant": "basic"
    },
    {
     "file": "t1_07_1_medium.py",
     "level": "exercise",
     "section": "s2",
     "id": "ex-1-medium-task",
     "title": "Упражнение 1.7.1. Допуск в процентах",
     "group": "ex-1",
     "variant": "medium"
    },
    {
     "file": "t1_07_1_advanced.py",
     "level": "exercise",
     "section": "s2",
     "id": "ex-1-advanced-task",
     "title": "Упражнение 1.7.1. Допуск с абсолютным порогом",
     "group": "ex-1",
     "variant": "advanced"
    },
    {
     "file": "t1_07_2_basic.py",
     "level": "exercise",
     "section": "s3",
     "id": "ex-2-basic-task",
     "title": "Упражнение 1.7.2. Почти ноль",
     "group": "ex-2",
     "variant": "basic"
    },
    {
     "file": "t1_07_2_medium.py",
     "level": "exercise",
     "section": "s3",
     "id": "ex-2-medium-task",
     "title": "Упражнение 1.7.2. Баланс объемов",
     "group": "ex-2",
     "variant": "medium"
    },
    {
     "file": "t1_07_2_advanced.py",
     "level": "exercise",
     "section": "s3",
     "id": "ex-2-advanced-task",
     "title": "Упражнение 1.7.2. Концентрация после разведения",
     "group": "ex-2",
     "variant": "advanced"
    }
   ],
   "stars": [
    {
     "file": "t1_07_star_basic.py",
     "level": "star",
     "section": "s3",
     "id": "ex-star-basic-task",
     "title": "Задача со звездочкой 1.7. Навеска в граммах и миллиграммах",
     "group": "ex-star",
     "variant": "basic"
    },
    {
     "file": "t1_07_star_medium.py",
     "level": "star",
     "section": "s3",
     "id": "ex-star-medium-task",
     "title": "Задача со звездочкой 1.7. Процент от номинала",
     "group": "ex-star",
     "variant": "medium"
    },
    {
     "file": "t1_07_star_advanced.py",
     "level": "star",
     "section": "s3",
     "id": "ex-star-advanced-task",
     "title": "Задача со звездочкой 1.7. Погрешность термометра",
     "group": "ex-star",
     "variant": "advanced"
    }
   ]
  },
  {
   "href": "t1_08.html",
   "kind": "theory",
   "number": "08",
   "name": "Округление и Decimal",
   "title": "Округление и Decimal",
   "sections": [
    {
     "id": "s1",
     "title": "Порог и округление"
    },
    {
     "id": "s2",
     "title": "Decimal: десятичные дроби без двоичной погрешности"
    }
   ],
   "tasks": [
    {
     "file": "t1_08_1_basic.py",
     "level": "exercise",
     "section": "s1",
     "id": "ex-1-basic-task",
     "title": "Упражнение 1.8.1. GC-состав с округлением",
     "group": "ex-1",
     "variant": "basic"
    },
    {
     "file": "t1_08_1_medium.py",
     "level": "exercise",
     "section": "s1",
     "id": "ex-1-medium-task",
     "title": "Упражнение 1.8.1. GC-состав последовательности",
     "group": "ex-1",
     "variant": "medium"
    },
    {
     "file": "t1_08_1_advanced.py",
     "level": "exercise",
     "section": "s1",
     "id": "ex-1-advanced-task",
     "title": "Упражнение 1.8.1. AT-богатая последовательность",
     "group": "ex-1",
     "variant": "advanced"
    }
   ],
   "stars": [
    {
     "file": "t1_08_star_basic.py",
     "level": "star",
     "section": "s2",
     "id": "ex-star-basic-task",
     "title": "Задача со звездочкой 1.8. Удачный прогон",
     "group": "ex-star",
     "variant": "basic"
    },
    {
     "file": "t1_08_star_medium.py",
     "level": "star",
     "section": "s2",
     "id": "ex-star-medium-task",
     "title": "Задача со звездочкой 1.8. GC-состав праймера",
     "group": "ex-star",
     "variant": "medium"
    },
    {
     "file": "t1_08_star_advanced.py",
     "level": "star",
     "section": "s2",
     "id": "ex-star-advanced-task",
     "title": "Задача со звездочкой 1.8. Половина вверх",
     "group": "ex-star",
     "variant": "advanced"
    }
   ]
  },
  {
   "href": "t1_09.html",
   "kind": "theory",
   "number": "09",
   "name": "print() и input()",
   "title": "print() и input()",
   "sections": [
    {
     "id": "s1",
     "title": "Вывод нескольких значений"
    },
    {
     "id": "s2",
     "title": "f-строки"
    },
    {
     "id": "s3",
     "title": "Ввод: input()"
    },
    {
     "id": "s4",
     "title": "Ввод, обработка, вывод"
    }
   ],
   "tasks": [
    {
     "file": "t1_09_1_basic.py",
     "level": "exercise",
     "section": "s3",
     "id": "ex-1-basic-task",
     "title": "Упражнение 1.9.1. Уникальные прочтения",
     "group": "ex-1",
     "variant": "basic"
    },
    {
     "file": "t1_09_1_medium.py",
     "level": "exercise",
     "section": "s3",
     "id": "ex-1-medium-task",
     "title": "Упражнение 1.9.1. Время прогона",
     "group": "ex-1",
     "variant": "medium"
    },
    {
     "file": "t1_09_1_advanced.py",
     "level": "exercise",
     "section": "s3",
     "id": "ex-1-advanced-task",
     "title": "Упражнение 1.9.1. Конец инкубации",
     "group": "ex-1",
     "variant": "advanced"
    },
    {
     "file": "t1_09_2_basic.py",
     "level": "exercise",
     "section": "s4",
     "id": "ex-2-basic-task",
     "title": "Упражнение 1.9.2. Подпись пробы",
     "group": "ex-2",
     "variant": "basic"
    },
    {
     "file": "t1_09_2_medium.py",
     "level": "exercise",
     "section": "s4",
     "id": "ex-2-medium-task",
     "title": "Упражнение 1.9.2. Средняя оптическая плотность",
     "group": "ex-2",
     "variant": "medium"
    },
    {
     "file": "t1_09_2_advanced.py",
     "level": "exercise",
     "section": "s4",
     "id": "ex-2-advanced-task",
     "title": "Упражнение 1.9.2. Концентрация в трех единицах",
     "group": "ex-2",
     "variant": "advanced"
    }
   ],
   "stars": [
    {
     "file": "t1_09_star_basic.py",
     "level": "star",
     "section": "s4",
     "id": "ex-star-basic-task",
     "title": "Задача со звездочкой 1.9. Координаты участка",
     "group": "ex-star",
     "variant": "basic"
    },
    {
     "file": "t1_09_star_medium.py",
     "level": "star",
     "section": "s4",
     "id": "ex-star-medium-task",
     "title": "Задача со звездочкой 1.9. Часы, минуты, секунды",
     "group": "ex-star",
     "variant": "medium"
    },
    {
     "file": "t1_09_star_advanced.py",
     "level": "star",
     "section": "s4",
     "id": "ex-star-advanced-task",
     "title": "Задача со звездочкой 1.9. Сколько длилась инкубация",
     "group": "ex-star",
     "variant": "advanced"
    }
   ]
  },
  {
   "href": "t1_10.html",
   "kind": "theory",
   "number": "10",
   "name": "Биологические данные",
   "title": "Биологические данные",
   "sections": [
    {
     "id": "s1",
     "title": "Что каким типом"
    },
    {
     "id": "s2",
     "title": "GC-состав"
    },
    {
     "id": "s3",
     "title": "Одна последовательность и набор"
    }
   ],
   "tasks": [
    {
     "file": "t1_10_1_basic.py",
     "level": "exercise",
     "section": "s2",
     "id": "ex-1-basic-task",
     "title": "Упражнение 1.10.1. Длина и GC-состав",
     "group": "ex-1",
     "variant": "basic"
    },
    {
     "file": "t1_10_1_medium.py",
     "level": "exercise",
     "section": "s2",
     "id": "ex-1-medium-task",
     "title": "Упражнение 1.10.1. GC-перекос",
     "group": "ex-1",
     "variant": "medium"
    },
    {
     "file": "t1_10_1_advanced.py",
     "level": "exercise",
     "section": "s2",
     "id": "ex-1-advanced-task",
     "title": "Упражнение 1.10.1. GC-состав без N",
     "group": "ex-1",
     "variant": "advanced"
    }
   ],
   "stars": [
    {
     "file": "t1_10_star_basic.py",
     "level": "star",
     "section": "s3",
     "id": "ex-star-basic-task",
     "title": "Задача со звездочкой 1.10. Запись FASTA",
     "group": "ex-star",
     "variant": "basic"
    },
    {
     "file": "t1_10_star_medium.py",
     "level": "star",
     "section": "s3",
     "id": "ex-star-medium-task",
     "title": "Задача со звездочкой 1.10. GC-состав двух последовательностей",
     "group": "ex-star",
     "variant": "medium"
    },
    {
     "file": "t1_10_star_advanced.py",
     "level": "star",
     "section": "s3",
     "id": "ex-star-advanced-task",
     "title": "Задача со звездочкой 1.10. Сборка из двух прочтений",
     "group": "ex-star",
     "variant": "advanced"
    }
   ]
  }
 ],
 "menu": [
  {
   "href": "t1_00.html",
   "soon": false,
   "code": "00",
   "name": "Обзор практики"
  },
  {
   "href": "t1_01.html",
   "soon": false,
   "code": "01",
   "name": "Программа и алгоритм"
  },
  {
   "href": "t1_02.html",
   "soon": false,
   "code": "02",
   "name": "Экосистема"
  },
  {
   "href": "t1_03.html",
   "soon": false,
   "code": "03",
   "name": "Среда и запуск"
  },
  {
   "href": "t1_04.html",
   "soon": false,
   "code": "04",
   "name": "Переменные"
  },
  {
   "href": "t1_05.html",
   "soon": false,
   "code": "05",
   "name": "Типы данных"
  },
  {
   "href": "t1_06.html",
   "soon": false,
   "code": "06",
   "name": "Арифметика"
  },
  {
   "href": "t1_07.html",
   "soon": false,
   "code": "07",
   "name": "Вещественные числа"
  },
  {
   "href": "t1_08.html",
   "soon": false,
   "code": "08",
   "name": "Округление и Decimal"
  },
  {
   "href": "t1_09.html",
   "soon": false,
   "code": "09",
   "name": "print() и input()"
  },
  {
   "href": "t1_10.html",
   "soon": false,
   "code": "10",
   "name": "Биологические данные"
  }
 ],
 "graded": {
  "basic": [
   {
    "file": "t1_04_1_basic.py",
    "page": "t1_04.html",
    "id": "ex-1-basic-task",
    "title": "Упражнение 1.4.1. Два деления",
    "group": "ex-1",
    "variant": "basic"
   },
   {
    "file": "t1_05_1_basic.py",
    "page": "t1_05.html",
    "id": "ex-1-basic-task",
    "title": "Упражнение 1.5.1. Сумма из протокола",
    "group": "ex-1",
    "variant": "basic"
   },
   {
    "file": "t1_05_2_basic.py",
    "page": "t1_05.html",
    "id": "ex-2-basic-task",
    "title": "Упражнение 1.5.2. Целые микролитры",
    "group": "ex-2",
    "variant": "basic"
   },
   {
    "file": "t1_06_1_basic.py",
    "page": "t1_06.html",
    "id": "ex-1-basic-task",
    "title": "Упражнение 1.6.1. Полные кодоны",
    "group": "ex-1",
    "variant": "basic"
   },
   {
    "file": "t1_06_2_basic.py",
    "page": "t1_06.html",
    "id": "ex-2-basic-task",
    "title": "Упражнение 1.6.2. Средняя длина прочтения",
    "group": "ex-2",
    "variant": "basic"
   },
   {
    "file": "t1_07_1_basic.py",
    "page": "t1_07.html",
    "id": "ex-1-basic-task",
    "title": "Упражнение 1.7.1. Совпадают ли массы",
    "group": "ex-1",
    "variant": "basic"
   },
   {
    "file": "t1_07_2_basic.py",
    "page": "t1_07.html",
    "id": "ex-2-basic-task",
    "title": "Упражнение 1.7.2. Почти ноль",
    "group": "ex-2",
    "variant": "basic"
   },
   {
    "file": "t1_08_1_basic.py",
    "page": "t1_08.html",
    "id": "ex-1-basic-task",
    "title": "Упражнение 1.8.1. GC-состав с округлением",
    "group": "ex-1",
    "variant": "basic"
   },
   {
    "file": "t1_09_1_basic.py",
    "page": "t1_09.html",
    "id": "ex-1-basic-task",
    "title": "Упражнение 1.9.1. Уникальные прочтения",
    "group": "ex-1",
    "variant": "basic"
   },
   {
    "file": "t1_09_2_basic.py",
    "page": "t1_09.html",
    "id": "ex-2-basic-task",
    "title": "Упражнение 1.9.2. Подпись пробы",
    "group": "ex-2",
    "variant": "basic"
   },
   {
    "file": "t1_10_1_basic.py",
    "page": "t1_10.html",
    "id": "ex-1-basic-task",
    "title": "Упражнение 1.10.1. Длина и GC-состав",
    "group": "ex-1",
    "variant": "basic"
   }
  ],
  "medium": [
   {
    "file": "t1_04_1_medium.py",
    "page": "t1_04.html",
    "id": "ex-1-medium-task",
    "title": "Упражнение 1.4.1. Пересев культуры",
    "group": "ex-1",
    "variant": "medium"
   },
   {
    "file": "t1_05_1_medium.py",
    "page": "t1_05.html",
    "id": "ex-1-medium-task",
    "title": "Упражнение 1.5.1. Повтор мотива",
    "group": "ex-1",
    "variant": "medium"
   },
   {
    "file": "t1_05_2_medium.py",
    "page": "t1_05.html",
    "id": "ex-2-medium-task",
    "title": "Упражнение 1.5.2. Целая часть из протокола",
    "group": "ex-2",
    "variant": "medium"
   },
   {
    "file": "t1_06_1_medium.py",
    "page": "t1_06.html",
    "id": "ex-1-medium-task",
    "title": "Упражнение 1.6.1. До полного кодона",
    "group": "ex-1",
    "variant": "medium"
   },
   {
    "file": "t1_06_2_medium.py",
    "page": "t1_06.html",
    "id": "ex-2-medium-task",
    "title": "Упражнение 1.6.2. Кратность разведения",
    "group": "ex-2",
    "variant": "medium"
   },
   {
    "file": "t1_07_1_medium.py",
    "page": "t1_07.html",
    "id": "ex-1-medium-task",
    "title": "Упражнение 1.7.1. Допуск в процентах",
    "group": "ex-1",
    "variant": "medium"
   },
   {
    "file": "t1_07_2_medium.py",
    "page": "t1_07.html",
    "id": "ex-2-medium-task",
    "title": "Упражнение 1.7.2. Баланс объемов",
    "group": "ex-2",
    "variant": "medium"
   },
   {
    "file": "t1_08_1_medium.py",
    "page": "t1_08.html",
    "id": "ex-1-medium-task",
    "title": "Упражнение 1.8.1. GC-состав последовательности",
    "group": "ex-1",
    "variant": "medium"
   },
   {
    "file": "t1_09_1_medium.py",
    "page": "t1_09.html",
    "id": "ex-1-medium-task",
    "title": "Упражнение 1.9.1. Время прогона",
    "group": "ex-1",
    "variant": "medium"
   },
   {
    "file": "t1_09_2_medium.py",
    "page": "t1_09.html",
    "id": "ex-2-medium-task",
    "title": "Упражнение 1.9.2. Средняя оптическая плотность",
    "group": "ex-2",
    "variant": "medium"
   },
   {
    "file": "t1_10_1_medium.py",
    "page": "t1_10.html",
    "id": "ex-1-medium-task",
    "title": "Упражнение 1.10.1. GC-перекос",
    "group": "ex-1",
    "variant": "medium"
   }
  ],
  "advanced": [
   {
    "file": "t1_04_1_advanced.py",
    "page": "t1_04.html",
    "id": "ex-1-advanced-task",
    "title": "Упражнение 1.4.1. Три цикла роста",
    "group": "ex-1",
    "variant": "advanced"
   },
   {
    "file": "t1_05_1_advanced.py",
    "page": "t1_05.html",
    "id": "ex-1-advanced-task",
    "title": "Упражнение 1.5.1. Номер следующего образца",
    "group": "ex-1",
    "variant": "advanced"
   },
   {
    "file": "t1_05_2_advanced.py",
    "page": "t1_05.html",
    "id": "ex-2-advanced-task",
    "title": "Упражнение 1.5.2. Сумма двоичных флагов",
    "group": "ex-2",
    "variant": "advanced"
   },
   {
    "file": "t1_06_1_advanced.py",
    "page": "t1_06.html",
    "id": "ex-1-advanced-task",
    "title": "Упражнение 1.6.1. Рамка считывания со сдвигом",
    "group": "ex-1",
    "variant": "advanced"
   },
   {
    "file": "t1_06_2_advanced.py",
    "page": "t1_06.html",
    "id": "ex-2-advanced-task",
    "title": "Упражнение 1.6.2. Объем пробы для разведения",
    "group": "ex-2",
    "variant": "advanced"
   },
   {
    "file": "t1_07_1_advanced.py",
    "page": "t1_07.html",
    "id": "ex-1-advanced-task",
    "title": "Упражнение 1.7.1. Допуск с абсолютным порогом",
    "group": "ex-1",
    "variant": "advanced"
   },
   {
    "file": "t1_07_2_advanced.py",
    "page": "t1_07.html",
    "id": "ex-2-advanced-task",
    "title": "Упражнение 1.7.2. Концентрация после разведения",
    "group": "ex-2",
    "variant": "advanced"
   },
   {
    "file": "t1_08_1_advanced.py",
    "page": "t1_08.html",
    "id": "ex-1-advanced-task",
    "title": "Упражнение 1.8.1. AT-богатая последовательность",
    "group": "ex-1",
    "variant": "advanced"
   },
   {
    "file": "t1_09_1_advanced.py",
    "page": "t1_09.html",
    "id": "ex-1-advanced-task",
    "title": "Упражнение 1.9.1. Конец инкубации",
    "group": "ex-1",
    "variant": "advanced"
   },
   {
    "file": "t1_09_2_advanced.py",
    "page": "t1_09.html",
    "id": "ex-2-advanced-task",
    "title": "Упражнение 1.9.2. Концентрация в трех единицах",
    "group": "ex-2",
    "variant": "advanced"
   },
   {
    "file": "t1_10_1_advanced.py",
    "page": "t1_10.html",
    "id": "ex-1-advanced-task",
    "title": "Упражнение 1.10.1. GC-состав без N",
    "group": "ex-1",
    "variant": "advanced"
   }
  ]
 },
 "exercises": [
  {
   "file": "t1_04_1_basic.py",
   "page": "t1_04.html",
   "id": "ex-1-basic-task",
   "title": "Упражнение 1.4.1. Два деления",
   "group": "ex-1",
   "variant": "basic"
  },
  {
   "file": "t1_04_1_medium.py",
   "page": "t1_04.html",
   "id": "ex-1-medium-task",
   "title": "Упражнение 1.4.1. Пересев культуры",
   "group": "ex-1",
   "variant": "medium"
  },
  {
   "file": "t1_04_1_advanced.py",
   "page": "t1_04.html",
   "id": "ex-1-advanced-task",
   "title": "Упражнение 1.4.1. Три цикла роста",
   "group": "ex-1",
   "variant": "advanced"
  },
  {
   "file": "t1_05_1_basic.py",
   "page": "t1_05.html",
   "id": "ex-1-basic-task",
   "title": "Упражнение 1.5.1. Сумма из протокола",
   "group": "ex-1",
   "variant": "basic"
  },
  {
   "file": "t1_05_1_medium.py",
   "page": "t1_05.html",
   "id": "ex-1-medium-task",
   "title": "Упражнение 1.5.1. Повтор мотива",
   "group": "ex-1",
   "variant": "medium"
  },
  {
   "file": "t1_05_1_advanced.py",
   "page": "t1_05.html",
   "id": "ex-1-advanced-task",
   "title": "Упражнение 1.5.1. Номер следующего образца",
   "group": "ex-1",
   "variant": "advanced"
  },
  {
   "file": "t1_05_2_basic.py",
   "page": "t1_05.html",
   "id": "ex-2-basic-task",
   "title": "Упражнение 1.5.2. Целые микролитры",
   "group": "ex-2",
   "variant": "basic"
  },
  {
   "file": "t1_05_2_medium.py",
   "page": "t1_05.html",
   "id": "ex-2-medium-task",
   "title": "Упражнение 1.5.2. Целая часть из протокола",
   "group": "ex-2",
   "variant": "medium"
  },
  {
   "file": "t1_05_2_advanced.py",
   "page": "t1_05.html",
   "id": "ex-2-advanced-task",
   "title": "Упражнение 1.5.2. Сумма двоичных флагов",
   "group": "ex-2",
   "variant": "advanced"
  },
  {
   "file": "t1_06_1_basic.py",
   "page": "t1_06.html",
   "id": "ex-1-basic-task",
   "title": "Упражнение 1.6.1. Полные кодоны",
   "group": "ex-1",
   "variant": "basic"
  },
  {
   "file": "t1_06_1_medium.py",
   "page": "t1_06.html",
   "id": "ex-1-medium-task",
   "title": "Упражнение 1.6.1. До полного кодона",
   "group": "ex-1",
   "variant": "medium"
  },
  {
   "file": "t1_06_1_advanced.py",
   "page": "t1_06.html",
   "id": "ex-1-advanced-task",
   "title": "Упражнение 1.6.1. Рамка считывания со сдвигом",
   "group": "ex-1",
   "variant": "advanced"
  },
  {
   "file": "t1_06_2_basic.py",
   "page": "t1_06.html",
   "id": "ex-2-basic-task",
   "title": "Упражнение 1.6.2. Средняя длина прочтения",
   "group": "ex-2",
   "variant": "basic"
  },
  {
   "file": "t1_06_2_medium.py",
   "page": "t1_06.html",
   "id": "ex-2-medium-task",
   "title": "Упражнение 1.6.2. Кратность разведения",
   "group": "ex-2",
   "variant": "medium"
  },
  {
   "file": "t1_06_2_advanced.py",
   "page": "t1_06.html",
   "id": "ex-2-advanced-task",
   "title": "Упражнение 1.6.2. Объем пробы для разведения",
   "group": "ex-2",
   "variant": "advanced"
  },
  {
   "file": "t1_07_1_basic.py",
   "page": "t1_07.html",
   "id": "ex-1-basic-task",
   "title": "Упражнение 1.7.1. Совпадают ли массы",
   "group": "ex-1",
   "variant": "basic"
  },
  {
   "file": "t1_07_1_medium.py",
   "page": "t1_07.html",
   "id": "ex-1-medium-task",
   "title": "Упражнение 1.7.1. Допуск в процентах",
   "group": "ex-1",
   "variant": "medium"
  },
  {
   "file": "t1_07_1_advanced.py",
   "page": "t1_07.html",
   "id": "ex-1-advanced-task",
   "title": "Упражнение 1.7.1. Допуск с абсолютным порогом",
   "group": "ex-1",
   "variant": "advanced"
  },
  {
   "file": "t1_07_2_basic.py",
   "page": "t1_07.html",
   "id": "ex-2-basic-task",
   "title": "Упражнение 1.7.2. Почти ноль",
   "group": "ex-2",
   "variant": "basic"
  },
  {
   "file": "t1_07_2_medium.py",
   "page": "t1_07.html",
   "id": "ex-2-medium-task",
   "title": "Упражнение 1.7.2. Баланс объемов",
   "group": "ex-2",
   "variant": "medium"
  },
  {
   "file": "t1_07_2_advanced.py",
   "page": "t1_07.html",
   "id": "ex-2-advanced-task",
   "title": "Упражнение 1.7.2. Концентрация после разведения",
   "group": "ex-2",
   "variant": "advanced"
  },
  {
   "file": "t1_08_1_basic.py",
   "page": "t1_08.html",
   "id": "ex-1-basic-task",
   "title": "Упражнение 1.8.1. GC-состав с округлением",
   "group": "ex-1",
   "variant": "basic"
  },
  {
   "file": "t1_08_1_medium.py",
   "page": "t1_08.html",
   "id": "ex-1-medium-task",
   "title": "Упражнение 1.8.1. GC-состав последовательности",
   "group": "ex-1",
   "variant": "medium"
  },
  {
   "file": "t1_08_1_advanced.py",
   "page": "t1_08.html",
   "id": "ex-1-advanced-task",
   "title": "Упражнение 1.8.1. AT-богатая последовательность",
   "group": "ex-1",
   "variant": "advanced"
  },
  {
   "file": "t1_09_1_basic.py",
   "page": "t1_09.html",
   "id": "ex-1-basic-task",
   "title": "Упражнение 1.9.1. Уникальные прочтения",
   "group": "ex-1",
   "variant": "basic"
  },
  {
   "file": "t1_09_1_medium.py",
   "page": "t1_09.html",
   "id": "ex-1-medium-task",
   "title": "Упражнение 1.9.1. Время прогона",
   "group": "ex-1",
   "variant": "medium"
  },
  {
   "file": "t1_09_1_advanced.py",
   "page": "t1_09.html",
   "id": "ex-1-advanced-task",
   "title": "Упражнение 1.9.1. Конец инкубации",
   "group": "ex-1",
   "variant": "advanced"
  },
  {
   "file": "t1_09_2_basic.py",
   "page": "t1_09.html",
   "id": "ex-2-basic-task",
   "title": "Упражнение 1.9.2. Подпись пробы",
   "group": "ex-2",
   "variant": "basic"
  },
  {
   "file": "t1_09_2_medium.py",
   "page": "t1_09.html",
   "id": "ex-2-medium-task",
   "title": "Упражнение 1.9.2. Средняя оптическая плотность",
   "group": "ex-2",
   "variant": "medium"
  },
  {
   "file": "t1_09_2_advanced.py",
   "page": "t1_09.html",
   "id": "ex-2-advanced-task",
   "title": "Упражнение 1.9.2. Концентрация в трех единицах",
   "group": "ex-2",
   "variant": "advanced"
  },
  {
   "file": "t1_10_1_basic.py",
   "page": "t1_10.html",
   "id": "ex-1-basic-task",
   "title": "Упражнение 1.10.1. Длина и GC-состав",
   "group": "ex-1",
   "variant": "basic"
  },
  {
   "file": "t1_10_1_medium.py",
   "page": "t1_10.html",
   "id": "ex-1-medium-task",
   "title": "Упражнение 1.10.1. GC-перекос",
   "group": "ex-1",
   "variant": "medium"
  },
  {
   "file": "t1_10_1_advanced.py",
   "page": "t1_10.html",
   "id": "ex-1-advanced-task",
   "title": "Упражнение 1.10.1. GC-состав без N",
   "group": "ex-1",
   "variant": "advanced"
  }
 ],
 "stars": [
  {
   "file": "t1_04_star_basic.py",
   "page": "t1_04.html",
   "id": "ex-star-basic-task",
   "title": "Задача со звездочкой 1.4. Заражение культуры",
   "group": "ex-star",
   "variant": "basic"
  },
  {
   "file": "t1_04_star_medium.py",
   "page": "t1_04.html",
   "id": "ex-star-medium-task",
   "title": "Задача со звездочкой 1.4. Три стадии роста",
   "group": "ex-star",
   "variant": "medium"
  },
  {
   "file": "t1_04_star_advanced.py",
   "page": "t1_04.html",
   "id": "ex-star-advanced-task",
   "title": "Задача со звездочкой 1.4. Рост за 31 час",
   "group": "ex-star",
   "variant": "advanced"
  },
  {
   "file": "t1_05_star_basic.py",
   "page": "t1_05.html",
   "id": "ex-star-basic-task",
   "title": "Задача со звездочкой 1.5. Длина тандемного повтора",
   "group": "ex-star",
   "variant": "basic"
  },
  {
   "file": "t1_05_star_medium.py",
   "page": "t1_05.html",
   "id": "ex-star-medium-task",
   "title": "Задача со звездочкой 1.5. Сквозная нумерация",
   "group": "ex-star",
   "variant": "medium"
  },
  {
   "file": "t1_05_star_advanced.py",
   "page": "t1_05.html",
   "id": "ex-star-advanced-task",
   "title": "Задача со звездочкой 1.5. Номер с ведущими нулями",
   "group": "ex-star",
   "variant": "advanced"
  },
  {
   "file": "t1_06_star_basic.py",
   "page": "t1_06.html",
   "id": "ex-star-basic-task",
   "title": "Задача со звездочкой 1.6. Кодоны участка",
   "group": "ex-star",
   "variant": "basic"
  },
  {
   "file": "t1_06_star_medium.py",
   "page": "t1_06.html",
   "id": "ex-star-medium-task",
   "title": "Задача со звездочкой 1.6. Планшеты для партии",
   "group": "ex-star",
   "variant": "medium"
  },
  {
   "file": "t1_06_star_advanced.py",
   "page": "t1_06.html",
   "id": "ex-star-advanced-task",
   "title": "Задача со звездочкой 1.6. Шаг назад по кольцу",
   "group": "ex-star",
   "variant": "advanced"
  },
  {
   "file": "t1_07_star_basic.py",
   "page": "t1_07.html",
   "id": "ex-star-basic-task",
   "title": "Задача со звездочкой 1.7. Навеска в граммах и миллиграммах",
   "group": "ex-star",
   "variant": "basic"
  },
  {
   "file": "t1_07_star_medium.py",
   "page": "t1_07.html",
   "id": "ex-star-medium-task",
   "title": "Задача со звездочкой 1.7. Процент от номинала",
   "group": "ex-star",
   "variant": "medium"
  },
  {
   "file": "t1_07_star_advanced.py",
   "page": "t1_07.html",
   "id": "ex-star-advanced-task",
   "title": "Задача со звездочкой 1.7. Погрешность термометра",
   "group": "ex-star",
   "variant": "advanced"
  },
  {
   "file": "t1_08_star_basic.py",
   "page": "t1_08.html",
   "id": "ex-star-basic-task",
   "title": "Задача со звездочкой 1.8. Удачный прогон",
   "group": "ex-star",
   "variant": "basic"
  },
  {
   "file": "t1_08_star_medium.py",
   "page": "t1_08.html",
   "id": "ex-star-medium-task",
   "title": "Задача со звездочкой 1.8. GC-состав праймера",
   "group": "ex-star",
   "variant": "medium"
  },
  {
   "file": "t1_08_star_advanced.py",
   "page": "t1_08.html",
   "id": "ex-star-advanced-task",
   "title": "Задача со звездочкой 1.8. Половина вверх",
   "group": "ex-star",
   "variant": "advanced"
  },
  {
   "file": "t1_09_star_basic.py",
   "page": "t1_09.html",
   "id": "ex-star-basic-task",
   "title": "Задача со звездочкой 1.9. Координаты участка",
   "group": "ex-star",
   "variant": "basic"
  },
  {
   "file": "t1_09_star_medium.py",
   "page": "t1_09.html",
   "id": "ex-star-medium-task",
   "title": "Задача со звездочкой 1.9. Часы, минуты, секунды",
   "group": "ex-star",
   "variant": "medium"
  },
  {
   "file": "t1_09_star_advanced.py",
   "page": "t1_09.html",
   "id": "ex-star-advanced-task",
   "title": "Задача со звездочкой 1.9. Сколько длилась инкубация",
   "group": "ex-star",
   "variant": "advanced"
  },
  {
   "file": "t1_10_star_basic.py",
   "page": "t1_10.html",
   "id": "ex-star-basic-task",
   "title": "Задача со звездочкой 1.10. Запись FASTA",
   "group": "ex-star",
   "variant": "basic"
  },
  {
   "file": "t1_10_star_medium.py",
   "page": "t1_10.html",
   "id": "ex-star-medium-task",
   "title": "Задача со звездочкой 1.10. GC-состав двух последовательностей",
   "group": "ex-star",
   "variant": "medium"
  },
  {
   "file": "t1_10_star_advanced.py",
   "page": "t1_10.html",
   "id": "ex-star-advanced-task",
   "title": "Задача со звездочкой 1.10. Сборка из двух прочтений",
   "group": "ex-star",
   "variant": "advanced"
  }
 ],
 "counts": {
  "basic": 11,
  "medium": 11,
  "advanced": 11,
  "exercise": 11,
  "exercise_variants": 33
 }
};
