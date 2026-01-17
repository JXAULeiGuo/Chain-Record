# 🚀 LinkChain BaaS 快速参考卡

## ⚡ 核心命令

```bash
# 启动所有服务
make quick-start

# 查看帮助
make help

# 项目信息
make info

# 查看日志
make docker-logs

# 停止服务
make docker-down
```

## 📍 项目路径

```
项目根目录: /Users/zhongshan/Desktop/Chain-Record

主要目录:
├── backend/   - Go REST API
├── contracts/ - Solidity 合约
├── frontend/  - React 应用
├── deploy/    - K8s 配置
└── docs/      - 文档
```

## 🔌 服务端口

| 服务 | 端口 | 本地 URL |
|------|------|---------|
| Backend | 8080 | http://localhost:8080 |
| Frontend | 3000 | http://localhost:3000 |
| Besu RPC | 8545 | http://localhost:8545 |
| PostgreSQL | 5432 | localhost:5432 |
| Web3Signer | 9000 | http://localhost:9000 |

## 📚 重要文件

| 文件 | 描述 |
|------|------|
| QUICKSTART.md | 5分钟快速启动 |
| README.md | 完整项目文档 |
| DEVELOPMENT.md | 开发进度表 |
| Makefile | 开发命令集 |

## 🛠 常用开发命令

```bash
# 后端
make backend-run          # 运行后端
make test-backend         # 后端测试

# 前端
make frontend-run         # 运行前端
make test-frontend        # 前端测试

# 合约
make build-contracts      # 编译合约
make contracts-deploy     # 部署合约
make test-contracts       # 合约测试

# 代码质量
make fmt                  # 格式化代码
make lint                 # 代码检查

# 数据库
make db-reset            # 重置数据库
```

## 🔐 配置文件

### 后端配置
```bash
backend/.env.example     # 复制并修改为 .env
```

关键变量:
- `DB_HOST=localhost`
- `BESU_RPC_URL=http://localhost:8545`
- `PORT=8080`

### 前端配置
```bash
frontend/.env.example    # 复制并修改为 .env.local
```

关键变量:
- `REACT_APP_API_URL=http://localhost:8080`
- `REACT_APP_BESU_RPC_URL=http://localhost:8545`

## 📝 API 快速测试

### 健康检查
```bash
curl http://localhost:8080/health
```

### 创建声明
```bash
curl -X POST http://localhost:8080/api/v1/claims \
  -H "Content-Type: application/json" \
  -d '{"url":"https://example.com","platform":"BLOG"}'
```

### 验证 URL
```bash
curl -X POST http://localhost:8080/api/v1/verify \
  -H "Content-Type: application/json" \
  -d '{"url":"https://example.com"}'
```

## 🐳 Docker 命令

```bash
# 启动
docker-compose up -d

# 停止
docker-compose down

# 查看日志
docker-compose logs -f [服务名]

# 重启
docker-compose restart

# 清理
docker-compose down -v
```

## 📊 代码结构速览

```
backend/
  ├── main.go           - 入口
  ├── handlers/         - API 处理器 (6个)
  ├── services/         - 业务逻辑 (2个)
  ├── models/           - 数据模型 (8个)
  ├── middleware/       - 中间件 (认证、日志)
  └── config/           - 配置管理

contracts/
  ├── ProfileRegistry.sol
  ├── SocialAccountRegistry.sol
  └── ContentClaimRegistry.sol (核心)

frontend/
  ├── pages/            - 页面组件 (4个)
  ├── components/       - 通用组件 (4个)
  ├── utils/            - 工具函数 (API, Web3)
  └── styles/           - 样式文件
```

## 🔄 开发工作流

```
1. 启动环境
   make quick-start

2. 部署合约
   make contracts-deploy

3. 开发代码
   # 编辑 backend/, frontend/, contracts/

4. 测试
   make test

5. 提交
   git add .
   git commit -m "message"
```

## 🆘 常见问题快速解答

### Q: 服务无法启动？
```bash
# 检查端口占用
lsof -i :8080

# 清理 Docker
docker-compose down -v
docker-compose up -d
```

### Q: 数据库错误？
```bash
# 重置数据库
make db-reset
```

### Q: 合约部署失败？
```bash
# 检查 Besu
curl http://localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}'

# 重新部署
make contracts-deploy
```

### Q: 前端连接 API 失败？
```bash
# 检查 API 是否运行
curl http://localhost:8080/health

# 检查 frontend/.env.local
cat frontend/.env.local
```

## 📈 性能监控

```bash
# CPU 和内存
docker stats

# 查看特定服务日志
docker logs linkchain-api -f

# 数据库连接
psql postgresql://linkchain:changeme@localhost/linkchain_db
```

## 🚀 部署到生产环境

### Kubernetes 部署
```bash
kubectl create namespace app-system
kubectl apply -f deploy/k8s-config.yaml
kubectl apply -f deploy/k8s-deployment.yaml
kubectl get pods -n app-system
```

### Helm 部署（可选）
```bash
helm install linkchain ./deploy/helm
```

## 📖 文档速查

| 需要 | 文档 |
|------|------|
| 快速开始 | QUICKSTART.md |
| 完整指南 | README.md |
| 开发进度 | DEVELOPMENT.md |
| 项目结构 | PROJECT_STRUCTURE.md |
| API 接口 | docs/api-spec.md |
| 架构设计 | docs/architecture.md |
| 需求文档 | docs/prd.md |
| 合约设计 | docs/contracts.md |

## 💡 开发提示

1. **使用 Makefile**
   - 不要记命令，用 `make help` 查看

2. **查看日志**
   - Docker: `make docker-logs`
   - 文件: `docker-compose logs -f [服务]`

3. **测试 API**
   - 使用 curl 或 Postman
   - 参考 docs/api-spec.md

4. **提高效率**
   - 定期 commit
   - 使用 IDE 插件 (Go, Solidity, React)

5. **保持代码整洁**
   - 定期 `make fmt`
   - 定期 `make lint`

## 🔑 关键技术栈

- **后端**: Go 1.21 + Gorilla
- **前端**: React 18 + TypeScript
- **合约**: Solidity 0.8.20
- **区块链**: Hyperledger Besu QBFT
- **数据库**: PostgreSQL 15
- **部署**: Docker + Kubernetes

## 📞 获取帮助

- 查看 **README.md**
- 查看 **DEVELOPMENT.md**
- 查看 **docs/** 文件夹
- 查看源代码注释

---

**最后更新**: 2026年1月16日  
**版本**: 0.1.0  
**快速参考卡 v1.0**
