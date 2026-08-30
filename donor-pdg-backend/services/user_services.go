package services

import (
	"donor-pdg-backend/models"
	"donor-pdg-backend/repositories"
	"errors"

	"golang.org/x/crypto/bcrypt"
)

type UserService interface {
	Register(user *models.User) error
	Login(email string, password string) (models.User, error)
}

type userService struct {
	repo repositories.UserRepository
}

func NewUserService(repo repositories.UserRepository) UserService {
	return &userService{repo: repo}
}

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

func (s *userService) Login(email string, password string) (models.User, error) {
	// 1. Cari user berdasarkan email
	user, err := s.repo.FindByEmail(email)
	if err != nil {
		return models.User{}, errors.New("email atau password salah")
	}

	// 2. Debugging sementara: cetak password input dan hash dari database ke terminal
	println("Password Input:", password)
	println("Hash dari DB:", user.Password)

	// 3. Cocokkan password mentah dengan password ter-hash
	err = bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(password))
	if err != nil {
		return models.User{}, errors.New("email atau password salah")
	}

	return user, nil
}