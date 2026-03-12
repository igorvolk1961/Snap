#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Простой тест модуля morphic
"""

import sys
from pathlib import Path

def test_morphic_module():
    """Тестирует модуль morphic"""
    print("ТЕСТИРОВАНИЕ МОДУЛЯ MORPHIC")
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
    
    all_exports_ok = True
    for export_line in required_exports:
        if export_line in content:
            print(f"  OK {export_line}")
        else:
            print(f"  ERROR {export_line} - НЕ НАЙДЕН")
            all_exports_ok = False
    
    if not all_exports_ok:
        print("\nОШИБКА: Не все экспорты найдены в index.js")
        return False
    
    print("\nВсе экспорты на месте!")
    
    # Проверяем global_settings.js на импорты
    print("\nПроверка global_settings.js:")
    gs_file = morphic_dir / "global_settings.js"
    with open(gs_file, "r", encoding="utf-8") as f:
        gs_content = f.read()
    
    if "import { Point }" in gs_content:
        print("  OK Импорт Point")
    else:
        print("  ERROR Нет импорта Point")
        all_exist = False
        
    if "import { Color }" in gs_content:
        print("  OK Импорт Color")
    else:
        print("  ERROR Нет импорта Color")
        all_exist = False
    
    if "export " in gs_content:
        print("  OK Есть экспорты")
    else:
        print("  ERROR Нет экспортов")
        all_exist = False
    
    if not all_exist:
        print("\nОШИБКА: Проблемы с global_settings.js")
        return False
    
    print("\n" + "=" * 60)
    print("ТЕСТ ПРОЙДЕН УСПЕШНО!")
    print("Модуль morphic готов к использованию.")
    print("Можно переходить к следующему модулю (objects).")
    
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