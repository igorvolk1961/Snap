"#!/usr/bin/env python3
"""
Главный скрипт для модуляризации Snap! проекта
"""

import sys
import json
from pathlib import Path
from typing import List, Dict, Any
import subprocess

class SnapModularizer:
    def __init__(self):
        self.src_dir = Path("../src")
        self.modules_dir = self.src_dir / "modules"
        self.reports_dir = Path("reports")
        
        # Импортируем другие модули
        sys.path.insert(0, str(Path(__file__).parent))
        
    def run_analysis(self) -> Dict[str, Any]:
        """Запускает анализ текущего состояния"""
        print("\n" + "="*60)
        print("ШАГ 1: АНАЛИЗ ТЕКУЩЕГО СОСТОЯНИЯ")
        print("="*60)
        
        try:
            # Запускаем скрипт анализа
            result = subprocess.run(
                [sys.executable, "analyze_modules.py"],
                capture_output=True,
                text=True,
                cwd=Path(__file__).parent
            )
            
            print(result.stdout)
            if result.stderr:
                print(f"ПРЕДУПРЕЖДЕНИЯ:\n{result.stderr}")
            
            # Загружаем отчет
            report_file = self.reports_dir / "module_analysis.json"
            if report_file.exists():
                with open(report_file, "r", encoding="utf-8") as f:
                    return json.load(f)
            else:
                print(f"ОТЧЕТ НЕ НАЙДЕН: {report_file}")
                return {}
                
        except Exception as e:
            print(f"ОШИБКА ПРИ АНАЛИЗЕ: {e}")
            return {}
    
    def generate_global_functions(self, module_list: List[str] = None) -> bool:
        """Генерирует глобальные функции"""
        print("\n" + "="*60)
        print("ШАГ 2: ГЕНЕРАЦИЯ ГЛОБАЛЬНЫХ ФУНКЦИЙ")
        print("="*60)
        
        try:
            cmd = [sys.executable, "generate_global_functions.py"]
            if module_list:
                cmd.extend(module_list)
            
            result = subprocess.run(
                cmd,
                capture_output=True,
                text=True,
                cwd=Path(__file__).parent
            )
            
            print(result.stdout)
            if result.stderr:
                print(f"ПРЕДУПРЕЖДЕНИЯ:\n{result.stderr}")
            
            return result.returncode == 0
                
        except Exception as e:
            print(f"ОШИБКА ПРИ ГЕНЕРАЦИИ ГЛОБАЛЬНЫХ ФУНКЦИЙ: {e}")
            return False
    
    def generate_global_settings(self, module_list: List[str] = None) -> bool:
        """Генерирует глобальные настройки"""
        print("\n" + "="*60)
        print("ШАГ 3: ГЕНЕРАЦИЯ ГЛОБАЛЬНЫХ НАСТРОЕК")
        print("="*60)
        
        try:
            cmd = [sys.executable, "generate_global_settings.py"]
            if module_list:
                cmd.extend(module_list)
            
            result = subprocess.run(
                cmd,
                capture_output=True,
                text=True,
                cwd=Path(__file__).parent
            )
            
            print(result.stdout)
            if result.stderr:
                print(f"ПРЕДУПРЕЖДЕНИЯ:\n{result.stderr}")
            
            return result.returncode == 0
                
        except Exception as e:
            print(f"ОШИБКА ПРИ ГЕНЕРАЦИИ ГЛОБАЛЬНЫХ НАСТРОЕК: {e}")
            return False
    
    def update_index_files(self, module_list: List[str] = None) -> bool:
        """Обновляет index.js файлы"""
        print("\n" + "="*60)
        print("ШАГ 4: ОБНОВЛЕНИЕ INDEX.JS ФАЙЛОВ")
        print("="*60)
        
        try:
            cmd = [sys.executable, "update_index_files.py"]
            if module_list:
                cmd.extend(module_list)
            
            result = subprocess.run(
                cmd,
                capture_output=True,
                text=True,
                cwd=Path(__file__).parent
            )
            
            print(result.stdout)
            if result.stderr:
                print(f"ПРЕДУПРЕЖДЕНИЯ:\n{result.stderr}")
            
            return result.returncode == 0
                
        except Exception as e:
            print(f"ОШИБКА ПРИ ОБНОВЛЕНИИ INDEX.JS: {e}")
            return False
    
    def get_priority_list(self, report: Dict[str, Any]) -> List[str]:
        """Получает список приоритетов для обработки"""
        priorities_file = self.reports_dir / "priorities.json"
        if priorities_file.exists():
            with open(priorities_file, "r", encoding="utf-8") as f:
                priorities = json.load(f)
                return priorities.get("order", [])
        
        # Если файла нет, создаем базовый список
        return [
            "morphic", "objects", "blocks", "gui", "byob",
            "threads", "lists", "tables", "store", "xml"
        ]
    
    def run_complete_pipeline(self, module_list: List[str] = None):
        """Запускает полный пайплайн модуляризации"""
        print("ЗАПУСК ПОЛНОГО ПАЙПЛАЙНА МОДУЛЯРИЗАЦИИ SNAP!")
        print("="*60)
        
        # Шаг 1: Анализ
        report = self.run_analysis()
        
        if not report:
            print("НЕ УДАЛОСЬ ВЫПОЛНИТЬ АНАЛИЗ. ПРЕРЫВАНИЕ.")
            return False
        
        # Определяем модули для обработки
        if module_list is None:
            # Берем незавершенные модули из отчета
            incomplete_modules = [m["name"] for m in report.get("incomplete", [])]
            
            # Если есть приоритеты, сортируем по ним
            priorities = self.get_priority_list(report)
            
            # Сортируем незавершенные модули по приоритету
            module_list = [m for m in priorities if m in incomplete_modules]
            
            # Добавляем оставшиеся
            remaining = [m for m in incomplete_modules if m not in module_list]
            module_list.extend(sorted(remaining))
        
        if not module_list:
            print("ВСЕ МОДУЛИ УЖЕ ЗАВЕРШЕНЫ!")
            return True
        
        print(f"\nМОДУЛИ ДЛЯ ОБРАБОТКИ ({len(module_list)}):")
        for i, module in enumerate(module_list[:20], 1):
            print(f"   {i:2d}. {module}")
        if len(module_list) > 20:
            print(f"   ... и еще {len(module_list) - 20} модулей")
        
        # Шаг 2: Глобальные функции
        if not self.generate_global_functions(module_list):
            print("ПРОДОЛЖАЕМ НЕСМОТРЯ НА ОШИБКИ...")
        
        # Шаг 3: Глобальные настройки
        if not self.generate_global_settings(module_list):
            print("ПРОДОЛЖАЕМ НЕСМОТРЯ НА ОШИБКИ...")
        
        # Шаг 4: Index.js файлы
        if not self.update_index_files(module_list):
            print("ПРОДОЛЖАЕМ НЕСМОТРЯ НА ОШИБКИ...")
        
        # Финальный анализ
        print("\n" + "="*60)
        print("ФИНАЛЬНЫЙ АНАЛИЗ")
        print("="*60)
        
        final_report = self.run_analysis()
        
        if final_report:
            summary = final_report.get("summary", {})
            print(f"\nИТОГОВАЯ СТАТИСТИКА:")
            print(f"   Всего модулей: {summary.get('total', 0)}")
            print(f"   Завершено: {summary.get('completed', 0)}")
            print(f"   Не завершено: {summary.get('incomplete', 0)}")
            print(f"   Процент завершения: {summary.get('completion_rate', '0%')}")
            
            completion_rate = float(summary.get('completion_rate', '0%').rstrip('%'))
            if completion_rate >= 90:
                print("\nОТЛИЧНАЯ РАБОТА! МОДУЛЯРИЗАЦИЯ ПОЧТИ ЗАВЕРШЕНА!")
            elif completion_rate >= 70:
                print("\nХОРОШИЙ ПРОГРЕСС! ПРОДОЛЖАЙТЕ В ТОМ ЖЕ ДУХЕ!")
            else:
                print("\nЕСТЬ НАД ЧЕМ ПОРАБОТАТЬ. ПРОДОЛЖАЙТЕ!")
        
        return True
    
    def run_interactive(self):
        """Запускает интерактивный режим"""
        print("\n" + "="*60)
        print("ИНТЕРАКТИВНЫЙ РЕЖИМ МОДУЛЯРИЗАЦИИ")
        print("="*60)
        
        while True:
            print("\nВыберите действие:")
            print("  1. Полный анализ состояния")
            print("  2. Генерация глобальных функций")
            print("  3. Генерация глобальных настроек")
            print("  4. Обновление index.js файлов")
            print("  5. Запуск полного пайплайна")
            print("  6. Обработать конкретные модули")
            print("  0. Выход")
            
            choice = input("\nВаш выбор: ").strip()
            
            if choice == "0":
                print("\nДО СВИДАНИЯ!")
                break
            elif choice == "1":
                self.run_analysis()
            elif choice == "2":
                modules = input("Модули (через пробел, Enter для всех): ").strip()
                module_list = modules.split() if modules else None
                self.generate_global_functions(module_list)
            elif choice == "3":
                modules = input("Модули (через пробел, Enter для всех): ").strip()
                module_list = modules.split() if modules else None
                self.generate_global_settings(module_list)
            elif choice == "4":
                modules = input("Модули (через пробел, Enter для всех): ").strip()
                module_list = modules.split() if modules else None
                self.update_index_files(module_list)
            elif choice == "5":
                self.run_complete_pipeline()
            elif choice == "6":
                modules = input("Модули для обработки (через пробел): ").strip()
                if modules:
                    module_list = modules.split()
                    self.run_complete_pipeline(module_list)
                else:
                    print("НЕ УКАЗАНЫ МОДУЛИ")
            else:
                print("НЕВЕРНЫЙ ВЫБОР")

