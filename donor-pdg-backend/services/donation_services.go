package services

import (
	"context"
	"donor-pdg-backend/config"
	"donor-pdg-backend/models"
	"donor-pdg-backend/repositories"
	"encoding/json"
	"errors"
	"fmt"
	"strings"
	"time"

	"gorm.io/gorm"
)

type DonationService interface {
	CreateDonation(userID uint, hospitalID uint, scheduleDate string, scheduleTime string, referralLetter string) error
	GetAllDonations() ([]models.Donation, error)
	GetDonationsByUser(userID uint) ([]models.Donation, error)
	GetDonationsByHospital(hospitalID uint) ([]models.Donation, error)
	ApproveDonation(donationID uint) error
	RejectDonation(donationID uint) error
	GetAdminStats() (AdminStatsResponse, error)
	UpdateDonationStatus(id uint, status string) (models.Donation, error)
}

type donationService struct {
	donationRepo repositories.DonationRepository
	userRepo     repositories.UserRepository
	hospitalRepo repositories.HospitalBloodRepository
}

type AdminStatsResponse struct {
	TotalUsers       int64 `json:"total_users"`
	PendingUsers     int64 `json:"pending_users"`
	TotalHospitals   int64 `json:"total_hospitals"`
	TotalDonations   int64 `json:"total_donations"`
	PendingDonations int64 `json:"pending_donations"`
	TotalBookings    int64 `json:"total_bookings"`
	PendingBookings  int64 `json:"pending_bookings"`
}

func NewDonationService(dRepo repositories.DonationRepository, uRepo repositories.UserRepository, hRepo repositories.HospitalBloodRepository) DonationService {
	return &donationService{
		donationRepo: dRepo,
		userRepo:     uRepo,
		hospitalRepo: hRepo,
	}
}

// User mengajukan permohonan donor
func (s *donationService) CreateDonation(userID uint, hospitalID uint, scheduleDate string, scheduleTime string, referralLetter string) error {
	// Pastikan rumah sakitnya ada
	_, err := s.hospitalRepo.GetByID(hospitalID)
	if err != nil {
		return errors.New("rumah sakit tidak ditemukan")
	}

	donation := models.Donation{
		UserID:         userID,
		HospitalID:     hospitalID,
		ScheduleDate:   scheduleDate,
		ScheduleTime:   scheduleTime,
		ReferralLetter: referralLetter,
		Status:         "pending",
	}

	if err := s.donationRepo.Create(&donation); err != nil {
		return err
	}

	// Hapus cache terkait donasi & stats setelah data berhasil masuk database
	config.RedisClient.Del(context.Background(), "donations:all", "admin:stats")
	return nil
}

// GetDonationsByHospital mengambil daftar pengajuan donor untuk rumah sakit tertentu
func (s *donationService) GetDonationsByHospital(hospitalID uint) ([]models.Donation, error) {
	return s.donationRepo.GetByHospitalID(hospitalID)
}

// Admin melihat semua riwayat pengajuan
func (s *donationService) GetAllDonations() ([]models.Donation, error) {
	ctx := context.Background()
	cacheKey := "donations:all"

	// 1. cek redis
	val, err := config.RedisClient.Get(ctx, cacheKey).Result()
	if err == nil {
		var donations []models.Donation
		if json.Unmarshal([]byte(val), &donations) == nil {
			return donations, nil
		}
	}

	// 2. Ambil dari database jika tidak ada di cache
	donations, err := s.donationRepo.GetAll()
	if err != nil {
		return nil, err

	}

	// 3. Simpan ke Redis (berlaku 5 menit)
	dataJSON, _ := json.Marshal(donations)
	config.RedisClient.Set(ctx, cacheKey, dataJSON, 5*time.Minute)

	return donations, nil
}

// User melihat riwayat donasinya sendiri
func (s *donationService) GetDonationsByUser(userID uint) ([]models.Donation, error) {
	return s.donationRepo.GetByUserID(userID)
}

