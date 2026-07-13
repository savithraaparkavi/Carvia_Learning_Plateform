# PowerShell script to add AI chat widget to all HTML files
Get-ChildItem -Path "c:\Users\savit\OneDrive\Desktop\CARVIA PROJECT 1" -Filter "*.html" | ForEach-Object {
    $filePath = $_.FullName
    $content = Get-Content -Path $filePath -Raw

    # Check if AI widget is already added
    if ($content -notmatch "ai-chat-widget\.js") {
        # Replace the closing script tag and body tag pattern
        $content = $content -replace '(?s)(    </script>\s*</body>)', "    </script>`n`n    <!-- AI Chat Widget -->`n    <script src=`"ai-chat-widget.js`"></script>`n</body>"

        # Write back to file
        Set-Content -Path $filePath -Value $content
        Write-Host "Updated: $($_.Name)"
    } else {
        Write-Host "Already updated: $($_.Name)"
    }
}

Write-Host "AI chat widget integration completed for all HTML files."