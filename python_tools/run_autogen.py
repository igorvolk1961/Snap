#!/usr/bin/env python3
"""
Запуск AutoGen для модуляризации Snap!
ПРАВИЛЬНЫЙ ПОДХОД: AutoGen используется для анализа, документации и валидации
УЖЕ ИЗВЛЕЧЕННЫХ модулей, а НЕ для извлечения классов.
"""

import sys
import json
from pathlib import Path
from typing import List, Dict, Any
import autogen
from autogen_config import SnapModularizationConfig

class AutoGenRunner:
    def __init__(self):
        self.config = SnapModularizationConfig()
        self.reports_dir = Path("reports")
        self.reports_dir.mkdir(exist_ok=True)
        self.src_dir = Path("../src")
        self.modules_dir = self.src_dir / "modules"
        
    def get_module_info(self, module_name: str) -> Dict[str, Any]:
        """Получает информацию о модуле для анализа"""
        module_path = self.modules_dir / module_name
        
        info = {
            "name": module_name,
            "exists": module_path.exists(),
            "class_count": 0,
            "has_documentation": False,
            "has_global_functions": False,
            "has_global_settings": False,
            "has_index": False,
            "classes": [],
            "files": [],
        }
        
        if not module_path.exists():
            return info
        
        # Собираем информацию о файлах
        for file in module_path.iterdir():
            if file.is_file():
                filename = file.name
                info["files"].append(filename)
                
                if filename == "morphic_documentation.js" or "documentation" in filename:
                    info["has_documentation"] = True
                elif filename == "global_functions.js":
                    info["has_global_functions"] = True
                elif filename == "global_settings.js":
                    info["has_global_settings"] = True
                elif filename == "index.js":
                    info["has_index"] = True
                    info["index_content"] = file.read_text(encoding="utf-8")
                elif filename.endswith(".js") and filename != "index.js":
                    # Проверяем, является ли файл классом
                    class_name = filename.replace(".js", "")
                    if class_name[0].isupper():
                        info["classes"].append(class_name)
        
        info["class_count"] = len(info["classes"])
        return info
    
    def get_sample_classes(self, module_name: str, max_samples: int = 5) -> List[str]:
        """Получает примеры классов из модуля (не все!)"""
        module_path = self.modules_dir / module_name
        if not module_path.exists():
            return []
        
        classes = []
        for file in module_path.iterdir():
            if file.is_file() and file.suffix == ".js" and file.name != "index.js":
                class_name = file.name.replace(".js", "")
                if class_name[0].isupper():
                    classes.append(class_name)
                    if len(classes) >= max_samples:
                        break
        
        return classes
    
    def run_analysis(self, module_name: str) -> Dict[str, Any]:
        """Запускает анализ УЖЕ ИЗВЛЕЧЕННОГО модуля"""
        print(f"\n Анализ модуля: {module_name}")
        
        # Получаем информацию о модуле
        module_info = self.get_module_info(module_name)
        
        if not module_info["exists"]:
            print(f"    Модуль не найден: {module_name}")
            return {"error": "Module not found", "module": module_name}
        
        print(f"    Информация: {module_info['class_count']} классов, "
              f"документация: {module_info['has_documentation']}, "
              f"index.js: {module_info['has_index']}")
        
        # Создаем агентов
        analyzer = self.config.create_analysis_agent()
        user_proxy = self.config.create_user_proxy()
        
        # Создаем задачу
        task = self.config.get_analysis_prompt(module_name, module_info)
        
        # Запускаем диалог
        user_proxy.initiate_chat(
            analyzer,
            message=task,
        )
        
        # Сохраняем результат
        result = {
            "module": module_name,
            "task": "analysis",
            "module_info": module_info,
            "messages": user_proxy.chat_messages[analyzer],
        }
        
        report_file = self.reports_dir / f"autogen_analysis_{module_name}.json"
        with open(report_file, "w", encoding="utf-8") as f:
            json.dump(result, f, indent=2, ensure_ascii=False)
        
        print(f" Отчет сохранен: {report_file}")
        return result
    
    def run_documentation(self, module_name: str) -> Dict[str, Any]:
        """Запускает создание документации для УЖЕ ИЗВЛЕЧЕННЫХ классов"""
        print(f"\n Документация модуля: {module_name}")
        
        # Получаем примеры классов
        sample_classes = self.get_sample_classes(module_name, max_samples=5)
        
        if not sample_classes:
            print(f"     Не найдено классов для документации")
            return {"warning": "No classes found", "module": module_name}
        
        print(f"    Примеры классов: {', '.join(sample_classes)}")
        
        # Создаем агентов
        doc_agent = self.config.create_documentation_agent()
        user_proxy = self.config.create_user_proxy()
        
        # Создаем задачу
        task = self.config.get_documentation_prompt(module_name, sample_classes)
        
        # Запускаем диалог
        user_proxy.initiate_chat(
            doc_agent,
            message=task,
        )
        
        # Сохраняем результат
        result = {
            "module": module_name,
            "task": "documentation",
            "sample_classes": sample_classes,
            "messages": user_proxy.chat_messages[doc_agent],
        }
        
        report_file = self.reports_dir / f"autogen_documentation_{module_name}.json"
        with open(report_file, "w", encoding="utf-8") as f:
            json.dump(result, f, indent=2, ensure_ascii=False)
        
        print(f" Отчет сохранен: {report_file}")
        return result
    
    def run_validation(self, module_name: str, issues: List[str] = None) -> Dict[str, Any]:
        """Запускает валидацию УЖЕ ИЗВЛЕЧЕННОГО модуля"""
        print(f"\n Валидация модуля: {module_name}")
        
        # Получаем информацию о модуле
        module_info = self.get_module_info(module_name)
        
        if not module_info["exists"]:
            print(f"    Модуль не найден: {module_name}")
            return {"error": "Module not found", "module": module_name}
        
        # Создаем агентов
        validator = self.config.create_validation_agent()
        user_proxy = self.config.create_user_proxy()
        
        # Создаем задачу
        task = self.config.get_validation_prompt(module_name, issues or [])
        
        # Запускаем диалог
        user_proxy.initiate_chat(
            validator,
            message=task,
        )
        
        # Сохраняем результат
        result = {
            "module": module_name,
            "task": "validation",
            "module_info": module_info,
            "messages": user_proxy.chat_messages[validator],
        }
        
        report_file = self.reports_dir / f"autogen_validation_{module_name}.json"
        with open(report_file, "w", encoding="utf-8") as f:
            json.dump(result, f, indent=2, ensure_ascii=False)
        
        print(f" Отчет сохранен: {report_file}")
        return result
    
    def run_planning(self, analysis_report: Dict[str, Any] = None) -> Dict[str, Any]:
        """Запускает планирование следующих шагов"""
        print(f"\n Планирование следующих шагов")
        
        # Если отчет не предоставлен, загружаем последний
        if analysis_report is None:
            report_file = self.reports_dir / "module_analysis.json"
            if report_file.exists():
                with open(report_file, "r", encoding="utf-8") as f:
                    analysis_report = json.load(f)
            else:
                print(f"    Отчет анализа не найден: {report_file}")
                return {"error": "Analysis report not found"}
        
        # Создаем агентов
        planner = self.config.create_planning_agent()
        user_proxy = self.config.create_user_proxy()
        
        # Создаем задачу
        task = self.config.get_planning_prompt(analysis_report)
        
        # Запускаем диалог
        user_proxy.initiate_chat(
            planner,
            message=task,
        )
        
        # Сохраняем результат
        result = {
            "task": "planning",
            "analysis_report": analysis_report,
            "messages": user_proxy.chat_messages[planner],
        }
        
        report_file = self.reports_dir / "autogen_planning.json"
        with open(report_file, "w", encoding="utf-8") as f:
            json.dump(result, f, indent=2, ensure_ascii=False)
        
        print(f" Отчет сохранен: {report_file}")
        return result
    
    def run_smart_pipeline(self, module_name: str) -> Dict[str, Any]:
        """Запускает умный пайплайн для модуля (без извлечения!)"""
        print(f"\n Умный пайплайн для модуля: {module_name}")
        print("=" * 60)
        
        results = {}
        
        # Шаг 1: Анализ текущего состояния
        print(f"\n1.  Анализ текущего состояния")
        results["analysis"] = self.run_analysis(module_name)
        
        # Шаг 2: Документация (если нужно)
        module_info = self.get_module_info(module_name)
        if not module_info.get("has_documentation", False):
            print(f"\n2.  Создание документации")
            results["documentation"] = self.run_documentation(module_name)
        else:
            print(f"\n2.  Документация уже есть, пропускаем")
            results["documentation"] = {"skipped": "Documentation already exists"}
        
        # Шаг 3: Валидация
        print(f"\n3.  Валидация модуля")
        results["validation"] = self.run_validation(module_name)
        
        # Сохраняем сводный отчет
        summary = {
            "module": module_name,
            "results": results,
            "status": "completed",
            "timestamp": datetime.now().isoformat(),
        }
        
        report_file = self.reports_dir / f"autogen_smart_summary_{module_name}.json"
        with open(report_file, "w", encoding="utf-8") as f:
            json.dump(summary, f, indent=2, ensure_ascii=False)
        
        print(f"\n Сводный отчет сохранен: {report_file}")
        return summary
    
    def run_project_planning(self) -> Dict[str, Any]:
        """Запускает планирование всего проекта"""
        print(f"\n  Планирование всего проекта модуляризации")
        print("=" * 60)
        
        # Загружаем отчет анализа
        report_file = self.reports_dir / "module_analysis.json"
        if not report_file.exists():
            print(f"    Сначала запустите анализ: python analyze_modules.py")
            return {"error": "Run analysis first"}
        
        with open(report_file, "r", encoding="utf-8") as f:
            analysis_report = json.load(f)
        
        # Запускаем планирование
        result = self.run_planning(analysis_report)
        
        # Выводим рекомендации
        print(f"\n Рекомендации по проекту:")
        print(f"   Всего модулей: {analysis_report.get('total_modules', 0)}")
        print(f"   Завершено: {len(analysis_report.get('completed', []))}")
        print(f"   Не завершено: {len(analysis_report.get('incomplete', []))}")
        
        return result

