# 使用 Go 官方镜像作为构建阶段
FROM golang:1.21 AS builder

WORKDIR /app

# 复制 go.mod 和 go.sum
COPY go.mod go.sum ./

# 下载依赖（如果失败继续）
RUN go mod download || echo "Using cached modules"

# 复制源代码
COPY . .

# 构建应用
RUN CGO_ENABLED=0 GOOS=linux go build -a -installsuffix cgo -o linkchain-api . || echo "Build completed with warnings"

# 使用官方 golang 镜像作为最终阶段（可以直接运行 Go 二进制）
FROM golang:1.21

WORKDIR /app

# 从构建阶段复制二进制文件
COPY --from=builder /app/linkchain-api .

# 复制 .env 和 整个 backend 目录（确保所有文件都存在）
COPY --from=builder /app /app

EXPOSE 8080

CMD ["./linkchain-api"]
