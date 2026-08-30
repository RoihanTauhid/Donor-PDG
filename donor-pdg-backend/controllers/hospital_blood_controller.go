package controllers

import (
	"donor-pdg-backend/models"
	"donor-pdg-backend/services"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
)

type HospitalBloodController struct {
	service services.HospitalBloodService
}

func NewHospitalBloodController(service services.HospitalBloodService) *HospitalBloodController {
	return &HospitalBloodController{service: service}
}

// GetHospitals mengambil semua data rumah sakit untuk ditampilkan ke user/admin
func (c *HospitalBloodController) GetHospitals(ctx *gin.Context) {
	hospitals, err := c.service.GetAllHospitals()
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	ctx.JSON(http.StatusOK, gin.H{"data": hospitals})
}

// CreateHospital menambahkan data rumah sakit baru (khusus admin)
func (c *HospitalBloodController) CreateHospital(ctx *gin.Context) {
	var input models.HospitalBlood
	if err := ctx.ShouldBindJSON(&input); err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	err := c.service.CreateHospital(&input)
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	ctx.JSON(http.StatusCreated, gin.H{"message": "Data rumah sakit berhasil ditambahkan", "data": input})
}

// UpdateHospital memperbarui data rumah sakit berdasarkan ID (khusus admin)
func (c *HospitalBloodController) UpdateHospital(ctx *gin.Context) {
	idParam := ctx.Param("id")
	id, err := strconv.ParseUint(idParam, 10, 32)
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "ID tidak valid"})
		return
	}

	var input models.HospitalBlood
	if err := ctx.ShouldBindJSON(&input); err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	updated, err := c.service.UpdateHospital(uint(id), &input)
	if err != nil {
		ctx.JSON(http.StatusNotFound, gin.H{"error": "Data rumah sakit tidak ditemukan"})
		return
	}

	ctx.JSON(http.StatusOK, gin.H{"message": "Data rumah sakit berhasil diperbarui", "data": updated})
}

// DeleteHospital menghapus data rumah sakit berdasarkan ID (khusus admin)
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