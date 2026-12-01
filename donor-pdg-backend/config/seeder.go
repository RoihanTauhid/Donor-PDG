package config

import (
	"donor-pdg-backend/models"
	"fmt"
	"os"
	"time"

	"golang.org/x/crypto/bcrypt"
)

// SeedInitialData mengisi data awal (Admin, RS default, dan Artikel terbit) hanya jika database masih kosong.
func SeedInitialData() {
	if DB == nil {
		return
	}

	adminUser := seedDefaultAdmin()
	seedDefaultHospitals()
	seedDefaultArticles(adminUser.ID)
}

func hashDefaultPassword(raw string) string {
	hashed, err := bcrypt.GenerateFromPassword([]byte(raw), bcrypt.DefaultCost)
	if err != nil {
		return ""
	}
	return string(hashed)
}

func seedDefaultAdmin() models.User {
	var admin models.User
	if err := DB.Where("role = ?", "admin").First(&admin).Error; err == nil && admin.ID != 0 {
		return admin
	}

	email := os.Getenv("SEED_ADMIN_EMAIL")
	if email == "" {
		email = "admin123@example.com"
	}
	rawPassword := os.Getenv("SEED_ADMIN_PASSWORD")
	if rawPassword == "" {
		rawPassword = "admin123"
	}
	name := os.Getenv("SEED_ADMIN_NAME")
	if name == "" {
		name = "Administrator PMI Padang"
	}

	admin = models.User{
		Name:     name,
		Phone:    "0751-32371",
		Email:    email,
		Password: hashDefaultPassword(rawPassword),
		Role:     "admin",
		Status:   "approved",
		Address:  "Kota Padang, Sumatera Barat",
	}

	if err := DB.Create(&admin).Error; err != nil {
		fmt.Printf("⚠️ Gagal seed admin default: %v\n", err)
		return admin
	}
	fmt.Printf("✅ Auto-seed akun Admin awal berhasil (%s)\n", email)
	return admin
}

func seedDefaultHospitals() {
	var count int64
	DB.Model(&models.HospitalBlood{}).Count(&count)
	if count > 0 {
		return
	}

	rawHospitalPass := os.Getenv("SEED_HOSPITAL_PASSWORD")
	if rawHospitalPass == "" {
		rawHospitalPass = "admin123"
	}
	hashedPass := hashDefaultPassword(rawHospitalPass)

	hospitals := []struct {
		email            string
		name             string
		phone            string
		address          string
		operationalDays  string
		operationalHours string
		stockAPos        int
		stockBPos        int
		stockABPos       int
		stockOPos        int
	}{
		{
			email:            "rs.mdjamil@example.com",
			name:             "RSUP Dr. M. Djamil",
			phone:            "0751-32371",
			address:          "Jl. Perintis Kemerdekaan No. 1, Sawahan, Kota Padang",
			operationalDays:  "Senin, Rabu, Jumat, Sabtu",
			operationalHours: "08:00 - 20:00",
			stockAPos:        15,
			stockBPos:        12,
			stockABPos:       5,
			stockOPos:        20,
		},
		{
			email:            "rs.semenpadang@example.com",
			name:             "Semen Padang Hospital",
			phone:            "0751-777888",
			address:          "Jl. By Pass KM 7, Pisang, Kec. Pauh, Kota Padang",
			operationalDays:  "Senin, Selasa, Kamis, Sabtu",
			operationalHours: "08:00 - 17:00",
			stockAPos:        10,
			stockBPos:        8,
			stockABPos:       4,
			stockOPos:        14,
		},
	}

	for _, h := range hospitals {
		var rsUser models.User
		if err := DB.Where("email = ?", h.email).First(&rsUser).Error; err != nil || rsUser.ID == 0 {
			rsUser = models.User{
				Name:     h.name,
				Phone:    h.phone,
				Email:    h.email,
				Password: hashedPass,
				Role:     "hospital",
				Status:   "approved",
				Address:  h.address,
			}
			if err := DB.Create(&rsUser).Error; err != nil {
				fmt.Printf("⚠️ Gagal seed user RS %s: %v\n", h.name, err)
				continue
			}
		}

		userID := rsUser.ID
		hb := models.HospitalBlood{
			UserID:           &userID,
			Name:             h.name,
			Address:          h.address,
			Phone:            h.phone,
			StockA:           h.stockAPos,
			StockB:           h.stockBPos,
			StockAB:          h.stockABPos,
			StockO:           h.stockOPos,
			StockAPos:        h.stockAPos,
			StockBPos:        h.stockBPos,
			StockABPos:       h.stockABPos,
			StockOPos:        h.stockOPos,
			OperationalDays:  h.operationalDays,
			OperationalHours: h.operationalHours,
		}
		if err := DB.Create(&hb).Error; err != nil {
			fmt.Printf("⚠️ Gagal seed hospital_bloods %s: %v\n", h.name, err)
		}
	}
	fmt.Println("✅ Auto-seed data awal Rumah Sakit berhasil!")
}

