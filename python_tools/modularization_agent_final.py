#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Агент модуляризации Snap! - финальная версия
"""

import os
import json
import sys
from pathlib import Path
from typing import List, Dict, Any, Optional
from datetime import datetime

class ModularizationAgent:
    def __init__(self):
        """Инициализация агента с правильными путями"""
        # Текущая директория - python_tools
        current_dir = Path(__file__).parent
        # Поднимаемся на уровень выше (в Snap), затем в src/modules
        self.src_dir = current_dir.parent / "src"
        self.modules_dir = self.src_dir / "modules"
        self.reports_dir = current_dir / "reports"
        self.reports_dir.mkdir(exist_ok=True)
        
        print("АГЕНТ МОДУЛЯРИЗАЦИИ ИНИЦИАЛИЗИРОВАН")
        print(f"Текущая директория: {current_dir}")
        print(f"Директория src: {self.src_dir}")
        print(f"Директория modules: {self.modules_dir}")
        
        if not self.modules_dir.exists():
            print(f"ОШИБКА: Директория modules не найдена!")
            print(f"Проверьте путь: {self.modules_dir}")
            sys.exit(1)
    
    def analyze_module(self, module_name: str) -> Dict[str, Any]:
        """Анализирует модуль"""
        print(f"\nАНАЛИЗ МОДУЛЯ: {module_name}")
        print("=" * 60)
        
        module_path = self.modules_dir / module_name
        if not module_path.exists():
            print(f"ОШИБКА: Модуль не найден: {module_path}")
            return {"error": "Module not found", "module": module_name}
        
        print(f"Модуль найден: {module_path}")
        
        result = {
            "module": module_name,
            "path": str(module_path),
            "files": [],
            "classes": [],
            "problems": [],
            "status": "analyzed",
            "timestamp": datetime.now().isoformat()
        }
        
        # Проверяем ключевые файлы
        key_files = ["index.js", "global_functions.js", "global_settings.js"]
        
        for filename in key_files:
            filepath = module_path / filename
            if filepath.exists():
                result["files"].append(filename)
                print(f"  НАЙДЕН: {filename}")
                
                # Проверяем содержимое
                self._check_file_content(filepath, filename, result)
            else:
                result["problems"].append(f"Отсутствует: {filename}")
                print(f"  ОТСУТСТВУЕТ: {filename}")
        
        # Ищем файлы классов (начинаются с заглавной буквы)
        for file in module_path.iterdir():
            if file.is_file() and file.suffix == ".js":
                if file.name[0].isupper() and file.name not in key_files:
                    class_name = file.stem
                    result["classes"].append(class_name)
        
        if result["classes"]:
            print(f"  НАЙДЕНО КЛАССОВ: {len(result['classes'])}")
            for cls in result["classes"][:10]:  # Показываем первые 10
                print(f"    - {cls}.js")
            if len(result["classes"]) > 10:
                print(f"    ... и еще {len(result['classes']) - 10}")
        
        # Проверяем index.js на экспорты
        if "index.js" in result["files"]:
            self._check_index_exports(module_path, result)
        
        if result["problems"]:
            print(f"\nНАЙДЕНЫ ПРОБЛЕМЫ ({len(result['problems'])}):")
            for problem in result["problems"][:20]:  # Показываем первые 20
                print(f"  - {problem}")
            if len(result["problems"]) > 20:
                print(f"  ... и еще {len(result['problems']) - 20}")
        else:
            print("\nПРОБЛЕМ НЕ НАЙДЕНО - МОДУЛЬ ГОТОВ!")
        
        return result
    
    def _check_file_content(self, filepath: Path, filename: str, result: Dict[str, Any]):
        """Проверяет содержимое файла"""
        try:
            with open(filepath, "r", encoding="utf-8") as f:
                content = f.read()
            
            if filename == "global_settings.js":
                # Проверяем импорты
                if "new Point" in content and "import { Point }" not in content:
                    result["problems"].append(f"global_settings.js: используется Point без импорта")
                if "new Color" in content and "import { Color }" not in content:
                    result["problems"].append(f"global_settings.js: используется Color без импорта")
                if "export " not in content:
                    result["problems"].append(f"global_settings.js: нет экспортов")
            
            elif filename == "global_functions.js":
                if "export function" not in content and "export const" not in content and "export let" not in content:
                    result["problems"].append(f"global_functions.js: нет экспортируемых функций")
            
            elif filename.endswith(".js") and filename[0].isupper():
                class_name = filepath.stem
                if f"function {class_name}" in content and f"export function {class_name}" not in content:
                    result["problems"].append(f"{filename}: класс не экспортируется")
                    
        except Exception as e:
            result["problems"].append(f"Ошибка при чтении {filename}: {e}")
    
    def _check_index_exports(self, module_path: Path, result: Dict[str, Any]):
        """Проверяет экспорты в index.js"""
        index_file = module_path / "index.js"
        try:
            with open(index_file, "r", encoding="utf-8") as f:
                content = f.read()
            
            # Проверяем экспорты для классов
            for class_name in result["classes"]:
                export_found = False
                patterns = [
                    f"export {{ {class_name} }} from",
                    f"export {{{class_name}}} from",
                    f"export * from \"./{class_name}.js\";"
                ]
                
                for pattern in patterns:
                    if pattern in content:
                        export_found = True
                        break
                
                if not export_found:
                    result["problems"].append(f"index.js: нет экспорта для класса {class_name}")
            
            # Проверяем экспорты для глобальных файлов
            if "global_functions.js" in result["files"]:
                if "export * from \"./global_functions.js\";" not in content:
                    result["problems"].append(f"index.js: нет экспорта для global_functions.js")
            
            if "global_settings.js" in result["files"]:
                if "export * from \"./global_settings.js\";" not in content:
                    result["problems"].append(f"index.js: нет экспорта для global_settings.js")
                    
        except Exception as e:
            result["problems"].append(f"Ошибка при проверке index.js: {e}")
    
    def fix_module(self, module_name: str) -> Dict[str, Any]:
        """Исправляет проблемы в модуле"""
        print(f"\nИСПРАВЛЕНИЕ МОДУЛЯ: {module_name}")
        print("=" * 60)
        
        # Сначала анализируем
        analysis = self.analyze_module(module_name)
        
        if "error" in analysis:
            return analysis
        
        fixes = []
        module_path = self.modules_dir / module_name
        
        # Исправляем global_settings.js если нужно
        gs_file = module_path / "global_settings.js"
        if gs_file.exists():
            fixes.extend(self._fix_global_settings(gs_file))
        
        # Исправляем index.js если нужно
        index_file = module_path / "index.js"
        if index_file.exists():
            fixes.extend(self._fix_index_file(index_file, analysis))
        
        analysis["fixes"] = fixes
        analysis["status"] = "fixed" if fixes else "already_ok"
        analysis["timestamp_fixed"] = datetime.now().isoformat()
        
        if fixes:
            print(f"\nПРИМЕНЕНЫ ИСПРАВЛЕНИЯ ({len(fixes)}):")
            for fix in fixes:
                print(f"  - {fix}")
        else:
            print("\nИСПРАВЛЕНИЯ НЕ ТРЕБУЮТСЯ")
        
        return analysis
    
    def _fix_global_settings(self, filepath: Path) -> List[str]:
        """Исправляет global_settings.js"""
        fixes = []
        try:
            with open(filepath, "r", encoding="utf-8") as f:
                content = f.read()
            
            new_content = content
            
            # Добавляем импорт Point если используется
            if "new Point" in content and "import { Point }" not in content:
                # Ищем место для импорта (после комментариев в начале)
                lines = content.split("\n")
                for i, line in enumerate(lines):
                    if line.strip().startswith("//"):
                        # Добавляем после комментариев
                        lines.insert(i + 1, "import { Point } from \"./Point.js\";")
                        fixes.append("Добавлен импорт Point")
                        break
                new_content = "\n".join(lines)
            
            # Записываем исправления если есть
            if new_content != content:
                # Создаем backup
                backup_path = filepath.with_suffix(f".js.backup_{datetime.now().strftime('%Y%m%d_%H%M%S')}")
                with open(backup_path, "w", encoding="utf-8") as f:
                    f.write(content)
                
                with open(filepath, "w", encoding="utf-8") as f:
                    f.write(new_content)
                
                print(f"  ИСПРАВЛЕН: {filepath.name}")
                
        except Exception as e:
            print(f"  ОШИБКА при исправлении {filepath.name}: {e}")
        
        return fixes
    
    def _fix_index_file(self, filepath: Path, analysis: Dict[str, Any]) -> List[str]:
        """Исправляет index.js"""
        fixes = []
        try:
            with open(filepath, "r", encoding="utf-8") as f:
                content = f.read()
            
            lines = content.split("\n")
            new_lines = lines.copy()
            
            # Добавляем недостающие экспорты для классов
            for class_name in analysis["classes"]:
                export_line = f"export {{ {class_name} }} from \"./{class_name}.js\";"
                export_found = any(export_line in line for line in lines)
                
                if not export_found:
                    # Находим место для добавления (после последнего экспорта)
                    insert_pos = len(lines)
                    for i, line in enumerate(lines):
                        if line.strip().startswith("export"):
                            insert_pos = i + 1
                    
                    new_lines.insert(insert_pos, export_line)
                    fixes.append(f"Добавлен экспорт для {class_name}")
            
            # Собираем обратно
            new_content = "\n".join(new_lines)
            
            if new_content != content:
                # Создаем backup
                backup_path = filepath.with_suffix(f".js.backup_{datetime.now().strftime('%Y%m%d_%H%M%S')}")
                with open(backup_path, "w", encoding="utf-8") as f:
                    f.write(content)
                
                with open(filepath, "w", encoding="utf-8") as f:
                    f.write(new_content)
                
                print(f"  ИСПРАВЛЕН: {filepath.name}")
                
        except Exception as e:
            print(f"  ОШИБКА при исправлении {filepath.name}: {e}")
        
        return fixes

def main():
    """Основная функция"""
    if len(sys.argv) < 2:
        print("Использование: python modularization_agent_final.py <модуль> [--fix]")
        print("Примеры:")
        print("  python modularization_agent_final.py morphic          # Анализ")
        print("  python modularization_agent_final.py morphic --fix    # Анализ и исправление")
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
        print(f"\nОТЧЕТ СОХРАНЕН: {report_file}")
        
    except Exception as e:
        print(f"КРИТИЧЕСКАЯ ОШИБКА: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    main()