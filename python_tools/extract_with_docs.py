#!/usr/bin/env python3
"""
Извлечение классов и документации из JavaScript файлов
"""

import re
from pathlib import Path

class ExtractorWithDocs:
    def __init__(self, src_dir: str):
        self.src_dir = Path(src_dir)
        self.modules_dir = self.src_dir / 'modules'
        self.modules_dir.mkdir(exist_ok=True)
    
    def extract_morphic_docs(self, content: str, filepath: Path):
        """Извлекает документацию из morphic.js"""
        lines = content.split('\n')
        
        # Ищем начало документации (I. hierarchy)
        start_idx = -1
        for i, line in enumerate(lines):
            if 'I. hierarchy' in line:
                start_idx = i
                break
        
        if start_idx == -1:
            return None
        
        # Ищем конец документации (начало Global settings)
        end_idx = len(lines)
        for i in range(start_idx, len(lines)):
            if '// Global settings //' in lines[i]:
                end_idx = i
                break
        
        # Извлекаем документацию
        docs_lines = lines[start_idx:end_idx]
        docs_content = '\n'.join(docs_lines)
        
        # Сохраняем документацию
        docs_dir = self.modules_dir / 'docs'
        docs_dir.mkdir(exist_ok=True)
        docs_file = docs_dir / 'morphic_documentation.js'
        
        with open(docs_file, 'w', encoding='utf-8') as f:
            f.write('/*\n')
            f.write('Morphic.js Documentation\n')
            f.write('Extracted from morphic.js\n\n')
            f.write(docs_content)
            f.write('\n*/')
        
        print(f"   📚 Документация сохранена: docs/{docs_file.name}")
        return docs_file
    
    def extract_sections(self, content: str, filepath: Path, folder_name: str):
        """Извлекает все секции из файла"""
        lines = content.split('\n')
        file_modules_dir = self.modules_dir / folder_name
        file_modules_dir.mkdir(exist_ok=True)
        
        # Паттерн для секций
        section_pattern = re.compile(r'^//\s*([^/]+)//+')
        
        i = 0
        extracted = 0
        sections_info = []
        
        while i < len(lines):
            line = lines[i]
            match = section_pattern.match(line)
            
            if match:
                section_title = match.group(1).strip()
                
                start = i
                
                # Ищем конец секции
                end = len(lines)
                for j in range(i + 1, len(lines)):
                    if section_pattern.match(lines[j]):
                        end = j
                        break
                
                # Извлекаем код секции
                section_code = '\n'.join(lines[start:end])
                
                # Определяем тип секции и имя файла
                section_type, filename, processed_code = self.process_section(
                    section_title, section_code
                )
                
                # Сохраняем файл
                if filename:
                    module_file = file_modules_dir / filename
                    with open(module_file, 'w', encoding='utf-8') as f:
                        f.write(processed_code)
                    
                    sections_info.append({
                        'title': section_title,
                        'type': section_type,
                        'file': filename,
                        'path': module_file.relative_to(self.modules_dir)
                    })
                    
                    print(f"   ✅ {section_type}: {section_title} -> {folder_name}/{filename}")
                    extracted += 1
                
                i = end
            else:
                i += 1
        
        return extracted, file_modules_dir, sections_info
    
    def process_section(self, title: str, code: str):
        """Обрабатывает секцию в зависимости от ее типа"""
        title_lower = title.lower()
        
        # Определяем тип секции
        if any(word in title_lower for word in ['settings', 'functions', 'support']):
            section_type = 'utils'
            # Имя файла
            filename = title.lower().replace(' ', '_').replace('_//', '') + '.js'
            # Для глобальных функций добавляем export
            if 'functions' in title_lower:
                lines = code.split('\n')
                for i, line in enumerate(lines):
                    if line.strip().startswith('function '):
                        func_match = re.match(r'^function\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*\(', line.strip())
                        if func_match:
                            func_name = func_match.group(1)
                            lines[i] = f'export function {func_name}('
                code = '\n'.join(lines)
            return section_type, filename, code
        
        elif 'animation' in title_lower or 'color' in title_lower or \
             'point' in title_lower or 'rectangle' in title_lower or \
             'morph' in title_lower or 'node' in title_lower:
            # Это класс
            section_type = 'class'
            # Приводим к единственному числу
            class_name = title
            if class_name.endswith('s') and class_name != 'Colors':
                singular = class_name[:-1]
                if singular[0].isupper():
                    class_name = singular
            
            filename = f'{class_name}.js'
            
            # Добавляем export перед конструктором
            if f'function {class_name}(' in code:
                code = code.replace(
                    f'function {class_name}(', 
                    f'export function {class_name}('
                )
            else:
                # Ищем другие форматы
                code = re.sub(
                    f'^{class_name}\\s*=\\s*function',
                    f'export {class_name} = function',
                    code,
                    flags=re.MULTILINE
                )
            
            return section_type, filename, code
        
        else:
            # Неизвестный тип - сохраняем как есть
            section_type = 'other'
            filename = title.lower().replace(' ', '_').replace('_//', '') + '.js'
            return section_type, filename, code
    
    def extract_from_file(self, filepath: Path):
        """Извлекает все из файла"""
        print(f"\n📄 Обработка: {filepath.name}")
        
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
        
        folder_name = filepath.stem
        
        # Для morphic.js извлекаем документацию отдельно
        docs_file = None
        if filepath.name == 'morphic.js':
            docs_file = self.extract_morphic_docs(content, filepath)
        
        # Извлекаем все секции
        extracted, file_modules_dir, sections_info = self.extract_sections(
            content, filepath, folder_name
        )
        
        # Если не найдено секций, копируем весь файл
        if extracted == 0:
            module_file = file_modules_dir / filepath.name
            with open(module_file, 'w', encoding='utf-8') as f:
                f.write(content)
            print(f"   📋 Скопирован целиком: {folder_name}/{module_file.name}")
            extracted = 1
            sections_info.append({
                'title': 'Full file',
                'type': 'full',
                'file': filepath.name,
                'path': module_file.relative_to(self.modules_dir)
            })
        
        return extracted, file_modules_dir, sections_info, docs_file
    
    def extract_all(self):
        """Извлекает все из всех JS файлов"""
        js_files = list(self.src_dir.glob('*.js'))
        
        print(f"🔍 Начинаем извлечение")
        print(f"📁 Папка: {self.src_dir}")
        print(f"📋 Файлов: {len(js_files)}")
        print("=" * 60)
        
        total_extracted = 0
        all_folders = []
        all_sections = []
        
        for js_file in js_files:
            extracted, folder, sections, docs = self.extract_from_file(js_file)
            total_extracted += extracted
            if folder.exists() and any(folder.iterdir()):
                all_folders.append(folder)
                all_sections.extend(sections)
        
        print(f"\n✨ Готово! Извлечено {total_extracted} секций/файлов")
        print(f"📁 Создано папок: {len(all_folders)}")
        
        # Создаем индексные файлы
        for folder in all_folders:
            self.create_folder_index(folder, all_sections)
        
        # Создаем главный индекс
        self.create_main_index(all_folders)
        
        # Создаем README с информацией
        self.create_readme(all_sections)
        
        return total_extracted
    
    def create_folder_index(self, folder: Path, all_sections: list):
        """Создает индексный файл для папки"""
        index_file = folder / 'index.js'
        
        # Находим все секции из этой папки
        folder_sections = [s for s in all_sections 
                          if str(s['path']).startswith(folder.name)]
        
        if not folder_sections:
            return
        
        with open(index_file, 'w', encoding='utf-8') as f:
            f.write(f'// Index for {folder.name}\n\n')
            
            for section in sorted(folder_sections, key=lambda x: x['file']):
                if section['type'] == 'class':
                    class_name = section['file'].replace('.js', '')
                    f.write(f'export {{ {class_name} }} from "./{class_name}.js";\n')
                elif section['type'] == 'utils':
                    module_name = section['file'].replace('.js', '')
                    f.write(f'export * from "./{module_name}.js";\n')
                else:
                    module_name = section['file'].replace('.js', '')
                    f.write(f'// {section["title"]}\n')
                    f.write(f'export * from "./{module_name}.js";\n')
        
        print(f"   📝 Индекс для {folder.name}: создан")
    
    def create_main_index(self, folders: list):
        """Создает главный индексный файл"""
        index_file = self.modules_dir / 'index.js'
        
        with open(index_file, 'w', encoding='utf-8') as f:
            f.write('// Main index of all modules\n\n')
            f.write('// Documentation\n')
            f.write('export * from "./docs/morphic_documentation.js";\n\n')
            
            for folder in sorted(folders):
                f.write(f'// {folder.name}\n')
                f.write(f'export * from "./{folder.name}/index.js";\n\n')
        
        print(f"\n📝 Главный индекс: {index_file.relative_to(self.src_dir)}")
    
    def create_readme(self, sections: list):
        """Создает README файл с информацией о модулях"""
        readme_file = self.modules_dir / 'README.md'
        
        with open(readme_file, 'w', encoding='utf-8') as f:
            f.write('# Snap Modules\n\n')
            f.write('Автоматически извлеченные модули из исходных файлов.\n\n')
            
            # Группируем по типам
            classes = [s for s in sections if s['type'] == 'class']
            utils = [s for s in sections if s['type'] == 'utils']
            others = [s for s in sections if s['type'] not in ['class', 'utils']]
            
            if classes:
                f.write('## Классы\n\n')
                for cls in sorted(classes, key=lambda x: x['title']):
                    f.write(f'- **{cls["title"]}** - `{cls["path"]}`\n')
                f.write('\n')
            
            if utils:
                f.write('## Утилиты\n\n')
                for util in sorted(utils, key=lambda x: x['title']):
                    f.write(f'- **{util["title"]}** - `{util["path"]}`\n')
                f.write('\n')
            
            if others:
                f.write('## Другие модули\n\n')
                for other in sorted(others, key=lambda x: x['title']):
                    f.write(f'- **{other["title"]}** - `{other["path"]}`\n')
        
        print(f"📖 README создан: {readme_file.relative_to(self.src_dir)}")

if __name__ == "__main__":
    extractor = ExtractorWithDocs("F:/git/irs/Snap/src")
    extractor.extract_all()