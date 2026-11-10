package services

import (
	"context"
	"donor-pdg-backend/config"
	"donor-pdg-backend/models"
	"donor-pdg-backend/repositories"
	"donor-pdg-backend/utils"
	"encoding/json"
	"errors"
	"fmt"
	"time"

	"golang.org/x/crypto/bcrypt"
)

// UserService mendefinisikan fungsi apa saja yang tersedia untuk fitur user
type UserService interface {
	Register(user *models.User) error
	Login(email string, password string) (string, error)
	GetProfile(id uint) (*models.User, error)
	UpdateProfile(id uint, input *models.User) (*models.User, error)
	GetAllUsers(role string, status string, search string) ([]models.User, error)
	VerifyUser(id uint, status string, rejectionReason string) (*models.User, error)
	DeleteUser(id uint) error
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
	if user.Role == "" {
		user.Role = "user"
	}
	// Akun user (pendonor) wajib divalidasi oleh Super Admin sebelum bisa login
	if user.Role == "user" {
		user.Status = "pending"
	} else {
		user.Status = "approved"
	}

	if err := s.repo.Create(user); err != nil {
		return err
	}
	config.RedisClient.Del(context.Background(), "admin:stats")
	return nil
}

// Login menangani proses verifikasi email dan password serta status verifikasi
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

	// 3. Verifikasi status akun untuk role user (pendonor)
	if user.Role == "user" {
		if user.Status == "pending" {
			return "", errors.New("Akun Anda sedang dalam proses verifikasi oleh Super Admin. Harap menunggu hingga data identitas & KTP Anda divalidasi demi keamanan.")
		}
		if user.Status == "rejected" {
			msg := "Pendaftaran akun Anda ditolak oleh Super Admin."
			if user.RejectionReason != "" {
				msg += " Alasan: " + user.RejectionReason
			}
			return "", errors.New(msg)
		}
	}

	// 4. Jika password cocok dan akun disetujui, buatkan Token JWT
	token, err := utils.GenerateToken(user)
	if err != nil {
		return "", err
	}

	return token, nil
}

// GetProfile mengambil profil pengguna berdasarkan ID (Dengan Redis Cache)
func (s *userService) GetProfile(id uint) (*models.User, error) {
	ctx := context.Background()
	cacheKey := fmt.Sprintf("user:profile:%d", id)

	// 1. Cek apakah profil sudah ada di Redis
	val, err := config.RedisClient.Get(ctx, cacheKey).Result()
	if err == nil {
		var user models.User
		if json.Unmarshal([]byte(val), &user) == nil {
			return &user, nil // Ambil langsung dari cache Redis (Cepat!)
		}
	}

	// 2. Jika tidak ada di Redis, ambil dari database PostgreSQL via Repository
	user, err := s.repo.FindByID(id)
	if err != nil {
		return nil, err
	}

	// 3. Simpan hasil dari database ke Redis (berlaku selama 5 menit)
	dataJSON, _ := json.Marshal(user)
	config.RedisClient.Set(ctx, cacheKey, dataJSON, 5*time.Minute)

	return user, nil
}

// UpdateProfile memperbarui data profil pengguna dan membersihkan cache Redis terkait
func (s *userService) UpdateProfile(id uint, input *models.User) (*models.User, error) {
	// 1. Cari data user asli di database
	user, err := s.repo.FindByID(id)
	if err != nil {
		return nil, errors.New("user tidak ditemukan")
	}

	// 2. Timpa dengan data baru jika diisi
	if input.Name != "" {
		user.Name = input.Name
	}
	if input.Phone != "" {
		user.Phone = input.Phone
	}
	if input.BloodType != "" {
		user.BloodType = input.BloodType
	}
	if input.Rhesus != "" {
		user.Rhesus = input.Rhesus
	}
	if input.Email != "" {
		user.Email = input.Email
	}
	if input.NIK != "" {
		user.NIK = input.NIK
	}
	if input.Address != "" {
		user.Address = input.Address
	}
	if input.Gender != "" {
		user.Gender = input.Gender
	}
	if input.BirthDate != "" {
		user.BirthDate = input.BirthDate
	}
	if input.KtpImage != "" {
		user.KtpImage = input.KtpImage
	}
	if input.ProfileImage != "" {
		user.ProfileImage = input.ProfileImage
	}

	// 3. Simpan perubahan ke repository
	err = s.repo.Update(user)
	if err != nil {
		return nil, errors.New("gagal menyimpan pembaruan profil")
	}

	// 4. Hapus cache profil user di Redis agar saat user melihat profil lagi, datanya sudah baru
	ctx := context.Background()
	cacheKey := fmt.Sprintf("user:profile:%d", id)
	config.RedisClient.Del(ctx, cacheKey, "donations:all")

	return user, nil
}

// GetAllUsers mengambil daftar user untuk dashboard admin
func (s *userService) GetAllUsers(role string, status string, search string) ([]models.User, error) {
	users, err := s.repo.GetAllUsers(role, status, search)
	if err != nil {
		return nil, err
	}
	// Kosongkan password demi keamanan
	for i := range users {
		users[i].Password = ""
	}
	return users, nil
}

// VerifyUser menyetujui atau menolak akun pengguna oleh Super Admin
func (s *userService) VerifyUser(id uint, status string, rejectionReason string) (*models.User, error) {
	user, err := s.repo.UpdateStatus(id, status, rejectionReason)
	if err != nil {
		return nil, err
	}

	// Invalidate cache
	ctx := context.Background()
	config.RedisClient.Del(ctx, fmt.Sprintf("user:profile:%d", id))
	config.RedisClient.Del(ctx, "admin:stats")

	user.Password = ""
	return user, nil
}

// DeleteUser menghapus akun pengguna (khusus super admin untuk spam/fake accounts)
func (s *userService) DeleteUser(id uint) error {
	ctx := context.Background()
	config.RedisClient.Del(ctx, fmt.Sprintf("user:profile:%d", id))
	config.RedisClient.Del(ctx, "admin:stats")
	return s.repo.Delete(id)
}
