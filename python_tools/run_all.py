#!/usr/bin/env python3
"""
Скрипт для запуска всего пайплайна модуляризации
"""

import subprocess
import sys
from pathlib import Path
from typing import List

class PipelineRunner:
    def __init__(self):
        self.scripts_dir = Path(__file__).parent
        self.reports_dir = self.scripts_dir / "reports"
        self.reports_dir.mkdir(exist_ok=True)
    
    def run_script(self, script_name: str, args: List[str] = None) -> bool:
        """Запускает Python скрипт"""
        script_path = self.scripts_dir / script_name
        
        if not script_path.exists():
            print(f" Скрипт не найден: {script_name}")
            return False
        
        cmd = [sys.executable, str(script_path)]
        if args:
            cmd.extend(args)
        
        print(f"\n Запуск: {script_name} {' '.join(args) if args else ''}")
        print("-" * 60)
        
        try:
            result = subprocess.run(
                cmd,
                capture_output=True,
                text=True,
                cwd=self.scripts_dir
            )
            
            print(result.stdout)
            if result.stderr:
                print(f"  Предупреждения:\n{result.stderr}")
            
            if result.returncode != 0:
                print(f" Скрипт завершился с ошибкой: {result.returncode}")
                return False
            
            return True
            
        except Exception as e:
            print(f" Ошибка при запуске скрипта: {e}")
            return False
    
    def run_test(self) -> bool:
        """Запускает тестирование"""
        print("\n" + "="*60)
        print(" ТЕСТИРОВАНИЕ УСТАНОВКИ")
        print("="*60)
        
        return self.run_script("test_setup.py")
    
    def run_analysis(self) -> bool:
        """Запускает анализ"""
        print("\n" + "="*60)
        print(" АНАЛИЗ СОСТОЯНИЯ")
        print("="*60)
        
        return self.run_script("analyze_modules.py")
    
    def run_generation(self) -> bool:
        """Запускает генерацию"""
        print("\n" + "="*60)
        print(" ГЕНЕРАЦИЯ КОМПОНЕНТОВ")
        print("="*60)
        
        success = True
        
        # Глобальные функции
        if not self.run_script("generate_global_functions.py"):
            print("  Продолжаем несмотря на ошибки...")
            success = False
        
        # Глобальные настройки
        if not self.run_script("generate_global_settings.py"):
            print("  Продолжаем несмотря на ошибки...")
            success = False
        
        return success
    
    def run_index_update(self) -> bool:
        """Запускает обновление индексов"""
        print("\n" + "="*60)
        print(" ОБНОВЛЕНИЕ INDEX.JS")
        print("="*60)
        
        return self.run_script("update_index_files.py")
    
    def run_modularization(self) -> bool:
        """Запускает полную модуляризацию"""
        print("\n" + "="*60)
        print(" ПОЛНАЯ МОДУЛЯРИЗАЦИЯ")
        print("="*60)
        
        return self.run_script("modularize.py", ["--pipeline"])
    
    def run_autogen(self, module: str = None) -> bool:
        """Запускает AutoGen"""
        print("\n" + "="*60)
        print(" ЗАПУСК AUTOGEN")
        print("="*60)
        
        if module:
            return self.run_script("run_autogen.py", ["pipeline", module])
        else:
            # Запускаем для core модулей
            success = True
            for module in ["morphic", "objects", "blocks", "gui"]:
                if not self.run_script("run_autogen.py", ["pipeline", module]):
                    print(f"  Продолжаем несмотря на ошибки с {module}...")
                    success = False
            return success
    
    def run_complete_pipeline(self, use_autogen: bool = False) -> bool:
        """Запускает полный пайплайн"""
        print(" ЗАПУСК ПОЛНОГО ПАЙПЛАЙНА МОДУЛЯРИЗАЦИИ SNAP!")
        print("="*60)
        
        results = {}
        
        # Шаг 1: Тестирование
        results["test"] = self.run_test()
        
        # Шаг 2: Анализ
        results["analysis"] = self.run_analysis()
        
        # Шаг 3: Генерация
        results["generation"] = self.run_generation()
        
        # Шаг 4: Обновление индексов
        results["index_update"] = self.run_index_update()
        
        # Шаг 5: AutoGen (опционально)
        if use_autogen:
            results["autogen"] = self.run_autogen()
        
        # Шаг 6: Финальная модуляризация
        results["modularization"] = self.run_modularization()
        
        # Выводим итоги
        print("\n" + "="*60)
        print(" ИТОГИ ВЫПОЛНЕНИЯ")
        print("="*60)
        
        success_count = sum(1 for result in results.values() if result)
        total_count = len(results)
        
        print(f"\n Успешно выполнено: {success_count}/{total_count}")
        
        for step, success in results.items():
            status = "" if success else ""
            print(f"   {status} {step}")
        
        overall_success = success_count >= total_count * 0.7  # 70% успеха
        
        if overall_success:
            print("\n Пайплайн выполнен успешно!")
        else:
            print("\n  Пайплайн выполнен с ошибками")
        
        return overall_success

def main():
    """Основная функция"""
    import argparse
    
    parser = argparse.ArgumentParser(description="Запуск полного пайплайна модуляризации")
    parser.add_argument("--test", action="store_true", help="Только тестирование")
    parser.add_argument("--analyze", action="store_true", help="Только анализ")
    parser.add_argument("--generate", action="store_true", help="Только генерация")
    parser.add_argument("--index", action="store_true", help="Только обновление индексов")
    parser.add_argument("--modularize", action="store_true", help="Только модуляризация")
    parser.add_argument("--autogen", action="store_true", help="Запустить AutoGen")
    parser.add_argument("--module", help="Конкретный модуль для AutoGen")
    parser.add_argument("--complete", action="store_true", help="Полный пайплайн")
    parser.add_argument("--with-autogen", action="store_true", help="Полный пайплайн с AutoGen")
    
    args = parser.parse_args()
    
    runner = PipelineRunner()
    
    if args.test:
        runner.run_test()
    elif args.analyze:
        runner.run_analysis()
    elif args.generate:
        runner.run_generation()
    elif args.index:
        runner.run_index_update()
    elif args.modularize:
        runner.run_modularization()
    elif args.autogen:
        if args.module:
            runner.run_autogen(args.module)
        else:
            runner.run_autogen()
    elif args.complete:
        runner.run_complete_pipeline(use_autogen=False)
    elif args.with_autogen:
        runner.run_complete_pipeline(use_autogen=True)
    else:
        # По умолчанию запускаем полный пайплайн без AutoGen
        runner.run_complete_pipeline(use_autogen=False)

if __name__ == "__main__":
    main()