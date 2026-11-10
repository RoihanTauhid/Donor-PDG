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

type BloodBookingController struct {
	service         services.BloodBookingService
	hospitalService services.HospitalBloodService
}

func NewBloodBookingController(service services.BloodBookingService, hospitalService services.HospitalBloodService) *BloodBookingController {
	return &BloodBookingController{
		service:         service,
		hospitalService: hospitalService,
	}
}

// CreateBooking membuat pemesanan kantong darah baru (mendukung upload surat rujukan)
func (c *BloodBookingController) CreateBooking(ctx *gin.Context) {
	userID, exists := ctx.Get("userID")
	if !exists {
		ctx.JSON(http.StatusUnauthorized, gin.H{"error": "User ID tidak ditemukan"})
		return
	}
	uid := uint(userID.(float64))

	var booking models.BloodBooking
	booking.UserID = uid

	contentType := ctx.ContentType()
	if strings.Contains(contentType, "multipart/form-data") {
		hospIDStr := ctx.PostForm("hospital_id")
		hospID, err := strconv.ParseUint(hospIDStr, 10, 32)
		if err != nil {
			ctx.JSON(http.StatusBadRequest, gin.H{"error": "ID rumah sakit tidak valid"})
			return
		}
		booking.HospitalID = uint(hospID)
		booking.PatientName = ctx.PostForm("patient_name")
		booking.IdentityNumber = ctx.PostForm("identity_number")
		booking.Address = ctx.PostForm("address")
		booking.Phone = ctx.PostForm("phone")
		booking.BirthDate = ctx.PostForm("birth_date")
		booking.Gender = ctx.PostForm("gender")
		booking.BloodType = ctx.PostForm("blood_type")
		if qty, err := strconv.Atoi(ctx.PostForm("quantity")); err == nil && qty > 0 {
			booking.Quantity = qty
		} else {
			booking.Quantity = 1
		}
		booking.PickupDate = ctx.PostForm("pickup_date")
		booking.PickupTime = ctx.PostForm("pickup_time")
		booking.MedicalHistory = ctx.PostForm("medical_history")

		file, errFile := ctx.FormFile("referral_letter")
		if errFile == nil {
			ext := filepath.Ext(file.Filename)
			filename := fmt.Sprintf("booking_ref_%d%s", time.Now().UnixNano(), ext)
			savePath := filepath.Join("uploads", filename)
			if err := ctx.SaveUploadedFile(file, savePath); err == nil {
				booking.ReferralLetter = "/" + savePath
			}
		}
	} else {
		var input struct {
			HospitalID     uint   `json:"hospital_id" binding:"required"`
			PatientName    string `json:"patient_name" binding:"required"`
			IdentityNumber string `json:"identity_number"`
			Address        string `json:"address"`
			Phone          string `json:"phone"`
			BirthDate      string `json:"birth_date"`
			Gender         string `json:"gender"`
			BloodType      string `json:"blood_type" binding:"required"`
			Quantity       int    `json:"quantity"`
			PickupDate     string `json:"pickup_date"`
			PickupTime     string `json:"pickup_time"`
			MedicalHistory string `json:"medical_history"`
		}
		if err := ctx.ShouldBindJSON(&input); err != nil {
			ctx.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}
		booking.UserID = uid
		booking.HospitalID = input.HospitalID
		booking.PatientName = input.PatientName
		booking.IdentityNumber = input.IdentityNumber
		booking.Address = input.Address
		booking.Phone = input.Phone
		booking.BirthDate = input.BirthDate
		booking.Gender = input.Gender
		booking.BloodType = input.BloodType
		booking.Quantity = input.Quantity
		booking.PickupDate = input.PickupDate
		booking.PickupTime = input.PickupTime
		booking.MedicalHistory = input.MedicalHistory
	}

	if err := c.service.CreateBooking(&booking); err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	ctx.JSON(http.StatusCreated, gin.H{
		"message": "Pemesanan kantong darah berhasil diajukan",
		"data":    booking,
	})
}

// GetMyBookings mengambil daftar booking darah milik user yang sedang login
func (c *BloodBookingController) GetMyBookings(ctx *gin.Context) {
	userID, exists := ctx.Get("userID")
	if !exists {
		ctx.JSON(http.StatusUnauthorized, gin.H{"error": "User ID tidak ditemukan"})
		return
	}
	uid := uint(userID.(float64))

	bookings, err := c.service.GetMyBookings(uid)
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	ctx.JSON(http.StatusOK, gin.H{"data": bookings})
}

// GetHospitalBookings mengambil daftar booking darah masuk untuk Rumah Sakit yang login
func (c *BloodBookingController) GetHospitalBookings(ctx *gin.Context) {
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

	bookings, err := c.service.GetHospitalBookings(hospital.ID)
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	ctx.JSON(http.StatusOK, gin.H{"data": bookings})
}

// UpdateBookingStatus memperbarui status booking darah oleh Rumah Sakit
func (c *BloodBookingController) UpdateBookingStatus(ctx *gin.Context) {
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

	idParam := ctx.Param("id")
	id, err := strconv.ParseUint(idParam, 10, 32)
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "ID booking tidak valid"})
		return
	}

	var input struct {
		Status string `json:"status" binding:"required"`
	}
	if err := ctx.ShouldBindJSON(&input); err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	updated, err := c.service.UpdateBookingStatus(uint(id), hospital.ID, input.Status)
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	ctx.JSON(http.StatusOK, gin.H{
		"message": "Status permohonan booking darah berhasil diperbarui",
		"data":    updated,
	})
}

// GetAllBookings menampilkan seluruh pemesanan darah se-kota untuk Super Admin
func (c *BloodBookingController) GetAllBookings(ctx *gin.Context) {
	bookings, err := c.service.GetAllBookings()
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	ctx.JSON(http.StatusOK, gin.H{"data": bookings})
}
