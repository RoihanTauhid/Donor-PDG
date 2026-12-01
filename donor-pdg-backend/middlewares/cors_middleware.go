package middlewares

import (
	"net/http"
	"os"
	"strings"

	"github.com/gin-gonic/gin"
)

func CORSMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		origin := c.Request.Header.Get("Origin")
		rawAllowed := os.Getenv("CORS_ORIGIN")
		if rawAllowed == "" {
			rawAllowed = os.Getenv("CORS_ALLOWED_ORIGIN")
		}

		if rawAllowed != "" {
			allowedList := strings.Split(rawAllowed, ",")
			matched := false
			for _, item := range allowedList {
				trimmed := strings.TrimSpace(item)
				if trimmed == "*" || (origin != "" && strings.EqualFold(trimmed, origin)) {
					matched = true
					break
				}
			}
			if matched && origin != "" {
				c.Writer.Header().Set("Access-Control-Allow-Origin", origin)
				c.Writer.Header().Set("Vary", "Origin")
			} else if len(allowedList) > 0 && origin == "" {
				c.Writer.Header().Set("Access-Control-Allow-Origin", strings.TrimSpace(allowedList[0]))
			}
		} else if origin != "" {
			// Fallback fleksibel jika CORS_ORIGIN belum diset
			c.Writer.Header().Set("Access-Control-Allow-Origin", origin)
			c.Writer.Header().Set("Vary", "Origin")
		} else {
			c.Writer.Header().Set("Access-Control-Allow-Origin", "*")
		}

		c.Writer.Header().Set("Access-Control-Allow-Credentials", "true")
		c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type, Content-Length, Accept-Encoding, X-CSRF-Token, Authorization, accept, origin, Cache-Control, X-Requested-With")
		c.Writer.Header().Set("Access-Control-Allow-Methods", "POST, OPTIONS, GET, PUT, DELETE, PATCH")

		// Tangani preflight request dari browser
		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(http.StatusNoContent)
			return
		}

		c.Next()
	}
}
