const fs = require('fs');
const path = require('path');

const directoryPath = __dirname; // Current directory

fs.readdir(directoryPath, (err, files) => {
    if (err) {
        return console.log('Unable to scan directory: ' + err);
    } 

    // Target all html files except homepage.html (already updated manually)
    const htmlFiles = files.filter(file => file.endsWith('.html') && file !== 'homepage.html');
    
    console.log("Files to update to professional:", htmlFiles);

    htmlFiles.forEach(file => {
        const filePath = path.join(directoryPath, file);
        let content = fs.readFileSync(filePath, 'utf8');
        
        let modified = false;

        // 1. Swap font link
        if (content.includes('family=Poppins')) {
            content = content.replace(/family=Poppins:wght@[^"']+/g, 'family=Inter:wght@300;400;500;600;700');
            modified = true;
        }

        // 2. Change font-family styling
        if (content.includes("'Poppins'")) {
            content = content.replace(/'Poppins'/g, "'Inter'");
            modified = true;
        }

        // 3. Body background gradient -> solid with dot pattern
        if (content.includes('linear-gradient(135deg, #F8FAFC, #E0E7FF)')) {
            content = content.replace(/background:\s*linear-gradient\(135deg,\s*#F8FAFC,\s*#E0E7FF\);/gi, 
                "background: #F8FAFC;\n            background-image: radial-gradient(#E2E8F0 1px, transparent 1px);\n            background-size: 32px 32px;");
            modified = true;
        }
        
        // 4. Panel/Sidebar backgrounds without gradient (glass to solid white)
        // Match: background: rgba(255,255,255,0.7); backdrop-filter: blur(10px);
        if (content.includes('rgba(255,255,255,0.7)')) {
            content = content.replace(/background:\s*rgba\(255,255,255,0\.7\);\s*backdrop-filter:\s*blur\(10px\);/g, 
                "background: #FFFFFF;\n            border-right: 1px solid #E2E8F0;\n            box-shadow: 1px 0 5px rgba(0,0,0,0.02);");
            modified = true;
        }
        if (content.includes('rgba(255,255,255,0.6)')) {
            content = content.replace(/background:\s*rgba\(255,255,255,0\.6\);/g, "background: #FFFFFF;");
            modified = true;
        }
        if (content.includes('backdrop-filter: blur(10px);')) {
            content = content.replace(/backdrop-filter:\s*blur\(10px\);/g, "");
            modified = true;
        }

        // 5. Borders and Drop shadows
        if (content.includes('1.5px solid #E0E7FF')) {
            content = content.replace(/1\.5px solid #E0E7FF/g, "1px solid #CBD5E1");
            modified = true;
        }
        if (content.includes('0 8px 20px rgba(0,0,0,0.05)')) {
            content = content.replace(/0 8px 20px rgba\(0,0,0,0\.05\)/g, "0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -2px rgba(0, 0, 0, 0.05)");
            modified = true;
        }

        // 6. Primary Button gradients to Solid Blue
        if (content.includes('linear-gradient(135deg,#6366F1,#A78BFA)')) {
            content = content.replace(/linear-gradient\(135deg,#6366F1,#A78BFA\)/g, "#2563EB");
            modified = true;
        }
        if (content.includes('0 4px 15px rgba(99,102,241, 0.3)')) {
            content = content.replace(/0 4px 15px rgba\(99,102,241, 0\.3\)/g, "0 4px 12px rgba(37, 99, 235, 0.25)");
            modified = true;
        }
        if (content.includes('background: #4F46E5;')) {
            content = content.replace(/background:\s*#4F46E5;/g, "background: #1D4ED8;");
            modified = true;
        }

        // 7. Hover/Active Backgrounds on Sidebar or links
        if (content.includes('background: #E0E7FF;')) {
            content = content.replace(/background:\s*#E0E7FF;/g, "background: #EFF6FF;");
            modified = true;
        }
        
        // 8. Variables check (just in case they have them mapped)
        if (content.includes('--primary: #6366F1;')) {
            content = content.replace(/--primary:\s*#6366F1;/g, "--primary: #2563EB;");
            modified = true;
        }

        if (modified) {
            fs.writeFileSync(filePath, content, 'utf8');
            console.log("✅ Updated: " + file);
        }
    });
    
    console.log("\nDone! All files processed to professional theme.");
});
