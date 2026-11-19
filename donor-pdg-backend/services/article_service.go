package services

import (
	"donor-pdg-backend/models"
	"donor-pdg-backend/repositories"
	"errors"
	"fmt"
	"regexp"
	"strings"
	"time"
)

type CreateArticleRequest struct {
	Title      string `json:"title" binding:"required"`
	Category   string `json:"category"`
	Summary    string `json:"summary"`
	Content    string `json:"content" binding:"required"`
	Image      string `json:"image"`
	AuthorName string `json:"author_name"`
}

type ArticleService interface {
	GetApprovedArticles() ([]models.Article, error)
	GetArticleByID(id uint) (*models.Article, error)
	GetHospitalArticles(userID uint) ([]models.Article, error)
	CreateHospitalArticle(userID uint, req CreateArticleRequest) (*models.Article, error)
	UpdateHospitalArticle(userID uint, articleID uint, req CreateArticleRequest) (*models.Article, error)
	GetAllArticlesForAdmin() ([]models.Article, error)
	CreateAdminArticle(userID uint, req CreateArticleRequest) (*models.Article, error)
	ApproveArticle(articleID uint) (*models.Article, error)
	RejectArticle(articleID uint, reason string) (*models.Article, error)
	TogglePriority(articleID uint) (*models.Article, error)
	DeleteArticle(articleID uint, userID uint, role string) error
}

type articleService struct {
	articleRepo  repositories.ArticleRepository
	hospitalRepo repositories.HospitalBloodRepository
	userRepo     repositories.UserRepository
}

func NewArticleService(
	aRepo repositories.ArticleRepository,
	hRepo repositories.HospitalBloodRepository,
	uRepo repositories.UserRepository,
) ArticleService {
	return &articleService{
		articleRepo:  aRepo,
		hospitalRepo: hRepo,
		userRepo:     uRepo,
	}
}

func slugify(text string) string {
	slug := strings.ToLower(text)
	reg := regexp.MustCompile("[^a-z0-9]+")
	slug = reg.ReplaceAllString(slug, "-")
	slug = strings.Trim(slug, "-")
	if slug == "" {
		slug = fmt.Sprintf("artikel-%d", time.Now().Unix())
	}
	return slug
}

func (s *articleService) GetApprovedArticles() ([]models.Article, error) {
	return s.articleRepo.GetApproved()
}

func (s *articleService) GetArticleByID(id uint) (*models.Article, error) {
	return s.articleRepo.GetByID(id)
}

func (s *articleService) GetHospitalArticles(userID uint) ([]models.Article, error) {
	hospital, err := s.hospitalRepo.GetByUserID(userID)
	if err == nil && hospital != nil {
		return s.articleRepo.GetByHospitalID(hospital.ID)
	}
	return s.articleRepo.GetByUserID(userID)
}

func (s *articleService) CreateHospitalArticle(userID uint, req CreateArticleRequest) (*models.Article, error) {
	var hospitalID *uint
	authorName := req.AuthorName

	hospital, err := s.hospitalRepo.GetByUserID(userID)
	if err == nil && hospital != nil {
		hospitalID = &hospital.ID
		if authorName == "" {
			authorName = hospital.Name
		}
	}

	if authorName == "" {
		user, uErr := s.userRepo.FindByID(userID)
		if uErr == nil && user != nil {
			authorName = user.Name
		} else {
			authorName = "Petugas Rumah Sakit"
		}
	}

	category := req.Category
	if strings.TrimSpace(category) == "" {
		category = "Kesehatan"
	}

	summary := req.Summary
	if strings.TrimSpace(summary) == "" && len(req.Content) > 0 {
		runes := []rune(req.Content)
		if len(runes) > 160 {
			summary = string(runes[:157]) + "..."
		} else {
			summary = req.Content
		}
	}

	article := &models.Article{
		UserID:     userID,
		HospitalID: hospitalID,
		Title:      req.Title,
		Slug:       fmt.Sprintf("%s-%d", slugify(req.Title), time.Now().Unix()),
		Category:   category,
		Summary:    summary,
		Content:    req.Content,
		Image:      req.Image,
		AuthorName: authorName,
		AuthorRole: "hospital",
		Status:     "pending", // Harus disetujui admin terlebih dahulu
	}

	if err := s.articleRepo.Create(article); err != nil {
		return nil, err
	}

	return article, nil
}

