#!/bin/bash

echo "🛑 Stopping all Node server processes..."
pkill -f "node server.js" || true
pkill -f "nodemon server.js" || true

echo "⏳ Waiting 2 seconds..."
sleep 2

echo "🚀 Starting server..."
cd "$(dirname "$0")"
npm run dev


