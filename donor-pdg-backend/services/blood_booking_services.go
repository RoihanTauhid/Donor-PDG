package services

import (
	"donor-pdg-backend/models"
	"donor-pdg-backend/repositories"
	"errors"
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

func (s *bloodBookingService) CreateBooking(booking *models.BloodBooking) error {
	if booking.HospitalID == 0 {
		return errors.New("rumah sakit tujuan wajib dipilih")
	}
	if booking.PatientName == "" || booking.BloodType == "" {
		return errors.New("nama pasien dan golongan darah wajib diisi")
	}
	if booking.Quantity <= 0 {
		booking.Quantity = 1
	}
	booking.Status = "pending"
	return s.repo.Create(booking)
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

	existing, err := s.repo.FindByID(id)
	if err != nil {
		return nil, errors.New("data booking tidak ditemukan")
	}

	if hospitalID != 0 && existing.HospitalID != hospitalID {
		return nil, errors.New("anda tidak memiliki izin mengubah permohonan rumah sakit lain")
	}

	updated, err := s.repo.UpdateStatus(id, status)
	if err != nil {
		return nil, err
	}
	updated.User.Password = ""
	return updated, nil
}
