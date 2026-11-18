package utils

import (
	"os"
	"testing"

	"donor-pdg-backend/models"

	"github.com/golang-jwt/jwt/v5"
)

func TestGenerateToken(t *testing.T) {
	secret := "test_secret_key_12345"
	os.Setenv("JWT_SECRET", secret)
	defer os.Unsetenv("JWT_SECRET")

	user := models.User{
		ID:    10,
		Email: "tester@donorpdg.id",
		Role:  "hospital",
	}

	tokenStr, err := GenerateToken(user)
	if err != nil {
		t.Fatalf("GenerateToken failed with error: %v", err)
	}

	if tokenStr == "" {
		t.Fatal("Expected non-empty token string")
	}

	// Verify and parse the token
	parsedToken, err := jwt.Parse(tokenStr, func(token *jwt.Token) (interface{}, error) {
		return []byte(secret), nil
	})
	if err != nil {
		t.Fatalf("Failed to parse generated token: %v", err)
	}

	claims, ok := parsedToken.Claims.(jwt.MapClaims)
	if !ok || !parsedToken.Valid {
		t.Fatal("Token claims are invalid")
	}

	if email, ok := claims["email"].(string); !ok || email != user.Email {
		t.Errorf("Expected email %s, got %v", user.Email, claims["email"])
	}

	if role, ok := claims["role"].(string); !ok || role != user.Role {
		t.Errorf("Expected role %s, got %v", user.Role, claims["role"])
	}
}
