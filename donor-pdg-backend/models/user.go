package models

import (
	"time"
)

type User struct {
	ID           uint       `gorm:"primaryKey" json:"id"`
	Name         string     `gorm:"type:varchar(100);not null" json:"name" binding:"required"`
	NIK          string     `gorm:"type:varchar(30)" json:"nik"`
	Address      string     `gorm:"type:text" json:"address"`
	Phone        string     `gorm:"type:varchar(20);not null" json:"phone" binding:"required"`
	Email        string     `gorm:"type:varchar(100);uniqueIndex;not null" json:"email" binding:"required,email"`
	Password     string     `gorm:"type:varchar(255);not null" json:"password,omitempty" binding:"required,min=6"`
	Role         string     `gorm:"type:varchar(20);default:'user'" json:"role"`
	BloodType    string     `gorm:"type:varchar(10)" json:"blood_type"`
	Rhesus       string     `gorm:"type:varchar(5);default:'+'" json:"rhesus"`
	Gender       string     `gorm:"type:varchar(20)" json:"gender"`
	BirthDate    string     `gorm:"type:varchar(30)" json:"birth_date"`
	KtpImage        string     `gorm:"type:varchar(255)" json:"ktp_image"`
	ProfileImage    string     `gorm:"type:varchar(255)" json:"profile_image"`
	Status          string     `gorm:"type:varchar(20);default:'pending'" json:"status"` // 'pending', 'approved', 'rejected'
	RejectionReason string     `gorm:"type:text" json:"rejection_reason"`
	LastDonation    *time.Time `json:"last_donation"`
	CreatedAt    time.Time  `json:"created_at"`
	UpdatedAt    time.Time  `json:"updated_at"`
}