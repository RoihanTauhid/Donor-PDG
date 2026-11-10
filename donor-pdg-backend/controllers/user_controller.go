package controllers

import (
	"donor-pdg-backend/models"
	"donor-pdg-backend/services"
	"fmt"
	"net/http"
	"path/filepath"
	"strconv"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
)

type UserController struct {
	service services.UserService
}

func NewUserController(service services.UserService) *UserController {
	return &UserController{service: service}
}

func saveUserUploadedFile(ctx *gin.Context, fieldName string, prefix string) string {
	file, err := ctx.FormFile(fieldName)
	if err != nil {
		return ""
	}
	ext := filepath.Ext(file.Filename)
	filename := fmt.Sprintf("%s_%d%s", prefix, time.Now().UnixNano(), ext)
	savePath := filepath.Join("uploads", filename)
	if err := ctx.SaveUploadedFile(file, savePath); err != nil {
		return ""
	}
	return "/" + savePath
}

// Register menangani proses pendaftaran user baru
// @Summary Register user baru
// @Description Mendaftarkan akun pendonor baru ke dalam sistem
// @Tags Auth
// @Accept json
// @Produce json
// @Param request body models.User true "Data Registrasi User"
// @Success 201 {object} map[string]interface{} "Registrasi akun berhasil"
// @Failure 400 {object} map[string]interface{} "Error bad request"
// @Router /register [post]
func (c *UserController) Register(ctx *gin.Context) {
	var user models.User

	contentType := ctx.ContentType()
	if strings.Contains(contentType, "multipart/form-data") {
		user.Name = ctx.PostForm("name")
		user.Phone = ctx.PostForm("phone")
		user.Email = ctx.PostForm("email")
		user.Password = ctx.PostForm("password")
		user.NIK = ctx.PostForm("nik")
		user.Address = ctx.PostForm("address")
		user.Gender = ctx.PostForm("gender")
		user.BirthDate = ctx.PostForm("birth_date")
		user.BloodType = ctx.PostForm("blood_type")
		user.Rhesus = ctx.PostForm("rhesus")
		if user.Rhesus == "" {
			user.Rhesus = "+"
		}

		if user.Name == "" || user.Phone == "" || user.Email == "" || user.Password == "" {
			ctx.JSON(http.StatusBadRequest, gin.H{"error": "Nama, nomor telepon, email, dan password wajib diisi"})
			return
		}

		if ktpPath := saveUserUploadedFile(ctx, "ktp_image", "ktp"); ktpPath != "" {
			user.KtpImage = ktpPath
		}
		if profPath := saveUserUploadedFile(ctx, "profile_image", "profile"); profPath != "" {
			user.ProfileImage = profPath
		}
	} else {
		if err := ctx.ShouldBindJSON(&user); err != nil {
			ctx.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}
	}

	err := c.service.Register(&user)
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	user.Password = ""

	ctx.JSON(http.StatusCreated, gin.H{
		"message": "Pendaftaran berhasil! Akun Anda sedang dalam antrean verifikasi oleh Super Admin PMI Kota Padang demi keamanan data. Anda dapat login setelah identitas Anda divalidasi.",
		"data":    user,
	})
}

// Login menangani proses autentikasi dan pembuatan token
// @Summary Login user
// @Description Masuk ke akun menggunakan email dan password untuk mendapatkan token JWT
// @Tags Auth
// @Accept json
// @Produce json
// @Param request body object{email=string,password=string} true "Kredensial Login"
// @Success 200 {object} map[string]interface{} "Login berhasil"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Failure 403 {object} map[string]interface{} "Forbidden (Akun Belum Diverifikasi atau Ditolak)"
// @Router /login [post]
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
		errStr := err.Error()
		if strings.Contains(errStr, "proses verifikasi") || strings.Contains(errStr, "ditolak") {
			ctx.JSON(http.StatusForbidden, gin.H{"error": errStr})
			return
		}
		ctx.JSON(http.StatusUnauthorized, gin.H{"error": errStr})
		return
	}

	ctx.JSON(http.StatusOK, gin.H{
		"message": "Login berhasil",
		"token":   token,
	})
}

// GetProfile mengambil data profil user yang sedang login berdasarkan token
// @Summary Ambil profil user
// @Description Mendapatkan informasi detail profil user yang sedang login
// @Tags User
// @Produce json
// @Security BearerAuth
// @Success 200 {object} map[string]interface{} "Profil berhasil diambil"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Failure 404 {object} map[string]interface{} "User tidak ditemukan"
// @Router /profile [get]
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

