const fs = require('fs');
const path = require('path');

const dir = __dirname;
const files = fs.readdirSync(dir);
const dashFiles = files.filter(f => f.startsWith('dashboard') && f.endsWith('.html'));

dashFiles.forEach(file => {
    let filePath = path.join(dir, file);
    let originalContent = fs.readFileSync(filePath, 'utf8');
    let content = originalContent;

    // Up the font sizes globally in the CSS
    content = content.replace(/font-size:\s*12px;/g, 'font-size: 14px;');
    content = content.replace(/font-size:\s*13px;/g, 'font-size: 15px;');
    content = content.replace(/font-size:\s*14px;/g, 'font-size: 16px;');
    content = content.replace(/font-size:\s*15px;/g, 'font-size: 17px;');
    content = content.replace(/font-size:\s*16px;/g, 'font-size: 18px;');
    content = content.replace(/font-size:\s*20px;/g, 'font-size: 24px;');
    content = content.replace(/font-size:\s*22px;/g, 'font-size: 26px;');
    content = content.replace(/font-size:\s*24px;/g, 'font-size: 28px;');
    content = content.replace(/font-size:\s*26px;/g, 'font-size: 30px;');

    if (content !== originalContent) {
        fs.writeFileSync(filePath, content, 'utf8');
        console.log('Updated font sizes in ' + file);
    }
});
