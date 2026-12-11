/* Сценарии к примерам 48 заданий. U, M, D обозначают три подписанные платформы, H — остановку, W — ожидание. */
window.FastaRailwayRoutes = [
  {"id": "01_1_basic", "n": 1, "star": false, "level": "basic", "title": "Записи и буквы", "href": "t9_01.html#ex-1-basic-task", "ends": ["Заголовки", "Счётчик букв", "Служебные"],
    "good": [
      {"to": "M", "alt": false, "fault": false, "id": "a", "cars": ["ACGT"], "note": "Первый заголовок открывает запись a. В вагоне четыре буквы."},
      {"to": "M", "alt": false, "fault": false, "id": "b", "cars": ["GG"], "note": "Вторая запись везёт две буквы. На табло две записи и шесть букв."}
    ],
    "bad": [
      {"to": "M", "alt": false, "fault": true, "id": "a", "cars": ["ACGT", "↵"], "note": "К четырём буквам прицепили лишний вагон — перевод строки."},
      {"to": "M", "alt": false, "fault": true, "id": "b", "cars": ["GG", "↵"], "note": "Лишний перевод строки попал в счётчик ещё раз. Получилось восемь вместо шести."}
    ]
  },
  {"id": "01_1_medium", "n": 1, "star": false, "level": "medium", "title": "Самая длинная запись", "href": "t9_01.html#ex-1-medium-task", "ends": ["Кандидаты", "Самая длинная", "Отстой"],
    "good": [
      {"to": "U", "alt": false, "fault": false, "id": "a", "cars": ["ACGT"], "note": "Первый кандидат везёт четыре буквы."},
      {"to": "M", "alt": false, "fault": false, "id": "b", "cars": ["GGG", "CC"], "note": "У b два вагона общей длиной пять. В конце файла она обгоняет a."}
    ],
    "bad": [
      {"to": "M", "alt": false, "fault": false, "id": "a", "cars": ["ACGT"], "note": "Длина первого кандидата зафиксирована при встрече следующего заголовка."},
      {"to": "W", "alt": false, "fault": true, "id": "b", "cars": ["GGG", "CC"], "note": "Следующего заголовка уже нет. Последняя запись так и не попала на сравнение."}
    ]
  },
  {"id": "01_1_advanced", "n": 1, "star": false, "level": "advanced", "title": "Длины записей", "href": "t9_01.html#ex-1-advanced-task", "ends": ["Описание", "Длины", "Пустые строки"],
    "good": [
      {"to": "M", "alt": false, "fault": false, "id": "s1", "cars": ["ACG", "TT"], "note": "На табличке s1 оставляем первое слово заголовка. Суммарная длина равна пяти."},
      {"to": "M", "alt": false, "fault": false, "id": "s2", "cars": ["GGCC"], "note": "В таблицу прибывает вторая запись длиной четыре."}
    ],
    "bad": [
      {"to": "M", "alt": false, "fault": true, "id": "s1 human", "cars": ["ACG", "TT"], "note": "К идентификатору прикрепилось и описание human. Именно так запись попадает в вывод."},
      {"to": "M", "alt": false, "fault": false, "id": "s2", "cars": ["GGCC"], "note": "В таблицу прибывает вторая запись длиной четыре."}
    ]
  },
  {"id": "01_star_basic", "n": 1, "star": true, "level": "basic", "title": "Номера строк заголовков", "href": "t9_01.html#ex-star-basic-task", "ends": ["Заголовки", "Номера строк", "Последовательности"],
    "good": [
      {"to": "M", "alt": false, "fault": false, "id": "a", "cars": ["1"], "note": "Заголовок a стоит в первой строке файла."},
      {"to": "M", "alt": false, "fault": false, "id": "b", "cars": ["4"], "note": "Две строки последовательности занимают позиции 2 и 3. Заголовок b стоит в строке 4."}
    ],
    "bad": [
      {"to": "M", "alt": false, "fault": true, "id": "a", "cars": ["0"], "note": "Счётчик начал работу с нуля. На первой накладной стоит 0."},
      {"to": "M", "alt": false, "fault": true, "id": "b", "cars": ["3"], "note": "У второго заголовка из-за того же смещения получился номер 3."}
    ]
  },
  {"id": "01_star_medium", "n": 1, "star": true, "level": "medium", "title": "Повторы идентификаторов", "href": "t9_01.html#ex-star-medium-task", "ends": ["Встречен впервые", "Повторы", "Дубли отметок"],
    "good": [
      {"to": "U", "alt": false, "fault": false, "id": "a", "cars": ["AC"], "note": "Идентификатор a отмечен при первом проходе."},
      {"to": "U", "alt": false, "fault": false, "id": "b", "cars": ["GT"], "note": "Идентификатор b тоже встретился впервые."},
      {"to": "M", "alt": false, "fault": false, "id": "a", "cars": ["TT"], "note": "Второй поезд a даёт одну запись в списке повторов."}
    ],
    "bad": [
      {"to": "U", "alt": false, "fault": false, "id": "a", "cars": ["AC"], "note": "Идентификатор a отмечен при первом проходе."},
      {"to": "U", "alt": false, "fault": false, "id": "b", "cars": ["GT"], "note": "Идентификатор b тоже встретился впервые."},
      {"to": "M", "alt": false, "fault": true, "id": "a", "cars": ["a", "a"], "note": "В ведомость отправились оба появления a. Одна повторяющаяся метка напечатана дважды."}
    ]
  },
  {"id": "01_star_advanced", "n": 1, "star": true, "level": "advanced", "title": "Общие записи двух файлов", "href": "t9_01.html#ex-star-advanced-task", "ends": ["Второй файл", "Общие записи", "Только в одном"],
    "good": [
      {"to": "U", "alt": true, "fault": false, "id": "two.fasta", "cars": ["c", "a"], "note": "Из второго депо поступает список идентификаторов c и a для сверки."},
      {"to": "M", "alt": false, "fault": false, "id": "a", "cars": ["A"], "note": "Первая общая запись по порядку первого файла — a."},
      {"to": "D", "alt": false, "fault": false, "id": "b", "cars": ["C"], "note": "В другом файле идентификатора b нет."},
      {"to": "M", "alt": false, "fault": false, "id": "c", "cars": ["G"], "note": "Следом за a в выходной список приходит c."}
    ],
    "bad": [
      {"to": "M", "alt": true, "fault": true, "id": "c", "cars": ["T"], "note": "Составы выпущены по расписанию второго файла, где первым идёт c."},
      {"to": "M", "alt": true, "fault": true, "id": "a", "cars": ["A"], "note": "Оба идентификатора общие, но их порядок на табло перевёрнут."}
    ]
  },
  {"id": "02_1_basic", "n": 2, "star": false, "level": "basic", "title": "Идентификаторы в файл", "href": "t9_02.html#ex-1-basic-task", "ends": ["Склад", "ids.txt", "Журнал"],
    "good": [
      {"to": "M", "alt": false, "fault": false, "id": "a", "cars": ["ACGT"], "note": "Первая строка ids.txt получает идентификатор a."},
      {"to": "M", "alt": false, "fault": false, "id": "b", "cars": ["GG"], "note": "Перевод строки отделяет b от a. В файле две строки."}
    ],
    "bad": [
      {"to": "M", "alt": false, "fault": false, "id": "a", "cars": ["ACGT"], "note": "Первая метка записана без перевода строки."},
      {"to": "M", "alt": false, "fault": true, "id": "b", "cars": ["GG"], "note": "Вторая метка сцепилась с первой. В файле появилась одна строка ab."}
    ]
  },
  {"id": "02_1_medium", "n": 2, "star": false, "level": "medium", "title": "Таблица длин", "href": "t9_02.html#ex-1-medium-task", "ends": ["Ожидание", "lengths.tsv", "Служебный путь"],
    "good": [
      {"to": "M", "alt": false, "fault": false, "id": "поля", "cars": ["id", "length"], "note": "Впереди состава идёт строка заголовка таблицы."},
      {"to": "M", "alt": false, "fault": false, "id": "a", "cars": ["4"], "note": "Запись a везёт длину 4."},
      {"to": "M", "alt": false, "fault": false, "id": "b", "cars": ["5"], "note": "Две строки записи b вместе дают длину 5."}
    ],
    "bad": [
      {"to": "W", "alt": false, "fault": true, "id": "поля", "cars": ["id", "length"], "note": "Заголовок таблицы остался в депо."},
      {"to": "M", "alt": false, "fault": false, "id": "a", "cars": ["4"], "note": "Запись a везёт длину 4."},
      {"to": "M", "alt": false, "fault": false, "id": "b", "cars": ["5"], "note": "Две строки записи b вместе дают длину 5."}
    ]
  },
  {"id": "02_1_advanced", "n": 2, "star": false, "level": "advanced", "title": "Чистый файл и журнал", "href": "t9_02.html#ex-1-advanced-task", "ends": ["run.log", "clean.fasta", "Перезапись"],
    "good": [
      {"to": "M", "alt": false, "fault": false, "id": "s1", "cars": ["ACG", "TT"], "note": "Описание отсоединено, буквы подняты в верхний регистр. В файл идёт ACGTT."},
      {"to": "M", "alt": false, "fault": false, "id": "s2", "cars": ["GGCC"], "note": "Вторая запись тоже выгружена в чистый файл."},
      {"to": "U", "alt": false, "fault": false, "id": "журнал", "cars": ["old", "raw"], "note": "Запись о raw.fasta пристыкована за прежней строкой old.fasta."}
    ],
    "bad": [
      {"to": "M", "alt": false, "fault": false, "id": "s1", "cars": ["ACG", "TT"], "note": "Описание отсоединено, буквы подняты в верхний регистр. В файл идёт ACGTT."},
      {"to": "M", "alt": false, "fault": false, "id": "s2", "cars": ["GGCC"], "note": "Вторая запись тоже выгружена в чистый файл."},
      {"to": "D", "alt": false, "fault": true, "id": "журнал", "cars": ["raw"], "note": "Журнал открыт заново на запись. Прежняя строка old.fasta исчезла."}
    ]
  },
  {"id": "02_star_basic", "n": 2, "star": true, "level": "basic", "title": "Заголовки в обратном порядке", "href": "t9_02.html#ex-star-basic-task", "ends": ["Маневровый парк", "headers.txt", "Запасной путь"],
    "good": [
      {"to": "M", "alt": false, "fault": false, "id": "c", "cars": [">c"], "note": "Последний прибывший заголовок выходит первым."},
      {"to": "M", "alt": false, "fault": false, "id": "b", "cars": [">b"], "note": "Средний заголовок занимает вторую строку."},
      {"to": "M", "alt": false, "fault": false, "id": "a", "cars": [">a"], "note": "Первый заголовок завершает файл."}
    ],
    "bad": [
      {"to": "M", "alt": false, "fault": true, "id": "a", "cars": [">a"], "note": "Выпуск начался с a по прямой очереди."},
      {"to": "M", "alt": false, "fault": false, "id": "b", "cars": [">b"], "note": "Средний заголовок занимает вторую строку."},
      {"to": "M", "alt": false, "fault": true, "id": "c", "cars": [">c"], "note": "c оказался в конце. Разворота порядка не произошло."}
    ]
  },
  {"id": "02_star_medium", "n": 2, "star": true, "level": "medium", "title": "Короткие и длинные", "href": "t9_02.html#ex-star-medium-task", "ends": ["long.fasta", "short.fasta", "Учёт"],
    "good": [
      {"to": "M", "alt": false, "fault": false, "id": "a", "cars": ["ACGT"], "note": "Короткая запись a идёт в short.fasta."},
      {"to": "U", "alt": false, "fault": false, "id": "b", "cars": ["ACGTACGTACGT"], "note": "Длинная запись b уходит в long.fasta. На каждом пути по одной записи."}
    ],
    "bad": [
      {"to": "U", "alt": false, "fault": true, "id": "a", "cars": ["ACGT"], "note": "Ветка для длинных записей открылась слишком рано. В неё попала короткая a."},
      {"to": "U", "alt": false, "fault": false, "id": "b", "cars": ["ACGTACGTACGT"], "note": "Обе записи оказались в long.fasta. Короткий путь пуст."}
    ]
  },
  {"id": "02_star_advanced", "n": 2, "star": true, "level": "advanced", "title": "Дописать без повторов", "href": "t9_02.html#ex-star-advanced-task", "ends": ["Уже есть", "ids.txt", "Резерв"],
    "good": [
      {"to": "U", "alt": false, "fault": false, "id": "a", "cars": ["A"], "note": "Идентификатор a уже в файле. Вторую копию не записываем."},
      {"to": "M", "alt": false, "fault": false, "id": "b", "cars": ["b"], "note": "Старая строка не заканчивалась переводом строки. Сначала отделяем её, затем пишем b."},
      {"to": "M", "alt": false, "fault": false, "id": "c", "cars": ["c"], "note": "Следующей отдельной строкой добавляем c. Новых идентификаторов два."}
    ],
    "bad": [
      {"to": "U", "alt": false, "fault": false, "id": "a", "cars": ["A"], "note": "Идентификатор a уже в файле. Вторую копию не записываем."},
      {"to": "M", "alt": false, "fault": true, "id": "b", "cars": ["ab"], "note": "Перевод строки после старого a пропущен. В файл попало ab."},
      {"to": "M", "alt": false, "fault": false, "id": "c", "cars": ["c"], "note": "Следующей отдельной строкой добавляем c. Новых идентификаторов два."}
    ]
  },
  {"id": "03_1_basic", "n": 3, "star": false, "level": "basic", "title": "Сумма длин", "href": "t9_03.html#ex-1-basic-task", "ends": ["Заголовок", "Сумма длин", "Пропуск"],
    "good": [
      {"to": "M", "alt": false, "fault": false, "id": "seq1", "cars": ["17"], "note": "Первый груз добавляет к счётчику 17."},
      {"to": "M", "alt": false, "fault": false, "id": "seq2", "cars": ["13"], "note": "Второй добавляет 13. Сумма равна 30."}
    ],
    "bad": [
      {"to": "M", "alt": false, "fault": true, "id": "seq1", "cars": ["2"], "note": "У строки «17» сосчитали символы. Взято 2 вместо числа 17."},
      {"to": "M", "alt": false, "fault": true, "id": "seq2", "cars": ["2"], "note": "Ещё две цифры дают итог 4 вместо 30."}
    ]
  },
  {"id": "03_1_medium", "n": 3, "star": false, "level": "medium", "title": "Отчет о GC-составе", "href": "t9_03.html#ex-1-medium-task", "ends": ["Входные записи", "report.tsv", "Контроль"],
    "good": [
      {"to": "M", "alt": false, "fault": false, "id": "поля", "cars": ["id", "length", "gc"], "note": "Первая строка задаёт три столбца."},
      {"to": "M", "alt": false, "fault": false, "id": "a", "cars": ["ACGG"], "note": "У записи a три буквы G или C из четырёх. В отчёт идёт 0.75."},
      {"to": "M", "alt": false, "fault": false, "id": "b", "cars": ["AT"], "note": "У b таких букв нет. Доля равна 0.0."}
    ],
    "bad": [
      {"to": "W", "alt": false, "fault": true, "id": "поля", "cars": ["id", "length", "gc"], "note": "Названия столбцов не отправлены в файл."},
      {"to": "M", "alt": false, "fault": false, "id": "a", "cars": ["ACGG"], "note": "У записи a три буквы G или C из четырёх. В отчёт идёт 0.75."},
      {"to": "M", "alt": false, "fault": false, "id": "b", "cars": ["AT"], "note": "У b таких букв нет. Доля равна 0.0."}
    ]
  },
  {"id": "03_1_advanced", "n": 3, "star": false, "level": "advanced", "title": "Длинные гены из CSV", "href": "t9_03.html#ex-1-advanced-task", "ends": ["Длинные гены", "Чтение CSV", "Ниже порога"],
    "good": [
      {"to": "D", "alt": false, "fault": false, "id": "seq1", "cars": ["21"], "note": "Длина 21 ниже порога 100. Первая строка уходит на боковой путь."},
      {"to": "U", "alt": false, "fault": false, "id": "seq2", "cars": ["335"], "note": "Длина 335 проходит порог. Поле «GAPDH, human» целиком едет в отчёт."}
    ],
    "bad": [
      {"to": "D", "alt": false, "fault": false, "id": "seq1", "cars": ["21"], "note": "Длина 21 ниже порога 100. Первая строка уходит на боковой путь."},
      {"to": "U", "alt": false, "fault": true, "id": "seq2", "cars": ["\"GAPDH"], "note": "Разрез по внутренней запятой повредил описание. В отчёт дошёл только первый фрагмент."}
    ]
  },
  {"id": "03_star_basic", "n": 3, "star": true, "level": "basic", "title": "Столбец по имени", "href": "t9_03.html#ex-star-basic-task", "ends": ["Заголовок", "Выбранный столбец", "Другие поля"],
    "good": [
      {"to": "U", "alt": false, "fault": false, "id": "поля", "cars": ["species"], "note": "Служебная строка указывает, где находится нужный столбец."},
      {"to": "M", "alt": false, "fault": false, "id": "s1", "cars": ["Homo sapiens, human"], "note": "Запятая в кавычках остаётся частью первого значения."},
      {"to": "M", "alt": false, "fault": false, "id": "s2", "cars": ["Mus musculus"], "note": "Вторым напечатано значение из строки s2."}
    ],
    "bad": [
      {"to": "M", "alt": false, "fault": true, "id": "поля", "cars": ["species"], "note": "Название столбца уехало на тот же выход, что и настоящие значения."},
      {"to": "M", "alt": false, "fault": false, "id": "s1", "cars": ["Homo sapiens, human"], "note": "Запятая в кавычках остаётся частью первого значения."},
      {"to": "M", "alt": false, "fault": false, "id": "s2", "cars": ["Mus musculus"], "note": "Вторым напечатано значение из строки s2."}
    ]
  },
  {"id": "03_star_medium", "n": 3, "star": true, "level": "medium", "title": "Средняя длина по видам", "href": "t9_03.html#ex-star-medium-task", "ends": ["Группировка", "average.tsv", "Отстой"],
    "good": [
      {"to": "U", "alt": false, "fault": false, "id": "группа", "cars": ["10", "15"], "note": "К одной группе Homo sapiens относятся длины 10 и 15."},
      {"to": "M", "alt": false, "fault": false, "id": "человек", "cars": ["12.5"], "note": "Делим 25 на 2. В отчёт отправляется 12.5."},
      {"to": "M", "alt": false, "fault": false, "id": "мышь", "cars": ["7.0"], "note": "У Mus musculus одна запись. Её средняя длина равна 7.0."}
    ],
    "bad": [
      {"to": "U", "alt": false, "fault": false, "id": "группа", "cars": ["10", "15"], "note": "К одной группе Homo sapiens относятся длины 10 и 15."},
      {"to": "M", "alt": false, "fault": true, "id": "человек", "cars": ["12"], "note": "Целочисленное деление отбросило половину."},
      {"to": "M", "alt": false, "fault": true, "id": "мышь", "cars": ["7"], "note": "Вместо дробного формата в таблицу записано целое 7."}
    ]
  },
  {"id": "03_star_advanced", "n": 3, "star": true, "level": "advanced", "title": "Объединение двух таблиц", "href": "t9_03.html#ex-star-advanced-task", "ends": ["Вторая таблица", "merged.tsv", "Без пары"],
    "good": [
      {"to": "U", "alt": true, "fault": false, "id": "gc.tsv", "cars": ["c", "a"], "note": "На соседний путь пришли значения GC для c и a."},
      {"to": "M", "alt": false, "fault": false, "id": "a", "cars": ["10", "0.25"], "note": "Длина a встретилась со своим значением GC."},
      {"to": "D", "alt": false, "fault": false, "id": "b", "cars": ["20"], "note": "У b пары нет. Счётчик пропусков увеличивается до одного."},
      {"to": "M", "alt": false, "fault": false, "id": "c", "cars": ["30", "0.5"], "note": "Последняя строка успешно соединена по идентификатору c."}
    ],
    "bad": [
      {"to": "D", "alt": false, "fault": true, "id": "id", "cars": ["length"], "note": "Строку заголовка ошибочно зарегистрировали как запись без пары."},
      {"to": "U", "alt": true, "fault": false, "id": "gc.tsv", "cars": ["c", "a"], "note": "На соседний путь пришли значения GC для c и a."},
      {"to": "M", "alt": false, "fault": false, "id": "a", "cars": ["10", "0.25"], "note": "Длина a встретилась со своим значением GC."},
      {"to": "D", "alt": false, "fault": false, "id": "b", "cars": ["20"], "note": "У b действительно нет пары. Вместе с лишней отметкой счётчик показывает 2."},
      {"to": "M", "alt": false, "fault": false, "id": "c", "cars": ["30", "0.5"], "note": "Последняя строка успешно соединена по идентификатору c."}
    ]
  },
  {"id": "04_1_basic", "n": 4, "star": false, "level": "basic", "title": "Файл может не найтись", "href": "t9_04.html#ex-1-basic-task", "ends": ["Сигнал ошибки", "Результат", "Резерв"],
    "good": [
      {"to": "H", "alt": false, "fault": false, "id": "read.fasta", "cars": [], "note": "Состав не прибыл. В сообщении об отсутствии указано точное имя read.fasta."}
    ],
    "bad": [
      {"to": "H", "alt": false, "fault": true, "id": "без имени", "cars": [], "note": "Файл действительно отсутствует, но его имя потерялось из сообщения."}
    ]
  },
  {"id": "04_1_medium", "n": 4, "star": false, "level": "medium", "title": "Длины с ошибками", "href": "t9_04.html#ex-1-medium-task", "ends": ["Заголовок", "Сумма", "Ошибка числа"],
    "good": [
      {"to": "U", "alt": false, "fault": false, "id": "поля", "cars": ["id", "length"], "note": "Заголовок пропускается до преобразования чисел."},
      {"to": "M", "alt": false, "fault": false, "id": "a", "cars": ["17"], "note": "Первое целое значение добавляет 17."},
      {"to": "D", "alt": false, "fault": false, "id": "b", "cars": ["17a"], "note": "Строка 17a не преобразуется в целое. Учтена одна ошибка."},
      {"to": "M", "alt": false, "fault": false, "id": "c", "cars": ["13"], "note": "После ошибки станция всё равно принимает 13. Получилась сумма 30."}
    ],
    "bad": [
      {"to": "D", "alt": false, "fault": true, "id": "поля", "cars": ["length"], "note": "Заголовок попытались преобразовать в число и засчитали лишнюю ошибку."},
      {"to": "M", "alt": false, "fault": false, "id": "a", "cars": ["17"], "note": "Первое целое значение добавляет 17."},
      {"to": "D", "alt": false, "fault": false, "id": "b", "cars": ["17a"], "note": "Строка 17a не преобразуется в целое. Учтена одна ошибка."},
      {"to": "M", "alt": false, "fault": false, "id": "c", "cars": ["13"], "note": "После ошибки станция всё равно принимает 13. Получилась сумма 30."}
    ]
  },
  {"id": "04_1_advanced", "n": 4, "star": false, "level": "advanced", "title": "Несколько таблиц", "href": "t9_04.html#ex-1-advanced-task", "ends": ["Принятые файлы", "Итог", "Нет файла"],
    "good": [
      {"to": "U", "alt": false, "fault": false, "id": "a.tsv", "cars": ["10", "x", "5"], "note": "Два числа дают 15. Значение x отмечено как одна ошибка."},
      {"to": "D", "alt": false, "fault": false, "id": "b.tsv", "cars": [], "note": "Таблица не прибыла. Записываем её имя и двигаемся дальше."},
      {"to": "M", "alt": true, "fault": false, "id": "c.tsv", "cars": ["20"], "note": "Из следующей таблицы добавлено 20. Общая сумма равна 35."}
    ],
    "bad": [
      {"to": "U", "alt": false, "fault": false, "id": "a.tsv", "cars": ["10", "x", "5"], "note": "Два числа дают 15. Значение x отмечено как одна ошибка."},
      {"to": "D", "alt": false, "fault": true, "id": "b.tsv", "cars": [], "note": "Обработчик снаружи цикла прервал рейс на пропавшем файле."},
      {"to": "W", "alt": false, "fault": true, "id": "c.tsv", "cars": ["20"], "note": "Таблица c.tsv осталась перед семафором. Итог остановился на 15."}
    ]
  },
  {"id": "04_star_basic", "n": 4, "star": true, "level": "basic", "title": "Числа среди слов", "href": "t9_04.html#ex-star-basic-task", "ends": ["Проверка", "Сумма", "Ошибки"],
    "good": [
      {"to": "M", "alt": false, "fault": false, "id": "12", "cars": ["12"], "note": "Первое целое проходит на суммирование."},
      {"to": "D", "alt": false, "fault": false, "id": "abc", "cars": ["abc"], "note": "Слово не является целым числом."},
      {"to": "M", "alt": false, "fault": false, "id": "−3", "cars": ["-3"], "note": "Минус — часть целого числа. Сумма уменьшается до 9."},
      {"to": "D", "alt": false, "fault": false, "id": "4.5", "cars": ["4.5"], "note": "Дробная запись не подходит. Всего две ошибки."}
    ],
    "bad": [
      {"to": "M", "alt": false, "fault": false, "id": "12", "cars": ["12"], "note": "Первое целое проходит на суммирование."},
      {"to": "D", "alt": false, "fault": false, "id": "abc", "cars": ["abc"], "note": "Слово не является целым числом."},
      {"to": "D", "alt": false, "fault": true, "id": "−3", "cars": ["-3"], "note": "Проверка только на цифры отправила отрицательное число в брак."},
      {"to": "D", "alt": false, "fault": false, "id": "4.5", "cars": ["4.5"], "note": "Дробь тоже попала на боковой путь. Теперь в ошибках три элемента вместо двух."}
    ]
  },
  {"id": "04_star_medium", "n": 4, "star": true, "level": "medium", "title": "Запасной файл", "href": "t9_04.html#ex-star-medium-task", "ends": ["Основной файл", "Прочитано", "Резерв"],
    "good": [
      {"to": "H", "alt": false, "fault": false, "id": "new.fasta", "cars": [], "note": "На основном пути файла new.fasta нет. Диспетчер запрашивает резерв."},
      {"to": "M", "alt": true, "fault": false, "id": "old.fasta", "cars": ["a", "b"], "note": "С запасной ветки прибыл old.fasta с двумя записями. Его имя попало в результат."}
    ],
    "bad": [
      {"to": "H", "alt": false, "fault": true, "id": "new.fasta", "cars": [], "note": "После первой неудачи объявлено, что файлов нет."},
      {"to": "W", "alt": true, "fault": true, "id": "old.fasta", "cars": ["a", "b"], "note": "Запасной файл существует, но его состав так и не выпустили."}
    ]
  },
  {"id": "04_star_advanced", "n": 4, "star": true, "level": "advanced", "title": "Дроби с ошибками", "href": "t9_04.html#ex-star-advanced-task", "ends": ["Нулевой делитель", "Частное", "Не число"],
    "good": [
      {"to": "M", "alt": false, "fault": false, "id": "7/2", "cars": ["7", "2"], "note": "Целочисленное частное равно 3."},
      {"to": "U", "alt": false, "fault": false, "id": "5/0", "cars": ["5", "0"], "note": "Делитель равен нулю. Срабатывает отдельная ветка."},
      {"to": "D", "alt": false, "fault": false, "id": "x/3", "cars": ["x", "3"], "note": "Буква x не преобразуется в число."},
      {"to": "D", "alt": false, "fault": false, "id": "1/2/3", "cars": ["1", "2", "3"], "note": "Полей оказалось больше двух. Отмечаем ошибку формата."}
    ],
    "bad": [
      {"to": "M", "alt": false, "fault": true, "id": "7/2", "cars": ["3.5"], "note": "Обычное деление доставило 3.5 вместо целого 3."},
      {"to": "U", "alt": false, "fault": false, "id": "5/0", "cars": ["5", "0"], "note": "Делитель равен нулю. Срабатывает отдельная ветка."},
      {"to": "D", "alt": false, "fault": false, "id": "x/3", "cars": ["x", "3"], "note": "Буква x не преобразуется в число."},
      {"to": "D", "alt": false, "fault": false, "id": "1/2/3", "cars": ["1", "2", "3"], "note": "Полей оказалось больше двух. Отмечаем ошибку формата."}
    ]
  },
  {"id": "05_1_basic", "n": 5, "star": false, "level": "basic", "title": "Проверка заголовков", "href": "t9_05.html#ex-1-basic-task", "ends": ["Проверка", "Идентификаторы", "Ошибка FASTA"],
    "good": [
      {"to": "M", "alt": false, "fault": false, "id": "seq1", "cars": [">seq1 human"], "note": "Табличка поезда получила только идентификатор seq1."},
      {"to": "D", "alt": false, "fault": false, "id": "ATGC", "cars": ["ATGC"], "note": "Без начального > строка отправляется на путь ошибок."},
      {"to": "M", "alt": false, "fault": false, "id": "seq2", "cars": [">seq2"], "note": "После обработки ошибки станция принимает следующий заголовок."}
    ],
    "bad": [
      {"to": "M", "alt": false, "fault": true, "id": "seq1 human", "cars": [">seq1 human"], "note": "К выходному идентификатору прикрепилось лишнее описание human."},
      {"to": "D", "alt": false, "fault": false, "id": "ATGC", "cars": ["ATGC"], "note": "Без начального > строка отправляется на путь ошибок."},
      {"to": "M", "alt": false, "fault": false, "id": "seq2", "cars": [">seq2"], "note": "После обработки ошибки станция принимает следующий заголовок."}
    ]
  },
  {"id": "05_1_medium", "n": 5, "star": false, "level": "medium", "title": "Проверка последовательностей", "href": "t9_05.html#ex-1-medium-task", "ends": ["Контроль", "Проверено", "Ошибка FASTA"],
    "good": [
      {"to": "M", "alt": false, "fault": false, "id": "seq1", "cars": ["ACGT"], "note": "Все четыре буквы допустимы."},
      {"to": "D", "alt": false, "fault": false, "id": "seq2", "cars": ["ACNT"], "note": "Инспектор обнаружил N. Ведомость называет недопустимую букву."},
      {"to": "D", "alt": false, "fault": false, "id": "seq3", "cars": [], "note": "У третьего локомотива нет вагонов. Это ошибка пустой последовательности."}
    ],
    "bad": [
      {"to": "M", "alt": false, "fault": false, "id": "seq1", "cars": ["ACGT"], "note": "Все четыре буквы допустимы."},
      {"to": "D", "alt": false, "fault": false, "id": "seq2", "cars": ["ACNT"], "note": "Инспектор обнаружил N. Ведомость называет недопустимую букву."},
      {"to": "M", "alt": false, "fault": true, "id": "seq3", "cars": [], "note": "Пустую последовательность ошибочно пропустили как корректную."}
    ]
  },
  {"id": "05_1_advanced", "n": 5, "star": false, "level": "advanced", "title": "Чтение FASTA с проверкой", "href": "t9_05.html#ex-1-advanced-task", "ends": ["Заголовки", "Обработано", "Ошибка FASTA"],
    "good": [
      {"to": "H", "alt": false, "fault": false, "id": "строка 2", "cars": ["ACGT"], "note": "После пустой строки пришёл вагон без заголовка. FastaError указывает строку 2."}
    ],
    "bad": [
      {"to": "H", "alt": false, "fault": true, "id": "строка 1", "cars": ["ACGT"], "note": "Ошибка найдена, но нумерация с нуля указывает на предыдущую строку."}
    ]
  },
  {"id": "05_star_basic", "n": 5, "star": true, "level": "basic", "title": "Проверка кодонов", "href": "t9_05.html#ex-star-basic-task", "ends": ["Чужая буква", "Верные кодоны", "Длина"],
    "good": [
      {"to": "M", "alt": false, "fault": false, "id": "ATG", "cars": ["ATG"], "note": "Три допустимые буквы проходят проверку."},
      {"to": "U", "alt": false, "fault": false, "id": "AXG", "cars": ["AXG"], "note": "Инспектор называет неверную букву X."},
      {"to": "D", "alt": false, "fault": false, "id": "ATGC", "cars": ["ATGC"], "note": "Во второй ошибке причина другая — длина последовательности равна четырём."}
    ],
    "bad": [
      {"to": "M", "alt": false, "fault": false, "id": "ATG", "cars": ["ATG"], "note": "Три допустимые буквы проходят проверку."},
      {"to": "H", "alt": false, "fault": true, "id": "AXG", "cars": ["AXG"], "note": "Обе ветки ошибок заменили одним сообщением «неверный кодон»."},
      {"to": "H", "alt": false, "fault": true, "id": "ATGC", "cars": ["ATGC"], "note": "Причина ошибки длины тоже потерялась."}
    ]
  },
  {"id": "05_star_medium", "n": 5, "star": true, "level": "medium", "title": "GC-состав с проверкой", "href": "t9_05.html#ex-star-medium-task", "ends": ["Контроль", "Доля GC", "Пустые"],
    "good": [
      {"to": "M", "alt": false, "fault": false, "id": "a", "cars": ["ACGG"], "note": "Три буквы G или C из четырёх дают долю 0.75."},
      {"to": "D", "alt": false, "fault": false, "id": "b", "cars": [], "note": "Груз отсутствует. Вместо вычисления доли сообщаем о пустой последовательности."}
    ],
    "bad": [
      {"to": "M", "alt": false, "fault": false, "id": "a", "cars": ["ACGG"], "note": "Три буквы G или C из четырёх дают долю 0.75."},
      {"to": "M", "alt": false, "fault": true, "id": "b", "cars": ["0.0"], "note": "Для пустой записи отправлен ноль. Вычислить долю без букв нельзя."}
    ]
  },
  {"id": "05_star_advanced", "n": 5, "star": true, "level": "advanced", "title": "Первая ошибка в файле", "href": "t9_05.html#ex-star-advanced-task", "ends": ["Принято", "Инспекция", "Ошибка формата"],
    "good": [
      {"to": "M", "alt": false, "fault": false, "id": "a", "cars": ["ACGT"], "note": "Первая запись прошла ворота исправной."},
      {"to": "H", "alt": false, "fault": false, "id": "строка 3", "cars": [">"], "note": "В третьей строке после > нет идентификатора. Это первая ошибка файла."}
    ],
    "bad": [
      {"to": "M", "alt": false, "fault": false, "id": "a", "cars": ["ACGT"], "note": "Первая запись прошла ворота исправной."},
      {"to": "H", "alt": false, "fault": true, "id": "строка 2", "cars": [">"], "note": "Из-за смещения счётчика инцидент приписан второй строке."}
    ]
  },
  {"id": "06_1_basic", "n": 6, "star": false, "level": "basic", "title": "Журнал подсчета", "href": "t9_06.html#ex-1-basic-task", "ends": ["run.log", "Подсчёт", "Фильтр"],
    "good": [
      {"to": "M", "alt": false, "fault": false, "id": "a", "cars": ["AC"], "note": "Первая запись учтена."},
      {"to": "M", "alt": false, "fault": false, "id": "b", "cars": ["GT"], "note": "Вторая запись довела счётчик до двух."},
      {"to": "U", "alt": false, "fault": false, "id": "INFO", "cars": ["2"], "note": "Сообщение о двух прочитанных записях доставлено в run.log."}
    ],
    "bad": [
      {"to": "M", "alt": false, "fault": false, "id": "a", "cars": ["AC"], "note": "Первая запись учтена."},
      {"to": "M", "alt": false, "fault": false, "id": "b", "cars": ["GT"], "note": "Вторая запись довела счётчик до двух."},
      {"to": "D", "alt": false, "fault": true, "id": "INFO", "cars": ["2"], "note": "Порог WARNING задержал сообщение INFO. Журнал остался пустым при верном числе на экране."}
    ]
  },
  {"id": "06_1_medium", "n": 6, "star": false, "level": "medium", "title": "Предупреждения о пустых записях", "href": "t9_06.html#ex-1-medium-task", "ends": ["Журнал", "Непустые", "Пустые"],
    "good": [
      {"to": "M", "alt": false, "fault": false, "id": "a", "cars": ["AC"], "note": "Первая запись непустая."},
      {"to": "D", "alt": false, "fault": false, "id": "b", "cars": [], "note": "Пустой состав даёт запись WARNING в журнале."},
      {"to": "M", "alt": false, "fault": false, "id": "c", "cars": ["G", "T"], "note": "Два вагона принадлежат одной записи c. Непустых записей теперь две."},
      {"to": "U", "alt": false, "fault": false, "id": "INFO", "cars": ["3", "1"], "note": "Журнал фиксирует три записи и одну пустую."}
    ],
    "bad": [
      {"to": "M", "alt": false, "fault": false, "id": "a", "cars": ["AC"], "note": "Первая запись непустая."},
      {"to": "D", "alt": false, "fault": true, "id": "b", "cars": [], "note": "Пустая запись обнаружена, но получила уровень INFO вместо WARNING."},
      {"to": "M", "alt": false, "fault": false, "id": "c", "cars": ["G", "T"], "note": "Два вагона принадлежат одной записи c. Непустых записей теперь две."},
      {"to": "U", "alt": false, "fault": false, "id": "INFO", "cars": ["3", "1"], "note": "Журнал фиксирует три записи и одну пустую."}
    ]
  },
  {"id": "06_1_advanced", "n": 6, "star": false, "level": "advanced", "title": "Порог журнала", "href": "t9_06.html#ex-1-advanced-task", "ends": ["run.log", "Подсчёт", "Ниже порога"],
    "good": [
      {"to": "D", "alt": false, "fault": false, "id": "DEBUG", "cars": ["a", "b", "c"], "note": "Диагностические сообщения не проходят заданный порог."},
      {"to": "U", "alt": false, "fault": false, "id": "WARNING", "cars": ["b"], "note": "Запись b содержит N. Предупреждение видно в журнале."},
      {"to": "U", "alt": false, "fault": false, "id": "ERROR", "cars": ["c"], "note": "Пустая запись c порождает сообщение ERROR."},
      {"to": "D", "alt": false, "fault": false, "id": "INFO", "cars": ["3"], "note": "Общий счётчик равен трём. Сообщение уровня INFO остаётся ниже порога."}
    ],
    "bad": [
      {"to": "U", "alt": false, "fault": true, "id": "DEBUG", "cars": ["a", "b", "c"], "note": "Порог слишком низок. Служебные сообщения DEBUG попадают в журнал."},
      {"to": "U", "alt": false, "fault": false, "id": "WARNING", "cars": ["b"], "note": "Запись b содержит N. Предупреждение видно в журнале."},
      {"to": "U", "alt": false, "fault": false, "id": "ERROR", "cars": ["c"], "note": "Пустая запись c порождает сообщение ERROR."},
      {"to": "U", "alt": false, "fault": true, "id": "INFO", "cars": ["3"], "note": "В журнал попал и итог INFO, хотя выбран порог WARNING."}
    ]
  },
  {"id": "06_star_basic", "n": 6, "star": true, "level": "basic", "title": "Невидимые пробелы", "href": "t9_06.html#ex-star-basic-task", "ends": ["Чистые строки", "Диагностика", "Контроль"],
    "good": [
      {"to": "U", "alt": false, "fault": false, "id": "строка 1", "cars": ["ACGT"], "note": "После удаления перевода строки посторонних символов нет."},
      {"to": "M", "alt": false, "fault": false, "id": "строка 2", "cars": ["ACGT␠"], "note": "Пробел после T виден в диагностической строке."},
      {"to": "M", "alt": false, "fault": false, "id": "строка 3", "cars": ["⇥GG"], "note": "Перед GG сохранилась табуляция. Она тоже показана в выводе."}
    ],
    "bad": [
      {"to": "M", "alt": false, "fault": true, "id": "строка 1", "cars": ["ACGT↵"], "note": "Обычный перевод строки попал в проверку, и чистая первая строка отмечена как проблемная."},
      {"to": "M", "alt": false, "fault": true, "id": "строка 2", "cars": ["ACGT␠↵"], "note": "В вывод вместе с пробелом попал перевод строки."},
      {"to": "M", "alt": false, "fault": true, "id": "строка 3", "cars": ["⇥GG↵"], "note": "Тот же лишний символ прицепился к третьей строке."}
    ]
  },
  {"id": "06_star_medium", "n": 6, "star": true, "level": "medium", "title": "Ошибки FASTA в журнал", "href": "t9_06.html#ex-star-medium-task", "ends": ["run.log", "Принято", "Ветка ошибки"],
    "good": [
      {"to": "M", "alt": false, "fault": false, "id": "a", "cars": ["ACGT"], "note": "Одна запись полностью прошла проверку."},
      {"to": "D", "alt": false, "fault": false, "id": "b", "cars": ["ACNT"], "note": "Для записи b обнаружена недопустимая буква N."},
      {"to": "U", "alt": false, "fault": false, "id": "ERROR", "cars": ["b"], "note": "Журнал получает ошибку, а затем итог INFO о двух проверенных записях."}
    ],
    "bad": [
      {"to": "M", "alt": false, "fault": false, "id": "a", "cars": ["ACGT"], "note": "Одна запись полностью прошла проверку."},
      {"to": "D", "alt": false, "fault": false, "id": "b", "cars": ["ACNT"], "note": "Для записи b обнаружена недопустимая буква N."},
      {"to": "U", "alt": false, "fault": true, "id": "WARNING", "cars": ["b"], "note": "У сообщения о b неверная метка WARNING. Требуется ERROR."}
    ]
  },
  {"id": "06_star_advanced", "n": 6, "star": true, "level": "advanced", "title": "Сводка журнала", "href": "t9_06.html#ex-star-advanced-task", "ends": ["Строки журнала", "Сводка", "Продолжения"],
    "good": [
      {"to": "D", "alt": false, "fault": false, "id": "отступ", "cars": ["продолжение"], "note": "Строка с отступом продолжает сообщение и не заводит новый уровень."},
      {"to": "M", "alt": false, "fault": false, "id": "INFO", "cars": ["1"], "note": "В сводке сначала появляется INFO."},
      {"to": "M", "alt": false, "fault": false, "id": "WARNING", "cars": ["2"], "note": "Следом идёт WARNING с двумя сообщениями."},
      {"to": "M", "alt": false, "fault": false, "id": "ERROR", "cars": ["1"], "note": "Замыкает сводку одно сообщение ERROR."}
    ],
    "bad": [
      {"to": "D", "alt": false, "fault": false, "id": "отступ", "cars": ["продолжение"], "note": "Строка с отступом продолжает сообщение и не заводит новый уровень."},
      {"to": "M", "alt": false, "fault": true, "id": "WARNING", "cars": ["2"], "note": "Выпуск по первому появлению в файле поставил WARNING впереди INFO."},
      {"to": "M", "alt": false, "fault": true, "id": "INFO", "cars": ["1"], "note": "INFO оказался на втором месте."},
      {"to": "M", "alt": false, "fault": false, "id": "ERROR", "cars": ["1"], "note": "Замыкает сводку одно сообщение ERROR."}
    ]
  },
  {"id": "07_1_basic", "n": 7, "star": false, "level": "basic", "title": "Файл с BOM", "href": "t9_07.html#ex-1-basic-task", "ends": ["Декодирование", "Учтённые записи", "Пропуск"],
    "good": [
      {"to": "M", "alt": false, "fault": false, "id": "a", "cars": ["AC"], "note": "Декодер убрал BOM. Первый заголовок >a распознан."},
      {"to": "M", "alt": false, "fault": false, "id": "b", "cars": ["GT"], "note": "Второй заголовок увеличил число записей до двух."}
    ],
    "bad": [
      {"to": "D", "alt": false, "fault": true, "id": "a", "cars": ["AC"], "note": "Невидимый BOM остался перед знаком >. Первая запись миновала счётчик."},
      {"to": "M", "alt": false, "fault": false, "id": "b", "cars": ["GT"], "note": "Распознан только второй заголовок."}
    ]
  },
  {"id": "07_1_medium", "n": 7, "star": false, "level": "medium", "title": "Пропуск плохих записей", "href": "t9_07.html#ex-1-medium-task", "ends": ["Журнал", "Принятые", "Боковой путь"],
    "good": [
      {"to": "M", "alt": false, "fault": false, "id": "a", "cars": ["acgt"], "note": "Строчные буквы переведены в верхний регистр. Запись a проходит."},
      {"to": "D", "alt": false, "fault": false, "id": "b", "cars": ["AXG"], "note": "Буква X недопустима. Состав b уходит на боковой путь с предупреждением."},
      {"to": "D", "alt": false, "fault": false, "id": "c", "cars": [], "note": "У состава c нет ни одного вагона. Пустая запись даёт второе предупреждение."},
      {"to": "M", "alt": false, "fault": false, "id": "d", "cars": ["GG", "CC"], "note": "Вагоны GG и CC — одна запись d. На выходном табло теперь a d."}
    ],
    "bad": [
      {"to": "M", "alt": false, "fault": false, "id": "a", "cars": ["acgt"], "note": "Строчные буквы переведены в верхний регистр. Запись a проходит."},
      {"to": "D", "alt": false, "fault": true, "id": "b", "cars": ["AXG"], "note": "После предупреждения о b сработал break. Цикл остановился."},
      {"to": "W", "alt": false, "fault": true, "id": "d", "cars": ["GG", "CC"], "note": "Обработка c и d не началась. Исправный состав d ждёт перед красным семафором."}
    ]
  },
  {"id": "07_1_advanced", "n": 7, "star": false, "level": "advanced", "title": "Две линии проверки", "href": "t9_07.html#ex-1-advanced-task", "ends": ["Декодирование", "Хорошие", "run.log"],
    "good": [
      {"to": "M", "alt": false, "fault": false, "id": "a", "cars": ["ac", "gt"], "note": "BOM снят, две строки склеены в ACGT. Первая запись прошла обе проверки."},
      {"to": "D", "alt": false, "fault": false, "id": "b", "cars": ["ANG"], "note": "Файл структурно исправен. Отбрасывается только запись b с буквой N."},
      {"to": "M", "alt": false, "fault": false, "id": "c", "cars": ["TT"], "note": "Вместе a и c дают две хорошие записи длиной шесть."}
    ],
    "bad": [
      {"to": "H", "alt": false, "fault": true, "id": "data.fasta", "cars": ["BOM", ">a"], "note": "Метка кодировки осталась перед первым заголовком. Весь файл объявлен испорченным ещё до проверки записей."}
    ]
  },
  {"id": "07_star_basic", "n": 7, "star": true, "level": "basic", "title": "Повтор как ошибка формата", "href": "t9_07.html#ex-star-basic-task", "ends": ["Встреченные", "Разобрано", "Повтор"],
    "good": [
      {"to": "M", "alt": false, "fault": false, "id": "a", "cars": ["A"], "note": "Идентификатор a внесён в реестр."},
      {"to": "M", "alt": false, "fault": false, "id": "b", "cars": ["C"], "note": "Идентификатор b тоже появился впервые."},
      {"to": "D", "alt": false, "fault": false, "id": "a", "cars": ["G"], "note": "Второй состав a обнаружен сразу. Выдано сообщение о повторе."}
    ],
    "bad": [
      {"to": "M", "alt": false, "fault": false, "id": "a", "cars": ["A"], "note": "Идентификатор a внесён в реестр."},
      {"to": "M", "alt": false, "fault": false, "id": "b", "cars": ["C"], "note": "Идентификатор b тоже появился впервые."},
      {"to": "M", "alt": false, "fault": true, "id": "a", "cars": ["G"], "note": "Повтор пропущен через ворота. На табло ошибочно три записи."}
    ]
  },
  {"id": "07_star_medium", "n": 7, "star": true, "level": "medium", "title": "Проверка выравнивания", "href": "t9_07.html#ex-star-medium-task", "ends": ["Образец", "Совпали", "Разная длина"],
    "good": [
      {"to": "U", "alt": false, "fault": false, "id": "a", "cars": ["AC-GT", "A"], "note": "Длина первого состава вместе с дефисом равна шести. Это образец."},
      {"to": "M", "alt": false, "fault": false, "id": "b", "cars": ["ACCGTA"], "note": "Вторая запись подходит к мерке длиной шесть."},
      {"to": "D", "alt": false, "fault": false, "id": "c", "cars": ["AC-GT"], "note": "Последняя запись короче. Сообщение указывает длину 5 вместо 6."}
    ],
    "bad": [
      {"to": "U", "alt": false, "fault": true, "id": "c", "cars": ["AC-GT"], "note": "За эталон ошибочно взяли последний состав длиной пять."},
      {"to": "D", "alt": false, "fault": true, "id": "a", "cars": ["AC-GT", "A"], "note": "Первую правильную запись объявили слишком длинной относительно неверной мерки."}
    ]
  },
  {"id": "07_star_advanced", "n": 7, "star": true, "level": "advanced", "title": "Отчет о проблемах", "href": "t9_07.html#ex-star-advanced-task", "ends": ["Проверка", "Исправны", "Проблемы"],
    "good": [
      {"to": "M", "alt": false, "fault": false, "id": "a", "cars": ["ACGT"], "note": "Метка BOM удалена. Запись a прошла проверку."},
      {"to": "D", "alt": false, "fault": false, "id": "b", "cars": ["ac", "nt"], "note": "После склейки и перевода в верхний регистр N стоит в третьей позиции."},
      {"to": "D", "alt": false, "fault": false, "id": "c", "cars": [], "note": "У записи c нет ни одной буквы."}
    ],
    "bad": [
      {"to": "M", "alt": false, "fault": false, "id": "a", "cars": ["ACGT"], "note": "Метка BOM удалена. Запись a прошла проверку."},
      {"to": "D", "alt": false, "fault": true, "id": "b", "cars": ["ac", "nt"], "note": "Позицию N сосчитали с нуля и напечатали 2 вместо 3."},
      {"to": "D", "alt": false, "fault": false, "id": "c", "cars": [], "note": "У записи c нет ни одной буквы."}
    ]
  },
  {"id": "08_1_basic", "n": 8, "star": false, "level": "basic", "title": "Выход с кодом 1", "href": "t9_08.html#ex-1-basic-task", "ends": ["stderr", "stdout", "Код выхода"],
    "good": [
      {"to": "U", "alt": false, "fault": false, "id": "seqs.fasta", "cars": ["нет файла"], "note": "Файл seqs.fasta отсутствует. Сообщение уходит в поток ошибок."},
      {"to": "D", "alt": false, "fault": false, "id": "выход", "cars": ["1"], "note": "Код 1 сообщает о неудачном завершении."}
    ],
    "bad": [
      {"to": "M", "alt": false, "fault": true, "id": "seqs.fasta", "cars": ["нет файла"], "note": "То же сообщение направлено в обычный вывод stdout."},
      {"to": "D", "alt": false, "fault": false, "id": "выход", "cars": ["1"], "note": "Код 1 сообщает о неудачном завершении."}
    ]
  },
  {"id": "08_1_medium", "n": 8, "star": false, "level": "medium", "title": "Отчет и журнал", "href": "t9_08.html#ex-1-medium-task", "ends": ["run.log", "report.tsv", "Боковой путь"],
    "good": [
      {"to": "M", "alt": false, "fault": false, "id": "seq1", "cars": ["ATGC", "GG"], "note": "Шесть букв и доля GC 0.67 попадают в первую строку отчёта."},
      {"to": "D", "alt": false, "fault": false, "id": "seq4", "cars": ["ATGXC"], "note": "Запись с X пропущена с предупреждением."},
      {"to": "M", "alt": false, "fault": false, "id": "seq2", "cars": ["at"], "note": "Из at получается AT. В таблицу занесены длина 2 и доля GC 0.0."},
      {"to": "D", "alt": false, "fault": false, "id": "seq5", "cars": [], "note": "Пустая запись тоже пропущена с предупреждением. Всего пропусков два."}
    ],
    "bad": [
      {"to": "M", "alt": false, "fault": false, "id": "seq1", "cars": ["ATGC", "GG"], "note": "Шесть букв и доля GC 0.67 попадают в первую строку отчёта."},
      {"to": "D", "alt": false, "fault": false, "id": "seq4", "cars": ["ATGXC"], "note": "Запись с X пропущена с предупреждением."},
      {"to": "M", "alt": false, "fault": false, "id": "seq2", "cars": ["at"], "note": "Из at получается AT. В таблицу занесены длина 2 и доля GC 0.0."},
      {"to": "W", "alt": false, "fault": true, "id": "seq5", "cars": [], "note": "В конце файла пустая последняя запись осталась необработанной. Пропало второе предупреждение."}
    ]
  },
  {"id": "08_1_advanced", "n": 8, "star": false, "level": "advanced", "title": "Сводка по нескольким файлам", "href": "t9_08.html#ex-1-advanced-task", "ends": ["summary.tsv", "Итог", "run.log"],
    "good": [
      {"to": "U", "alt": false, "fault": false, "id": "a.fasta", "cars": ["x", "y"], "note": "Таблица получает два идентификатора и длину шесть из первого файла."},
      {"to": "D", "alt": false, "fault": false, "id": "b.fasta", "cars": [], "note": "Отсутствие b.fasta записано в журнал. Диспетчер переходит к следующему файлу."},
      {"to": "D", "alt": true, "fault": false, "id": "c.fasta", "cars": ["ACGT"], "note": "В третьем файле последовательность встретилась до заголовка. В журнал добавлена отдельная ошибка."},
      {"to": "M", "alt": false, "fault": false, "id": "итог", "cars": ["1/3"], "note": "Прочитан один файл из трёх. В stderr ушло сообщение о двух ошибках, код выхода равен 1."}
    ],
    "bad": [
      {"to": "U", "alt": false, "fault": false, "id": "a.fasta", "cars": ["x", "y"], "note": "Таблица получает два идентификатора и длину шесть из первого файла."},
      {"to": "D", "alt": false, "fault": false, "id": "b.fasta", "cars": [], "note": "Отсутствие b.fasta записано в журнал. Диспетчер переходит к следующему файлу."},
      {"to": "W", "alt": true, "fault": true, "id": "c.fasta", "cars": ["ACGT"], "note": "Цикл завершился на b.fasta. Ошибка формата третьего файла не попала в журнал."},
      {"to": "M", "alt": false, "fault": false, "id": "итог", "cars": ["1/3"], "note": "Общее число неудач то же, но в журнале отсутствует причина для c.fasta."}
    ]
  },
  {"id": "08_star_basic", "n": 8, "star": true, "level": "basic", "title": "Код по результату", "href": "t9_08.html#ex-star-basic-task", "ends": ["stderr", "stdout", "Код выхода"],
    "good": [
      {"to": "U", "alt": false, "fault": false, "id": "b", "cars": ["ACNT"], "note": "Недопустимая буква делает b первым идентификатором в stderr."},
      {"to": "U", "alt": false, "fault": false, "id": "c", "cars": ["XX"], "note": "Следом в поток ошибок попадает c."},
      {"to": "D", "alt": false, "fault": false, "id": "выход", "cars": ["2"], "note": "Итоговый код завершения для этого примера равен 2."}
    ],
    "bad": [
      {"to": "M", "alt": false, "fault": true, "id": "b", "cars": ["ACNT"], "note": "Идентификатор b ушёл в обычный вывод."},
      {"to": "M", "alt": false, "fault": true, "id": "c", "cars": ["XX"], "note": "Идентификатор c пошёл туда же. Поток stderr пуст."},
      {"to": "D", "alt": false, "fault": false, "id": "выход", "cars": ["2"], "note": "Итоговый код завершения для этого примера равен 2."}
    ]
  },
  {"id": "08_star_medium", "n": 8, "star": true, "level": "medium", "title": "Проверка порога", "href": "t9_08.html#ex-star-medium-task", "ends": ["stderr", "Анализ", "Код выхода"],
    "good": [
      {"to": "U", "alt": false, "fault": false, "id": "порог", "cars": ["abc"], "note": "Ввод abc нельзя преобразовать в число. Причина отправлена в stderr."},
      {"to": "D", "alt": false, "fault": false, "id": "выход", "cars": ["2"], "note": "Анализ записей не стартует. Код завершения равен 2."}
    ],
    "bad": [
      {"to": "M", "alt": false, "fault": true, "id": "порог", "cars": ["abc"], "note": "Некорректный ввод не остановил отправление поезда на анализ."},
      {"to": "M", "alt": false, "fault": true, "id": "a", "cars": ["ACGT"], "note": "Программа напечатала 1 вместо сообщения в stderr и кода 2."}
    ]
  },
  {"id": "08_star_advanced", "n": 8, "star": true, "level": "advanced", "title": "Сравнение отчетов", "href": "t9_08.html#ex-star-advanced-task", "ends": ["Без изменений", "Изменились", "Только в новом"],
    "good": [
      {"to": "U", "alt": false, "fault": false, "id": "seq1", "cars": ["17", "0.53"], "note": "Поля записи seq1 совпадают в обоих отчётах."},
      {"to": "M", "alt": false, "fault": false, "id": "seq2", "cars": ["13→15", "0.38→0.4"], "note": "Общая запись seq2 изменилась и попадает в вывод."},
      {"to": "D", "alt": true, "fault": false, "id": "seq9", "cars": ["5", "0.2"], "note": "Этой записи не было в старом отчёте. Она не входит в перечень изменившихся."}
    ],
    "bad": [
      {"to": "U", "alt": false, "fault": false, "id": "seq1", "cars": ["17", "0.53"], "note": "Поля записи seq1 совпадают в обоих отчётах."},
      {"to": "M", "alt": false, "fault": false, "id": "seq2", "cars": ["13→15", "0.38→0.4"], "note": "Общая запись seq2 изменилась и попадает в вывод."},
      {"to": "M", "alt": true, "fault": true, "id": "seq9", "cars": ["5", "0.2"], "note": "Новый идентификатор ошибочно отправлен вместе с изменившимися общими записями."}
    ]
  }
];
