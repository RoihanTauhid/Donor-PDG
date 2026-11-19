package services

import (
	"context"
	"donor-pdg-backend/config"
	"donor-pdg-backend/models"
	"donor-pdg-backend/repositories"
	"errors"
	"fmt"
	"strings"

	"gorm.io/gorm"
)

type BloodBookingService interface {
	CreateBooking(booking *models.BloodBooking) error
	GetMyBookings(userID uint) ([]models.BloodBooking, error)
	GetHospitalBookings(hospitalID uint) ([]models.BloodBooking, error)
	GetAllBookings() ([]models.BloodBooking, error)
	UpdateBookingStatus(id uint, hospitalID uint, status string) (*models.BloodBooking, error)
}

type bloodBookingService struct {
	repo         repositories.BloodBookingRepository
	hospitalRepo repositories.HospitalBloodRepository
}

func NewBloodBookingService(repo repositories.BloodBookingRepository, hRepo repositories.HospitalBloodRepository) BloodBookingService {
	return &bloodBookingService{repo: repo, hospitalRepo: hRepo}
}

func sanitizeBookingList(bookings []models.BloodBooking) []models.BloodBooking {
	for i := range bookings {
		bookings[i].User.Password = ""
	}
	return bookings
}

// resolveBloodStockPointers mengembalikan pointer ke subtipe rhesus dan total agregat golongan darah rumah sakit
func resolveBloodStockPointers(hospital *models.HospitalBlood, bloodType string) (subtype *int, positive *int, negative *int, aggregate *int, err error) {
	bt := strings.ToUpper(strings.TrimSpace(bloodType))
	isNeg := strings.HasSuffix(bt, "-")
	base := strings.TrimRight(bt, "+- ")

	switch base {
	case "A":
		if isNeg {
			return &hospital.StockANeg, &hospital.StockAPos, &hospital.StockANeg, &hospital.StockA, nil
		}
		return &hospital.StockAPos, &hospital.StockAPos, &hospital.StockANeg, &hospital.StockA, nil
	case "B":
		if isNeg {
			return &hospital.StockBNeg, &hospital.StockBPos, &hospital.StockBNeg, &hospital.StockB, nil
		}
		return &hospital.StockBPos, &hospital.StockBPos, &hospital.StockBNeg, &hospital.StockB, nil
	case "AB":
		if isNeg {
			return &hospital.StockABNeg, &hospital.StockABPos, &hospital.StockABNeg, &hospital.StockAB, nil
		}
		return &hospital.StockABPos, &hospital.StockABPos, &hospital.StockABNeg, &hospital.StockAB, nil
	case "O":
		if isNeg {
			return &hospital.StockONeg, &hospital.StockOPos, &hospital.StockONeg, &hospital.StockO, nil
		}
		return &hospital.StockOPos, &hospital.StockOPos, &hospital.StockONeg, &hospital.StockO, nil
	default:
		return nil, nil, nil, nil, fmt.Errorf("golongan darah '%s' tidak dikenali", bloodType)
	}
}

func (s *bloodBookingService) CreateBooking(booking *models.BloodBooking) error {
	if booking.HospitalID == 0 {
		return errors.New("rumah sakit tujuan wajib dipilih")
	}
	if booking.PatientName == "" || booking.BloodType == "" {
		return errors.New("nama pasien dan golongan darah wajib diisi")
	}
	if booking.Quantity <= 0 {
		return errors.New("jumlah kantong darah minimal 1")
	}

	hospital, err := s.hospitalRepo.GetByID(booking.HospitalID)
	if err != nil {
		return errors.New("rumah sakit tujuan tidak ditemukan")
	}

	subPtr, _, _, _, err := resolveBloodStockPointers(&hospital, booking.BloodType)
	if err != nil {
		return err
	}

	if *subPtr <= 0 {
		return fmt.Errorf("stok golongan darah %s di %s sedang kosong (0 kantong)", booking.BloodType, hospital.Name)
	}

	if *subPtr < booking.Quantity {
		return fmt.Errorf("jumlah pesanan (%d kantong) melebihi stok yang tersedia (%d kantong) di %s", booking.Quantity, *subPtr, hospital.Name)
	}

	booking.Status = "pending"
	booking.StockDeducted = false

	if err := s.repo.Create(booking); err != nil {
		return err
	}
	if config.RedisClient != nil {
		config.RedisClient.Del(context.Background(), "admin:stats")
	}
	return nil
}

func (s *bloodBookingService) GetMyBookings(userID uint) ([]models.BloodBooking, error) {
	list, err := s.repo.FindByUserID(userID)
	if err != nil {
		return nil, err
	}
	return sanitizeBookingList(list), nil
}

func (s *bloodBookingService) GetHospitalBookings(hospitalID uint) ([]models.BloodBooking, error) {
	list, err := s.repo.FindByHospitalID(hospitalID)
	if err != nil {
		return nil, err
	}
	return sanitizeBookingList(list), nil
}

func (s *bloodBookingService) GetAllBookings() ([]models.BloodBooking, error) {
	list, err := s.repo.FindAll()
	if err != nil {
		return nil, err
	}
	return sanitizeBookingList(list), nil
}

func (s *bloodBookingService) UpdateBookingStatus(id uint, hospitalID uint, status string) (*models.BloodBooking, error) {
	if status != "pending" && status != "ready" && status != "completed" && status != "rejected" {
		return nil, errors.New("status booking tidak valid")
	}

	err := config.DB.Transaction(func(tx *gorm.DB) error {
		var booking models.BloodBooking
		if err := tx.First(&booking, id).Error; err != nil {
			return errors.New("data booking tidak ditemukan")
		}

		if hospitalID != 0 && booking.HospitalID != hospitalID {
			return errors.New("anda tidak memiliki izin mengubah permohonan rumah sakit lain")
		}

		var hospital models.HospitalBlood
		if err := tx.First(&hospital, booking.HospitalID).Error; err != nil {
			return errors.New("data rumah sakit tidak ditemukan")
		}

		qty := booking.Quantity
		if qty <= 0 {
			qty = 1
		}

		shouldDeduct := (status == "ready" || status == "completed") && !booking.StockDeducted
		shouldRestore := status == "rejected" && booking.StockDeducted

		if shouldDeduct || shouldRestore {
			subPtr, posPtr, negPtr, aggPtr, err := resolveBloodStockPointers(&hospital, booking.BloodType)
			if err != nil {
				return err
			}

			if shouldDeduct {
				if *subPtr < qty {
					return fmt.Errorf("stok golongan darah %s di %s tidak mencukupi (tersedia %d kantong, diminta %d kantong)", booking.BloodType, hospital.Name, *subPtr, qty)
				}
				*subPtr -= qty
				*aggPtr = *posPtr + *negPtr
				booking.StockDeducted = true
			} else if shouldRestore {
				*subPtr += qty
				*aggPtr = *posPtr + *negPtr
				booking.StockDeducted = false
			}

			if err := tx.Save(&hospital).Error; err != nil {
				return err
			}
		}

		booking.Status = status
		if err := tx.Save(&booking).Error; err != nil {
			return err
		}

		return nil
	})

	if err != nil {
		return nil, err
	}

	// Hapus cache stok RS & statistik admin agar semua panel Super Admin dan User realtime seketika
	config.RedisClient.Del(context.Background(), "hospitals:all", "admin:stats")

	updated, err := s.repo.FindByID(id)
	if err != nil {
		return nil, err
	}
	updated.User.Password = ""
	return updated, nil
}
