const fs = require('fs');
const path = require('path');

const dir = __dirname;

// Files already updated (skip these)
const skip = [
    'enhancingresume.html', 'progressfreshers.html', 'debugfreshers.html',
    'dashboardfreshers.html', 'dashboardworkers.html', 'dashboardcollege.html',
    'signuplogin.html', 'homepage.html', 'ai-test.html'
];

// Get all HTML files
const htmlFiles = fs.readdirSync(dir).filter(f => f.endsWith('.html') && !skip.includes(f));

console.log('Files to update:', htmlFiles);

for (const file of htmlFiles) {
    const filePath = path.join(dir, file);
    let content = fs.readFileSync(filePath, 'utf8');
    const original = content;

    // 1. Body background: dark to light pastel
    content = content.replace(/background:\s*linear-gradient\(135deg\s*,\s*#0f172a\s*,\s*#020617\)/g, 'background: linear-gradient(135deg, #F8FAFC, #E0E7FF)');
    content = content.replace(/background:\s*linear-gradient\(135deg\s*,\s*#020617\s*,\s*#0f172a\)/g, 'background: linear-gradient(135deg, #F8FAFC, #E0E7FF)');
    content = content.replace(/background:\s*linear-gradient\(135deg\s*,\s*var\(--bg-dark\)\s*,\s*#0f172a\)/g, 'background: linear-gradient(135deg, #F8FAFC, #E0E7FF)');
    content = content.replace(/background:\s*linear-gradient\(135deg\s*,\s*#020617\s*0%\s*,\s*#0f172a\s*60%\s*,\s*#111827\s*100%\)/g, 'background: linear-gradient(135deg, #F8FAFC, #E0E7FF)');

    // 2. Body color: white to dark
    content = content.replace(/color:\s*white;/g, 'color: #333;');
    content = content.replace(/color:\s*var\(--text-main\);/g, 'color: #333;');

    // 3. Sidebar: dark to frosted white
    content = content.replace(/background:\s*#111827;/g, 'background: rgba(255,255,255,0.7); backdrop-filter: blur(10px);');
    content = content.replace(/background:\s*rgba\(15\s*,\s*23\s*,\s*42\s*,\s*0\.9\)/g, 'background: rgba(255,255,255,0.7); backdrop-filter: blur(10px)');
    content = content.replace(/background:\s*rgba\(15\s*,\s*23\s*,\s*42\s*,\s*0\.85\)/g, 'background: rgba(255,255,255,0.7)');
    content = content.replace(/background:\s*#4e6492;/g, 'background: rgba(255,255,255,0.7); backdrop-filter: blur(10px);');

    // 4. Primary color: cyan to indigo
    content = content.replace(/#38bdf8/g, '#6366F1');
    content = content.replace(/#0ea5e9/g, '#4F46E5');

    // 5. Sidebar logo text-shadow: remove neon glow
    content = content.replace(/text-shadow:\s*0\s*0\s*10px\s*#6366F1;/g, '');
    content = content.replace(/text-shadow:\s*0\s*0\s*10px\s*var\(--primary\);/g, '');

    // 6. Sidebar link colors
    content = content.replace(/color:\s*#cbd5f5;/g, 'color: #555;');
    content = content.replace(/color:\s*var\(--text-muted\);/g, 'color: #888;');

    // 7. Card backgrounds: dark glass to white glass
    content = content.replace(/background:\s*rgba\(255\s*,\s*255\s*,\s*255\s*,\s*0\.05\)/g, 'background: rgba(255,255,255,0.6)');
    content = content.replace(/background:\s*rgba\(255\s*,\s*255\s*,\s*255\s*,\s*0\.03\)/g, 'background: rgba(255,255,255,0.6)');
    content = content.replace(/background:\s*rgba\(255\s*,\s*255\s*,\s*255\s*,\s*0\.08\)/g, 'background: rgba(255,255,255,0.6)');
    content = content.replace(/background:\s*var\(--bg-card\)/g, 'background: rgba(255,255,255,0.6)');
    content = content.replace(/background:\s*rgba\(30\s*,\s*41\s*,\s*59\s*,\s*0\.7\)/g, 'background: rgba(255,255,255,0.6)');
    content = content.replace(/background:\s*rgba\(30\s*,\s*41\s*,\s*59\s*,\s*0\.75\)/g, 'background: rgba(255,255,255,0.6)');

    // 8. Box shadows: dark to light
    content = content.replace(/box-shadow:\s*0\s*0\s*15px\s*rgba\(0\s*,\s*0\s*,\s*0\s*,\s*0\.3\)/g, 'box-shadow: 0 8px 20px rgba(0,0,0,0.05)');
    content = content.replace(/box-shadow:\s*0\s*8px\s*32px\s*rgba\(0\s*,\s*0\s*,\s*0\s*,\s*0\.3\)/g, 'box-shadow: 0 8px 20px rgba(0,0,0,0.05)');
    content = content.replace(/box-shadow:\s*0\s*10px\s*30px\s*rgba\(0\s*,\s*0\s*,\s*0\s*,\s*0\.3\)/g, 'box-shadow: 0 8px 20px rgba(0,0,0,0.05)');
    content = content.replace(/box-shadow:\s*0\s*0\s*30px\s*#6366F1/g, 'box-shadow: 0 12px 28px rgba(99,102,241,0.15)');
    content = content.replace(/box-shadow:\s*0\s*0\s*25px\s*#6366F1/g, 'box-shadow: 0 12px 28px rgba(99,102,241,0.15)');
    content = content.replace(/box-shadow:\s*0\s*0\s*10px\s*rgba\(56\s*,\s*189\s*,\s*248/g, 'box-shadow: 0 4px 15px rgba(99,102,241');
    content = content.replace(/box-shadow:\s*0\s*0\s*10px\s*#6366F1/g, 'box-shadow: 0 4px 15px rgba(99,102,241,0.2)');

    // 9. Sidebar hover background
    content = content.replace(/background:\s*#4e6492;/g, 'background: #E0E7FF;');
    content = content.replace(/background:\s*rgba\(56\s*,\s*189\s*,\s*248\s*,\s*0\.15\)/g, 'background: #E0E7FF');
    content = content.replace(/background:\s*#1f2937;/g, 'background: #E0E7FF;');

    // 10. Input/select backgrounds
    content = content.replace(/background:\s*rgba\(0\s*,\s*0\s*,\s*0\s*,\s*0\.3\)/g, 'background: rgba(255,255,255,0.8)');
    content = content.replace(/background:\s*rgba\(15\s*,\s*23\s*,\s*42\s*,\s*0\.9\)/g, 'background: rgba(255,255,255,0.8)');

    // 11. Border colors
    content = content.replace(/border:\s*1px\s*solid\s*rgba\(255\s*,\s*255\s*,\s*255\s*,\s*0\.05\)/g, 'border: 1px solid #eee');
    content = content.replace(/border:\s*1px\s*solid\s*rgba\(255\s*,\s*255\s*,\s*255\s*,\s*0\.1\)/g, 'border: 1.5px solid #E0E7FF');
    content = content.replace(/border:\s*1px\s*solid\s*rgba\(255\s*,\s*255\s*,\s*255\s*,\s*0\.08\)/g, 'border: 1px solid #E0E7FF');
    content = content.replace(/border:\s*1px\s*solid\s*rgba\(255\s*,\s*255\s*,\s*255\s*,\s*0\.2\)/g, 'border: 1.5px solid #E0E7FF');
    content = content.replace(/border-right:\s*1px\s*solid\s*rgba\(255\s*,\s*255\s*,\s*255\s*,\s*0\.05\)/g, 'border-right: 1px solid #eee');
    content = content.replace(/border-right:\s*1px\s*solid\s*rgba\(255\s*,\s*255\s*,\s*255\s*,\s*0\.1\)/g, 'border-right: 1px solid #eee');

    // 12. Text colors for result/status / muted text
    content = content.replace(/color:\s*#94a3b8;/g, 'color: #94a3b8;'); // keep muted
    content = content.replace(/color:\s*#e2e8f0;/g, 'color: #3730A3;');

    // 13. Progress bar background
    content = content.replace(/background:\s*rgba\(255\s*,\s*255\s*,\s*255\s*,\s*0\.1\)/g, 'background: #E0E7FF');

    // 14. Button colors
    content = content.replace(/background:\s*#6366F1;\s*color:\s*#020617/g, 'background: linear-gradient(135deg,#6366F1,#A78BFA); color: white');
    content = content.replace(/background:\s*var\(--primary\);\s*color:\s*var\(--bg-dark\)/g, 'background: linear-gradient(135deg,#6366F1,#A78BFA); color: white');
    content = content.replace(/background:\s*var\(--primary\);\s*color:\s*#020617/g, 'background: linear-gradient(135deg,#6366F1,#A78BFA); color: white');

    // 15. Floating circle animations: tone to pastel
    content = content.replace(/background:\s*rgba\(56\s*,\s*189\s*,\s*248\s*,\s*0\.08\)/g, 'background: rgba(99,102,241,0.06)');
    content = content.replace(/background:\s*rgba\(56\s*,\s*189\s*,\s*248\s*,\s*0\.1\)/g, 'background: rgba(99,102,241,0.08)');
    content = content.replace(/background:\s*rgba\(208\s*,\s*109\s*,\s*169\s*,\s*0\.1\)/g, 'background: rgba(99,102,241,0.06)');

    // 16. Notification background
    content = content.replace(/background:\s*rgba\(56\s*,\s*189\s*,\s*248\s*,\s*0\.08\)/g, 'background: rgba(99,102,241,0.06)');

    // 17. CSS variable overrides
    content = content.replace(/--bg-dark:\s*#020617;/g, '--bg-dark: #F8FAFC;');
    content = content.replace(/--primary:\s*#6366F1;/g, '--primary: #6366F1;'); // already correct after prev replace
    content = content.replace(/--text-main:\s*#f8fafc;/g, '--text-main: #333;');
    content = content.replace(/--text-muted:\s*#94a3b8;/g, '--text-muted: #888;');

    // 18. Input text color
    content = content.replace(/color:\s*white;/g, 'color: #333;');

    // 19. Select option background
    content = content.replace(/background:\s*var\(--bg-dark\);/g, 'background: #fff;');
    content = content.replace(/background:\s*#0f172a;/g, 'background: #fff;');

    // 20. Border-left accents for primary
    content = content.replace(/border-left:\s*4px\s*solid\s*var\(--primary\)/g, 'border-left: 4px solid #A5B4FC');
    content = content.replace(/border:\s*1px\s*solid\s*#10b981/g, 'border: 1px solid #10b981');

    // 21. Result card green themes stay
    // 22. Footer color stays muted

    if (content !== original) {
        fs.writeFileSync(filePath, content, 'utf8');
        console.log('✅ Updated:', file);
    } else {
        console.log('⏭️  No changes:', file);
    }
}

console.log('\nDone! All files processed.');