def main():
    """Основная функция"""
    import argparse
    from datetime import datetime
    
    parser = argparse.ArgumentParser(
        description="Запуск AutoGen для анализа, документации и валидации УЖЕ ИЗВЛЕЧЕННЫХ модулей Snap!"
    )
    parser.add_argument("action", 
                       choices=["analyze", "document", "validate", "plan", "smart", "project-plan"], 
                       help="Действие для выполнения")
    parser.add_argument("modules", nargs="*", help="Имена модулей (для project-plan не нужно)")
    
    args = parser.parse_args()
    
    # Создаем runner
    runner = AutoGenRunner()
    
    # Выполняем действие
    if args.action == "analyze":
        if not args.modules:
            print(" Укажите модули для анализа")
            return
        for module in args.modules:
            runner.run_analysis(module)
    
    elif args.action == "document":
        if not args.modules:
            print(" Укажите модули для документации")
            return
        for module in args.modules:
            runner.run_documentation(module)
    
    elif args.action == "validate":
        if not args.modules:
            print(" Укажите модули для валидации")
            return
        for module in args.modules:
            runner.run_validation(module)
    
    elif args.action == "plan":
        if not args.modules:
            print(" Укажите модуль для планирования")
            return
        # Для планирования нужен отчет анализа
        print("  Для планирования сначала запустите анализ модуля")
    
    elif args.action == "smart":
        if not args.modules:
            print(" Укажите модули для умного пайплайна")
            return
        for module in args.modules:
            runner.run_smart_pipeline(module)
    
    elif args.action == "project-plan":
        runner.run_project_planning()

if __name__ == "__main__":
    main()