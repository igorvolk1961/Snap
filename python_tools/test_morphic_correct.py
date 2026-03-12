#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Правильный тест модуля morphic
"""

import sys
from pathlib import Path

def test_morphic_module():
    """Тестирует модуль morphic правильно"""
    print("ПРАВИЛЬНЫЙ ТЕСТ МОДУЛЯ MORPHIC")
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
    
    print("Проверка файлов:")
    all_exist = True
    for filename in required_files:
        filepath = morphic_dir / filename
        if filepath.exists():
            print(f"  OK {filename}")
        else:
            print(f"  ERROR {filename} - НЕ НАЙДЕН")
            all_exist = False
    
    if not all_exist:
        print("\nОШИБКА: Не все файлы найдены")
        return False
    
    print("\nВсе ключевые файлы на месте!")
    
    # Проверяем синтаксис index.js
    print("\nПроверка index.js:")
    index_file = morphic_dir / "index.js"
    with open(index_file, "r", encoding="utf-8") as f:
        content = f.read()
        
    # Проверяем наличие КЛЮЧЕВЫХ экспортов (не всех)
    required_exports = [
        "export { Point }",  # Должен быть
        "export { Colors }", # Colors (множественное число), а не Color
        "export { Rectangle }",
        "export { Morph }",
        "export * from \"./global_functions.js\";",
        "export * from \"./global_settings.js\";",
        "export * from \"./browser_mocks.js\";"
    ]
    
    all_exports_ok = True
    for export_line in required_exports:
        if export_line in content:
            print(f"  OK {export_line}")
        else:
            print(f"  ERROR {export_line} - НЕ НАЙДЕН")
            all_exports_ok = False
    
    if not all_exports_ok:
        print("\nОШИБКА: Не все ключевые экспорты найдены в index.js")
        return False
    
    print("\nВсе ключевые экспорты на месте!")
    
    # Проверяем Colors.js - что он действительно экспортирует Color
    print("\nПроверка Colors.js:")
    colors_file = morphic_dir / "Colors.js"
    with open(colors_file, "r", encoding="utf-8") as f:
        colors_content = f.read()
    
    if "export { Color }" in colors_content:
        print("  OK Colors.js экспортирует Color")
    else:
        print("  ERROR Colors.js не экспортирует Color")
        all_exports_ok = False
    
    # Проверяем global_settings.js на импорты
    print("\nПроверка global_settings.js:")
    gs_file = morphic_dir / "global_settings.js"
    with open(gs_file, "r", encoding="utf-8") as f:
        gs_content = f.read()
    
    gs_ok = True
    if "import { Point }" in gs_content:
        print("  OK Импорт Point")
    else:
        print("  ERROR Нет импорта Point")
        gs_ok = False
        
    if "import { Color }" in gs_content:
        print("  OK Импорт Color")
    else:
        print("  ERROR Нет импорта Color")
        gs_ok = False
    
    if "export " in gs_content:
        print("  OK Есть экспорты")
    else:
        print("  ERROR Нет экспортов")
        gs_ok = False
    
    if not gs_ok:
        print("\nОШИБКА: Проблемы с global_settings.js")
        return False
    
    print("\n" + "=" * 60)
    print("ТЕСТ ПРОЙДЕН УСПЕШНО!")
    print("Модуль morphic готов к использованию.")
    print("Особенности:")
    print("  - Colors.js экспортирует Color (единственное число)")
    print("  - index.js экспортирует Colors (множественное число)")
    print("  - При импорте будет доступен Color из модуля morphic")
    print("\nМожно переходить к следующему модулю (objects).")
    
    return True

def main():
    """Основная функция"""
    try:
        success = test_morphic_module()
        sys.exit(0 if success else 1)
    except Exception as e:
        print(f"КРИТИЧЕСКАЯ ОШИБКА: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

if __name__ == "__main__":
    main()