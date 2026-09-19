package services

import (
	"donor-pdg-backend/config"
	"donor-pdg-backend/models"
	"donor-pdg-backend/repositories"
	"errors"
	"time"

	"gorm.io/gorm"
)

type DonationService interface {
	CreateDonation(userID uint, hospitalID uint) error
	GetAllDonations() ([]models.Donation, error)
	GetDonationsByUser(userID uint) ([]models.Donation, error)
	ApproveDonation(donationID uint) error
	RejectDonation(donationID uint) error
	GetAdminStats()(AdminStatsResponse, error)
	UpdateDonationStatus(id uint, status string) (models.Donation, error)
}

type donationService struct {
	donationRepo repositories.DonationRepository
	userRepo     repositories.UserRepository
	hospitalRepo repositories.HospitalBloodRepository
}

type AdminStatsResponse struct {
	TotalUsers       int64 `json:"total_users"`
	TotalHospitals   int64 `json:"total_hospitals"`
	TotalDonations   int64 `json:"total_donations"`
	PendingDonations int64 `json:"pending_donations"`
}

func NewDonationService(dRepo repositories.DonationRepository, uRepo repositories.UserRepository, hRepo repositories.HospitalBloodRepository) DonationService {
	return &donationService{
		donationRepo: dRepo,
		userRepo:     uRepo,
		hospitalRepo: hRepo,
	}
}

// User mengajukan permohonan donor
func (s *donationService) CreateDonation(userID uint, hospitalID uint) error {
	// Pastikan rumah sakitnya ada
	_, err := s.hospitalRepo.GetByID(hospitalID)
	if err != nil {
		return errors.New("rumah sakit tidak ditemukan")
	}

	donation := models.Donation{
		UserID:     userID,
		HospitalID: hospitalID,
		Status:     "pending",
	}

	return s.donationRepo.Create(&donation)
}

// Admin melihat semua riwayat pengajuan
func (s *donationService) GetAllDonations() ([]models.Donation, error) {
	return s.donationRepo.GetAll()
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

		// C. Otomatis tambahkan stok darah rumah sakit (+1) sesuai golongan darah user
		switch user.BloodType {
		case "A":
			hospital.StockA += 1
		case "B":
			hospital.StockB += 1
		case "AB":
			hospital.StockAB += 1
		case "O":
			hospital.StockO += 1
		}

		if err := tx.Save(&hospital).Error; err != nil {
			return err
		}

		return nil
	})

	return err
}

// funsi untuk admin menolak pengajuan donor (tidak mengubah stok darah & last_donation user)
func (s *donationService) RejectDonation(donationID uint) error {
	donation, err := s.donationRepo.GetByID(donationID)
	if err != nil{
		return errors.New("data pengajuan donor tidak ditemukan")
	}

	if donation.Status == "approved" {
		return errors.New("tidak dapat menolak pengajuan yang sudah terlanjur disetujui")
	}

	if donation.Status == "rejected" {
		return errors.New("Pengajuan ini memang sudah berstatus ditolak")
	}

	donation.Status = "rejected"
	return s.donationRepo.Update(donation)
}

func (s *donationService) GetAdminStats() (AdminStatsResponse, error) {
	var totalUsers, totalHospitals, totalDonations, pendingDonations int64

	// Hitung total data langsung menggunakan config.DB
	config.DB.Model(&models.User{}).Count(&totalUsers)
	config.DB.Model(&models.HospitalBlood{}).Count(&totalHospitals)
	config.DB.Model(&models.Donation{}).Count(&totalDonations)
	config.DB.Model(&models.Donation{}).Where("status = ?", "pending").Count(&pendingDonations)

	return AdminStatsResponse{
		TotalUsers:       totalUsers,
		TotalHospitals:   totalHospitals,
		TotalDonations:   totalDonations,
		PendingDonations: pendingDonations,
	}, nil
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
	return *donation, err
}