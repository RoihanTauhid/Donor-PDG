package config

import (
	"context"
	"fmt"
	"os"

	"github.com/redis/go-redis/v9"
)

var (
	RedisClient *redis.Client
	Ctx         = context.Background()
)

func ConnectRedis() {
	host := os.Getenv("REDIS_HOST")
	if host == "" {
		host = "localhost"
	}

	port := os.Getenv("REDIS_PORT")
	if port == "" {
		port = "6379"
	}

	RedisClient = redis.NewClient(&redis.Options{
		Addr:     fmt.Sprintf("%s:%s", host, port),
		Password: "", // isi jika ada password
		DB:       0,  // default DB
	})

	// Tes Koneksi
	_, err := RedisClient.Ping(Ctx).Result()
	if err != nil {
		fmt.Printf("⚠️ Gagal terhubung ke Redis: %v\n", err)
	} else {
		fmt.Println("🚀 Berhasil terhubung ke Redis!")
	}
}
