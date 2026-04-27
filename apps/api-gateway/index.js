const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const cors = require('cors');

const app = express();
const PORT = 4000; // Your new unified Gateway Port

// 1. Handle CORS right at the gateway so your underlying services don't have to
app.use(cors({
  origin: 'http://localhost:3000', // Allow your Next.js app
  credentials: true
}));

// 2. Setup the Proxy Routes
// Auth Service
app.use('/auth', createProxyMiddleware({
  target: 'http://api-auth:3001', // Use docker container name
  changeOrigin: true
}));

// Profile endpoints are handled by api-auth as well
app.use('/profile', createProxyMiddleware({
  target: 'http://api-auth:3001',
  changeOrigin: true
}));

app.use('/chat', createProxyMiddleware({
  target: 'http://api-chat:3002', // Use docker container name
  changeOrigin: true
}));

// WebSocket Gateway (Notice the ws: true flag!)
app.use('/ws', createProxyMiddleware({
  target: 'http://ws-gateway:3004',
  changeOrigin: true,
  ws: true
}));

app.listen(PORT, () => {
  console.log(`🚀 API Gateway running on http://localhost:${PORT}`);
});