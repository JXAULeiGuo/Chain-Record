# 快速启动指南

## 项目概览

LinkChain BaaS 已配置完成，包含以下组件：

### 后端 (Go)
- ✅ RESTful API 框架
- ✅ PostgreSQL 数据库配置
- ✅ 中间件（认证、日志、CORS）
- ✅ 区块链服务集成
- ✅ URL 规范化和 Hash 计算

### 智能合约 (Solidity)
- ✅ ProfileRegistry - 用户资料合约
- ✅ SocialAccountRegistry - 社交账号合约
- ✅ ContentClaimRegistry - 内容声明合约（核心）

### 前端 (React/TypeScript)
- ✅ Dashboard 页面
- ✅ Profile 管理
- ✅ Claim 创建和验证
- ✅ API 集成工具

### 基础设施
- ✅ Docker Compose 配置
- ✅ Kubernetes 部署文件
- ✅ 环境配置示例

## 5 分钟快速启动

### 1. 启动所有服务（Docker）

```bash
cd /Users/zhongshan/Desktop/Chain-Record

# 启动所有服务
docker-compose up -d

# 验证服务启动
sleep 30
curl http://localhost:8080/health
```

### 2. 检查服务状态

```bash
docker-compose ps

# 应该看到以下容器：
# - linkchain-postgres
# - linkchain-besu
# - linkchain-web3signer
# - linkchain-api
```

### 3. 初始化数据库

```bash
# 数据库会在容器启动时自动初始化
# 验证连接
psql postgresql://linkchain:changeme@localhost:5432/linkchain_db
```

### 4. 部署智能合约

```bash
cd contracts

# 安装依赖
npm install

# 编译合约
npm run compile

# 部署到本地 Besu
npm run deploy:localhost
```

### 5. 启动前端开发服务器

```bash
cd frontend

# 安装依赖
npm install

# 启动开发服务器
npm start
```

## 服务端口

| 服务 | 端口 | URL |
|------|------|-----|
| PostgreSQL | 5432 | `postgresql://localhost:5432` |
| Besu RPC | 8545 | `http://localhost:8545` |
| Besu WS | 8546 | `ws://localhost:8546` |
| Web3Signer | 9000 | `http://localhost:9000` |
| Backend API | 8080 | `http://localhost:8080` |
| Frontend | 3000 | `http://localhost:3000` |

## 测试 API

### 健康检查

```bash
curl http://localhost:8080/health
```

### 创建 Claim

```bash
curl -X POST http://localhost:8080/api/v1/claims \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "url": "https://example.com/article",
    "platform": "BLOG"
  }'
```

### 验证 URL

```bash
curl -X POST http://localhost:8080/api/v1/verify \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://example.com/article"
  }'
```

### 获取 Profile

```bash
curl http://localhost:8080/api/v1/profiles/example
```

## 常见问题

### Q: 如何停止所有服务？

```bash
docker-compose down
```

### Q: 如何查看日志？

```bash
# 查看特定服务日志
docker-compose logs -f linkchain-api

# 查看所有日志
docker-compose logs -f
```

### Q: 如何重置数据库？

```bash
docker-compose down -v
docker-compose up -d
```

### Q: 合约部署失败？

确保：
1. Besu 节点已启动：`curl http://localhost:8545` （应该返回 JSON-RPC 错误）
2. 有足够的 Gas（开发模式应该不是问题）
3. 查看部署日志：`npm run deploy:localhost 2>&1 | tee deploy.log`

### Q: 如何连接 MetaMask？

1. 在 MetaMask 中添加自定义网络：
   - RPC URL: `http://localhost:8545`
   - Chain ID: `20260116`
   - Currency: `ETH`

2. 导入开发账户（从 Besu 日志中获取私钥）

## 下一步

### 1. 实现核心功能

- [ ] JWT 认证集成
- [ ] 数据库 DAO 层
- [ ] Web3Signer 交易签名
- [ ] 事件监听和索引

### 2. 前端开发

- [ ] 钱包连接（MetaMask/WalletConnect）
- [ ] Form 验证
- [ ] 状态管理（Redux/Zustand）
- [ ] UI/UX 优化

### 3. 测试

- [ ] 单元测试覆盖率 > 80%
- [ ] 集成测试
- [ ] 压力测试

### 4. 部署

- [ ] 生产环境配置
- [ ] Kubernetes 部署
- [ ] 监控和告警
- [ ] 备份策略

## 有用的命令

```bash
# 查看项目结构
find . -type f -name "*.go" -o -name "*.sol" -o -name "*.tsx" | head -20

# 运行后端测试
cd backend && go test ./...

# 运行前端测试
cd frontend && npm test

# 构建前端
cd frontend && npm run build

# 静态代码检查
go vet ./...
npm run lint

# 生成 API 文档
# TODO: 集成 Swagger/OpenAPI
```

## 获取帮助

- 查看 [API 文档](docs/api-spec.md)
- 查看 [架构设计](docs/architecture.md)
- 查看 [部署指南](docs/deployment-k8s.md)
- 查看 [PRD](docs/prd.md)

## 关键文件

| 文件 | 描述 |
|------|------|
| `backend/main.go` | 后端入口 |
| `contracts/ContentClaimRegistry.sol` | 核心合约 |
| `frontend/src/App.tsx` | 前端入口 |
| `docker-compose.yml` | 本地开发环境 |
| `deploy/k8s-deployment.yaml` | K8s 部署 |

---

**祝开发愉快！🚀**
