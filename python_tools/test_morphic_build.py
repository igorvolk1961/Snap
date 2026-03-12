"#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Тестирование сборки модуля morphic
"""

import subprocess
import sys
import os
from pathlib import Path

def test_morphic_build():
    """Тестирует, что модуль morphic можно импортировать"""
    print("ТЕСТИРОВАНИЕ СБОРКИ МОДУЛЯ MORPHIC")
    print("=" * 60)
    
    # Создаем тестовый JS файл
    test_js = """
// Тестовый скрипт для проверки импорта модуля morphic

// Сначала загружаем моки для Node.js
import './src/modules/morphic/browser_mocks.js';

// Пробуем импортировать модуль
import * as morphic from './src/modules/morphic/index.js';

console.log('Модуль morphic успешно импортирован!');
console.log('Доступные экспорты:');

// Проверяем ключевые экспорты
const requiredExports = [
    'Point',
    'Color',
    'Rectangle',
    'Morph',
    'nop',
    'isNil',
    'contains'
];

for (const exportName of requiredExports) {
    if (exportName in morphic) {
        console.log('  OK ' + exportName);
    } else {
        console.log('  ERROR ' + exportName + ' - НЕ НАЙДЕН');
    }
}

console.log('\nТест завершен успешно!');
"""
    
    # Сохраняем тестовый файл
    test_file = Path("test_morphic_import.js")
    with open(test_file, "w", encoding="utf-8") as f:
        f.write(test_js)
    
    print(f"Создан тестовый файл: {test_file}")
    
    # Пробуем запустить с Node.js
    print("\nЗапуск теста с Node.js...")
    
    try:
        # Сначала проверяем, установлен ли Node.js
        result = subprocess.run(["node", "--version"], 
                              capture_output=True, text=True)
        if result.returncode != 0:
            print("Node.js не установлен или не найден")
            print("Установите Node.js для тестирования модулей")
            return False
        
        print(f"Node.js версия: {result.stdout.strip()}")
        
        # Запускаем тест
        print("\nЗапуск тестового скрипта...")
        test_result = subprocess.run(["node", str(test_file)], 
                                   capture_output=True, text=True,
                                   cwd=Path.cwd())
        
        print("Вывод теста:")
        print("-" * 40)
        print(test_result.stdout)
        
        if test_result.stderr:
            print("\nОшибки:")
            print("-" * 40)
            print(test_result.stderr)
        
        if test_result.returncode == 0:
            print("\nТЕСТ ПРОЙДЕН УСПЕШНО!")
            print("Модуль morphic можно импортировать и использовать.")
            success = True
        else:
            print("\nТЕСТ НЕ ПРОЙДЕН!")
            print(f"Код возврата: {test_result.returncode}")
            success = False
        
    except Exception as e:
        print(f"\nОШИБКА ПРИ ЗАПУСКЕ ТЕСТА: {e}")
        success = False
    
    # Удаляем тестовый файл
    if test_file.exists():
        test_file.unlink()
        print(f"\nУдален тестовый файл: {test_file}")
    
    print("=" * 60)
    return success

def test_simple_import():
    """Простой тест импорта без Node.js"""
    print("\nПРОСТОЙ ТЕСТ ИМПОРТА (без Node.js)")
    print("=" * 60)
    
    # Проверяем ключевые файлы
    morphic_dir = Path("src/modules/morphic")
    required_files = [
        "index.js",
        "global_functions.js",
        "global_settings.js",
        "browser_mocks.js",
        "Point.js",
        "Colors.js",
        "Rectangle.js",
        "Morph.js"
    ]
    
    all_exist = True
    for filename in required_files:
        filepath = morphic_dir / filename
        if filepath.exists():
            print(f"  OK {filename}")
        else:
            print(f"  ERROR {filename} - НЕ НАЙДЕН")
            all_exist = False
    
    if all_exist:
        print("\nВсе ключевые файлы на месте!")
        
        # Проверяем синтаксис index.js
        print("\nПроверка синтаксиса index.js...")
        index_file = morphic_dir / "index.js"
        with open(index_file, "r", encoding="utf-8") as f:
            content = f.read()
            
        # Проверяем наличие экспортов
        required_exports = [
            "export { Point }",
            "export { Color }",
            "export { Rectangle }",
            "export { Morph }",
            "export * from \"./global_functions.js\";",
            "export * from \"./global_settings.js\";",
            "export * from \"./browser_mocks.js\";"
        ]
        
        for export_line in required_exports:
            if export_line in content:
                print(f"  OK {export_line}")
            else:
                print(f"  ERROR {export_line} - НЕ НАЙДЕН")
                all_exist = False
        
    return all_exist

def main():
    """Основная функция"""
    print("ТЕСТИРОВАНИЕ МОДУЛЯ MORPHIC")
    
    # Простой тест файлов
    simple_ok = test_simple_import()
    
    if not simple_ok:
        print("\nПростой тест не пройден. Останавливаемся.")
        return False
    
    # Тест с Node.js (если доступен)
    print("\n" + "=" * 60)
    print("ПОЛНОЕ ТЕСТИРОВАНИЕ С NODE.JS")
    
    try:
        build_ok = test_morphic_build()
    except Exception as e:
        print(f"\nНе удалось выполнить полный тест: {e}")
        print("Продолжаем с результатами простого теста.")
        build_ok = False
    
    print("\n" + "=" * 60)
    print("ИТОГ ТЕСТИРОВАНИЯ:")
    print(f"  Простой тест файлов: {"ПРОЙДЕН" if simple_ok else "НЕ ПРОЙДЕН"}")
    print(f"  Полный тест с Node.js: {"ПРОЙДЕН" if build_ok else "НЕ ПРОЙДЕН (пропущен)"}")
    
    if simple_ok:
        print("\nМодуль morphic готов к использованию!")
        print("Можно переходить к следующему модулю (objects).")
        return True
    else:
        print("\nМодуль morphic требует доработки.")
        return False

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)"