def main():
    """Основная функция"""
    modularizer = SnapModularizer()
    
    # Проверяем аргументы командной строки
    if len(sys.argv) > 1:
        if sys.argv[1] == "--interactive" or sys.argv[1] == "-i":
            modularizer.run_interactive()
        elif sys.argv[1] == "--analyze" or sys.argv[1] == "-a":
            modularizer.run_analysis()
        elif sys.argv[1] == "--pipeline" or sys.argv[1] == "-p":
            module_list = sys.argv[2:] if len(sys.argv) > 2 else None
            modularizer.run_complete_pipeline(module_list)
        elif sys.argv[1] == "--help" or sys.argv[1] == "-h":
            print_help()
        else:
            # Обрабатываем конкретные модули
            modularizer.run_complete_pipeline(sys.argv[1:])
    else:
        # Запускаем интерактивный режим по умолчанию
        modularizer.run_interactive()

def print_help():
    """Выводит справку"""
    print("""
Snap! Modularization Tool

Использование:
  python modularize.py [опции] [модули...]

Опции:
  -i, --interactive   Интерактивный режим
  -a, --analyze       Только анализ состояния
  -p, --pipeline      Запуск полного пайплайна
  -h, --help          Эта справка

Примеры:
  python modularize.py --interactive
  python modularize.py --analyze
  python modularize.py --pipeline
  python modularize.py morphic objects blocks
  python modularize.py
""")

if __name__ == "__main__":
    main()"
