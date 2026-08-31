package utils

import (
	"os"
	"time"

	"donor-pdg-backend/models"

	"github.com/golang-jwt/jwt/v5"
)

// GenerateToken digunakan untuk membuat token JWT berdasarkan data user
func GenerateToken(user models.User) (string, error) {
	// Ambil secret key dari environment variables
	var jwtSecret = []byte(os.Getenv("JWT_SECRET"))

	// Tentukan klaim (payload) yang ingin disimpan di dalam token
	claims := jwt.MapClaims{
		"id":    user.ID,
		"email": user.Email,
		"role":  user.Role,
		"exp":   time.Now().Add(time.Hour * 24).Unix(), // Token berlaku selama 24 jam
	}

	// Buat token baru dengan metode enkripsi HS256
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)

	// Tandatangani token dengan secret key
	tokenString, err := token.SignedString(jwtSecret)
	if err != nil {
		return "", err
	}

	return tokenString, nil
}