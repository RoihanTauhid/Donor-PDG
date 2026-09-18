package controllers

import (
	"donor-pdg-backend/services"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
)

type DonationController struct {
	service services.DonationService
}

func NewDonationController(service services.DonationService) *DonationController {
	return &DonationController{service: service}
}

// User mengajukan donor darah ke rumah sakit tertentu
func (c *DonationController) CreateDonation(ctx *gin.Context) {
	userID, exists := ctx.Get("userID")
	if !exists {
		ctx.JSON(http.StatusUnauthorized, gin.H{"error": "User ID tidak ditemukan"})
		return
	}
	uid := uint(userID.(float64))

	var input struct {
		HospitalID uint `json:"hospital_id" binding:"required"`
	}

	if err := ctx.ShouldBindJSON(&input); err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	err := c.service.CreateDonation(uid, input.HospitalID)
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	ctx.JSON(http.StatusCreated, gin.H{"message": "Pengajuan donor darah berhasil dikirim, menunggu persetujuan admin"})
}

// User melihat riwayat donasinya sendiri
func (c *DonationController) GetMyDonations(ctx *gin.Context) {
	userID, exists := ctx.Get("userID")
	if !exists {
		ctx.JSON(http.StatusUnauthorized, gin.H{"error": "User ID tidak ditemukan"})
		return
	}
	uid := uint(userID.(float64))

	donations, err := c.service.GetDonationsByUser(uid)
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	ctx.JSON(http.StatusOK, gin.H{"data": donations})
}

// Admin melihat seluruh riwayat donor yang masuk
func (c *DonationController) GetAllDonations(ctx *gin.Context) {
	donations, err := c.service.GetAllDonations()
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	ctx.JSON(http.StatusOK, gin.H{"data": donations})
}

// Admin menyetujui pengajuan donor (Otomatis update stok darah & last_donation)
func (c *DonationController) ApproveDonation(ctx *gin.Context) {
	idParam := ctx.Param("id")
	donationID, err := strconv.ParseUint(idParam, 10, 32)
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "ID pengajuan tidak valid"})
		return
	}

	err = c.service.ApproveDonation(uint(donationID))
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	ctx.JSON(http.StatusOK, gin.H{"message": "Pengajuan donor berhasil disetujui, stok darah dan tanggal donor user telah diperbarui"})
}

// Admin menolak pengajuan donor
func (c *DonationController) RejectDonation(ctx *gin.Context) {
    idParam := ctx.Param("id")
    donationID, err := strconv.ParseUint(idParam, 10, 32)
    if err != nil {
        ctx.JSON(http.StatusBadRequest, gin.H{"error": "ID pengajuan tidak valid"})
        return
    }

    err = c.service.RejectDonation(uint(donationID))
    if err != nil {
        ctx.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }

    ctx.JSON(http.StatusOK, gin.H{"message": "Pengajuan donor berhasil ditolak"})
}