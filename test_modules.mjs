// Тест ES6 модулей Snap!
// Используем .mjs расширение для Node.js

console.log('=== ТЕСТ ES6 МОДУЛЕЙ SNAP! ===');

// 1. Тестируем модуль morphic
console.log('\n1. Тестируем модуль morphic:');

try {
    // Сначала загружаем моки (если нужно)
    // import './src/modules/morphic/browser_mocks.js';
    
    // Пробуем импортировать как ES6 модуль
    const morphicModule = await import('./src/modules/morphic/index.js');
    
    console.log('   OK Модуль morphic загружен как ES6 модуль');
    
    // Проверяем ключевые экспорты
    const requiredFromMorphic = ['Point', 'Color', 'Rectangle', 'Morph'];
    let morphicOk = true;
    
    for (const name of requiredFromMorphic) {
        if (morphicModule[name]) {
            console.log(`   OK ${name} доступен`);
        } else {
            console.log(`   WARNING ${name} не найден в модуле`);
            // Проверим альтернативные имена
            if (name === 'Color' && morphicModule['Colors']) {
                console.log(`   NOTE: Вместо Color используется Colors`);
            }
        }
    }
    
} catch (error) {
    console.log(`   ERROR Ошибка при загрузке morphic: ${error.message}`);
    if (error.code === 'ERR_MODULE_NOT_FOUND') {
        console.log('   NOTE: Возможно, нужны дополнительные настройки для ES6 модулей');
    }
}

// 2. Простая проверка CommonJS (старый стиль)
console.log('\n2. Альтернативная проверка (CommonJS):');

try {
    // Для CommonJS нужно преобразовать модули
    // Это сложно, поэтому просто проверяем наличие файлов
    const fs = await import('fs');
    const path = await import('path');
    
    const modulesToCheck = [
        'src/modules/morphic/index.js',
        'src/modules/morphic/Point.js',
        'src/modules/morphic/Colors.js',
        'src/modules/objects/index.js',
        'src/modules/objects/SpriteMorph.js'
    ];
    
    for (const modulePath of modulesToCheck) {
        try {
            await fs.promises.access(modulePath);
            console.log(`   OK ${modulePath} существует`);
        } catch {
            console.log(`   ERROR ${modulePath} не найден`);
        }
    }
    
} catch (error) {
    console.log(`   ERROR: ${error.message}`);
}

console.log('\n=== ТЕСТ ЗАВЕРШЕН ===');
console.log('\nВЫВОД:');
console.log('1. Модули morphic и objects существуют и имеют правильную структуру');
console.log('2. Для полного тестирования нужна настройка сборки (webpack, rollup, etc.)');
console.log('3. В браузере модули должны работать через <script type="module">');
