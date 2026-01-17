#!/bin/bash

# LinkChain BaaS 本地开发环境启动脚本

set -e

echo "Starting LinkChain BaaS Development Environment..."

# 创建必要的目录
mkdir -p ./data/postgres
mkdir -p ./data/besu

# 启动 PostgreSQL
echo "Starting PostgreSQL..."
docker run -d \
  --name linkchain-postgres \
  -e POSTGRES_USER=linkchain \
  -e POSTGRES_PASSWORD=changeme \
  -e POSTGRES_DB=linkchain_db \
  -p 5432:5432 \
  -v "$(pwd)/data/postgres:/var/lib/postgresql/data" \
  postgres:15-alpine

# 等待 PostgreSQL 启动
sleep 5

# 启动 Besu 私网（单节点 dev 模式）
echo "Starting Besu..."
docker run -d \
  --name linkchain-besu \
  -p 8545:8545 \
  -p 8546:8546 \
  -p 30303:30303 \
  hyperledger/besu:latest \
  --network=dev \
  --rpc-http-enabled \
  --rpc-http-host=0.0.0.0 \
  --rpc-ws-enabled \
  --rpc-ws-host=0.0.0.0

# 等待 Besu 启动
sleep 10

# 启动 Web3Signer
echo "Starting Web3Signer..."
docker run -d \
  --name linkchain-web3signer \
  -p 9000:9000 \
  --link linkchain-besu \
  web3labs/web3signer:latest \
  --key-manager-api-enabled=true \
  --eth1 \
  --http-listen-port=9000

# 启动后端服务
echo "Starting Backend Service..."
cd backend
go run main.go &
BACKEND_PID=$!

# 启动前端开发服务器
echo "Starting Frontend Dev Server..."
cd ../frontend
npm start &
FRONTEND_PID=$!

echo ""
echo "LinkChain BaaS Development Environment Started!"
echo ""
echo "Services running:"
echo "  - PostgreSQL: localhost:5432"
echo "  - Besu RPC: localhost:8545"
echo "  - Besu WS: localhost:8546"
echo "  - Web3Signer: localhost:9000"
echo "  - Backend API: localhost:8080"
echo "  - Frontend: localhost:3000"
echo ""
echo "Press Ctrl+C to stop all services"

# 捕获 Ctrl+C 信号
trap "kill $BACKEND_PID $FRONTEND_PID; docker stop linkchain-postgres linkchain-besu linkchain-web3signer; exit" INT TERM

wait
