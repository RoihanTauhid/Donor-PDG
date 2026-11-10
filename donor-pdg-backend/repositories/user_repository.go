package repositories

import (
	"donor-pdg-backend/config"
	"donor-pdg-backend/models"

	"gorm.io/gorm"
)

type UserRepository interface {
	Create(user *models.User) error
	FindByEmail(email string) (models.User, error)
	FindByID(id uint) (*models.User, error)
	Update(user *models.User) error
	GetAllUsers(role string, status string, search string) ([]models.User, error)
	UpdateStatus(id uint, status string, rejectionReason string) (*models.User, error)
	Delete(id uint) error
}

type userRepository struct {
	db *gorm.DB
}

func NewUserRepository() UserRepository {
	return &userRepository{db: config.DB}
}

func (r *userRepository) Create(user *models.User) error {
	return r.db.Create(user).Error
}

func (r *userRepository) FindByEmail(email string) (models.User, error) {
	var user models.User
	err := r.db.Where("email = ?", email).First(&user).Error
	return user, err
}

func (r *userRepository) FindByID(id uint) (*models.User, error) {
	var user models.User
	err := r.db.Where("id = ?", id).First(&user).Error
	return &user, err
}

func (r *userRepository) Update(user *models.User) error {
	return r.db.Save(user).Error 
}

func (r *userRepository) GetAllUsers(role string, status string, search string) ([]models.User, error) {
	var users []models.User
	query := r.db.Model(&models.User{})

	if role != "" && role != "all" {
		query = query.Where("role = ?", role)
	}

	if status != "" && status != "all" {
		query = query.Where("status = ?", status)
	}

	if search != "" {
		searchPattern := "%" + search + "%"
		query = query.Where("name ILIKE ? OR email ILIKE ? OR phone ILIKE ? OR nik ILIKE ?", searchPattern, searchPattern, searchPattern, searchPattern)
	}

	err := query.Order("created_at DESC").Find(&users).Error
	return users, err
}

func (r *userRepository) UpdateStatus(id uint, status string, rejectionReason string) (*models.User, error) {
	var user models.User
	err := r.db.First(&user, id).Error
	if err != nil {
		return nil, err
	}

	user.Status = status
	if status == "rejected" {
		user.RejectionReason = rejectionReason
	} else if status == "approved" {
		user.RejectionReason = ""
	}

	err = r.db.Save(&user).Error
	return &user, err
}

func (r *userRepository) Delete(id uint) error {
	return r.db.Delete(&models.User{}, id).Error
}