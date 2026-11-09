package models

import (
	"time"
)

type HospitalBlood struct {
	ID               uint      `gorm:"primaryKey" json:"id"`
	UserID           *uint     `gorm:"index" json:"user_id"`
	Image            string    `gorm:"type:varchar(255)" json:"image"` // <-- Posisinya tepat setelah ID
	Name             string    `gorm:"type:varchar(150);not null" json:"name" binding:"required"`
	Address          string    `gorm:"type:text;not null" json:"address" binding:"required"`
	Phone            string    `gorm:"type:varchar(20)" json:"phone" binding:"required"`
	StockA           int       `gorm:"default:0" json:"stock_a" binding:"gte=0"`
	StockB           int       `gorm:"default:0" json:"stock_b" binding:"gte=0"`
	StockAB          int       `gorm:"default:0" json:"stock_ab" binding:"gte=0"`
	StockO           int       `gorm:"default:0" json:"stock_o" binding:"gte=0"`
	StockAPos        int       `gorm:"default:0" json:"stock_a_pos"`
	StockANeg        int       `gorm:"default:0" json:"stock_a_neg"`
	StockBPos        int       `gorm:"default:0" json:"stock_b_pos"`
	StockBNeg        int       `gorm:"default:0" json:"stock_b_neg"`
	StockABPos       int       `gorm:"default:0" json:"stock_ab_pos"`
	StockABNeg       int       `gorm:"default:0" json:"stock_ab_neg"`
	StockOPos        int       `gorm:"default:0" json:"stock_o_pos"`
	StockONeg        int       `gorm:"default:0" json:"stock_o_neg"`
	OperationalDays  string    `gorm:"type:varchar(100);default:'Senin - Sabtu'" json:"operational_days"`
	OperationalHours string    `gorm:"type:varchar(100);default:'08:00 - 20:00'" json:"operational_hours"`
	DonationSchedule string    `gorm:"type:text" json:"donation_schedule"`
	CreatedAt        time.Time `json:"created_at"`
	UpdatedAt        time.Time `json:"updated_at"`
}