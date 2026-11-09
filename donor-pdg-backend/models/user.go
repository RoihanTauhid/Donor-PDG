package models

import (
	"time"
)

type User struct {
	ID           uint       `gorm:"primaryKey" json:"id"`
	Name         string     `gorm:"type:varchar(100);not null" json:"name" binding:"required"`
	Phone        string     `gorm:"type:varchar(20);not null" json:"phone" binding:"required"`
	Email        string     `gorm:"type:varchar(100);uniqueIndex;not null" json:"email" binding:"required,email"`
	Password     string     `gorm:"type:varchar(255);not null" json:"password,omitempty" binding:"required,min=6"`
	Role         string     `gorm:"type:varchar(20);default:'user'" json:"role"`
	BloodType    string     `gorm:"type:varchar(10)" json:"blood_type"`
	Rhesus       string     `gorm:"type:varchar(5);default:'+'" json:"rhesus"`
	LastDonation *time.Time `json:"last_donation"`
	CreatedAt    time.Time  `json:"created_at"`
	UpdatedAt    time.Time  `json:"updated_at"`
}