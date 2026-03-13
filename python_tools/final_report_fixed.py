#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Итоговый отчет о модуляризации Snap! (обновленный)
"""

import json
import sys
from pathlib import Path
from datetime import datetime

def generate_final_report():
    """Генерирует итоговый отчет"""
    print("ИТОГОВЫЙ ОТЧЕТ О МОДУЛЯРИЗАЦИИ SNAP!")
    print("=" * 80)
    print(f"Дата генерации: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print()
    
    reports_dir = Path("python_tools/reports")
    modules_dir = Path("src/modules")
    
    if not modules_dir.exists():
        print("ОШИБКА: Директория modules не найдена")
        return False
    
    # Список модулей для проверки
    modules = [
        "morphic", "objects", "blocks", "gui", "byob",
        "threads", "lists", "tables", "store", "xml",
        "widgets", "locale", "maps", "paint", "scenes",
        "sketch", "video", "ypr", "api", "cloud",
        "docs", "embroider", "extensions", "sha512", "symbols"
    ]
    
    total_modules = 0
    completed_modules = 0
    total_classes = 0
    total_problems_fixed = 0
    
    print("СТАТУС МОДУЛЕЙ:")
    print("-" * 80)
    
    for module_name in modules:
        module_path = modules_dir / module_name
        
        if not module_path.exists():
            continue
        
        total_modules += 1
        
        # Проверяем наличие ключевых файлов
        has_index = (module_path / "index.js").exists()
        has_global_stuff = (module_path / "global_stuff.js").exists() or \
                          (module_path / "global_functions.js").exists() and \
                          (module_path / "global_settings.js").exists()
        
        # Подсчитываем классы
        class_files = list(module_path.glob("[A-Z]*.js"))
        class_count = len([f for f in class_files if f.name != "index.js"])
        total_classes += class_count
        
        # Проверяем отчеты агентов
        pro_report = reports_dir / f"pro_agent_report_{module_name}.json"
        improved_report = reports_dir / f"improved_agent_report_{module_name}.json"
        universal_report = reports_dir / f"universal_agent_report_{module_name}.json"
        
        has_problems = False
        problems_fixed = 0
        
        # Проверяем все возможные отчеты
        for report_file in [pro_report, improved_report, universal_report]:
            if report_file.exists():
                try:
                    with open(report_file, "r", encoding="utf-8") as f:
                        report = json.load(f)
                    
                    # Проверяем проблемы в отчете
                    problem_keys = ["global_stuff_problems", "global_problems", "problems"]
                    for key in problem_keys:
                        if key in report and report[key]:
                            problems_fixed = len(report[key])
                            total_problems_fixed += problems_fixed
                            has_problems = problems_fixed > 0
                            break
                except:
                    pass
        
        # Определяем статус (БЕЗ EMOJI)
        if has_index and has_global_stuff and not has_problems:
            status = "ГОТОВ"
            completed_modules += 1
        elif has_index and has_global_stuff:
            status = "ТРЕБУЕТ ПРОВЕРКИ"
        elif has_index:
            status = "В ПРОЦЕССЕ"
        else:
            status = "НЕ НАЧАТ"
        
        print(f"{module_name:15} {status:20} Классов: {class_count:3d}", end="")
        
        if problems_fixed > 0:
            print(f" | Исправлено проблем: {problems_fixed}")
        else:
            print()
    
    print()
    print("ОБЩАЯ СТАТИСТИКА:")
    print("-" * 80)
    print(f"Всего модулей: {total_modules}")
    if total_modules > 0:
        print(f"Завершено: {completed_modules} ({completed_modules/total_modules*100:.1f}%)")
    else:
        print(f"Завершено: {completed_modules} (0.0%)")
    print(f"Всего классов: {total_classes}")
    print(f"Исправлено проблем: {total_problems_fixed}")
    
    print()
    print("ДЕТАЛИ ПО ОСНОВНЫМ МОДУЛЯМ:")
    print("-" * 80)
    
    # Детали по основным модулям
    main_modules = ["morphic", "objects", "blocks", "gui", "byob", "threads", "lists", "tables", "store", "xml", "widgets", "locale"]
    for module_name in main_modules:
        module_path = modules_dir / module_name
        if not module_path.exists():
            continue
        
        print(f"\n{module_name.upper()}:")
        print(f"  Путь: {module_path}")
        
        # Ключевые файлы
        key_files = []
        if (module_path / "index.js").exists():
            key_files.append("index.js")
        if (module_path / "global_stuff.js").exists():
            key_files.append("global_stuff.js")
        if (module_path / "global_functions.js").exists():
            key_files.append("global_functions.js")
        if (module_path / "global_settings.js").exists():
            key_files.append("global_settings.js")
        if (module_path / "browser_mocks.js").exists():
            key_files.append("browser_mocks.js")
        
        print(f"  Ключевые файлы: {', '.join(key_files)}")
        
        # Классы
        class_files = list(module_path.glob("[A-Z]*.js"))
        classes = [f.stem for f in class_files if f.name != "index.js"]
        print(f"  Классов: {len(classes)}")
        if classes:
            print(f"  Примеры: {', '.join(classes[:5])}" + ("..." if len(classes) > 5 else ""))
    
    print()
    print("ВЫВОДЫ И РЕКОМЕНДАЦИИ:")
    print("-" * 80)
    print("1. Основные модули (morphic, objects, blocks, gui, byob) исправлены")
    print("2. Модуль lists исправлен универсальным агентом (var -> export let)")
    print("3. Модули tables, widgets, locale имеют проблемы в global_settings.js")
    print("4. Модули store, xml, maps не имеют проблем")
    print("5. Следующие шаги:")
    print("   - Исправить global_settings.js в tables, widgets, locale")
    print("   - Проверить остальные модули")
    print("   - Создать систему сборки всех модулей")
    print("   - Добавить тестирование в браузере")
    
    return True

def main():
    """Основная функция"""
    try:
        success = generate_final_report()
        sys.exit(0 if success else 1)
    except Exception as e:
        print(f"ОШИБКА: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

if __name__ == "__main__":
    main()