func seedDefaultArticles(adminID uint) {
	if adminID == 0 {
		return
	}
	var count int64
	DB.Model(&models.Article{}).Count(&count)
	if count > 0 {
		return
	}

	now := time.Now()
	articles := []models.Article{
		{
			UserID:     adminID,
			Title:      "Yuk Donor Darah: Aksi Kemanusiaan Bersama PMI & MBA FEB UGM — \"Kamu Sehat, Mereka Selamat\"",
			Slug:       "yuk-donor-darah-aksi-kemanusiaan-pmi-mba-feb-ugm",
			Category:   "Aksi & Kegiatan",
			Summary:    "Palang Merah Indonesia berkolaborasi dengan civitas akademika MBA FEB UGM menggelar bakti sosial donor darah terbuka untuk umum.",
			Content:    "Palang Merah Indonesia (PMI) bersama MBA FEB UGM mengajak masyarakat berpartisipasi dalam bakti sosial donor darah terbuka untuk umum guna menjaga ketersediaan stok darah bagi pasien yang membutuhkan.",
			Image:      "/images/poster-donor-febugm.jpg",
			AuthorName: "PMI & MBA FEB UGM",
			AuthorRole: "admin",
			Status:     "approved",
			IsPriority: true,
			ApprovedAt: &now,
		},
		{
			UserID:     adminID,
			Title:      "4 Manfaat Menakjubkan Donor Darah Rutin Bagi Kesehatan Fisik & Mental Pendonor",
			Slug:       "4-manfaat-menakjubkan-donor-darah-rutin",
			Category:   "Tips Kesehatan",
			Summary:    "Mendonorkan darah secara teratur terbukti melancarkan sirkulasi darah, menyeimbangkan zat besi, mendeteksi penyakit sedini mungkin, hingga meningkatkan kesehatan emosional.",
			Content:    "Berdasarkan rilis resmi Palang Merah Indonesia (PMI), donor darah secara berkala melancarkan aliran darah, menyeimbangkan zat besi untuk menekan risiko jantung & stroke, memberikan pemeriksaan kesehatan gratis, serta menumbuhkan kebahagiaan batin.",
			Image:      "/images/poster-manfaat-donor.jpg",
			AuthorName: "Palang Merah Indonesia (PMI)",
			AuthorRole: "admin",
			Status:     "approved",
			IsPriority: true,
			ApprovedAt: &now,
		},
		{
			UserID:     adminID,
			Title:      "Aksi Kemanusiaan Siloam Hospitals & PMI: \"Give Blood, Give Life\" — Jadwal & Syarat Donor",
			Slug:       "aksi-kemanusiaan-siloam-hospitals-pmi-give-blood-give-life",
			Category:   "Edukasi Donor",
			Summary:    "Siloam International Hospitals berkolaborasi dengan Palang Merah Indonesia menggelar donor darah massal dengan sistem walk-in registration.",
			Content:    "Syarat utama pendonor darah: sehat jasmani dan rohani, usia 17-65 tahun, berat badan minimal 45 kg, dan tidak sedang menstruasi atau menyusui.",
			Image:      "/images/poster-donor-siloam.jpg",
			AuthorName: "Siloam Hospitals & PMI",
			AuthorRole: "admin",
			Status:     "approved",
			IsPriority: false,
			ApprovedAt: &now,
		},
		{
			UserID:     adminID,
			Title:      "Peringatan Hari Penyakit Paru Obstruktif Kronis (PPOK) Sedunia: Kenali Gejala & Deteksi Dini",
			Slug:       "peringatan-hari-penyakit-paru-obstruktif-kronis-ppok-sedunia",
			Category:   "Peringatan Kesehatan",
			Summary:    "Mari kenali gejala paru obstruktif kronis, hindari paparan asap rokok, dan jaga kesehatan paru-paru Anda untuk hidup lebih baik.",
			Content:    "PPOK adalah penyakit paru kronis progresif yang ditandai dengan hambatan aliran udara. Hindari rokok dan asap polusi serta lakukan deteksi dini melalui pemeriksaan fungsi paru.",
			Image:      "/images/poster-hari-ppok.jpg",
			AuthorName: "Palang Merah Indonesia (PMI)",
			AuthorRole: "admin",
			Status:     "approved",
			IsPriority: false,
			ApprovedAt: &now,
		},
	}

	for _, art := range articles {
		if err := DB.Create(&art).Error; err != nil {
			fmt.Printf("⚠️ Gagal seed artikel %s: %v\n", art.Title, err)
		}
	}
	fmt.Println("✅ Auto-seed artikel awal berhasil!")
}
