#!/bin/bash

echo "🚀 ConnectFlow Deployment Script"
echo "================================"

# Check if git is initialized
if [ ! -d ".git" ]; then
    echo "❌ Git not initialized. Please run:"
    echo "   git init"
    echo "   git add ."
    echo "   git commit -m 'Initial commit'"
    exit 1
fi

# Check if there are uncommitted changes
if [ -n "$(git status --porcelain)" ]; then
    echo "📝 Committing changes..."
    git add .
    git commit -m "Ready for Vercel deployment - $(date)"
fi

# Push to GitHub
echo "📤 Pushing to GitHub..."
git push origin main

echo "✅ Code pushed to GitHub!"
echo ""
echo "🎯 Next steps:"
echo "1. Go to https://vercel.com"
echo "2. Import your GitHub repository"
echo "3. Set environment variables:"
echo "   - GEMINI_API_KEY: AIzaSyALLZ3Yr8h0oPCz2ICVI1L4gYTKq2PYCHk"
echo "   - NODE_ENV: production"
echo "4. Click Deploy!"
echo ""
echo "🎉 Your ConnectFlow app will be live shortly!"
