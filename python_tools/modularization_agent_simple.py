#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Простой агент модуляризации Snap!
"""

import os
import json
from pathlib import Path
from typing import List, Dict, Any, Optional
from datetime import datetime

class ModularizationAgent:
    def __init__(self, src_dir: str = "../src"):
        """Инициализация агента"""
        self.src_dir = Path(src_dir).resolve()
        self.modules_dir = self.src_dir / "modules"
        self.reports_dir = Path("reports")
        self.reports_dir.mkdir(exist_ok=True)
        
        print("АГЕНТ МОДУЛЯРИЗАЦИИ ИНИЦИАЛИЗИРОВАН")
        print(f"Директория src: {self.src_dir}")
        print(f"Директория modules: {self.modules_dir}")
    
    def analyze_module(self, module_name: str) -> Dict[str, Any]:
        """Анализирует модуль"""
        print(f"\nАНАЛИЗ МОДУЛЯ: {module_name}")
        print("=" * 60)
        
        module_path = self.modules_dir / module_name
        if not module_path.exists():
            print(f"ОШИБКА: Модуль не найден: {module_path}")
            return {"error": "Module not found", "module": module_name}
        
        result = {
            "module": module_name,
            "files": [],
            "problems": [],
            "status": "analyzed"
        }
        
        # Простой анализ: проверяем наличие ключевых файлов
        key_files = ["index.js", "global_functions.js", "global_settings.js"]
        
        for filename in key_files:
            filepath = module_path / filename
            if filepath.exists():
                result["files"].append(filename)
                print(f"  НАЙДЕН: {filename}")
            else:
                result["problems"].append(f"Отсутствует: {filename}")
                print(f"  ОТСУТСТВУЕТ: {filename}")
        
        # Проверяем наличие классов
        js_files = list(module_path.glob("*.js"))
        classes = [f.name for f in js_files if f.name[0].isupper() and f.name != "index.js"]
        
        if classes:
            print(f"  КЛАССОВ: {len(classes)}")
            for cls in classes[:5]:  # Показываем первые 5
                print(f"    - {cls}")
            if len(classes) > 5:
                print(f"    ... и еще {len(classes) - 5}")
        
        result["classes"] = classes
        
        if result["problems"]:
            print(f"\nПРОБЛЕМЫ: {len(result['problems'])}")
            for problem in result["problems"]:
                print(f"  - {problem}")
        else:
            print("\nПРОБЛЕМ НЕ НАЙДЕНО")
        
        return result
    
    def fix_module(self, module_name: str) -> Dict[str, Any]:
        """Исправляет модуль"""
        print(f"\nИСПРАВЛЕНИЕ МОДУЛЯ: {module_name}")
        print("=" * 60)
        
        analysis = self.analyze_module(module_name)
        
        if "error" in analysis:
            return analysis
        
        fixes = []
        
        # Простое исправление: создаем недостающие файлы
        module_path = self.modules_dir / module_name
        
        if "index.js" not in analysis["files"]:
            index_content = f"// Index for {module_name}\n\n"
            for cls in analysis["classes"]:
                index_content += f"export {{ {cls} }} from \"./{cls}.js\";\n"
            
            index_file = module_path / "index.js"
            with open(index_file, "w", encoding="utf-8") as f:
                f.write(index_content)
            fixes.append("Создан index.js")
            print("  СОЗДАН: index.js")
        
        analysis["fixes"] = fixes
        analysis["status"] = "fixed"
        
        if fixes:
            print(f"\nПРИМЕНЕНЫ ИСПРАВЛЕНИЯ: {len(fixes)}")
            for fix in fixes:
                print(f"  - {fix}")
        else:
            print("\nИСПРАВЛЕНИЯ НЕ ТРЕБУЮТСЯ")
        
        return analysis

def main():
    """Основная функция"""
    import sys
    
    if len(sys.argv) < 2:
        print("Использование: python modularization_agent_simple.py <модуль> [--fix]")
        print("Пример: python modularization_agent_simple.py morphic")
        return
    
    module_name = sys.argv[1]
    should_fix = len(sys.argv) > 2 and sys.argv[2] == "--fix"
    
    try:
        agent = ModularizationAgent()
        
        if should_fix:
            result = agent.fix_module(module_name)
        else:
            result = agent.analyze_module(module_name)
        
        # Сохраняем отчет
        report_file = agent.reports_dir / f"agent_report_{module_name}.json"
        with open(report_file, "w", encoding="utf-8") as f:
            json.dump(result, f, indent=2, ensure_ascii=False)
        print(f"\nОтчет сохранен: {report_file}")
        
    except Exception as e:
        print(f"ОШИБКА: {e}")

if __name__ == "__main__":
    main()