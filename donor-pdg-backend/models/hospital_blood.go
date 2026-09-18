package models

import (
	"time"
)

type HospitalBlood struct {
	ID        uint      `gorm:"primaryKey" json:"id"`
	Image     string    `gorm:"type:varchar(255)" json:"image"` // <-- Posisinya tepat setelah ID
	Name      string    `gorm:"type:varchar(150);not null" json:"name" binding:"required"`
	Address   string    `gorm:"type:text;not null" json:"address" binding:"required"`
	Phone     string    `gorm:"type:varchar(20)" json:"phone" binding:"required"`
	StockA    int       `gorm:"default:0" json:"stock_a" binding:"gte=0"`
	StockB    int       `gorm:"default:0" json:"stock_b" binding:"gte=0"`
	StockAB   int       `gorm:"default:0" json:"stock_ab" binding:"gte=0"`
	StockO    int       `gorm:"default:0" json:"stock_o" binding:"gte=0"`	
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}