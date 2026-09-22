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
// @Summary Ajukan donor darah
// @Description User melakukan pengajuan jadwal/permintaan donor darah ke rumah sakit tertentu
// @Tags Donation (User)
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param request body object{hospital_id=int} true "ID Rumah Sakit Tujuan"
// @Success 201 {object} map[string]interface{} "Pengajuan donor darah berhasil dikirim"
// @Failure 400 {object} map[string]interface{} "Bad request"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /donations [post]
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
// @Summary Lihat riwayat donasi saya
// @Description Menampilkan daftar riwayat dan status pengajuan donor darah milik user yang sedang login
// @Tags Donation (User)
// @Produce json
// @Security BearerAuth
// @Success 200 {object} map[string]interface{} "Berhasil mengambil riwayat"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Failure 500 {object} map[string]interface{} "Internal Server Error"
// @Router /donations/my [get]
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
// @Summary Lihat semua riwayat donor (Admin)
// @Description Menampilkan seluruh data pengajuan donor darah dari semua user di sistem
// @Tags Donation (Admin)
// @Produce json
// @Security BearerAuth
// @Success 200 {object} map[string]interface{} "Berhasil mengambil seluruh data"
// @Failure 500 {object} map[string]interface{} "Internal Server Error"
// @Router /admin/donations [get]
func (c *DonationController) GetAllDonations(ctx *gin.Context) {
	donations, err := c.service.GetAllDonations()
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	ctx.JSON(http.StatusOK, gin.H{"data": donations})
}

// Admin menyetujui pengajuan donor (Otomatis update stok darah & last_donation)
// @Summary Setujui pengajuan donor (Admin)
// @Description Menyetujui pengajuan donor, yang secara otomatis memperbarui stok darah rumah sakit dan tanggal donor terakhir user
// @Tags Donation (Admin)
// @Produce json
// @Security BearerAuth
// @Param id path int true "ID Pengajuan Donasi"
// @Success 200 {object} map[string]interface{} "Pengajuan donor berhasil disetujui"
// @Failure 400 {object} map[string]interface{} "ID tidak valid / Bad request"
// @Router /admin/donations/{id}/approve [patch]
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
// @Summary Tolak pengajuan donor (Admin)
// @Description Menolak pengajuan donor darah dari user
// @Tags Donation (Admin)
// @Produce json
// @Security BearerAuth
// @Param id path int true "ID Pengajuan Donasi"
// @Success 200 {object} map[string]interface{} "Pengajuan donor berhasil ditolak"
// @Failure 400 {object} map[string]interface{} "ID tidak valid / Bad request"
// @Router /admin/donations/{id}/reject [patch]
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

// @Summary Ambil statistik sistem (Admin)
// @Description Menampilkan ringkasan statistik data untuk dashboard admin
// @Tags Donation (Admin)
// @Produce json
// @Security BearerAuth
// @Success 200 {object} map[string]interface{} "Berhasil mengambil statistik"
// @Failure 500 {object} map[string]interface{} "Internal Server Error"
// @Router /admin/stats [get]
func (c *DonationController) GetAdminStats(ctx *gin.Context) {
	stats, err := c.service.GetAdminStats()
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal mengambil statistik"})
		return
	}
	ctx.JSON(http.StatusOK, gin.H{"data": stats})
}

// @Summary Perbarui status donasi (Admin)
// @Description Mengubah status pengajuan donasi secara manual (misal: approved atau rejected)
// @Tags Donation (Admin)
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param id path int true "ID Pengajuan Donasi"
// @Param request body object{status=string} true "Status Baru (approved/rejected)"
// @Success 200 {object} map[string]interface{} "Status donasi berhasil diperbarui"
// @Failure 400 {object} map[string]interface{} "Bad request"
// @Failure 404 {object} map[string]interface{} "Data donasi tidak ditemukan"
// @Router /admin/donations/{id}/status [patch]
func (c *DonationController) UpdateDonationStatus(ctx *gin.Context) {
	idParam := ctx.Param("id")
	id, err := strconv.ParseUint(idParam, 10, 32)
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "ID tidak valid"})
		return
	}

	var input struct {
		Status string `json:"status" binding:"required"` // contoh: "approved" atau "rejected"
	}
	if err := ctx.ShouldBindJSON(&input); err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	updated, err := c.service.UpdateDonationStatus(uint(id), input.Status)
	if err != nil {
		ctx.JSON(http.StatusNotFound, gin.H{"error": "Data donasi tidak ditemukan"})
		return
	}

	ctx.JSON(http.StatusOK, gin.H{"message": "Status donasi berhasil diperbarui", "data": updated})
}