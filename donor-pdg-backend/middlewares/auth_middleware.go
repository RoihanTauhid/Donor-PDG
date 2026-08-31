package middlewares

import (
	"net/http"
	"os"
	"strings"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
)

func AuthMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		// 1. Ambil header Authorization dari request
		authHeader := c.GetHeader("Authorization")
		if authHeader == "" {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized: Token tidak ditemukan"})
			c.Abort()
			return
		}

		// 2. Pastikan formatnya "Bearer <token>"
		tokenParts := strings.Split(authHeader, " ")
		if len(tokenParts) != 2 || tokenParts[0] != "Bearer" {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized: Format token salah"})
			c.Abort()
			return
		}

		// 3. Validasi dan parse token JWT menggunakan tokenParts[1]
		jwtSecret := []byte(os.Getenv("JWT_SECRET"))
		token, err := jwt.Parse(tokenParts[1], func(token *jwt.Token) (interface{}, error) {
			return jwtSecret, nil
		})

		if err != nil || !token.Valid {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized: Token tidak valid atau kedaluwarsa"})
			c.Abort()
			return
		}

		// 4. Jika valid, ekstrak isi token (claims)
		if claims, ok := token.Claims.(jwt.MapClaims); ok {
			// Simpan ID dan Role pengguna ke dalam context (memori sementara)
			c.Set("userID", claims["id"])
			c.Set("userRole", claims["role"])
		}

		// 5. Izinkan lanjut ke controller
		c.Next()
	}
}