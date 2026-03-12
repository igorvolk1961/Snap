#!/usr/bin/env python3
"""
Генерация глобальных функций для модулей
"""

import re
from pathlib import Path
from typing import List, Dict, Any

class GlobalFunctionsGenerator:
    def __init__(self, src_dir: str = "../src"):
        self.src_dir = Path(src_dir)
        self.modules_dir = self.src_dir / "modules"
    
    def extract_global_functions(self, source_file: Path) -> List[Dict[str, Any]]:
        """Извлекает глобальные функции из исходного файла"""
        functions = []
        
        if not source_file.exists():
            print(f" Исходный файл не найден: {source_file}")
            return functions
        
        content = source_file.read_text(encoding="utf-8")
        
        # Паттерны для поиска глобальных функций
        patterns = [
            # function name() {
            r'^function\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*\([^)]*\)\s*{',
            # name = function() {
            r'^([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*function\s*\([^)]*\)\s*{',
            # name: function() {
            r'^\s*([a-zA-Z_][a-zA-Z0-9_]*)\s*:\s*function\s*\([^)]*\)\s*{',
        ]
        
        lines = content.split('\n')
        
        for i, line in enumerate(lines):
            for pattern in patterns:
                match = re.search(pattern, line)
                if match:
                    func_name = match.group(1)
                    
                    # Пропускаем конструкторы классов (начинаются с заглавной буквы)
                    if func_name[0].isupper() and 'Morph' not in func_name:
                        continue
                    
                    # Пропускаем методы классов
                    if i > 0 and 'prototype' in lines[i-1]:
                        continue
                    
                    # Находим тело функции
                    body_start = i
                    body_end = self.find_function_end(lines, body_start)
                    
                    if body_end > body_start:
                        function_body = '\n'.join(lines[body_start:body_end])
                        
                        functions.append({
                            'name': func_name,
                            'line': i + 1,
                            'body': function_body,
                            'is_exported': 'export ' in function_body
                        })
        
        return functions
    
    def find_function_end(self, lines: List[str], start_idx: int) -> int:
        """Находит конец функции"""
        brace_count = 0
        in_string = False
        string_char = None
        
        for i in range(start_idx, len(lines)):
            line = lines[i]
            
            for char in line:
                if not in_string:
                    if char in ['"', "'"]:
                        in_string = True
                        string_char = char
                    elif char == '{':
                        brace_count += 1
                    elif char == '}':
                        brace_count -= 1
                        if brace_count == 0:
                            return i + 1
                else:
                    if char == string_char and lines[i-1][-1] != '\\':
                        in_string = False
                        string_char = None
        
        return len(lines)
    
    def generate_global_functions_file(self, module_name: str, functions: List[Dict[str, Any]]) -> str:
        """Генерирует файл с глобальными функциями"""
        if not functions:
            return "// No global functions found\n"
        
        content = f"// Global functions for {module_name}\n"
        content += f"// Extracted from {module_name}.js\n\n"
        
        for func in functions:
            func_name = func['name']
            func_body = func['body']
            
            # Добавляем export если его нет
            if not func['is_exported']:
                if func_body.startswith('function '):
                    func_body = func_body.replace('function ', 'export function ', 1)
                elif ' = function' in func_body:
                    # Для присваиваний вида name = function
                    func_body = f'export {func_body}'
                elif ': function' in func_body:
                    # Для объектов
                    func_body = f'export {func_body}'
            
            content += func_body + '\n\n'
        
        return content
    
    def process_module(self, module_name: str) -> bool:
        """Обрабатывает один модуль"""
        print(f"\n Обработка модуля: {module_name}")
        
        # Проверяем существование модуля
        module_path = self.modules_dir / module_name
        if not module_path.exists():
            print(f"    Папка модуля не найдена: {module_path}")
            return False
        
        # Проверяем существование исходного файла
        source_file = self.src_dir / f"{module_name}.js"
        if not source_file.exists():
            print(f"    Исходный файл не найден: {source_file}")
            return False
        
        # Извлекаем глобальные функции
        functions = self.extract_global_functions(source_file)
        print(f"    Найдено глобальных функций: {len(functions)}")
        
        if not functions:
            print(f"     Глобальные функции не найдены")
            # Создаем пустой файл
            output_content = f"// Global functions for {module_name}\n"
            output_content += "// No global functions found in source file\n"
        else:
            # Генерируем файл
            output_content = self.generate_global_functions_file(module_name, functions)
            
            # Выводим список функций
            print(f"    Функции:")
            for func in functions:
                print(f"      - {func['name']} (строка {func['line']})")
        
        # Сохраняем файл
        output_file = module_path / "global_functions.js"
        output_file.write_text(output_content, encoding="utf-8")
        print(f"    Файл сохранен: {output_file.relative_to(self.src_dir)}")
        
        return True
    
    def process_all(self, module_list: List[str] = None) -> Dict[str, Any]:
        """Обрабатывает все модули"""
        results = {
            "processed": 0,
            "failed": 0,
            "modules": {}
        }
        
        if module_list is None:
            # Получаем все модули
            module_list = [d.name for d in self.modules_dir.iterdir() 
                          if d.is_dir() and d.name != "docs"]
        
        print(f" Начинаем генерацию глобальных функций")
        print(f" Всего модулей: {len(module_list)}")
        print("=" * 60)
        
        for module_name in module_list:
            success = self.process_module(module_name)
            
            if success:
                results["processed"] += 1
                results["modules"][module_name] = "success"
            else:
                results["failed"] += 1
                results["modules"][module_name] = "failed"
        
        print(f"\n Готово!")
        print(f" Успешно обработано: {results['processed']}")
        print(f" Не удалось обработать: {results['failed']}")
        
        return results

def main():
    """Основная функция"""
    import sys
    import json
    
    generator = GlobalFunctionsGenerator()
    
    # Проверяем аргументы командной строки
    if len(sys.argv) > 1:
        # Обрабатываем конкретные модули
        modules = sys.argv[1:]
        results = generator.process_all(modules)
    else:
        # Обрабатываем все модули
        results = generator.process_all()
    
    # Сохраняем результаты
    report_file = Path("python_tools/reports/global_functions_report.json")
    with open(report_file, "w", encoding="utf-8") as f:
        json.dump(results, f, indent=2, ensure_ascii=False)
    
    print(f"\nОтчет сохранен: {report_file}")

if __name__ == "__main__":
    main()