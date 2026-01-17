# LinkChain BaaS - 链接上链确权系统

> 为原创创作者提供可验证、可审计的内容存证能力

## 项目概述

LinkChain BaaS 是一个企业级区块链即服务（Blockchain as a Service）平台，基于 Hyperledger Besu 私网，为创作者提供：

- **链接确权**：通过区块链为URL和原创内容生成可验证的存证凭证
- **社交树**：管理和展示多平台账号关系
- **证书导出**：生成可独立验证的JSON/PDF证书
- **审计追踪**：完整的操作审计日志

## 核心特性

✅ **URL规范化与Hash计算**
- 自动规范化URL（去除fragment、统一scheme等）
- keccak256 URL Hash + SHA256 内容快照
- 链下幂等性验证

✅ **多租户BaaS架构**
- 逻辑租户隔离
- API Key与OIDC认证
- 配额管理与审计报表

✅ **区块链集成**
- Hyperledger Besu QBFT共识（私网推荐）
- Web3Signer密钥管理（集成KMS/HSM）
- 智能合约存证（ProfileRegistry / SocialAccountRegistry / ContentClaimRegistry）

✅ **企业级安全**
- OIDC/SAML身份认证（Keycloak）
- RBAC访问控制
- 完整审计日志

## 快速开始

### 前置要求

- Go 1.21+
- Node.js 18+
- Docker & Docker Compose
- PostgreSQL 15+
- Hyperledger Besu（或使用Docker）

### 方式1: Docker Compose（推荐开发）

```bash
# 克隆项目
git clone <repo-url>
cd Chain-Record

# 启动所有服务
docker-compose up -d

# 等待服务启动完成（约30秒）
sleep 30

# 检查服务状态
curl http://localhost:8080/health
```

服务地址：
- **PostgreSQL**: `localhost:5432`
- **Besu RPC**: `localhost:8545`
- **Web3Signer**: `localhost:9000`
- **Backend API**: `localhost:8080`
- **Frontend**: `localhost:3000`

### 方式2: 本地开发

#### 1. 配置环境

```bash
cd backend
cp .env.example .env
# 编辑 .env，填入实际配置

cd ../frontend
cp .env.example .env.local
```

#### 2. 启动后端

```bash
cd backend
go mod download
go run main.go
```

#### 3. 启动前端

```bash
cd frontend
npm install
npm start
```

## 项目结构

```
Chain-Record/
├── backend/              # Go 后端服务
│   ├── main.go          # 应用入口
│   ├── config/          # 配置管理
│   ├── handlers/        # API处理器
│   ├── middleware/      # 中间件（认证、日志等）
│   ├── models/          # 数据模型
│   └── go.mod
├── contracts/           # Solidity 智能合约
│   ├── ProfileRegistry.sol
│   ├── SocialAccountRegistry.sol
│   ├── ContentClaimRegistry.sol
│   └── test/
├── frontend/            # React 前端
│   ├── src/
│   │   ├── pages/      # 页面组件
│   │   ├── components/ # 通用组件
│   │   └── styles/     # 样式
│   └── package.json
├── deploy/              # 部署配置
│   ├── k8s-config.yaml
│   ├── k8s-deployment.yaml
│   └── helm/            # Helm Charts（可选）
├── scripts/             # 辅助脚本
├── docs/                # 项目文档
└── docker-compose.yml
```

## API 文档

### 基本信息

- **基础URL**: `/api/v1`
- **认证**: OIDC Bearer Token
- **请求格式**: `application/json`
- **响应格式**: JSON

### 核心接口

#### 1. 创建声明（Claim）

```bash
POST /api/v1/claims

{
  "url": "https://example.com/article",
  "platform": "BLOG",
  "accountRef": "acc_123"
}

响应：
{
  "claim": {
    "claimId": "clm_...",
    "status": "PENDING",
    "txHash": null,
    "createdAt": "2026-01-16T12:00:00Z"
  }
}
```

#### 2. 验证声明

```bash
POST /api/v1/verify

{
  "url": "https://example.com/article"
}

响应：
{
  "verified": true,
  "claims": [
    {
      "claimId": "clm_...",
      "owner": "0x...",
      "status": "CONFIRMED",
      "timestamp": "2026-01-16T12:00:00Z"
    }
  ]
}
```

#### 3. 获取个人Profile

```bash
GET /api/v1/profiles/me

响应：
{
  "profile": {
    "displayName": "John Doe",
    "bio": "Creator",
    "links": [...]
  }
}
```

#### 4. 绑定社交账号

