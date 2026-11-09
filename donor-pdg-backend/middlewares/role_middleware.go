package middlewares

import (
	"net/http"

	"github.com/gin-gonic/gin"
)

// AdminOnly adalah satpam khusus yang mengecek apakah user adalah admin
func AdminOnly() gin.HandlerFunc {
	return func(c *gin.Context) {
		// Ambil role yang tadi dititipkan oleh AuthMiddleware
		role, exists := c.Get("userRole")
		
		// Jika tidak ada role atau rolenya bukan "admin", tolak aksesnya
		if !exists || role != "admin" {
			c.JSON(http.StatusForbidden, gin.H{
				"error": "Forbidden: Anda tidak memiliki akses admin",
			})
			c.Abort()
			return
		}

		// Jika admin, persilakan lewat
		c.Next()
	}
}

// HospitalOnly mengecek apakah user adalah akun rumah sakit (atau admin)
func HospitalOnly() gin.HandlerFunc {
	return func(c *gin.Context) {
		role, exists := c.Get("userRole")
		if !exists || (role != "hospital" && role != "admin") {
			c.JSON(http.StatusForbidden, gin.H{
				"error": "Forbidden: Akses khusus Rumah Sakit",
			})
			c.Abort()
			return
		}
		c.Next()
	}
}