package repositories

import (
	"donor-pdg-backend/config"
	"donor-pdg-backend/models"
)

type ArticleRepository interface {
	Create(article *models.Article) error
	GetByID(id uint) (*models.Article, error)
	GetApproved() ([]models.Article, error)
	GetAll() ([]models.Article, error)
	GetByHospitalID(hospitalID uint) ([]models.Article, error)
	GetByUserID(userID uint) ([]models.Article, error)
	Update(article *models.Article) error
	Delete(id uint) error
}

type articleRepository struct{}

func NewArticleRepository() ArticleRepository {
	return &articleRepository{}
}

func (r *articleRepository) Create(article *models.Article) error {
	return config.DB.Create(article).Error
}

func (r *articleRepository) GetByID(id uint) (*models.Article, error) {
	var article models.Article
	err := config.DB.Preload("Hospital").Preload("User").First(&article, id).Error
	return &article, err
}

// GetApproved mengambil semua artikel yang telah disetujui untuk ditampilkan di landing page & menu berita
func (r *articleRepository) GetApproved() ([]models.Article, error) {
	var articles []models.Article
	err := config.DB.Preload("Hospital").
		Where("status = ?", "approved").
		Order("created_at desc").
		Find(&articles).Error
	return articles, err
}

// GetAll mengambil semua artikel untuk admin (pending, approved, rejected)
func (r *articleRepository) GetAll() ([]models.Article, error) {
	var articles []models.Article
	err := config.DB.Preload("Hospital").Preload("User").
		Order("created_at desc").
		Find(&articles).Error
	return articles, err
}

// GetByHospitalID mengambil semua artikel yang dibuat oleh rumah sakit tertentu
func (r *articleRepository) GetByHospitalID(hospitalID uint) ([]models.Article, error) {
	var articles []models.Article
	err := config.DB.Preload("Hospital").
		Where("hospital_id = ?", hospitalID).
		Order("created_at desc").
		Find(&articles).Error
	return articles, err
}

// GetByUserID mengambil semua artikel yang diajukan oleh user tertentu
func (r *articleRepository) GetByUserID(userID uint) ([]models.Article, error) {
	var articles []models.Article
	err := config.DB.Preload("Hospital").
		Where("user_id = ?", userID).
		Order("created_at desc").
		Find(&articles).Error
	return articles, err
}

func (r *articleRepository) Update(article *models.Article) error {
	return config.DB.Save(article).Error
}

func (r *articleRepository) Delete(id uint) error {
	return config.DB.Delete(&models.Article{}, id).Error
}
