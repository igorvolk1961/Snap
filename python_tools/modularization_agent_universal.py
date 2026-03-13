#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Универсальный агент модуляризации - работает с любыми глобальными файлами
"""

import os
import json
import sys
import re
from pathlib import Path
from typing import List, Dict, Any, Optional
from datetime import datetime

class UniversalModularizationAgent:
    def __init__(self):
        """Инициализация универсального агента"""
        current_dir = Path(__file__).parent
        self.src_dir = current_dir.parent / "src"
        self.modules_dir = self.src_dir / "modules"
        self.reports_dir = current_dir / "reports"
        self.reports_dir.mkdir(exist_ok=True)
        
        print("УНИВЕРСАЛЬНЫЙ АГЕНТ МОДУЛЯРИЗАЦИИ")
        print(f"Директория modules: {self.modules_dir}")
        
        if not self.modules_dir.exists():
            print(f"ОШИБКА: Директория modules не найдена!")
            sys.exit(1)
    
    def analyze_module(self, module_name: str) -> Dict[str, Any]:
        """Анализирует модуль с любыми глобальными файлами"""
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
            "global_files": [],
            "global_problems": [],
            "index_problems": [],
            "warnings": [],
            "status": "analyzed",
            "timestamp": datetime.now().isoformat()
        }
        
        # Находим все глобальные файлы
        global_file_patterns = ["global_stuff.js", "global_settings.js", 
                               "global_functions.js", "global_*.js"]
        
        for file in module_path.iterdir():
            if file.is_file() and file.suffix == ".js":
                filename = file.name
                result["files"].append(filename)
                
                # Проверяем, является ли файл глобальным
                if any(pattern.replace("*", ".*") in filename 
                       for pattern in global_file_patterns):
                    result["global_files"].append(filename)
                    self._analyze_global_file(file, result)
                # Анализ index.js
                elif filename == "index.js":
                    self._analyze_index(file, result)
        
        # Выводим результаты
        print(f"\nФайлов: {len(result['files'])}")
        print(f"Глобальных файлов: {len(result['global_files'])}")
        
        if result["global_problems"]:
            print(f"\nПРОБЛЕМЫ В ГЛОБАЛЬНЫХ ФАЙЛАХ ({len(result['global_problems'])}):")
            for problem in result["global_problems"][:10]:
                print(f"  X {problem}")
            if len(result["global_problems"]) > 10:
                print(f"  ... и еще {len(result['global_problems']) - 10}")
        
        if result["index_problems"]:
            print(f"\nПРОБЛЕМЫ В INDEX.JS ({len(result['index_problems'])}):")
            for problem in result["index_problems"]:
                print(f"  X {problem}")
        
        if result["warnings"]:
            print(f"\nПРЕДУПРЕЖДЕНИЯ ({len(result['warnings'])}):")
            for warning in result["warnings"][:10]:
                print(f"  ! {warning}")
        
        if not result["global_problems"] and not result["index_problems"]:
            print("\nПРОБЛЕМ НЕ НАЙДЕНО")
        
        return result
    
    def _analyze_global_file(self, file_path: Path, result: Dict[str, Any]):
        """Анализирует любой глобальный файл на наличие var вместо export"""
        try:
            with open(file_path, "r", encoding="utf-8") as f:
                content = f.read()
            
            filename = file_path.name
            
            # Ищем var объявления
            var_pattern = r'^\s*var\s+([A-Z][A-Za-z0-9_]*)'
            var_matches = re.findall(var_pattern, content, re.MULTILINE)
            
            if var_matches:
                for var_name in var_matches:
                    result["global_problems"].append(
                        f"{filename}: используется 'var {var_name}' вместо 'export let {var_name}'"
                    )
            
            # Ищем function объявления без export
            func_pattern = r'^\s*function\s+([a-z][A-Za-z0-9_]*)\s*\('
            func_matches = re.findall(func_pattern, content, re.MULTILINE)
            
            for func_name in func_matches:
                # Проверяем, есть ли export перед функцией
                export_pattern = f'^\s*export\s+function\s+{func_name}\s*\('
                if not re.search(export_pattern, content, re.MULTILINE):
                    result["global_problems"].append(
                        f"{filename}: функция '{func_name}' не экспортируется"
                    )
            
            # Проверяем наличие export вообще
            if "export " not in content and (var_matches or func_matches):
                result["global_problems"].append(
                    f"{filename}: нет ни одного export, но есть var/function объявления"
                )
            
            # Сохраняем найденные var имена
            if "global_vars" not in result:
                result["global_vars"] = []
            result["global_vars"].extend(var_matches)
            
            if "global_funcs" not in result:
                result["global_funcs"] = []
            result["global_funcs"].extend(func_matches)
            
        except Exception as e:
            result["global_problems"].append(f"Ошибка при анализе {file_path.name}: {e}")
    
    def _analyze_index(self, file_path: Path, result: Dict[str, Any]):
        """Анализирует index.js"""
        try:
            with open(file_path, "r", encoding="utf-8") as f:
                content = f.read()
            
            # Проверяем, есть ли экспорт для всех глобальных файлов
            for global_file in result["global_files"]:
                export_line = f"export * from \"./{global_file}\";"
                if export_line not in content:
                    result["index_problems"].append(
                        f"index.js: нет экспорта для {global_file}"
                    )
            
            # Сохраняем содержимое
            result["index_content"] = content
            
        except Exception as e:
            result["index_problems"].append(f"Ошибка при анализе index.js: {e}")
    
    def fix_module(self, module_name: str) -> Dict[str, Any]:
        """Исправляет проблемы в модуле"""
        print(f"\nИСПРАВЛЕНИЕ МОДУЛЯ: {module_name}")
        print("=" * 60)
        
        # Анализируем
        analysis = self.analyze_module(module_name)
        
        if "error" in analysis:
            return analysis
        
        fixes = []
        module_path = self.modules_dir / module_name
        
        # Исправляем все глобальные файлы
        for global_file in analysis["global_files"]:
            gs_file = module_path / global_file
            if gs_file.exists():
                fixes.extend(self._fix_global_file(gs_file, analysis))
        
        # Исправляем index.js если есть проблемы
        if analysis["index_problems"]:
            index_file = module_path / "index.js"
            if index_file.exists():
                fixes.extend(self._fix_index_file(index_file, analysis))
        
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
    
    def _fix_global_file(self, file_path: Path, analysis: Dict[str, Any]) -> List[str]:
        """Исправляет любой глобальный файл"""
        fixes = []
        
        try:
            with open(file_path, "r", encoding="utf-8") as f:
                content = f.read()
            
            # Создаем backup
            backup_path = file_path.with_suffix(f".js.backup_{datetime.now().strftime('%Y%m%d_%H%M%S')}")
            with open(backup_path, "w", encoding="utf-8") as f:
                f.write(content)
            
            # Заменяем var на export let
            new_content = content
            
            # Замена 1: var Something -> export let Something
            var_pattern = r'^(\s*)var\s+([A-Z][A-Za-z0-9_]*)'
            new_content = re.sub(var_pattern, r'\1export let \2', new_content, flags=re.MULTILINE)
            
            # Замена 2: function something( -> export function something(
            func_pattern = r'^(\s*)function\s+([a-z][A-Za-z0-9_]*)\s*\('
            new_content = re.sub(func_pattern, r'\1export function \2(', new_content, flags=re.MULTILINE)
            
            if new_content != content:
                with open(file_path, "w", encoding="utf-8") as f:
                    f.write(new_content)
                
                fixes.append(f"Исправлен {file_path.name}: var -> export let/function")
                print(f"  Исправлен: {file_path.name}")
            
        except Exception as e:
            print(f"  Ошибка при исправлении {file_path.name}: {e}")
            fixes.append(f"Ошибка при исправлении {file_path.name}: {e}")
        
        return fixes
    
    def _fix_index_file(self, file_path: Path, analysis: Dict[str, Any]) -> List[str]:
        """Исправляет index.js"""
        fixes = []
        
        try:
            with open(file_path, "r", encoding="utf-8") as f:
                content = f.read()
            
            # Создаем backup
            backup_path = file_path.with_suffix(f".js.backup_{datetime.now().strftime('%Y%m%d_%H%M%S')}")
            with open(backup_path, "w", encoding="utf-8") as f:
                f.write(content)
            
            new_content = content
            
            # Добавляем экспорт для всех глобальных файлов
            for global_file in analysis["global_files"]:
                export_line = f"export * from \"./{global_file}\";"
                if export_line not in new_content:
                    # Добавляем в конец
                    lines = new_content.split("\n")
                    lines.append(export_line)
                    new_content = "\n".join(lines)
                    
                    fixes.append(f"Добавлен экспорт для {global_file} в index.js")
            
            if new_content != content:
                with open(file_path, "w", encoding="utf-8") as f:
                    f.write(new_content)
                
                print(f"  Исправлен: {file_path.name}")
            
        except Exception as e:
            print(f"  Ошибка при исправлении {file_path.name}: {e}")
            fixes.append(f"Ошибка при исправлении {file_path.name}: {e}")
        
        return fixes

def main():
    """Основная функция"""
    if len(sys.argv) < 2:
        print("Использование: python modularization_agent_universal.py <модуль> [--fix]")
        print("Пример: python modularization_agent_universal.py lists --fix")
        return
    
    module_name = sys.argv[1]
    should_fix = len(sys.argv) > 2 and sys.argv[2] == "--fix"
    
    try:
        agent = UniversalModularizationAgent()
        
        if should_fix:
            result = agent.fix_module(module_name)
        else:
            result = agent.analyze_module(module_name)
        
        # Сохраняем отчет
        report_file = agent.reports_dir / f"universal_agent_report_{module_name}.json"
        with open(report_file, "w", encoding="utf-8") as f:
            json.dump(result, f, indent=2, ensure_ascii=False)
        print(f"\nОТЧЕТ СОХРАНЕН: {report_file}")
        
    except Exception as e:
        print(f"КРИТИЧЕСКАЯ ОШИБКА: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    main()