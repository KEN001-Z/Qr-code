#!/usr/bin/env bash
# Quick verification script to check all QR code files are in place

echo "🔍 Attendify QR Code System - File Verification"
echo "================================================"
echo ""

FRONTEND_DIR="Frontend"
FILES_TO_CHECK=(
    "qr-generator.html"
    "qr-generator.js"
    "qr-scanner.html"
    "qr-scanner.js"
    "qr-styles.css"
    "QR_CODE_GUIDE.md"
    "SETUP_COMPLETE.md"
    "student.html"
)

MISSING_FILES=0
FOUND_FILES=0

echo "Checking files in $FRONTEND_DIR/..."
echo ""

for file in "${FILES_TO_CHECK[@]}"; do
    if [ -f "$FRONTEND_DIR/$file" ]; then
        echo "✅ $file"
        ((FOUND_FILES++))
    else
        echo "❌ $file (MISSING)"
        ((MISSING_FILES++))
    fi
done

echo ""
echo "================================================"
echo "Files Found: $FOUND_FILES/${#FILES_TO_CHECK[@]}"
echo "Files Missing: $MISSING_FILES"
echo ""

if [ $MISSING_FILES -eq 0 ]; then
    echo "✨ All QR code files are present!"
    echo ""
    echo "📋 Quick Test Checklist:"
    echo "  1. Open Home.html and verify 'Generate QR Code' button exists"
    echo "  2. Open student.html and verify 'Scan QR Code' button works"
    echo "  3. Click 'Generate QR Code' - should open qr-generator.html"
    echo "  4. Click 'Scan QR Code' - should open qr-scanner.html"
    echo "  5. Check browser console (F12) for any errors"
    else
    echo "⚠️  Some files are missing. Please verify setup."
fi

echo ""
echo "For detailed information, read: SETUP_COMPLETE.md"
