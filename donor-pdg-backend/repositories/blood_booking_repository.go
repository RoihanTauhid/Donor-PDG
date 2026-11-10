package repositories

import (
	"donor-pdg-backend/config"
	"donor-pdg-backend/models"

	"gorm.io/gorm"
)

type BloodBookingRepository interface {
	Create(booking *models.BloodBooking) error
	FindByUserID(userID uint) ([]models.BloodBooking, error)
	FindByHospitalID(hospitalID uint) ([]models.BloodBooking, error)
	FindAll() ([]models.BloodBooking, error)
	FindByID(id uint) (*models.BloodBooking, error)
	UpdateStatus(id uint, status string) (*models.BloodBooking, error)
}

type bloodBookingRepository struct {
	db *gorm.DB
}

func NewBloodBookingRepository() BloodBookingRepository {
	return &bloodBookingRepository{db: config.DB}
}

func (r *bloodBookingRepository) Create(booking *models.BloodBooking) error {
	return r.db.Create(booking).Error
}

func (r *bloodBookingRepository) FindByUserID(userID uint) ([]models.BloodBooking, error) {
	var bookings []models.BloodBooking
	err := r.db.Preload("Hospital").Preload("User").Where("user_id = ?", userID).Order("created_at DESC").Find(&bookings).Error
	return bookings, err
}

func (r *bloodBookingRepository) FindByHospitalID(hospitalID uint) ([]models.BloodBooking, error) {
	var bookings []models.BloodBooking
	err := r.db.Preload("Hospital").Preload("User").Where("hospital_id = ?", hospitalID).Order("created_at DESC").Find(&bookings).Error
	return bookings, err
}

func (r *bloodBookingRepository) FindAll() ([]models.BloodBooking, error) {
	var bookings []models.BloodBooking
	err := r.db.Preload("Hospital").Preload("User").Order("created_at DESC").Find(&bookings).Error
	return bookings, err
}

func (r *bloodBookingRepository) FindByID(id uint) (*models.BloodBooking, error) {
	var booking models.BloodBooking
	err := r.db.Preload("Hospital").Preload("User").First(&booking, id).Error
	if err != nil {
		return nil, err
	}
	return &booking, nil
}

func (r *bloodBookingRepository) UpdateStatus(id uint, status string) (*models.BloodBooking, error) {
	var booking models.BloodBooking
	if err := r.db.First(&booking, id).Error; err != nil {
		return nil, err
	}
	booking.Status = status
	if err := r.db.Save(&booking).Error; err != nil {
		return nil, err
	}
	return r.FindByID(id)
}

