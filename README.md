# Messaging App

THis app is a **fullstack chat application** for young adults to connect through **astrology-based profiles** and **real-time messaging**.  
Built with **NestJS, Next.js, RabbitMQ, MongoDB, and Docker** in a **scalable microservice architecture**.

---

## Features
- JWT Authentication (register/login, secure passwords)
- Profile with zodiac & horoscope (auto-computed)
- 1-on-1 chat with delivery status (`pending`, `sent`, `read`)
- Real-time notifications via WebSocket
- Microservices with RabbitMQ for decoupled messaging
- Dockerized setup for local & production use

---

## Architecture
```mermaid
flowchart LR
    A[Next.js Client] --> B[Auth API]
    A --> C[Chat API]
    C --> D[RabbitMQ]
    D --> E[Chat Worker]
    E --> F[MongoDB]
    E --> G[WebSocket Gateway]
    G --> A
```

## Monorepo Structure
app-project/
├── apps/        # Auth, Chat API, Worker, WebSocket, Web (Next.js)
├── libs/        # Shared DTOs & types
├── docker/      # RabbitMQ & Mongo config
├── docker-compose.yml
└── README.md

## Getting Started
### Run with Docker
```sh
git clone https://github.com/yasirmaxstyle/chat-project.git
cd chat-project
pnpm install
docker-compose up --build
```

### Run manually
```sh
pnpm dev --filter=api-auth
pnpm dev --filter=api-chat
pnpm dev --filter=worker-chat
pnpm dev --filter=ws-gateway
pnpm dev --filter=web
```

## Tech Stack

- Frontend: Next.js + TailwindCSS
- Backend: NestJS (Auth, Chat, Worker, WS)
- Messaging: RabbitMQ
- Database: MongoDB
- Infra: Docker, Turborepo, TypeScript, pnpm

## License

MIT License
