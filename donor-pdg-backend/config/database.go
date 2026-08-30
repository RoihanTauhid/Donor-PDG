package config

import (
	"fmt"
	"log"
	"os"

	"donor-pdg-backend/models" // Sesuaikan dengan nama modul Anda

	"github.com/joho/godotenv"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

var DB *gorm.DB

func ConnectDB() {
	err := godotenv.Load()
	if err != nil {
		log.Fatal("Error loading .env file")
	}

	dsn := fmt.Sprintf("host=%s user=%s password=%s dbname=%s port=%s sslmode=disable TimeZone=Asia/Jakarta",
		os.Getenv("DB_HOST"),
		os.Getenv("DB_USER"),
		os.Getenv("DB_PASSWORD"),
		os.Getenv("DB_NAME"),
		os.Getenv("DB_PORT"),
	)

	database, err := gorm.Open(postgres.Open(dsn), &gorm.Config{})
	if err != nil {
		log.Fatal("Gagal terkoneksi ke database: ", err)
	}

	DB = database
	fmt.Println("Koneksi Database PostgreSQL Berhasil!")

	// ─── MASUKKAN KODE MIGRASI DI SINI ──────────────────────────────
	err = DB.AutoMigrate(&models.User{}, &models.HospitalBlood{})
	if err != nil {
		log.Fatal("Gagal melakukan migrasi database: ", err)
	}
	fmt.Println("Migrasi Tabel Berhasil!")
	// ────────────────────────────────────────────────────────────────
}