// UpdateProfile memperbarui data profil user yang sedang login
// @Summary Perbarui profil user
// @Description Mengubah data profil user yang sedang login
// @Tags User
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param request body object{name=string,phone=string,blood_type=string,email=string} true "Data Update Profil"
// @Success 200 {object} map[string]interface{} "Profil berhasil diperbarui"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Failure 500 {object} map[string]interface{} "Internal Server Error"
// @Router /profile [put]
func (c *UserController) UpdateProfile(ctx *gin.Context) {
	// 1. Ambil ID dari Token (hasil kerja AuthMiddleware)
	userID, exists := ctx.Get("userID")
	if !exists {
		ctx.JSON(http.StatusUnauthorized, gin.H{"error": "User ID tidak ditemukan"})
		return
	}

	id := uint(userID.(float64))

	var updateData models.User

	contentType := ctx.ContentType()
	if strings.Contains(contentType, "multipart/form-data") {
		updateData.Name = ctx.PostForm("name")
		updateData.Phone = ctx.PostForm("phone")
		updateData.Email = ctx.PostForm("email")
		updateData.BloodType = ctx.PostForm("blood_type")
		updateData.Rhesus = ctx.PostForm("rhesus")
		updateData.NIK = ctx.PostForm("nik")
		updateData.Address = ctx.PostForm("address")
		updateData.Gender = ctx.PostForm("gender")
		updateData.BirthDate = ctx.PostForm("birth_date")

		if ktpPath := saveUserUploadedFile(ctx, "ktp_image", "ktp"); ktpPath != "" {
			updateData.KtpImage = ktpPath
		}
		if profPath := saveUserUploadedFile(ctx, "profile_image", "profile"); profPath != "" {
			updateData.ProfileImage = profPath
		}
	} else {
		if err := ctx.ShouldBindJSON(&updateData); err != nil {
			ctx.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}
	}

	// 2. Panggil service untuk melakukan update
	updatedUser, err := c.service.UpdateProfile(id, &updateData)
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal memperbarui profil"})
		return
	}

	// 3. Kosongkan password sebelum dikirim kembali demi keamanan
	updatedUser.Password = ""

	ctx.JSON(http.StatusOK, gin.H{
		"message": "Profil berhasil diperbarui",
		"data":    updatedUser,
	})
}

// GetAdminUsers mengambil daftar seluruh pengguna untuk Super Admin
// @Summary Ambil daftar pengguna (Admin)
// @Description Menampilkan daftar pengguna yang mendaftar beserta data KTP dan status verifikasi
// @Tags Admin (User Management)
// @Produce json
// @Security BearerAuth
// @Router /admin/users [get]
func (c *UserController) GetAdminUsers(ctx *gin.Context) {
	role := ctx.DefaultQuery("role", "user")
	status := ctx.Query("status")
	search := ctx.Query("search")

	users, err := c.service.GetAllUsers(role, status, search)
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal memuat data pengguna: " + err.Error()})
		return
	}

	ctx.JSON(http.StatusOK, gin.H{
		"message": "Berhasil memuat data pengguna",
		"data":    users,
	})
}

// VerifyUser menyetujui atau menolak akun pengguna
// @Summary Verifikasi akun pengguna (Admin)
// @Description Super Admin memvalidasi berkas KTP dan menyetujui (approve) atau menolak (reject) akun user
// @Tags Admin (User Management)
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param id path int true "ID Pengguna"
// @Param request body object{status=string,rejection_reason=string} true "Status Baru (approved/rejected)"
// @Router /admin/users/{id}/verify [put]
func (c *UserController) VerifyUser(ctx *gin.Context) {
	idParam := ctx.Param("id")
	id, err := strconv.ParseUint(idParam, 10, 32)
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "ID pengguna tidak valid"})
		return
	}

	var input struct {
		Status          string `json:"status" binding:"required"`
		RejectionReason string `json:"rejection_reason"`
	}

	if err := ctx.ShouldBindJSON(&input); err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if input.Status != "approved" && input.Status != "rejected" {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "Status harus 'approved' atau 'rejected'"})
		return
	}

	updatedUser, err := c.service.VerifyUser(uint(id), input.Status, input.RejectionReason)
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal memverifikasi pengguna: " + err.Error()})
		return
	}

	msg := "Akun pengguna berhasil disetujui"
	if input.Status == "rejected" {
		msg = "Akun pengguna berhasil ditolak"
	}

	ctx.JSON(http.StatusOK, gin.H{
		"message": msg,
		"data":    updatedUser,
	})
}

// DeleteUser menghapus akun pengguna secara permanen (Khusus Admin)
// @Summary Hapus akun pengguna (Admin)
// @Description Menghapus akun pengguna dari database (untuk akun spam/fiktif)
// @Tags Admin (User Management)
// @Security BearerAuth
// @Param id path int true "ID Pengguna"
// @Router /admin/users/{id} [delete]
func (c *UserController) DeleteUser(ctx *gin.Context) {
	idParam := ctx.Param("id")
	id, err := strconv.ParseUint(idParam, 10, 32)
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "ID pengguna tidak valid"})
		return
	}

	err = c.service.DeleteUser(uint(id))
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal menghapus akun pengguna: " + err.Error()})
		return
	}

	ctx.JSON(http.StatusOK, gin.H{
		"message": "Akun pengguna berhasil dihapus",
	})
}