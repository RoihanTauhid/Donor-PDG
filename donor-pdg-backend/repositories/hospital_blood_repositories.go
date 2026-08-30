package repositories

import (
	"donor-pdg-backend/config"
	"donor-pdg-backend/models"
)

// HospitalBloodRepository adalah kontrak interface untuk operasi database rumah sakit dan stok darah
type HospitalBloodRepository interface {
	GetAll() ([]models.HospitalBlood, error)
	GetByID(id uint) (models.HospitalBlood, error)
	Create(hospital *models.HospitalBlood) error
	Update(hospital *models.HospitalBlood) error
	Delete(id uint) error
}

type hospitalBloodRepository struct{}

// NewHospitalBloodRepository membuat instance baru dari repository rumah sakit
func NewHospitalBloodRepository() HospitalBloodRepository {
	return &hospitalBloodRepository{}
}

// GetAll berfungsi mengambil seluruh data rumah sakit dari tabel database
func (r *hospitalBloodRepository) GetAll() ([]models.HospitalBlood, error) {
	var hospitals []models.HospitalBlood
	// Menggunakan GORM untuk mencari/mengambil semua data (.Find)
	err := config.DB.Find(&hospitals).Error
	return hospitals, err
}

// GetByID berfungsi mengambil satu data rumah sakit spesifik berdasarkan ID-nya
func (r *hospitalBloodRepository) GetByID(id uint) (models.HospitalBlood, error) {
	var hospital models.HospitalBlood
	// Menggunakan GORM untuk mencari data pertama berdasarkan primary key (.First)
	err := config.DB.First(&hospital, id).Error
	return hospital, err
}

// Create berfungsi memasukkan data rumah sakit baru ke dalam database
func (r *hospitalBloodRepository) Create(hospital *models.HospitalBlood) error {
	// Menggunakan GORM untuk menyimpan data baru (.Create)
	return config.DB.Create(hospital).Error
}

// Update berfungsi memperbarui data rumah sakit yang sudah ada di database
func (r *hospitalBloodRepository) Update(hospital *models.HospitalBlood) error {
	// Menggunakan GORM untuk menyimpan perubahan data (.Save)
	return config.DB.Save(hospital).Error
}

// Delete berfungsi menghapus data rumah sakit dari database berdasarkan ID
func (r *hospitalBloodRepository) Delete(id uint) error {
	// Menggunakan GORM untuk menghapus data berdasarkan ID (.Delete)
	return config.DB.Delete(&models.HospitalBlood{}, id).Error
}