package models

import (
	"time"
)

type HospitalBlood struct {
	ID        uint      `gorm:"primaryKey" json:"id"`
	Image     string    `gorm:"type:varchar(255)" json:"image"`     // URL atau path gambar RS
	Name      string    `gorm:"type:varchar(150);not null" json:"name"` // Nama Rumah Sakit
	Address   string    `gorm:"type:text;not null" json:"address"`  // Alamat lengkap
	StockA    int       `gorm:"default:0" json:"stock_a"`           // Stok Golongan Darah A
	StockB    int       `gorm:"default:0" json:"stock_b"`           // Stok Golongan Darah B
	StockAB   int       `gorm:"default:0" json:"stock_ab"`          // Stok Golongan Darah AB
	StockO    int       `gorm:"default:0" json:"stock_o"`           // Stok Golongan Darah O
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}