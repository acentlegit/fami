# Cleanup script to remove unnecessary files
Write-Host "Starting cleanup of unnecessary files..." -ForegroundColor Yellow

# Files to KEEP (essential documentation)
$keepFiles = @(
    "README.md",
    "SETUP.md",
    "QUICKSTART.md",
    "LIVEKIT_SETUP.md",
    "LIVEKIT_AWS_DEPLOYMENT.md",
    "CLOUDFRONT_HTTPS_SETUP.md",
    "GOOGLE_DRIVE_UPLOAD_FIX.md",
    "OPEN_IN_BROWSER.md",
    "package.json",
    "start.bat",
    "install.bat"
)

# Patterns to remove
$patternsToRemove = @(
    "*✅_*",
    "*🎉_*",
    "*⚡_*",
    "*🎊_*",
    "*🎯_*",
    "*📋_*",
    "*📝_*",
    "*📦_*",
    "*📱_*",
    "*📸_*",
    "*🔍_*",
    "*🔐_*",
    "*🔑_*",
    "*🔧_*",
    "*🖼️_*",
    "*🧪_*",
    "*🚀_*",
    "*🌐_*",
    "*🎨_*",
    "*⚠️_*",
    "*❌_*",
    "*▶️_*",
    "FIX_*.md",
    "FIX_*.txt",
    "TEST_*.html",
    "TEST_*.md",
    "*_STATUS*.md",
    "*_STATUS*.txt",
    "*_FIXES*.md",
    "*_FIXES*.txt",
    "*_COMPLETE*.md",
    "*_COMPLETE*.txt",
    "*_SUMMARY*.md",
    "*_SUMMARY*.txt",
    "*_GUIDE*.md",
    "*_GUIDE*.txt",
    "ALL_*.md",
    "CURRENT_*.md",
    "FINAL_*.md",
    "LATEST_*.md",
    "NEW_*.md",
    "WHAT_*.md",
    "WHY_*.md",
    "PROBLEM_*.md",
    "CRITICAL_*.md",
    "IMMEDIATE_*.md",
    "DIRECT_*.md",
    "DEPLOY_*.md",
    "DEPLOY_*.txt",
    "UPLOAD_*.md",
    "UPLOAD_*.txt",
    "CONNECTION_*.md",
    "VERIFY_*.md",
    "VERIFY_*.sh",
    "DIAGNOSE_*.sh",
    "CHECK_*.sh",
    "ec2-setup.sh",
    "test-email-flow.js",
    "test-emails.bat",
    "RESTART_*.bat",
    "restart-client.bat",
    "START_GOOGLE_DRIVE_APP.bat",
    "START_SERVERS.bat",
    "QUICK_*.txt",
    "QUICK_*.md",
    "HOW_TO_*.txt",
    "PROJECT_STRUCTURE.txt",
    "VISUAL_GUIDE.txt",
    "DEPLOYMENT_VISUAL_GUIDE.txt"
)

$removedCount = 0
$keptCount = 0

# Get all files in current directory
$allFiles = Get-ChildItem -File

foreach ($file in $allFiles) {
    $shouldKeep = $false
    
    # Check if file is in keep list
    if ($keepFiles -contains $file.Name) {
        $shouldKeep = $true
        $keptCount++
    }
    
    # Check if file matches any remove pattern
    if (-not $shouldKeep) {
        foreach ($pattern in $patternsToRemove) {
            if ($file.Name -like $pattern) {
                try {
                    Remove-Item $file.FullName -Force
                    Write-Host "Removed: $($file.Name)" -ForegroundColor Red
                    $removedCount++
                    break
                } catch {
                    Write-Host "Error removing $($file.Name): $_" -ForegroundColor Yellow
                }
            }
        }
    }
}

Write-Host "`nCleanup complete!" -ForegroundColor Green
Write-Host "Removed: $removedCount files" -ForegroundColor Red
Write-Host "Kept: $keptCount essential files" -ForegroundColor Green
