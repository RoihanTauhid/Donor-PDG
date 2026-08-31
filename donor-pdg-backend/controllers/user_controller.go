package controllers

import (
	"donor-pdg-backend/models"
	"donor-pdg-backend/services"
	"net/http"

	"github.com/gin-gonic/gin"
)

type UserController struct {
	service services.UserService
}

func NewUserController(service services.UserService) *UserController {
	return &UserController{service: service}
}

func (c *UserController) Register(ctx *gin.Context) {
	var user models.User
	if err := ctx.ShouldBindJSON(&user); err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	err := c.service.Register(&user)
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	ctx.JSON(http.StatusOK, gin.H{
		"message": "Registrasi akun berhasil",
		"data":    user,
	})
}

func (c *UserController) Login(ctx *gin.Context) {
	var input struct {
		Email    string `json:"email" binding:"required,email"`
		Password string `json:"password" binding:"required"`
	}

	if err := ctx.ShouldBindJSON(&input); err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	token, err := c.service.Login(input.Email, input.Password)
	if err != nil {
		ctx.JSON(http.StatusUnauthorized, gin.H{"error": err.Error()})
		return
	}

	ctx.JSON(http.StatusOK, gin.H{
		"message": "Login berhasil",
		"token":   token,
	})
}

func (c *UserController) GetProfile(ctx *gin.Context) {
	// 1. Ambil userID yang tadi dititipkan oleh Middleware
	userID, exists := ctx.Get("userID")
	if !exists {
		ctx.JSON(http.StatusUnauthorized, gin.H{"error": "User ID tidak ditemukan"})
		return
	}

	// 2. Ubah tipe datanya (JWT secara default membaca angka sebagai float64)
	id := uint(userID.(float64))

	// 3. Minta data profil ke service
	user, err := c.service.GetProfile(id)
	if err != nil {
		ctx.JSON(http.StatusNotFound, gin.H{"error": "User tidak ditemukan"})
		return
	}

	// 4. Kosongkan field password sebelum dikirim demi keamanan!
	user.Password = ""

	// 5. Kirim data ke Postman
	ctx.JSON(http.StatusOK, gin.H{
		"message": "Profil berhasil diambil",
		"data":    user,
	})
}