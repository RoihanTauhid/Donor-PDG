package middlewares

import (
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
)

func AdminMiddleware() gin.HandlerFunc {
	return func(ctx *gin.Context) {
		authHeader := ctx.GetHeader("Authorization")
		if authHeader == "" {
			ctx.JSON(http.StatusUnauthorized, gin.H{"error": "Token akses tidak ditemukan"})
			ctx.Abort()
			return
		}

		tokenString := strings.Replace(authHeader, "Bearer ", "", 1)
		
		// Parse token menggunakan secret key yang sama dengan saat login
		token, err := jwt.Parse(tokenString, func(token *jwt.Token) (interface{}, error) {
			return []byte("RAHASIA_JWT_ANDA"), nil // Sesuaikan dengan secret key JWT Anda
		})

		if err != nil || !token.Valid {
			ctx.JSON(http.StatusUnauthorized, gin.H{"error": "Token tidak valid atau sudah kedaluwarsa"})
			ctx.Abort()
			return
		}

		// Ambil klaim (claims) untuk memeriksa role admin
		claims, ok := token.Claims.(jwt.MapClaims)
		if !ok {
			ctx.JSON(http.StatusUnauthorized, gin.H{"error": "Gagal membaca klaim token"})
			ctx.Abort()
			return
		}

		role, ok := claims["role"].(string)
		if !ok || role != "admin" {
			ctx.JSON(http.StatusForbidden, gin.H{"error": "Akses ditolak: Khusus Admin"})
			ctx.Abort()
			return
		}

		ctx.Next()
	}
}