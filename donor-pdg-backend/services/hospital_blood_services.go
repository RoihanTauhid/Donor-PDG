package services

import (
	"donor-pdg-backend/models"
	"donor-pdg-backend/repositories"
)

// HospitalBloodService mendefinisikan kontrak fungsi apa saja yang bisa diproses oleh service rumah sakit
type HospitalBloodService interface {
	GetAllHospitals() ([]models.HospitalBlood, error)
	GetHospitalByID(id uint) (models.HospitalBlood, error)
	CreateHospital(hospital *models.HospitalBlood) error
	UpdateHospital(id uint, input *models.HospitalBlood) (models.HospitalBlood, error)
	DeleteHospital(id uint) error
}

type hospitalBloodService struct {
	repo repositories.HospitalBloodRepository
}

// NewHospitalBloodService berfungsi untuk menginisialisasi service dengan menghubungkannya ke repository
func NewHospitalBloodService(repo repositories.HospitalBloodRepository) HospitalBloodService {
	return &hospitalBloodService{repo: repo}
}

// GetAllHospitals berfungsi untuk mengambil seluruh data daftar rumah sakit dan stok darah
func (s *hospitalBloodService) GetAllHospitals() ([]models.HospitalBlood, error) {
	return s.repo.GetAll()
}

// GetHospitalByID berfungsi untuk mencari data rumah sakit spesifik berdasarkan ID uniknya
func (s *hospitalBloodService) GetHospitalByID(id uint) (models.HospitalBlood, error) {
	return s.repo.GetByID(id)
}

// CreateHospital berfungsi untuk memproses penambahan data rumah sakit baru (hanya bisa diakses admin)
func (s *hospitalBloodService) CreateHospital(hospital *models.HospitalBlood) error {
	return s.repo.Create(hospital)
}

// UpdateHospital berfungsi untuk memperbarui data rumah sakit atau stok darah yang sudah ada
func (s *hospitalBloodService) UpdateHospital(id uint, input *models.HospitalBlood) (models.HospitalBlood, error) {
	// Cek dulu apakah data rumah sakit dengan ID tersebut benar-benar ada di database
	hospital, err := s.repo.GetByID(id)
	if err != nil {
		return hospital, err
	}

	// Timpa data lama dengan data baru dari input
	hospital.Image = input.Image
	hospital.Name = input.Name
	hospital.Address = input.Address
	hospital.StockA = input.StockA
	hospital.StockB = input.StockB
	hospital.StockAB = input.StockAB
	hospital.StockO = input.StockO

	// Simpan perubahan ke database melalui repository
	err = s.repo.Update(&hospital)
	return hospital, err
}

// DeleteHospital berfungsi untuk menghapus data rumah sakit dari sistem berdasarkan ID
func (s *hospitalBloodService) DeleteHospital(id uint) error {
	// Pastikan data yang mau dihapus ada
	_, err := s.repo.GetByID(id)
	if err != nil {
		return err
	}
	return s.repo.Delete(id)
}