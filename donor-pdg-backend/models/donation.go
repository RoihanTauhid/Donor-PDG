package models

import (
	"time"
)

type Donation struct {
	ID             uint          `gorm:"primaryKey" json:"id"`
	UserID         uint          `gorm:"not null" json:"user_id"`
	User           User          `gorm:"foreignKey:UserID" json:"user"`
	HospitalID     uint          `gorm:"not null" json:"hospital_id"`
	// Relasi ke tabel HospitalBlood
	Hospital       HospitalBlood `gorm:"foreignKey:HospitalID" json:"hospital"`
	// Status donor: "pending", "approved", "rejected"
	Status         string        `gorm:"type:varchar(20);default:'pending'" json:"status"` 
	
	ScheduleDate   string        `gorm:"type:varchar(50)" json:"schedule_date"`
	ScheduleTime   string        `gorm:"type:varchar(50)" json:"schedule_time"`
	ReferralLetter string        `gorm:"type:varchar(255)" json:"referral_letter"`

	DonationDate   time.Time     `json:"donation_date"`
	CreatedAt      time.Time     `json:"created_at"`
	UpdatedAt      time.Time     `json:"updated_at"`
}