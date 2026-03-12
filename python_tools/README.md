# Snap! Modularization Tools

Набор инструментов для автоматизации модуляризации проекта Snap! с использованием Python и AutoGen.

## Структура проекта

```
python_tools/
├── analyze_modules.py          # Анализ текущего состояния модуляризации
├── extract_with_docs.py        # Извлечение классов и документации
├── generate_global_functions.py # Генерация глобальных функций
├── generate_global_settings.py # Генерация глобальных настроек
├── update_index_files.py       # Обновление index.js файлов
├── modularize.py              # Главный скрипт модуляризации
├── autogen_config.py          # Конфигурация AutoGen
├── run_autogen.py             # Запуск AutoGen агентов
├── config.json                # Конфигурация
├── OAI_CONFIG_LIST.json       # Конфигурация OpenAI
├── requirements.txt           # Зависимости Python
├── .env                       # Переменные окружения
├── reports/                   # Отчеты
└── logs/                      # Логи
```

## Установка

1. Убедитесь, что у вас установлен Python 3.8+
2. Установите зависимости:

```bash
cd python_tools
pip install -r requirements.txt
```

3. Настройте переменные окружения в `.env`:

```env
OPENAI_API_KEY=your_api_key_here
```

## Использование

### Базовые инструменты

#### 1. Анализ текущего состояния

```bash
python analyze_modules.py
```

Создает отчет в `reports/module_analysis.json` и `reports/priorities.json`.

#### 2. Генерация глобальных функций

```bash
# Для всех модулей
python generate_global_functions.py

# Для конкретных модулей
python generate_global_functions.py morphic objects blocks
```

#### 3. Генерация глобальных настроек

```bash
# Для всех модулей
python generate_global_settings.py

# Для конкретных модулей
python generate_global_settings.py morphic objects
```

#### 4. Обновление index.js файлов

```bash
# Для всех модулей
python update_index_files.py

# Для конкретных модулей
python update_index_files.py morphic objects
```

### Главный скрипт модуляризации

```bash
# Интерактивный режим
python modularize.py

# Только анализ
python modularize.py --analyze

# Полный пайплайн
python modularize.py --pipeline

# Обработка конкретных модулей
python modularize.py morphic objects blocks
```

### AutoGen агенты

```bash
# Анализ модуля
python run_autogen.py analyze morphic

# Извлечение кода
python run_autogen.py extract morphic

# Создание документации
python run_autogen.py document morphic

# Валидация
python run_autogen.py validate morphic

# Полный пайплайн
python run_autogen.py pipeline morphic

# Пакетная обработка
python run_autogen.py batch morphic objects blocks
```

## Пайплайн модуляризации

### Этап 1: Анализ

1. **Анализ текущего состояния** - что уже сделано, что нужно доделать
2. **Определение зависимостей** - иерархия классов, связи между модулями
3. **Создание плана** - приоритеты, последовательность обработки

### Этап 2: Извлечение

1. **Глобальные функции** - извлечение и экспорт
2. **Глобальные настройки** - извлечение и экспорт
3. **Обновление index.js** - создание корректных экспортов

### Этап 3: Документация

1. **Создание документации** - по образцу morphic_documentation.js
2. **Описание API** - классы, методы, использование
3. **Примеры кода** - как использовать модуль

### Этап 4: Валидация

1. **Проверка импортов/экспортов** - корректность зависимостей
2. **Тестирование** - проверка работоспособности
3. **Исправление ошибок** - автоматическое или ручное

## Конфигурация AutoGen

### Агенты

1. **CodeAnalyzer** - анализ структуры кода
2. **CodeExtractor** - извлечение и рефакторинг
3. **DocumentationExpert** - создание документации
4. **CodeValidator** - валидация и тестирование
5. **ProjectCoordinator** - координация процесса

### Настройки

Конфигурация находится в `config.json`:

```json
{
  "llm_config": {
    "config_list": [
      {
        "model": "gpt-4",
        "api_key": "",
        "temperature": 0.1,
        "timeout": 600
      }
    ],
    "temperature": 0.1,
    "timeout": 600,
    "seed": 42
  }
}
```

## Приоритеты обработки

Модули обрабатываются в следующем порядке:

1. **Core модули**: morphic, objects, blocks, gui
2. **Важные модули**: byob, threads, lists, tables
3. **Модули данных**: store, xml, maps
4. **Графические модули**: paint, sketch, scenes
5. **Мультимедиа**: video, santa
6. **Утилиты**: api, cloud, extensions, locale, symbols, widgets, embroider

## Отчеты

Все отчеты сохраняются в папке `reports/`:

- `module_analysis.json` - анализ состояния модуляризации
- `priorities.json` - список приоритетов
- `global_functions_report.json` - отчет по глобальным функциям
- `global_settings_report.json` - отчет по глобальным настройкам
- `index_update_report.json` - отчет по обновлению index.js
- `autogen_*.json` - отчеты AutoGen агентов

## Логи

Логи сохраняются в папке `logs/`:

- `modularization.log` - общий лог модуляризации
- `autogen.log` - логи AutoGen агентов
- `errors.log` - ошибки и исключения

## Требования

- Python 3.8+
- OpenAI API ключ (для AutoGen)
- Доступ к исходному коду Snap! в папке `../src`

## Лицензия

MIT License

## Авторы

Инструменты разработаны для автоматизации модуляризации проекта Snap!