package controllers

import (
	"donor-pdg-backend/models"
	"donor-pdg-backend/services"
	"fmt"
	"net/http"
	"path/filepath"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
)

type HospitalBloodController struct {
	service services.HospitalBloodService
}

func NewHospitalBloodController(service services.HospitalBloodService) *HospitalBloodController {
	return &HospitalBloodController{service: service}
}

// GetHospitals mengambil semua data rumah sakit untuk ditampilkan ke user/admin
// @Summary Ambil semua data rumah sakit
// @Description Menampilkan daftar seluruh rumah sakit beserta stok darahnya
// @Tags Hospital Blood
// @Produce json
// @Success 200 {object} map[string]interface{} "Berhasil mengambil data"
// @Failure 500 {object} map[string]interface{} "Internal Server Error"
// @Router /hospitals [get]
func (c *HospitalBloodController) GetHospitals(ctx *gin.Context) {
	hospitals, err := c.service.GetAllHospitals()
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	ctx.JSON(http.StatusOK, gin.H{"data": hospitals})
}

// GetHospitalByID mengambil detail satu data rumah sakit berdasarkan ID
// @Summary Ambil detail rumah sakit berdasarkan ID
// @Description Menampilkan detail informasi dan stok darah rumah sakit tertentu
// @Tags Hospital Blood
// @Produce json
// @Param id path int true "ID Rumah Sakit"
// @Success 200 {object} map[string]interface{} "Berhasil menemukan data"
// @Failure 400 {object} map[string]interface{} "ID tidak valid"
// @Failure 404 {object} map[string]interface{} "Data rumah sakit tidak ditemukan"
// @Router /hospitals/{id} [get]
func (c *HospitalBloodController) GetHospitalByID(ctx *gin.Context) {
	idParam := ctx.Param("id")
	id, err := strconv.ParseUint(idParam, 10, 32)
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "ID tidak valid"})
		return
	}

	hospital, err := c.service.GetHospitalByID(uint(id))
	if err != nil {
		ctx.JSON(http.StatusNotFound, gin.H{"error": "Data rumah sakit tidak ditemukan"})
		return
	}

	ctx.JSON(http.StatusOK, gin.H{"data": hospital})
}

// CreateHospital menambahkan data rumah sakit baru beserta upload gambar (form-data)
// @Summary Tambah rumah sakit baru (Admin)
// @Description Menambahkan data rumah sakit baru lengkap dengan upload gambar dan stok darah awal
// @Tags Hospital Blood (Admin)
// @Accept mpfd
// @Produce json
// @Security BearerAuth
// @Param name formData string true "Nama Rumah Sakit"
// @Param address formData string true "Alamat Rumah Sakit"
// @Param phone formData string true "Nomor Telepon"
// @Param image formData file false "File Gambar Rumah Sakit"
// @Success 201 {object} map[string]interface{} "Data rumah sakit berhasil ditambahkan"
// @Failure 400 {object} map[string]interface{} "Bad request / data wajib kosong"
// @Failure 500 {object} map[string]interface{} "Internal Server Error"
// @Router /admin/hospitals [post]
func (c *HospitalBloodController) CreateHospital(ctx *gin.Context) {
	// 1. Ambil data teks dari form-data Postman
	name := ctx.PostForm("name")
	address := ctx.PostForm("address")
	phone := ctx.PostForm("phone")

	if name == "" || address == "" {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "Nama dan Alamat rumah sakit wajib diisi"})
		return
	}

	// 2. Tangkap file gambar yang di-upload
	file, err := ctx.FormFile("image")
	var imagePath string
	if err == nil {
		ext := filepath.Ext(file.Filename)
		filename := fmt.Sprintf("hospital_%d%s", time.Now().UnixNano(), ext)
		
		savePath := filepath.Join("uploads", filename)
		if err := ctx.SaveUploadedFile(file, savePath); err != nil {
			ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal menyimpan file gambar"})
			return
		}
		imagePath = savePath
	}

	// 3. Masukkan ke struct model
	input := models.HospitalBlood{
		Name:    name,
		Address: address,
		Phone:   phone,
		Image:   imagePath,
	}

	err = c.service.CreateHospital(&input)
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	ctx.JSON(http.StatusCreated, gin.H{
		"message": "Data rumah sakit berhasil ditambahkan",
		"data":    input,
	})
}

