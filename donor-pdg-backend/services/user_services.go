package services

import (
	"donor-pdg-backend/models"
	"donor-pdg-backend/repositories"
	"donor-pdg-backend/utils"
	"errors"

	"golang.org/x/crypto/bcrypt"
)

// UserService mendefinisikan fungsi apa saja yang tersedia untuk fitur user
type UserService interface {
	Register(user *models.User) error
	Login(email string, password string) (string, error)
	GetProfile(id uint) (*models.User, error)
	UpdateProfile(id uint, input *models.User) (*models.User, error) // <-- TAMBAHAN BARU
}

type userService struct {
	repo repositories.UserRepository
}

// NewUserService membuat instance baru dari user service
func NewUserService(repo repositories.UserRepository) UserService {
	return &userService{repo: repo}
}

// Register menangani logika pendaftaran akun baru
func (s *userService) Register(user *models.User) error {
	existingUser, _ := s.repo.FindByEmail(user.Email)
	if existingUser.ID != 0 {
		return errors.New("email sudah terdaftar, gunakan email lain")
	}

	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(user.Password), bcrypt.DefaultCost)
	if err != nil {
		return err
	}

	user.Password = string(hashedPassword)
	return s.repo.Create(user)
}

// Login menangani proses verifikasi email dan password
func (s *userService) Login(email string, password string) (string, error) {
	// 1. Cari user berdasarkan email
	user, err := s.repo.FindByEmail(email)
	if err != nil {
		return "", errors.New("email atau password salah")
	}

	// 2. Cocokkan password mentah dengan password ter-hash
	err = bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(password))
	if err != nil {
		return "", errors.New("email atau password salah")
	}

	// 3. Jika password cocok, buatkan Token JWT
	token, err := utils.GenerateToken(user)
	if err != nil {
		return "", err
	}

	return token, nil
}

// GetProfile mengambil profil pengguna berdasarkan ID
func (s *userService) GetProfile(id uint) (*models.User, error) {
	return s.repo.FindByID(id)
}

// UpdateProfile memperbarui data profil pengguna (Nama, Phone, Golongan Darah)
func (s *userService) UpdateProfile(id uint, input *models.User) (*models.User, error) {
	// 1. Cari data user asli di database
	user, err := s.repo.FindByID(id)
	if err != nil {
		return nil, errors.New("user tidak ditemukan")
	}

	// 2. Timpa dengan data baru dari Postman
	user.Name = input.Name
	user.Phone = input.Phone
	user.BloodType = input.BloodType

	// 3. Simpan perubahan ke repository
	err = s.repo.Update(user)
	if err != nil {
		return nil, errors.New("gagal menyimpan pembaruan profil")
	}

	return user, nil
}