func (s *articleService) UpdateHospitalArticle(userID uint, articleID uint, req CreateArticleRequest) (*models.Article, error) {
	article, err := s.articleRepo.GetByID(articleID)
	if err != nil {
		return nil, errors.New("artikel tidak ditemukan")
	}

	// Pastikan milik user yang sama atau rumah sakit yang sama
	if article.UserID != userID {
		hospital, hErr := s.hospitalRepo.GetByUserID(userID)
		if hErr != nil || hospital == nil || article.HospitalID == nil || *article.HospitalID != hospital.ID {
			return nil, errors.New("anda tidak memiliki akses untuk mengubah artikel ini")
		}
	}

	article.Title = req.Title
	if req.Category != "" {
		article.Category = req.Category
	}
	article.Content = req.Content
	if req.Summary != "" {
		article.Summary = req.Summary
	}
	if req.Image != "" {
		article.Image = req.Image
	}
	if req.AuthorName != "" {
		article.AuthorName = req.AuthorName
	}

	// Setelah diedit oleh RS, status kembali ke pending untuk verifikasi admin
	article.Status = "pending"
	article.RejectionReason = ""

	if err := s.articleRepo.Update(article); err != nil {
		return nil, err
	}

	return article, nil
}

func (s *articleService) GetAllArticlesForAdmin() ([]models.Article, error) {
	return s.articleRepo.GetAll()
}

func (s *articleService) CreateAdminArticle(userID uint, req CreateArticleRequest) (*models.Article, error) {
	authorName := req.AuthorName
	if authorName == "" {
		authorName = "Admin PMI / Dinkes"
	}

	category := req.Category
	if strings.TrimSpace(category) == "" {
		category = "Edukasi & Pengumuman"
	}

	summary := req.Summary
	if strings.TrimSpace(summary) == "" && len(req.Content) > 0 {
		runes := []rune(req.Content)
		if len(runes) > 160 {
			summary = string(runes[:157]) + "..."
		} else {
			summary = req.Content
		}
	}

	now := time.Now()
	article := &models.Article{
		UserID:     userID,
		Title:      req.Title,
		Slug:       fmt.Sprintf("%s-%d", slugify(req.Title), now.Unix()),
		Category:   category,
		Summary:    summary,
		Content:    req.Content,
		Image:      req.Image,
		AuthorName: authorName,
		AuthorRole: "admin",
		Status:     "approved", // Dibuat langsung oleh admin otomatis aktif
		ApprovedAt: &now,
	}

	if err := s.articleRepo.Create(article); err != nil {
		return nil, err
	}

	return article, nil
}

func (s *articleService) ApproveArticle(articleID uint) (*models.Article, error) {
	article, err := s.articleRepo.GetByID(articleID)
	if err != nil {
		return nil, errors.New("artikel tidak ditemukan")
	}

	now := time.Now()
	article.Status = "approved"
	article.ApprovedAt = &now
	article.RejectionReason = ""

	if err := s.articleRepo.Update(article); err != nil {
		return nil, err
	}

	return article, nil
}

func (s *articleService) RejectArticle(articleID uint, reason string) (*models.Article, error) {
	article, err := s.articleRepo.GetByID(articleID)
	if err != nil {
		return nil, errors.New("artikel tidak ditemukan")
	}

	article.Status = "rejected"
	if strings.TrimSpace(reason) == "" {
		article.RejectionReason = "Artikel belum memenuhi standar pedoman publikasi kesehatan."
	} else {
		article.RejectionReason = reason
	}

	if err := s.articleRepo.Update(article); err != nil {
		return nil, err
	}

	return article, nil
}

func (s *articleService) TogglePriority(articleID uint) (*models.Article, error) {
	article, err := s.articleRepo.GetByID(articleID)
	if err != nil {
		return nil, errors.New("artikel tidak ditemukan")
	}

	if article.Status != "approved" {
		return nil, errors.New("hanya artikel yang telah disetujui yang dapat dijadikan artikel prioritas")
	}

	article.IsPriority = !article.IsPriority
	if err := s.articleRepo.Update(article); err != nil {
		return nil, err
	}

	return article, nil
}

func (s *articleService) DeleteArticle(articleID uint, userID uint, role string) error {
	article, err := s.articleRepo.GetByID(articleID)
	if err != nil {
		return errors.New("artikel tidak ditemukan")
	}

	if role == "admin" {
		return s.articleRepo.Delete(articleID)
	}

	// Jika role hospital, pastikan artikel miliknya
	if article.UserID == userID {
		return s.articleRepo.Delete(articleID)
	}

	hospital, hErr := s.hospitalRepo.GetByUserID(userID)
	if hErr == nil && hospital != nil && article.HospitalID != nil && *article.HospitalID == hospital.ID {
		return s.articleRepo.Delete(articleID)
	}

	return errors.New("anda tidak memiliki wewenang untuk menghapus artikel ini")
}
