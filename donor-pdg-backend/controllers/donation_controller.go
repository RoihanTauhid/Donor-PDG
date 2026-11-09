package controllers

import (
	"donor-pdg-backend/services"
	"fmt"
	"net/http"
	"path/filepath"
	"strconv"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
)

type DonationController struct {
	service         services.DonationService
	hospitalService services.HospitalBloodService
}

func NewDonationController(service services.DonationService, hospitalService services.HospitalBloodService) *DonationController {
	return &DonationController{service: service, hospitalService: hospitalService}
}

// User mengajukan donor darah ke rumah sakit tertentu (Mendukung upload surat rujukan)
// @Summary Ajukan donor darah
// @Description User melakukan pengajuan jadwal/permintaan donor darah ke rumah sakit tertentu dengan upload surat rujukan
// @Tags Donation (User)
// @Accept mpfd
// @Produce json
// @Security BearerAuth
// @Param hospital_id formData int true "ID Rumah Sakit Tujuan"
// @Param schedule_date formData string false "Tanggal Donor"
// @Param schedule_time formData string false "Jam/Waktu Donor"
// @Param referral_letter formData file false "File Surat Rujukan (Opsional)"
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

	var hospitalID uint
	var scheduleDate string
	var scheduleTime string
	var referralLetterPath string

	if strings.Contains(ctx.ContentType(), "application/json") {
		var input struct {
			HospitalID     uint   `json:"hospital_id" binding:"required"`
			ScheduleDate   string `json:"schedule_date"`
			ScheduleTime   string `json:"schedule_time"`
			ReferralLetter string `json:"referral_letter"`
		}
		if err := ctx.ShouldBindJSON(&input); err != nil {
			ctx.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}
		hospitalID = input.HospitalID
		scheduleDate = input.ScheduleDate
		scheduleTime = input.ScheduleTime
		referralLetterPath = input.ReferralLetter
	} else {
		// Multipart Form-Data
		hIDStr := ctx.PostForm("hospital_id")
		if hIDStr == "" {
			ctx.JSON(http.StatusBadRequest, gin.H{"error": "hospital_id wajib diisi"})
			return
		}
		parsedID, err := strconv.ParseUint(hIDStr, 10, 32)
		if err != nil {
			ctx.JSON(http.StatusBadRequest, gin.H{"error": "hospital_id tidak valid"})
			return
		}
		hospitalID = uint(parsedID)
		scheduleDate = ctx.PostForm("schedule_date")
		scheduleTime = ctx.PostForm("schedule_time")

		// Tangkap file upload surat rujukan jika ada
		file, errFile := ctx.FormFile("referral_letter")
		if errFile == nil {
			ext := filepath.Ext(file.Filename)
			filename := fmt.Sprintf("referral_%d%s", time.Now().UnixNano(), ext)
			savePath := filepath.Join("uploads", filename)
			if err := ctx.SaveUploadedFile(file, savePath); err != nil {
				ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal menyimpan surat rujukan"})
				return
			}
			referralLetterPath = "/" + savePath
		}
	}

	err := c.service.CreateDonation(uid, hospitalID, scheduleDate, scheduleTime, referralLetterPath)
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	ctx.JSON(http.StatusCreated, gin.H{
		"message":         "Pengajuan donor darah berhasil dikirim, menunggu persetujuan",
		"referral_letter": referralLetterPath,
	})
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

// GetHospitalDonations menampilkan daftar pengajuan donor darah untuk rumah sakit yang sedang login
func (c *DonationController) GetHospitalDonations(ctx *gin.Context) {
	userID, exists := ctx.Get("userID")
	if !exists {
		ctx.JSON(http.StatusUnauthorized, gin.H{"error": "User ID tidak ditemukan"})
		return
	}
	uid := uint(userID.(float64))

	hospital, err := c.hospitalService.GetHospitalByUserID(uid)
	if err != nil {
		ctx.JSON(http.StatusNotFound, gin.H{"error": "Data rumah sakit Anda tidak ditemukan"})
		return
	}

	donations, err := c.service.GetDonationsByHospital(hospital.ID)
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	ctx.JSON(http.StatusOK, gin.H{"data": donations})
}