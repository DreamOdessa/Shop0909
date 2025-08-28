#!/bin/bash

echo "🚀 Starting deployment process..."

# Check if DATABASE_URL is set
if [ -z "$DATABASE_URL" ]; then
    echo "❌ DATABASE_URL environment variable is required"
    exit 1
fi

# Run database migrations
echo "📋 Running database migrations..."
tsx migrate.ts

if [ $? -eq 0 ]; then
    echo "✅ Database migrations completed"
else
    echo "❌ Migration failed"
    exit 1
fi

# Build the application
echo "🔨 Building application..."
npm run build

if [ $? -eq 0 ]; then
    echo "✅ Build completed successfully"
else
    echo "❌ Build failed"
    exit 1
fi

echo "🎉 Deployment ready! Run 'npm start' to start the production server."