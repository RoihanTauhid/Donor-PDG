# Stage 1: Builder
FROM golang:alpine AS builder

WORKDIR /app

# Install build dependencies
RUN apk add --no-cache git ca-certificates tzdata

# Cache dependencies
COPY go.mod go.sum ./
RUN go mod download

# Copy source code
COPY . .

# Build statically linked binary
RUN CGO_ENABLED=0 GOOS=linux go build -ldflags="-w -s" -o donor-backend main.go

# Stage 2: Runtime
FROM alpine:latest

WORKDIR /app

# Install ca-certificates and tzdata for Jakarta timezone
RUN apk add --no-cache ca-certificates tzdata
ENV TZ=Asia/Jakarta

# Create uploads folder
RUN mkdir -p uploads

# Copy binary from builder
COPY --from=builder /app/donor-backend .

# Expose backend port
EXPOSE 8080

CMD ["./donor-backend"]
