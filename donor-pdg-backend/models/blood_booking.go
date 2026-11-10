package models

import (
	"time"
)

type BloodBooking struct {
	ID             uint          `gorm:"primaryKey" json:"id"`
	UserID         uint          `gorm:"not null" json:"user_id"`
	User           User          `gorm:"foreignKey:UserID" json:"user"`
	HospitalID     uint          `gorm:"not null" json:"hospital_id"`
	Hospital       HospitalBlood `gorm:"foreignKey:HospitalID" json:"hospital"`
	PatientName    string        `gorm:"type:varchar(150);not null" json:"patient_name"`
	IdentityNumber string        `gorm:"type:varchar(50)" json:"identity_number"`
	Address        string        `gorm:"type:text" json:"address"`
	Phone          string        `gorm:"type:varchar(30)" json:"phone"`
	BirthDate      string        `gorm:"type:varchar(30)" json:"birth_date"`
	Gender         string        `gorm:"type:varchar(20)" json:"gender"`
	BloodType      string        `gorm:"type:varchar(10);not null" json:"blood_type"`
	Quantity       int           `gorm:"default:1" json:"quantity"`
	PickupDate     string        `gorm:"type:varchar(50)" json:"pickup_date"`
	PickupTime     string        `gorm:"type:varchar(50)" json:"pickup_time"`
	MedicalHistory string        `gorm:"type:text" json:"medical_history"`
	ReferralLetter string        `gorm:"type:varchar(255)" json:"referral_letter"`
	Status         string        `gorm:"type:varchar(20);default:'pending'" json:"status"` // pending, ready, completed, rejected
	StockDeducted  bool          `gorm:"default:false" json:"stock_deducted"`
	CreatedAt      time.Time     `json:"created_at"`
	UpdatedAt      time.Time     `json:"updated_at"`
}

