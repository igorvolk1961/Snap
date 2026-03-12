#!/usr/bin/env python3
"""
Конфигурация AutoGen для модуляризации Snap!
ПРАВИЛЬНЫЙ ПОДХОД: AutoGen используется для анализа, документации и валидации,
а НЕ для извлечения классов (это уже сделано скриптом).

ПОДДЕРЖИВАЕТ И GPT-4, И DEEPSEEK!
"""

import autogen
from typing import List, Dict, Any
import json
from pathlib import Path
import os

class SnapModularizationConfig:
    def __init__(self, use_deepseek: bool = True):
        """
        Инициализация конфигурации.
        
        Args:
            use_deepseek: Если True, использует DeepSeek (бесплатно/дешевле)
                         Если False, использует GPT-4 (дороже, но мощнее)
        """
        self.use_deepseek = use_deepseek
        
        if use_deepseek:
            # Конфигурация для DeepSeek
            self.config_list = [
                {
                    "model": "deepseek-chat",  # Или другая модель DeepSeek
                    "api_key": os.getenv("DEEPSEEK_API_KEY", ""),
                    "base_url": "https://api.deepseek.com",
                    "temperature": 0.1,
                    "timeout": 120,
                }
            ]
        else:
            # Конфигурация для GPT-4
            self.config_list = [
                {
                    "model": "gpt-4",
                    "api_key": os.getenv("OPENAI_API_KEY", ""),
                    "temperature": 0.1,
                    "timeout": 120,
                }
            ]
        
        self.llm_config = {
            "config_list": self.config_list,
            "temperature": 0.1,
            "timeout": 120,
            "seed": 42,
            "max_tokens": 2000,  # Ограничиваем для экономии
        }
        
        # Загружаем конфигурацию из файла
        self.load_config()
        
        print(f"🤖 Используется модель: {self.config_list[0]['model']}")
        print(f"   Режим: {'DeepSeek (экономный)' if use_deepseek else 'GPT-4 (мощный)'}")
    
    def load_config(self):
        """Загружает конфигурацию из config.json"""
        config_file = Path(__file__).parent / "config.json"
        if config_file.exists():
            with open(config_file, "r", encoding="utf-8") as f:
                config = json.load(f)
                
                # Обновляем конфигурацию LLM
                if "llm_config" in config:
                    self.llm_config.update(config["llm_config"])
    
    def create_analysis_agent(self):
        """Создает агента для анализа ЧАСТИЧНЫХ данных"""
        system_message = """Ты эксперт по анализу модульной структуры JavaScript проектов.

ВАЖНО: Ты работаешь с УЖЕ ИЗВЛЕЧЕННЫМИ модулями, а не с оригинальными большими файлами.

Твои задачи:
1. Анализировать структуру УЖЕ созданных модулей в папке src/modules/
2. Определять, что уже сделано, а что нужно доделать
3. Анализировать зависимости между модулями
4. Предлагать план завершения модуляризации
5. Анализировать качество документации

Ты получаешь:
- Список файлов в модуле
- Содержимое index.js
- Примеры классов (не все, только для анализа)
- Отчеты от скриптов анализа

Ты НЕ пытаешься обрабатывать оригинальные большие файлы.

БУДЬ КРАТКИМ И КОНКРЕТНЫМ! Отвечай только на поставленные вопросы."""
        
        return autogen.AssistantAgent(
            name="ModuleAnalyzer",
            system_message=system_message,
            llm_config=self.llm_config,
        )
    
    def create_documentation_agent(self):
        """Создает агента для документации на основе УЖЕ извлеченных классов"""
        system_message = """Ты эксперт по технической документации для JavaScript модулей.

ВАЖНО: Ты создаешь документацию для УЖЕ ИЗВЛЕЧЕННЫХ классов.

Твои задачи:
1. Анализировать структуру извлеченных классов
2. Создавать документацию в формате morphic_documentation.js
3. Описывать иерархию наследования
4. Создавать примеры использования
5. Документировать публичное API

Ты получаешь:
- Извлеченные классы (по одному или несколько для анализа)
- Информацию о зависимостях
- Существующую документацию (если есть)

Ты НЕ пытаешься анализировать оригинальные большие файлы.

БУДЬ КРАТКИМ! Используй шаблон из morphic_documentation.js."""
        
        return autogen.AssistantAgent(
            name="DocumentationGenerator",
            system_message=system_message,
            llm_config=self.llm_config,
        )
    
    def create_validation_agent(self):
        """Создает агента для валидации УЖЕ созданных модулей"""
        system_message = """Ты эксперт по валидации JavaScript модулей.

ВАЖНО: Ты проверяешь УЖЕ ИЗВЛЕЧЕННЫЕ модули.

Твои задачи:
1. Проверять корректность экспортов/импортов в index.js
2. Проверять, что все зависимости удовлетворены
3. Находить проблемы в структуре модулей
4. Предлагать исправления для УЖЕ созданных файлов
5. Проверять качество документации

Ты получаешь:
- Содержимое модулей (извлеченные файлы)
- index.js файлы
- Отчеты о зависимостях

Ты НЕ пытаешься валидировать оригинальные большие файлы.

БУДЬ КОНКРЕТНЫМ! Указывай точные строки и файлы."""
        
        return autogen.AssistantAgent(
            name="ModuleValidator",
            system_message=system_message,
            llm_config=self.llm_config,
        )
    
    def create_planning_agent(self):
        """Создает агента для планирования следующих шагов"""
        system_message = """Ты эксперт по планированию проектов модуляризации.

Твои задачи:
1. Анализировать отчеты о текущем состоянии
2. Определять приоритеты для завершения модуляризации
3. Предлагать конкретные следующие шаги
4. Оценивать сложность оставшейся работы
5. Создавать roadmap для завершения проекта

Ты работаешь с:
- Отчетами анализа
- Списком завершенных/незавершенных модулей
- Информацией о зависимостях
- Результатами валидации

БУДЬ ПРАКТИЧНЫМ! Предлагай выполнимые шаги."""
        
        return autogen.AssistantAgent(
            name="ProjectPlanner",
            system_message=system_message,
            llm_config=self.llm_config,
        )
    
    def create_user_proxy(self):
        """Создает пользовательского прокси"""
        return autogen.UserProxyAgent(
            name="User",
            human_input_mode="NEVER",
            max_consecutive_auto_reply=5,  # Уменьшаем для экономии
            is_termination_msg=lambda x: x.get("content", "").rstrip().endswith("TERMINATE"),
            code_execution_config={
                "work_dir": "python_tools",
                "use_docker": False,
            },
        )
    
    def get_analysis_prompt(self, module_name: str, module_info: Dict[str, Any]) -> str:
        """Возвращает промпт для анализа модуля - ОПТИМИЗИРОВАННЫЙ для DeepSeek"""
        # КРАТКИЙ промпт для экономии токенов
        return f"""
Анализ модуля {module_name}:

Данные:
- Классов: {module_info.get('class_count', 0)}
- Документация: {module_info.get('has_documentation', False)}
- global_functions.js: {module_info.get('has_global_functions', False)}
- global_settings.js: {module_info.get('has_global_settings', False)}
- index.js: {'есть' if module_info.get('has_index', False) else 'нет'}

Задачи (отвечай кратко):
1. Оценка состояния
2. Что сделано правильно
3. Что нужно доделать
4. Конкретные шаги
5. Сложность (1-5)

Формат: JSON с полями: status, done_well, todo, steps, complexity.
"""
    
    def get_documentation_prompt(self, module_name: str, sample_classes: List[str]) -> str:
        """Возвращает промпт для создания документации - ОПТИМИЗИРОВАННЫЙ"""
        classes_str = ', '.join(sample_classes[:3])  # Только 3 класса для анализа
        
        return f"""
Создай документацию для модуля {module_name}.

Классы (примеры): {classes_str}
Всего классов: {len(sample_classes)}

Задачи:
1. Создай структуру как в morphic_documentation.js
2. Включи: I. hierarchy, II. toc, III. yet to implement
3. Опиши назначение модуля (1-2 абзаца)
4. Пример использования (код)

Будь КРАТКИМ! Не более 500 слов.
"""
    
    def get_validation_prompt(self, module_name: str, issues: List[str]) -> str:
        """Возвращает промпт для валидации - ОПТИМИЗИРОВАННЫЙ"""
        issues_str = '\n'.join([f"- {issue}" for issue in issues[:3]]) if issues else "Нет"
        
        return f"""
Валидация модуля {module_name}:

Известные проблемы (первые 3):
{issues_str}

Задачи (отвечай кратко):
1. Проверка структуры
2. Проверка экспортов в index.js
3. Поиск проблем
4. Предложения исправлений

Формат: JSON с полями: structure_ok, exports_ok, issues, fixes.
"""
    
    def get_planning_prompt(self, analysis_report: Dict[str, Any]) -> str:
        """Возвращает промпт для планирования - ОПТИМИЗИРОВАННЫЙ"""
        completed = analysis_report.get('completed', [])
        incomplete = analysis_report.get('incomplete', [])
        
        return f"""
План завершения модуляризации:

Статус:
- Модулей: {analysis_report.get('total_modules', 0)}
- Завершено: {len(completed)}
- Не завершено: {len(incomplete)}
- Готовность: {analysis_report.get('completion_rate', '0%')}

Задачи (отвечай кратко):
1. Анализ прогресса
2. Приоритеты для оставшихся модулей (топ-5)
3. Roadmap на неделю
4. Оценка времени
5. Стратегия для сложных модулей

Формат: JSON с полями: progress_analysis, priorities, weekly_roadmap, time_estimate, strategy.
"""

