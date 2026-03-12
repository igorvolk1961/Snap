#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Улучшенный агент модуляризации
"""

import os
import json
import sys
import re
from pathlib import Path
from typing import List, Dict, Any, Optional
from datetime import datetime

class ImprovedModularizationAgent:
    def __init__(self):
        """Инициализация агента"""
        current_dir = Path(__file__).parent
        self.src_dir = current_dir.parent / "src"
        self.modules_dir = self.src_dir / "modules"
        self.reports_dir = current_dir / "reports"
        self.reports_dir.mkdir(exist_ok=True)
        
        print("УЛУЧШЕННЫЙ АГЕНТ МОДУЛЯРИЗАЦИИ")
        print(f"Директория modules: {self.modules_dir}")
        
        if not self.modules_dir.exists():
            print(f"ОШИБКА: Директория modules не найдена!")
            sys.exit(1)
    
    def analyze_module(self, module_name: str) -> Dict[str, Any]:
        """Анализирует модуль с улучшенной проверкой"""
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
            "exported_classes": [],
            "problems": [],
            "warnings": [],
            "status": "analyzed",
            "timestamp": datetime.now().isoformat()
        }
        
        # Собираем информацию о всех файлах
        for file in module_path.iterdir():
            if file.is_file() and file.suffix == ".js":
                filename = file.name
                result["files"].append(filename)
                
                # Анализируем файл
                self._analyze_file(file, filename, result)
        
        # Проверяем index.js
        self._check_index_exports(module_path, result)
        
        # Проверяем global_settings.js
        self._check_global_settings(module_path, result)
        
        # Выводим результаты
        print(f"\nФайлов: {len(result['files'])}")
        print(f"Классов: {len(result['classes'])}")
        print(f"Экспортируется: {len(result['exported_classes'])}")
        
        if result["warnings"]:
            print(f"\nПРЕДУПРЕЖДЕНИЯ ({len(result['warnings'])}):")
            for warning in result["warnings"][:10]:
                print(f"  ! {warning}")
            if len(result["warnings"]) > 10:
                print(f"  ... и еще {len(result['warnings']) - 10}")
        
        if result["problems"]:
            print(f"\nПРОБЛЕМЫ ({len(result['problems'])}):")
            for problem in result["problems"][:10]:
                print(f"  X {problem}")
            if len(result["problems"]) > 10:
                print(f"  ... и еще {len(result['problems']) - 10}")
        else:
            print("\nПРОБЛЕМ НЕ НАЙДЕНО")
        
        return result
    
    def _analyze_file(self, file_path: Path, filename: str, result: Dict[str, Any]):
        """Анализирует файл"""
        try:
            with open(file_path, "r", encoding="utf-8") as f:
                content = f.read()
            
            # Определяем тип файла
            if filename == "index.js":
                result["has_index"] = True
                result["index_content"] = content
            elif filename == "global_functions.js":
                result["has_global_functions"] = True
            elif filename == "global_settings.js":
                result["has_global_settings"] = True
            elif filename == "browser_mocks.js":
                result["has_browser_mocks"] = True
            elif filename[0].isupper():  # Класс
                class_name = file_path.stem
                result["classes"].append(class_name)
                
                # Проверяем, что экспортируется
                export_patterns = [
                    f"export {{ {class_name} }}",
                    f"export function {class_name}",
                    f"export {class_name} = function",
                    f"export class {class_name}",
                    f"export {{ {class_name} }} from"
                ]
                
                exported = any(pattern in content for pattern in export_patterns)
                if exported:
                    result["exported_classes"].append(class_name)
                else:
                    # Ищем экспорт других имен
                    export_match = re.search(r'export\s+{\s*([^}]+)\s*}', content)
                    if export_match:
                        exported_names = [name.strip() for name in export_match.group(1).split(',')]
                        for name in exported_names:
                            if name != class_name:
                                result["warnings"].append(f"{filename}: экспортируется '{name}', а не '{class_name}'")
                    else:
                        result["problems"].append(f"{filename}: класс не экспортируется")
                        
        except Exception as e:
            result["problems"].append(f"Ошибка при анализе {filename}: {e}")
    
    def _check_index_exports(self, module_path: Path, result: Dict[str, Any]):
        """Проверяет экспорты в index.js"""
        if not result.get("has_index"):
            result["problems"].append("Отсутствует index.js")
            return
        
        content = result.get("index_content", "")
        
        # Проверяем экспорты для всех файлов классов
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
        
        # Проверяем экспорты для специальных файлов
        special_files = [
            ("global_functions.js", "global_functions"),
            ("global_settings.js", "global_settings"),
            ("browser_mocks.js", "browser_mocks"),
            ("retina_display_support.js", "retina_display_support")
        ]
        
        for filename, file_key in special_files:
            file_path = module_path / filename
            if file_path.exists():
                export_line = f"export * from \"./{filename}\";"
                if export_line not in content:
                    result["warnings"].append(f"index.js: нет экспорта для {filename}")
    
    def _check_global_settings(self, module_path: Path, result: Dict[str, Any]):
        """Проверяет global_settings.js"""
        if not result.get("has_global_settings"):
            return
        
        gs_file = module_path / "global_settings.js"
        try:
            with open(gs_file, "r", encoding="utf-8") as f:
                content = f.read()
            
            # Проверяем импорты
            if "new Point" in content and "import { Point }" not in content:
                result["problems"].append("global_settings.js: используется Point без импорта")
            
            if "new Color" in content and "import { Color }" not in content:
                result["problems"].append("global_settings.js: используется Color без импорта")
            
            # Проверяем экспорты
            if "export " not in content:
                result["problems"].append("global_settings.js: нет экспортов")
                
        except Exception as e:
            result["problems"].append(f"Ошибка при проверке global_settings.js: {e}")
    
    def fix_module(self, module_name: str) -> Dict[str, Any]:
        """Исправляет проблемы в модуле"""
        print(f"\nИСПРАВЛЕНИЕ МОДУЛЯ: {module_name}")
        print("=" * 60)
        
        analysis = self.analyze_module(module_name)
        
        if "error" in analysis:
            return analysis
        
        fixes = []
        module_path = self.modules_dir / module_name
        
        # Исправляем index.js
        if analysis.get("has_index"):
            fixes.extend(self._fix_index_file(module_path, analysis))
        
        # Исправляем global_settings.js
        if analysis.get("has_global_settings"):
            fixes.extend(self._fix_global_settings(module_path))
        
        analysis["fixes"] = fixes
        analysis["status"] = "fixed" if fixes else "already_ok"
        analysis["timestamp_fixed"] = datetime.now().isoformat()
        
        if fixes:
            print(f"\nПРИМЕНЕНЫ ИСПРАВЛЕНИЯ ({len(fixes)}):")
            for fix in fixes:
                print(f"  + {fix}")
        else:
            print("\nИСПРАВЛЕНИЯ НЕ ТРЕБУЮТСЯ")
        
        return analysis
    
    def _fix_index_file(self, module_path: Path, analysis: Dict[str, Any]) -> List[str]:
        """Исправляет index.js"""
        fixes = []
        index_file = module_path / "index.js"
        
        try:
            with open(index_file, "r", encoding="utf-8") as f:
                content = f.read()
            
            lines = content.split("\n")
            new_lines = lines.copy()
            
            # Добавляем недостающие экспорты для специальных файлов
            special_files = [
                "browser_mocks.js",
                "retina_display_support.js"
            ]
            
            for filename in special_files:
                file_path = module_path / filename
                if file_path.exists():
                    export_line = f"export * from \"./{filename}\";"
                    if export_line not in content:
                        # Добавляем в конец
                        new_lines.append(export_line)
                        fixes.append(f"Добавлен экспорт для {filename}")
            
            # Собираем обратно
            new_content = "\n".join(new_lines)
            
            if new_content != content:
                # Создаем backup
                backup_path = index_file.with_suffix(f".js.backup_{datetime.now().strftime('%Y%m%d_%H%M%S')}")
                with open(backup_path, "w", encoding="utf-8") as f:
                    f.write(content)
                
                with open(index_file, "w", encoding="utf-8") as f:
                    f.write(new_content)
                
                print(f"  Исправлен: index.js")
                
        except Exception as e:
            print(f"  Ошибка при исправлении index.js: {e}")
        
        return fixes
    
    def _fix_global_settings(self, module_path: Path) -> List[str]:
        """Исправляет global_settings.js"""
        fixes = []
        gs_file = module_path / "global_settings.js"
        
        try:
            with open(gs_file, "r", encoding="utf-8") as f:
                content = f.read()
            
            # Пока просто проверяем, не исправляем автоматически
            # (это сложная операция, требующая анализа контекста)
            
        except Exception as e:
            print(f"  Ошибка при проверке global_settings.js: {e}")
        
        return fixes

def main():
    """Основная функция"""
    if len(sys.argv) < 2:
        print("Использование: python modularization_agent_improved.py <модуль> [--fix]")
        print("Пример: python modularization_agent_improved.py morphic --fix")
        return
    
    module_name = sys.argv[1]
    should_fix = len(sys.argv) > 2 and sys.argv[2] == "--fix"
    
    try:
        agent = ImprovedModularizationAgent()
        
        if should_fix:
            result = agent.fix_module(module_name)
        else:
            result = agent.analyze_module(module_name)
        
        # Сохраняем отчет
        report_file = agent.reports_dir / f"improved_agent_report_{module_name}.json"
        with open(report_file, "w", encoding="utf-8") as f:
            json.dump(result, f, indent=2, ensure_ascii=False)
        print(f"\nОТЧЕТ СОХРАНЕН: {report_file}")
        
    except Exception as e:
        print(f"КРИТИЧЕСКАЯ ОШИБКА: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    main()