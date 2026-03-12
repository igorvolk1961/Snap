#!/usr/bin/env python3
"""
Генерация глобальных настроек для модулей
"""

import re
from pathlib import Path
from typing import List, Dict, Any

class GlobalSettingsGenerator:
    def __init__(self, src_dir: str = "../src"):
        self.src_dir = Path(src_dir)
        self.modules_dir = self.src_dir / "modules"
    
    def extract_global_settings(self, source_file: Path) -> List[Dict[str, Any]]:
        """Извлекает глобальные настройки из исходного файла"""
        settings = []
        
        if not source_file.exists():
            print(f" Исходный файл не найден: {source_file}")
            return settings
        
        content = source_file.read_text(encoding="utf-8")
        
        # Паттерны для поиска глобальных настроек
        patterns = [
            # var name = value;
            r'^var\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*=',
            # let name = value;
            r'^let\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*=',
            # const name = value;
            r'^const\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*=',
            # name = value; (глобальная переменная)
            r'^([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*[^;]+;',
        ]
        
        lines = content.split('\n')
        
        for i, line in enumerate(lines):
            line_stripped = line.strip()
            
            # Пропускаем пустые строки и комментарии
            if not line_stripped or line_stripped.startswith('//'):
                continue
            
            # Пропускаем объявления внутри функций
            if i > 0 and any(keyword in lines[i-1] for keyword in ['function', '=>', '{']):
                continue
            
            for pattern in patterns:
                match = re.search(pattern, line_stripped)
                if match:
                    var_name = match.group(1)
                    
                    # Пропускаем локальные переменные в функциях
                    if self.is_local_variable(lines, i, var_name):
                        continue
                    
                    # Пропускаем свойства объектов
                    if '.' in var_name:
                        continue
                    
                    # Находим полное объявление
                    declaration = self.find_full_declaration(lines, i)
                    
                    if declaration:
                        settings.append({
                            'name': var_name,
                            'line': i + 1,
                            'declaration': declaration,
                            'is_exported': 'export ' in declaration
                        })
                    break
        
        return settings
    
    def is_local_variable(self, lines: List[str], line_idx: int, var_name: str) -> bool:
        """Проверяет, является ли переменная локальной"""
        # Ищем ближайшую функцию выше по коду
        for i in range(line_idx - 1, -1, -1):
            line = lines[i]
            if 'function' in line or '=>' in line:
                return True
            if line.strip() == '{':
                # Нашли начало блока
                for j in range(i - 1, -1, -1):
                    if 'function' in lines[j] or '=>' in lines[j]:
                        return True
                break
        return False
    
    def find_full_declaration(self, lines: List[str], start_idx: int) -> str:
        """Находит полное объявление переменной"""
        declaration_lines = []
        brace_count = 0
        bracket_count = 0
        paren_count = 0
        in_string = False
        string_char = None
        
        for i in range(start_idx, len(lines)):
            line = lines[i]
            declaration_lines.append(line)
            
            for char in line:
                if not in_string:
                    if char in ['"', "'"]:
                        in_string = True
                        string_char = char
                    elif char == '{':
                        brace_count += 1
                    elif char == '}':
                        brace_count -= 1
                    elif char == '[':
                        bracket_count += 1
                    elif char == ']':
                        bracket_count -= 1
                    elif char == '(':
                        paren_count += 1
                    elif char == ')':
                        paren_count -= 1
                    elif char == ';' and brace_count == 0 and bracket_count == 0 and paren_count == 0:
                        return '\n'.join(declaration_lines)
                else:
                    if char == string_char and (len(line) == 1 or line[line.index(char)-1] != '\\'):
                        in_string = False
                        string_char = None
            
            # Если строка заканчивается точкой с запятой и все счетчики нулевые
            if line.strip().endswith(';') and brace_count == 0 and bracket_count == 0 and paren_count == 0:
                return '\n'.join(declaration_lines)
        
        return '\n'.join(declaration_lines)
    
    def generate_global_settings_file(self, module_name: str, settings: List[Dict[str, Any]]) -> str:
        """Генерирует файл с глобальными настройками"""
        if not settings:
            return f"// Global settings for {module_name}\n// No global settings found\n"
        
        content = f"// Global settings for {module_name}\n"
        content += f"// Extracted from {module_name}.js\n\n"
        
        for setting in settings:
            declaration = setting['declaration']
            
            # Добавляем export если его нет
            if not setting['is_exported']:
                if declaration.startswith(('var ', 'let ', 'const ')):
                    declaration = declaration.replace('var ', 'export var ', 1)\
                                   .replace('let ', 'export let ', 1)\
                                   .replace('const ', 'export const ', 1)
                else:
                    # Для присваиваний без var/let/const
                    declaration = f'export {declaration}'
            
            content += declaration + '\n'
        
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
        
        # Извлекаем глобальные настройки
        settings = self.extract_global_settings(source_file)
        print(f"    Найдено глобальных настроек: {len(settings)}")
        
        if not settings:
            print(f"     Глобальные настройки не найдены")
            # Создаем пустой файл
            output_content = f"// Global settings for {module_name}\n"
            output_content += "// No global settings found in source file\n"
        else:
            # Генерируем файл
            output_content = self.generate_global_settings_file(module_name, settings)
            
            # Выводим список настроек
            print(f"    Настройки:")
            for setting in settings:
                print(f"      - {setting['name']} (строка {setting['line']})")
        
        # Сохраняем файл
        output_file = module_path / "global_settings.js"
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
        
        print(f" Начинаем генерацию глобальных настроек")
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
    
    generator = GlobalSettingsGenerator()
    
    # Проверяем аргументы командной строки
    if len(sys.argv) > 1:
        # Обрабатываем конкретные модули
        modules = sys.argv[1:]
        results = generator.process_all(modules)
    else:
        # Обрабатываем все модули
        results = generator.process_all()
    
    # Сохраняем результаты
    report_file = Path("python_tools/reports/global_settings_report.json")
    with open(report_file, "w", encoding="utf-8") as f:
        json.dump(results, f, indent=2, ensure_ascii=False)
    
    print(f"\n Отчет сохранен: {report_file}")

if __name__ == "__main__":
    main()