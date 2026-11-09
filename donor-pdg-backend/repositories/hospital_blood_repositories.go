package repositories

import (
	"donor-pdg-backend/config"
	"donor-pdg-backend/models"
)

// HospitalBloodRepository adalah kontrak interface untuk operasi database rumah sakit dan stok darah
type HospitalBloodRepository interface {
	GetAll() ([]models.HospitalBlood, error)
	GetByID(id uint) (models.HospitalBlood, error)
	GetByUserID(userID uint) (*models.HospitalBlood, error)
	Create(hospital *models.HospitalBlood) error
	FindByID(id int) (*models.HospitalBlood, error)
	Update(hospital *models.HospitalBlood) error
	Delete(hospital *models.HospitalBlood) error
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

// GetByUserID mengambil data rumah sakit yang terhubung dengan akun user rumah sakit
func (r *hospitalBloodRepository) GetByUserID(userID uint) (*models.HospitalBlood, error) {
	var hospital models.HospitalBlood
	err := config.DB.Where("user_id = ?", userID).First(&hospital).Error
	if err != nil {
		return nil, err
	}
	return &hospital, nil
}

// Create berfungsi memasukkan data rumah sakit baru ke dalam database
func (r *hospitalBloodRepository) Create(hospital *models.HospitalBlood) error {
	// Menggunakan GORM untuk menyimpan data baru (.Create)
	return config.DB.Create(hospital).Error
}

// FindByID berfungsi mencari data rumah sakit berdasarkan ID (tipe int) dan mengembalikan pointer
func (r *hospitalBloodRepository) FindByID(id int) (*models.HospitalBlood, error) {
	var hospital models.HospitalBlood
	err := config.DB.First(&hospital, id).Error
	return &hospital, err
}

// Update berfungsi memperbarui data rumah sakit yang sudah ada di database
func (r *hospitalBloodRepository) Update(hospital *models.HospitalBlood) error {
	// Menggunakan GORM untuk menyimpan perubahan data (.Save)
	return config.DB.Save(hospital).Error
}

// Delete berfungsi menghapus objek rumah sakit dari database
func (r *hospitalBloodRepository) Delete(hospital *models.HospitalBlood) error {
	// Menggunakan GORM untuk menghapus data yang dikirim (.Delete)
	return config.DB.Delete(hospital).Error
}