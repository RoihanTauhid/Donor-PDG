package services

import (
	"context"
	"donor-pdg-backend/config"
	"donor-pdg-backend/models"
	"donor-pdg-backend/repositories"
	"encoding/json"
	"time"
)

// HospitalBloodService mendefinisikan kontrak fungsi apa saja yang bisa diproses oleh service rumah sakit
type HospitalBloodService interface {
	GetAllHospitals() ([]models.HospitalBlood, error)
	GetHospitalByID(id uint) (models.HospitalBlood, error)
	GetHospitalByUserID(userID uint) (*models.HospitalBlood, error)
	CreateHospital(hospital *models.HospitalBlood) error
	UpdateHospital(id uint, input *models.HospitalBlood) (models.HospitalBlood, error)
	UpdateHospitalByUserID(userID uint, input *models.HospitalBlood) (*models.HospitalBlood, error)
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
	ctx := context.Background()
	cacheKey := "hospitals:all"

	// 1. cek apakah data sudah ada di redis
	val, err := config.RedisClient.Get(ctx, cacheKey).Result()
	if err == nil {
		var hospitals []models.HospitalBlood
		if json.Unmarshal([]byte(val), &hospitals) == nil {
			return hospitals, nil
		}
	}

	// 2. Jika tidak ada di Redis, ambil dari Database PostgreSQL via Repository
	hospitals, err := s.repo.GetAll()
	if err != nil {
		return nil, err
	}

	// 3. Simpan hasil dari database ke Redis (berlaku selama 5 menit)
	dataJSON, _ := json.Marshal(hospitals)
	config.RedisClient.Set(ctx, cacheKey, dataJSON, 5*time.Minute)

	return hospitals, nil
}

// GetHospitalByID berfungsi untuk mencari data rumah sakit spesifik berdasarkan ID uniknya
func (s *hospitalBloodService) GetHospitalByID(id uint) (models.HospitalBlood, error) {
	return s.repo.GetByID(id)
}

// GetHospitalByUserID mencari data rumah sakit yang dimiliki user rumah sakit yang login
func (s *hospitalBloodService) GetHospitalByUserID(userID uint) (*models.HospitalBlood, error) {
	hospital, err := s.repo.GetByUserID(userID)
	if err != nil {
		// Jika belum ditautkan, coba tautkan ke rumah sakit pertama yang belum punya user_id
		all, _ := s.repo.GetAll()
		if len(all) > 0 {
			first := all[0]
			first.UserID = &userID
			_ = s.repo.Update(&first)
			return &first, nil
		}
		return nil, err
	}
	return hospital, nil
}

// CreateHospital berfungsi untuk memproses penambahan data rumah sakit baru (hanya bisa diakses admin)
func (s *hospitalBloodService) CreateHospital(hospital *models.HospitalBlood) error {
	// Hapus cache "hospitals:all" agar saat user merefresh, data baru ikut tampil
	ctx := context.Background()
	config.RedisClient.Del(ctx, "hospitals:all")
	return s.repo.Create(hospital)
}

// UpdateHospital memperbarui data secara fleksibel (hanya field yang dikirim yang akan diubah)
func (s *hospitalBloodService) UpdateHospital(id uint, input *models.HospitalBlood) (models.HospitalBlood, error) {
	// Ambil data lama di database berdasarkan ID
	hospital, err := s.repo.GetByID(id)
	if err != nil {
		return hospital, err
	}

	// Hanya timpa data jika input dari user/admin tidak kosong
	if input.Name != "" {
		hospital.Name = input.Name
	}
	if input.Address != "" {
		hospital.Address = input.Address
	}
	if input.Phone != "" {
		hospital.Phone = input.Phone
	}
	if input.OperationalDays != "" {
		hospital.OperationalDays = input.OperationalDays
	}
	if input.OperationalHours != "" {
		hospital.OperationalHours = input.OperationalHours
	}
	if input.DonationSchedule != "" {
		hospital.DonationSchedule = input.DonationSchedule
	}

	// Untuk stok darah, update hanya jika nilainya lebih besar atau sama dengan 0 (dan disertakan)
	if input.StockAPos >= 0 {
		hospital.StockAPos = input.StockAPos
	}
	if input.StockANeg >= 0 {
		hospital.StockANeg = input.StockANeg
	}
	if input.StockBPos >= 0 {
		hospital.StockBPos = input.StockBPos
	}
	if input.StockBNeg >= 0 {
		hospital.StockBNeg = input.StockBNeg
	}
	if input.StockABPos >= 0 {
		hospital.StockABPos = input.StockABPos
	}
	if input.StockABNeg >= 0 {
		hospital.StockABNeg = input.StockABNeg
	}
	if input.StockOPos >= 0 {
		hospital.StockOPos = input.StockOPos
	}
	if input.StockONeg >= 0 {
		hospital.StockONeg = input.StockONeg
	}

	// Sinkronisasi total stok A, B, AB, O
	if input.StockA >= 0 {
		hospital.StockA = input.StockA
	} else if input.StockAPos >= 0 || input.StockANeg >= 0 {
		hospital.StockA = hospital.StockAPos + hospital.StockANeg
	}

	if input.StockB >= 0 {
		hospital.StockB = input.StockB
	} else if input.StockBPos >= 0 || input.StockBNeg >= 0 {
		hospital.StockB = hospital.StockBPos + hospital.StockBNeg
	}

	if input.StockAB >= 0 {
		hospital.StockAB = input.StockAB
	} else if input.StockABPos >= 0 || input.StockABNeg >= 0 {
		hospital.StockAB = hospital.StockABPos + hospital.StockABNeg
	}

	if input.StockO >= 0 {
		hospital.StockO = input.StockO
	} else if input.StockOPos >= 0 || input.StockONeg >= 0 {
		hospital.StockO = hospital.StockOPos + hospital.StockONeg
	}

	// Jika user mengupload gambar baru, update path imagenya. Jika tidak, pakai yang lama.
	if input.Image != "" {
		hospital.Image = input.Image
	}

	// Simpan perubahan ke database melalui repository
	err = s.repo.Update(&hospital)
	if err != nil {
		return hospital, err
	}

	// Hapus cache "hospitals:all" agar saat user merefresh, data baru ikut tampil
	ctx := context.Background()
	config.RedisClient.Del(ctx, "hospitals:all")

	return hospital, nil
}

// UpdateHospitalByUserID memperbarui data profil/stok/jadwal rumah sakit milik user yang login
func (s *hospitalBloodService) UpdateHospitalByUserID(userID uint, input *models.HospitalBlood) (*models.HospitalBlood, error) {
	hospital, err := s.GetHospitalByUserID(userID)
	if err != nil {
		return nil, err
	}

	updated, err := s.UpdateHospital(hospital.ID, input)
	if err != nil {
		return nil, err
	}
	return &updated, nil
}

// DeleteHospital berfungsi untuk menghapus data rumah sakit dari sistem berdasarkan ID
func (s *hospitalBloodService) DeleteHospital(id uint) error {
	hospital, err := s.repo.GetByID(id)
	if err != nil {
		return err
	}
	ctx := context.Background()
	config.RedisClient.Del(ctx, "hospitals:all")
	return s.repo.Delete(&hospital)
}