// Admin menyetujui pengajuan donor (Update stok darah & last_donation user)
func (s *donationService) ApproveDonation(donationID uint) error {
	// 1. Cari data pengajuan donor
	donation, err := s.donationRepo.GetByID(donationID)
	if err != nil {
		return errors.New("data pengajuan donor tidak ditemukan")
	}

	if donation.Status == "approved" {
		return errors.New("pengajuan donor ini sudah pernah disetujui sebelumnya")
	}

	// 2. Ambil data user untuk mengecek golongan darahnya
	user, err := s.userRepo.FindByID(donation.UserID)
	if err != nil {
		return errors.New("user pendonor tidak ditemukan")
	}

	// 3. Ambil data rumah sakit tujuan
	hospital, err := s.hospitalRepo.GetByID(donation.HospitalID)
	if err != nil {
		return errors.New("data rumah sakit tidak ditemukan")
	}

	// 4. Gunakan Transaction Database GORM agar aman (jika satu gagal, semua dibatalkan)
	err = config.DB.Transaction(func(tx *gorm.DB) error {
		// A. Ubah status donor jadi approved dan catat tanggal hari ini
		now := time.Now()
		donation.Status = "approved"
		donation.DonationDate = now
		if err := tx.Save(donation).Error; err != nil {
			return err
		}

		// B. Update tanggal terakhir donor (last_donation) milik user
		user.LastDonation = &now
		if err := tx.Save(user).Error; err != nil {
			return err
		}

		// C. Otomatis tambahkan stok darah rumah sakit (+1) sesuai golongan darah & rhesus user
		bType := strings.ToUpper(strings.TrimSpace(user.BloodType))
		isNeg := strings.HasSuffix(bType, "-") || strings.TrimSpace(user.Rhesus) == "-"
		baseType := strings.TrimRight(bType, "+- ")

		switch baseType {
		case "A":
			if isNeg {
				hospital.StockANeg += 1
			} else {
				hospital.StockAPos += 1
			}
			hospital.StockA += 1
		case "B":
			if isNeg {
				hospital.StockBNeg += 1
			} else {
				hospital.StockBPos += 1
			}
			hospital.StockB += 1
		case "AB":
			if isNeg {
				hospital.StockABNeg += 1
			} else {
				hospital.StockABPos += 1
			}
			hospital.StockAB += 1
		case "O":
			if isNeg {
				hospital.StockONeg += 1
			} else {
				hospital.StockOPos += 1
			}
			hospital.StockO += 1
		}

		if err := tx.Save(&hospital).Error; err != nil {
			return err
		}

		return nil
	})

	// Hapus cache terkait donasi, rumah sakit, user profil & stats agar data terbaru langsung termuat realtime
	ctx := context.Background()
	config.RedisClient.Del(ctx, "donations:all", "admin:stats", "hospitals:all", fmt.Sprintf("user:profile:%d", donation.UserID))

	return err
}

// funsi untuk admin menolak pengajuan donor (tidak mengubah stok darah & last_donation user)
func (s *donationService) RejectDonation(donationID uint) error {
	donation, err := s.donationRepo.GetByID(donationID)
	if err != nil {
		return errors.New("data pengajuan donor tidak ditemukan")
	}

	if donation.Status == "approved" {
		return errors.New("tidak dapat menolak pengajuan yang sudah terlanjur disetujui")
	}

	if donation.Status == "rejected" {
		return errors.New("Pengajuan ini memang sudah berstatus ditolak")
	}

	donation.Status = "rejected"
	err = s.donationRepo.Update(donation)
	if err != nil {
		return err
	}

	// <-- TAMBAHKAN INI: Hapus cache agar data terbaru termuat
	ctx := context.Background()
	config.RedisClient.Del(ctx, "donations:all", "admin:stats")

	return nil
}

func (s *donationService) GetAdminStats() (AdminStatsResponse, error) {
	ctx := context.Background()
	cacheKey := "admin:stats"

	// 1. Cek apakah statistik sudah ada di Redis
	val, err := config.RedisClient.Get(ctx, cacheKey).Result()
	if err == nil {
		var stats AdminStatsResponse
		if json.Unmarshal([]byte(val), &stats) == nil {
			return stats, nil // Ambil langsung dari cache Redis (Cepat!)
		}
	}

	// 2. Jika tidak ada di Redis, hitung dari Database menggunakan config.DB
	var totalUsers, pendingUsers, totalHospitals, totalDonations, pendingDonations, totalBookings, pendingBookings int64

	config.DB.Model(&models.User{}).Where("role = ?", "user").Count(&totalUsers)
	config.DB.Model(&models.User{}).Where("role = ? AND status = ?", "user", "pending").Count(&pendingUsers)
	config.DB.Model(&models.HospitalBlood{}).Count(&totalHospitals)
	config.DB.Model(&models.Donation{}).Count(&totalDonations)
	config.DB.Model(&models.Donation{}).Where("status = ?", "pending").Count(&pendingDonations)
	config.DB.Model(&models.BloodBooking{}).Count(&totalBookings)
	config.DB.Model(&models.BloodBooking{}).Where("status = ?", "pending").Count(&pendingBookings)

	stats := AdminStatsResponse{
		TotalUsers:       totalUsers,
		PendingUsers:     pendingUsers,
		TotalHospitals:   totalHospitals,
		TotalDonations:   totalDonations,
		PendingDonations: pendingDonations,
		TotalBookings:    totalBookings,
		PendingBookings:  pendingBookings,
	}

	// 3. Simpan hasil perhitungan ke Redis (berlaku selama 5 menit)
	dataJSON, _ := json.Marshal(stats)
	config.RedisClient.Set(ctx, cacheKey, dataJSON, 5*time.Minute)

	return stats, nil
}

func (s *donationService) UpdateDonationStatus(id uint, status string) (models.Donation, error) {
	// 1. Cari data donasi berdasarkan ID
	donation, err := s.donationRepo.GetByID(id)
	if err != nil {
		return models.Donation{}, err
	}

	// 2. Ubah statusnya (misal: "approved" atau "rejected")
	donation.Status = status

	// 3. Simpan perubahan ke database
	err = s.donationRepo.Update(donation)

	// Hapus cache terkait donasi & stats agar data terbaru langsung termuat
	ctx := context.Background()
	config.RedisClient.Del(ctx, "donations:all", "admin:stats")

	return *donation, err
}