# Пример использования
if __name__ == "__main__":
    import argparse
    
    parser = argparse.ArgumentParser(description="Тест конфигурации AutoGen")
    parser.add_argument("--deepseek", action="store_true", help="Использовать DeepSeek (по умолчанию)")
    parser.add_argument("--gpt4", action="store_true", help="Использовать GPT-4")
    
    args = parser.parse_args()
    
    use_deepseek = not args.gpt4  # По умолчанию DeepSeek
    
    config = SnapModularizationConfig(use_deepseek=use_deepseek)
    
    print(f"\n🔧 Конфигурация AutoGen для Snap! модуляризации:")
    print(f"Модель: {config.config_list[0].get('model', 'N/A')}")
    print(f"База: {config.config_list[0].get('base_url', 'OpenAI')}")
    print(f"Температура: {config.llm_config['temperature']}")
    print(f"Таймаут: {config.llm_config['timeout']}")
    print(f"Макс токенов: {config.llm_config.get('max_tokens', 'не указано')}")
    
    # Пример промпта
    module_info = {
        'class_count': 15,
        'has_documentation': False,
        'has_global_functions': True,
        'has_global_settings': False,
        'has_index': True
    }
    
    prompt = config.get_analysis_prompt("morphic", module_info)
    print(f"\n📝 Пример промпта для анализа (оптимизированный):")
    print("-" * 60)
    print(prompt)
    print("-" * 60)
    print(f"Длина промпта: {len(prompt)} символов (~{len(prompt)//4} токенов)")
    
    print(f"\n💡 DeepSeek ДОЛЖЕН справиться с такими промптами!")
    print(f"   - Маленький размер (~200-300 токенов)")
    print(f"   - Конкретная задача")
    print(f"   - Структурированный ответ (JSON)")
