package models

import (
	"time"
)

type Article struct {
	ID              uint           `gorm:"primaryKey" json:"id"`
	UserID          uint           `gorm:"index;not null" json:"user_id"`
	User            *User          `gorm:"foreignKey:UserID" json:"user,omitempty"`
	HospitalID      *uint          `gorm:"index" json:"hospital_id,omitempty"`
	Hospital        *HospitalBlood `gorm:"foreignKey:HospitalID" json:"hospital,omitempty"`
	Title           string         `gorm:"type:varchar(255);not null" json:"title" binding:"required"`
	Slug            string         `gorm:"type:varchar(255);index" json:"slug"`
	Category        string         `gorm:"type:varchar(100);default:'Kesehatan'" json:"category"`
	Summary         string         `gorm:"type:text" json:"summary"`
	Content         string         `gorm:"type:text;not null" json:"content" binding:"required"`
	Image           string         `gorm:"type:varchar(255)" json:"image"`
	AuthorName      string         `gorm:"type:varchar(150);not null" json:"author_name"`
	AuthorRole      string         `gorm:"type:varchar(50);default:'hospital'" json:"author_role"` // 'hospital', 'admin'
	Status          string         `gorm:"type:varchar(30);default:'pending';index" json:"status"` // 'pending', 'approved', 'rejected'
	IsPriority      bool           `gorm:"default:false;index" json:"is_priority"`                 // Prioritas Landing Page (2 slot kartu besar)
	RejectionReason string         `gorm:"type:text" json:"rejection_reason"`
	ApprovedAt      *time.Time     `json:"approved_at"`
	CreatedAt       time.Time      `json:"created_at"`
	UpdatedAt       time.Time      `json:"updated_at"`
}
