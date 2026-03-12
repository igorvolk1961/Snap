#!/usr/bin/env python3
"""
Простой скрипт для анализа состояния модуляризации
"""

import json
import sys
from pathlib import Path

def analyze_modules():
    """Анализирует состояние модулей"""
    src_dir = Path("../src")
    modules_dir = src_dir / "modules"
    reports_dir = Path("reports")
    
    if not modules_dir.exists():
        print(f"Папка modules не найдена: {modules_dir}")
        return
    
    # Получаем все папки модулей
    modules = [d for d in modules_dir.iterdir() if d.is_dir() and d.name != "docs"]
    
    print("\n" + "="*60)
    print("АНАЛИЗ СОСТОЯНИЯ МОДУЛЯРИЗАЦИИ SNAP!")
    print("="*60)
    
    completed = []
    incomplete = []
    modules_stats = {}
    
    for module_path in modules:
        module_name = module_path.name
        stats = {
            "name": module_name,
            "has_documentation": False,
            "has_global_functions": False,
            "has_global_settings": False,
            "classes": [],
            "other_files": [],
            "index_exists": False
        }
        
        # Проверяем файлы в модуле
        for file in module_path.iterdir():
            if file.is_file():
                filename = file.name
                
                if filename == "morphic_documentation.js" or "documentation" in filename:
                    stats["has_documentation"] = True
                elif filename == "global_functions.js":
                    stats["has_global_functions"] = True
                elif filename == "global_settings.js":
                    stats["has_global_settings"] = True
                elif filename == "index.js":
                    stats["index_exists"] = True
                elif filename.endswith(".js") and filename != "index.js":
                    # Проверяем, является ли файл классом
                    class_name = filename.replace(".js", "")
                    if class_name[0].isupper():
                        stats["classes"].append(class_name)
                    else:
                        stats["other_files"].append(filename)
        
        modules_stats[module_name] = stats
        
        # Проверяем, завершен ли модуль
        is_complete = (
            stats["has_documentation"] or module_name != "morphic" and
            stats["has_global_functions"] and
            stats["has_global_settings"] and
            stats["index_exists"]
        )
        
        if is_complete:
            completed.append(module_name)
        else:
            incomplete.append({
                "name": module_name,
                "stats": stats,
                "missing": {
                    "documentation": not stats["has_documentation"],
                    "global_functions": not stats["has_global_functions"],
                    "global_settings": not stats["has_global_settings"],
                    "index": not stats["index_exists"]
                }
            })
    
    # Создаем отчет
    report = {
        "total_modules": len(modules),
        "completed": completed,
        "incomplete": incomplete,
        "modules_stats": modules_stats,
        "summary": {
            "total": len(modules),
            "completed": len(completed),
            "incomplete": len(incomplete),
            "completion_rate": f"{(len(completed) / len(modules) * 100):.1f}%" if modules else "0%"
        }
    }
    
    # Выводим отчет
    summary = report["summary"]
    print(f"\nСводка:")
    print(f"   Всего модулей: {summary['total']}")
    print(f"   Завершено: {summary['completed']}")
    print(f"   Не завершено: {summary['incomplete']}")
    print(f"   Процент завершения: {summary['completion_rate']}")
    
    if incomplete:
        print(f"\nНезавершенные модули:")
        for inc in incomplete[:10]:  # Показываем первые 10
            print(f"\n   {inc['name']}:")
            print(f"      Классов: {len(inc['stats']['classes'])}")
            
            missing_list = []
            if inc["missing"]["documentation"]:
                missing_list.append("документация")
            if inc["missing"]["global_functions"]:
                missing_list.append("глобальные функции")
            if inc["missing"]["global_settings"]:
                missing_list.append("глобальные настройки")
            if inc["missing"]["index"]:
                missing_list.append("index.js")
            
            if missing_list:
                print(f"      Отсутствует: {', '.join(missing_list)}")
        
        if len(incomplete) > 10:
            print(f"   ... и еще {len(incomplete) - 10} модулей")
    
    # Сохраняем отчет
    reports_dir.mkdir(exist_ok=True)
    report_file = reports_dir / "simple_analysis.json"
    with open(report_file, "w", encoding="utf-8") as f:
        json.dump(report, f, indent=2, ensure_ascii=False)
    
    print(f"\nОтчет сохранен: {report_file}")
    
    # Рекомендации
    print(f"\nРЕКОМЕНДАЦИИ:")
    print("1. Начните с модулей, у которых больше всего классов")
    print("2. Сначала обработайте базовые модули: morphic, objects, blocks")
    print("3. Используйте инструменты в python_tools/ для генерации недостающих файлов")
    
    return report

if __name__ == "__main__":
    analyze_modules()