// UpdateHospital memperbarui data rumah sakit berdasarkan ID (khusus admin)
// @Summary Perbarui data rumah sakit (Admin)
// @Description Memperbarui informasi teks, stok darah, atau gambar rumah sakit berdasarkan ID
// @Tags Hospital Blood (Admin)
// @Accept mpfd
// @Produce json
// @Security BearerAuth
// @Param id path int true "ID Rumah Sakit"
// @Param name formData string false "Nama Rumah Sakit"
// @Param address formData string false "Alamat Rumah Sakit"
// @Param phone formData string false "Nomor Telepon"
// @Param stock_a formData int false "Stok Darah A"
// @Param stock_b formData int false "Stok Darah B"
// @Param stock_ab formData int false "Stok Darah AB"
// @Param stock_o formData int false "Stok Darah O"
// @Param image formData file false "File Gambar Baru"
// @Success 200 {object} map[string]interface{} "Data rumah sakit berhasil diperbarui"
// @Failure 400 {object} map[string]interface{} "ID tidak valid"
// @Failure 404 {object} map[string]interface{} "Data rumah sakit tidak ditemukan"
// @Router /admin/hospitals/{id} [put]
func (c *HospitalBloodController) UpdateHospital(ctx *gin.Context) {
	idParam := ctx.Param("id")
	id, err := strconv.ParseUint(idParam, 10, 32)
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "ID tidak valid"})
		return
	}

	// Buat struct kosong untuk menampung input opsional
	var input models.HospitalBlood

	// Ambil data teks hanya jika dikirim oleh user
	if name := ctx.PostForm("name"); name != "" {
		input.Name = name
	}
	if address := ctx.PostForm("address"); address != "" {
		input.Address = address
	}
	if phone := ctx.PostForm("phone"); phone != "" {
		input.Phone = phone
	}

	// Untuk stok darah, cek apakah key-nya ada di form-data agar angka 0 tetap bisa dikirim jika memang disengaja
	if stockAStr := ctx.PostForm("stock_a"); stockAStr != "" {
		if stockA, err := strconv.Atoi(stockAStr); err == nil {
			input.StockA = stockA
		}
	} else {
		input.StockA = -1 // Penanda bahwa stok ini tidak diubah
	}

	if stockBStr := ctx.PostForm("stock_b"); stockBStr != "" {
		if stockB, err := strconv.Atoi(stockBStr); err == nil {
			input.StockB = stockB
		}
	} else {
		input.StockB = -1
	}

	if stockABStr := ctx.PostForm("stock_ab"); stockABStr != "" {
		if stockAB, err := strconv.Atoi(stockABStr); err == nil {
			input.StockAB = stockAB
		}
	} else {
		input.StockAB = -1
	}

	if stockOStr := ctx.PostForm("stock_o"); stockOStr != "" {
		if stockO, err := strconv.Atoi(stockOStr); err == nil {
			input.StockO = stockO
		}
	} else {
		input.StockO = -1
	}

	// Tangkap file gambar jika ada
	file, errFile := ctx.FormFile("image")
	if errFile == nil {
		ext := filepath.Ext(file.Filename)
		filename := fmt.Sprintf("hospital_%d%s", time.Now().UnixNano(), ext)
		savePath := filepath.Join("uploads", filename)
		if err := ctx.SaveUploadedFile(file, savePath); err == nil {
			input.Image = savePath
		}
	}

	updated, err := c.service.UpdateHospital(uint(id), &input)
	if err != nil {
		ctx.JSON(http.StatusNotFound, gin.H{"error": "Data rumah sakit tidak ditemukan"})
		return
	}

	ctx.JSON(http.StatusOK, gin.H{
		"message": "Data rumah sakit berhasil diperbarui",
		"data":    updated,
	})
}

// DeleteHospital menghapus data rumah sakit berdasarkan ID (khusus admin)
// @Summary Hapus data rumah sakit (Admin)
// @Description Menghapus data rumah sakit dari sistem berdasarkan ID
// @Tags Hospital Blood (Admin)
// @Produce json
// @Security BearerAuth
// @Param id path int true "ID Rumah Sakit"
// @Success 200 {object} map[string]interface{} "Data rumah sakit berhasil dihapus"
// @Failure 400 {object} map[string]interface{} "ID tidak valid"
// @Failure 404 {object} map[string]interface{} "Data rumah sakit tidak ditemukan"
// @Router /admin/hospitals/{id} [delete]
func (c *HospitalBloodController) DeleteHospital(ctx *gin.Context) {
	idParam := ctx.Param("id")
	id, err := strconv.ParseUint(idParam, 10, 32)
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "ID tidak valid"})
		return
	}

	err = c.service.DeleteHospital(uint(id))
	if err != nil {
		ctx.JSON(http.StatusNotFound, gin.H{"error": "Data rumah sakit tidak ditemukan"})
		return
	}

	ctx.JSON(http.StatusOK, gin.H{"message": "Data rumah sakit berhasil dihapus"})
}