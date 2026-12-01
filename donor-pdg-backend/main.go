package main

import (
	"donor-pdg-backend/config"
	"donor-pdg-backend/middlewares"
	"donor-pdg-backend/routes"
	"fmt"
	"os"

	"github.com/gin-gonic/gin"
	swaggerFiles "github.com/swaggo/files"
	ginSwagger "github.com/swaggo/gin-swagger"

	_ "donor-pdg-backend/docs"
)

// @title           Donor-PDG API
// @version         1.0
// @description     API Backend untuk aplikasi pendonoran darah di Padang (Donor-PDG).
// @termsOfService  http://swagger.io/terms/

// @contact.name    Roihan Tauhid
// @contact.email   roihan@example.com

// @host      localhost:8080
// @BasePath  /api

// @securityDefinitions.apikey BearerAuth
// @in header
// @name Authorization

func main() {
	// Pastikan folder uploads tersedia
	if err := os.MkdirAll("uploads/articles", 0755); err != nil {
		fmt.Printf("⚠️ Gagal membuat folder uploads: %v\n", err)
	}

	// 1. Inisialisasi Database
	config.ConnectDB()

	// 2. Inisialisasi Redis Caching
	config.ConnectRedis()

	// Setup Gin Router
	r := gin.Default()

	// CORS Middleware
	r.Use(middlewares.CORSMiddleware())

	// panggil Routes API Rumah Sakit
	routes.SetupRouter(r)

	// Test Endpoint
	r.GET("/api/health", func(c *gin.Context) {
		c.JSON(200, gin.H{
			"status":  "success",
			"message": "Server Donor PDG Berjalan Normal",
		})
	})

	// Konfigurasi Port & Jalankan Server
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	fmt.Printf("Server berjalan di: http://localhost:%s/api/health\n", port)

	// Menjadikan folder uploads dapat diakses secara publik oleh frontend/browser
	r.Static("/uploads", "./uploads")

	// Endpoint swagger untuk dokumentasi API
	r.GET("/swagger/*any", ginSwagger.WrapHandler(swaggerFiles.Handler))

	r.Run(":" + port)
}
