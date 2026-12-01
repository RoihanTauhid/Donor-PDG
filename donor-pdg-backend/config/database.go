package config

import (
	"fmt"
	"log"
	"os"

	"donor-pdg-backend/models"

	"github.com/joho/godotenv"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

var DB *gorm.DB

func ConnectDB() {
	err := godotenv.Load()
	if err != nil {
		log.Println("Pemberitahuan: File .env tidak ditemukan atau tidak dimuat, menggunakan environment variables sistem.")
	}

	dbHost := os.Getenv("DB_HOST")
	if dbHost == "" {
		dbHost = "localhost"
	}
	dbUser := os.Getenv("DB_USER")
	if dbUser == "" {
		dbUser = "postgres"
	}
	dbPassword := os.Getenv("DB_PASSWORD")
	dbName := os.Getenv("DB_NAME")
	if dbName == "" {
		dbName = "donorpdg_db"
	}
	dbPort := os.Getenv("DB_PORT")
	if dbPort == "" {
		dbPort = "5432"
	}

	dsn := fmt.Sprintf("host=%s user=%s password=%s dbname=%s port=%s sslmode=disable TimeZone=Asia/Jakarta",
		dbHost,
		dbUser,
		dbPassword,
		dbName,
		dbPort,
	)

	database, err := gorm.Open(postgres.Open(dsn), &gorm.Config{})
	if err != nil {
		log.Fatal("Gagal terkoneksi ke database: ", err)
	}

	DB = database
	fmt.Println("Koneksi Database PostgreSQL Berhasil!")

	err = DB.AutoMigrate(&models.User{}, &models.HospitalBlood{}, &models.Donation{}, &models.BloodBooking{}, &models.Article{})
	if err != nil {
		log.Fatal("Gagal melakukan migrasi database: ", err)
	}
	fmt.Println("Migrasi Tabel Berhasil!")

	SeedInitialData()
}