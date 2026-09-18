package main

import (
	"donor-pdg-backend/config"
	"donor-pdg-backend/routes"
	"fmt"
	"os"

	"github.com/gin-gonic/gin"
)

func main() {
	// 1. Inisialisasi Database
	config.ConnectDB()

	// Setup Gin Router
	r := gin.Default()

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
	
	r.Run(":" + port)
}