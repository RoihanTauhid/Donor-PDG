package repositories

import (
	"donor-pdg-backend/config"
	"donor-pdg-backend/models"
)

type DonationRepository interface {
	Create(donation *models.Donation) error
	GetAll() ([]models.Donation, error)
	GetByUserID(userID uint) ([]models.Donation, error)
	GetByHospitalID(hospitalID uint) ([]models.Donation, error)
	GetByID(id uint) (*models.Donation, error)
	Update(donation *models.Donation) error
}

type donationRepository struct{}

func NewDonationRepository() DonationRepository {
	return &donationRepository{}
}

// Create menambahkan pengajuan donor baru
func (r *donationRepository) Create(donation *models.Donation) error {
	return config.DB.Create(donation).Error
}

// GetAll mengambil seluruh riwayat donor (biasanya untuk admin)
func (r *donationRepository) GetAll() ([]models.Donation, error) {
	var donations []models.Donation
	// Preload digunakan agar data User dan Hospital ikut tertarik (join)
	err := config.DB.Preload("User").Preload("Hospital").Order("created_at desc").Find(&donations).Error
	return donations, err
}

// GetByUserID mengambil riwayat donor milik satu user tertentu
func (r *donationRepository) GetByUserID(userID uint) ([]models.Donation, error) {
	var donations []models.Donation
	err := config.DB.Preload("Hospital").Where("user_id = ?", userID).Order("created_at desc").Find(&donations).Error
	return donations, err
}

// GetByHospitalID mengambil riwayat donor yang diajukan ke rumah sakit tertentu
func (r *donationRepository) GetByHospitalID(hospitalID uint) ([]models.Donation, error) {
	var donations []models.Donation
	err := config.DB.Preload("User").Preload("Hospital").Where("hospital_id = ?", hospitalID).Order("created_at desc").Find(&donations).Error
	return donations, err
}

// GetByID mencari data donor berdasarkan ID pengajuan
func (r *donationRepository) GetByID(id uint) (*models.Donation, error) {
	var donation models.Donation
	err := config.DB.Preload("User").Preload("Hospital").First(&donation, id).Error
	return &donation, err
}

// Update menyimpan perubahan status donor
func (r *donationRepository) Update(donation *models.Donation) error {
	return config.DB.Save(donation).Error
}