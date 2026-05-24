#!/bin/bash
# AiCMS Setup Script
# Clone & run: bash setup.sh

echo "🔧 AiCMS Setup..."
echo ""

# API setup
echo "📦 Installing API dependencies..."
cd aicms-api
composer install --no-interaction --prefer-dist
cp .env.example .env
php artisan key:generate
touch database/database.sqlite
php artisan migrate --force
php artisan db:seed --force
echo "✅ API ready on http://localhost:8001"
cd ..

# Web setup
echo ""
echo "📦 Installing Web dependencies..."
cd aicms-web
npm install
echo "✅ Web ready"
echo "   Run: npm run dev -- --port 5174"
cd ..

echo ""
echo "================================================"
echo "   AiCMS setup complete!"
echo ""
echo "   Frontend:  http://localhost:5174"
echo "   Admin:     http://localhost:5174/admin/login"
echo "   Login:     admin@aicms.mn / password"
echo "================================================"