```bash
POST /api/v1/accounts/link

{
  "platform": "BLOG",
  "handle": "john",
  "accountUrl": "https://example.com/@john"
}
```

更多接口见 [API文档](docs/api-spec.md)

## 智能合约

### 部署

```bash
cd contracts

# 安装依赖
npm install

# 编译合约
npx hardhat compile

# 部署到本地节点
npx hardhat run scripts/deploy.js --network localhost
```

### 核心合约

1. **ProfileRegistry** - 用户资料注册表
   - `registerProfile()` - 注册新资料
   - `updateProfile()` - 更新资料
   - `getProfile()` - 获取资料

2. **SocialAccountRegistry** - 社交账号绑定
   - `linkAccount()` - 绑定账号
   - `attestAccount()` - 验证账号
   - `revokeAccount()` - 撤销账号

3. **ContentClaimRegistry** - 内容声明注册表（核心）
   - `createClaim()` - 创建声明
   - `revokeClaim()` - 撤销声明
   - `supersedeClaim()` - 替换声明

## 测试

### 单元测试

```bash
# 后端测试
cd backend
go test ./...

# 前端测试
cd frontend
npm test
```

### 合约测试

```bash
cd contracts
npx hardhat test
```

### 集成测试

```bash
# 启动开发环境
docker-compose up -d

# 运行测试脚本
./scripts/integration-test.sh
```

## 部署

### Kubernetes 部署

```bash
# 创建命名空间
kubectl create namespace app-system
kubectl create namespace chain-system
kubectl create namespace iam-system

# 应用配置
kubectl apply -f deploy/k8s-config.yaml
kubectl apply -f deploy/k8s-deployment.yaml

# 查看部署状态
kubectl get pods -n app-system
```

### Helm 部署（可选）

```bash
# 添加 Helm 仓库
helm add repo linkchain https://...
helm update

# 安装
helm install linkchain linkchain/linkchain \
  --namespace app-system \
  -f deploy/helm/values.yaml
```

## 配置

### 环境变量

```env
# 数据库
DB_HOST=localhost
DB_PORT=5432
DB_USER=linkchain
DB_PASSWORD=***
DB_NAME=linkchain_db

# 区块链
CHAIN_ID=20260116
BESU_RPC_URL=http://localhost:8545
WEB3SIGNER_URL=http://localhost:9000

# OIDC/认证
OIDC_ISSUER=http://localhost:8180/auth/realms/linkchain
OIDC_CLIENT_ID=linkchain-api

# 服务
PORT=8080
ENVIRONMENT=development
```

## 监控与日志

### Prometheus 指标

```
GET /metrics
```

关键指标：
- `linkchain_claims_total` - 总声明数
- `linkchain_claims_processing_seconds` - 处理耗时
- `linkchain_verification_success_total` - 验证成功数

### 日志聚合

使用 ELK 或 Loki 聚合日志：

```yaml
# 配置示例
loki:
  url: http://loki:3100
  labels:
    service: linkchain
```

## 安全建议

🔒 **生产环境检查清单**

- [ ] 启用 HTTPS/TLS
- [ ] 配置 WAF（Web应用防火墙）
- [ ] 使用 KMS/HSM 管理密钥
- [ ] 启用审计日志
- [ ] 配置备份和灾难恢复
- [ ] 定期安全审计
- [ ] 启用网络隔离（NetworkPolicy）
- [ ] 配置告警规则

## 故障排查

### 数据库连接失败

```bash
# 检查 PostgreSQL 状态
docker ps | grep postgres

# 查看日志
docker logs linkchain-postgres

# 重新初始化
docker-compose down -v
docker-compose up -d
```

### 区块链节点无法连接

```bash
# 检查 Besu 状态
curl http://localhost:8545 -X POST \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}'
```

### 交易失败

1. 检查账户余额
2. 查看合约权限
3. 验证 Gas 设置
4. 检查 Web3Signer 日志

## 贡献指南

我们欢迎社区贡献！

1. Fork 项目
2. 创建特性分支 (`git checkout -b feature/amazing`)
3. 提交更改 (`git commit -m 'Add amazing feature'`)
4. 推送到分支 (`git push origin feature/amazing`)
5. 提交 Pull Request

## 许可证

MIT License - 详见 [LICENSE](LICENSE) 文件

## 联系方式

- 项目主页: [链接]
- 文档: [docs/](docs/)
- Issue 追踪: GitHub Issues
- 讨论: GitHub Discussions

---

**最后更新**: 2026年1月16日
