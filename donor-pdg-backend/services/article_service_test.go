package services

import (
	"donor-pdg-backend/models"
	"errors"
	"testing"
	"time"
)

type mockArticleRepo struct {
	articles map[uint]*models.Article
	nextID   uint
}

func newMockArticleRepo() *mockArticleRepo {
	return &mockArticleRepo{
		articles: make(map[uint]*models.Article),
		nextID:   1,
	}
}

func (m *mockArticleRepo) Create(article *models.Article) error {
	article.ID = m.nextID
	m.nextID++
	article.CreatedAt = time.Now()
	m.articles[article.ID] = article
	return nil
}

func (m *mockArticleRepo) GetByID(id uint) (*models.Article, error) {
	if a, ok := m.articles[id]; ok {
		return a, nil
	}
	return nil, errors.New("not found")
}

func (m *mockArticleRepo) GetApproved() ([]models.Article, error) {
	var list []models.Article
	for _, a := range m.articles {
		if a.Status == "approved" {
			list = append(list, *a)
		}
	}
	return list, nil
}

func (m *mockArticleRepo) GetAll() ([]models.Article, error) {
	var list []models.Article
	for _, a := range m.articles {
		list = append(list, *a)
	}
	return list, nil
}

func (m *mockArticleRepo) GetByHospitalID(hospitalID uint) ([]models.Article, error) {
	var list []models.Article
	for _, a := range m.articles {
		if a.HospitalID != nil && *a.HospitalID == hospitalID {
			list = append(list, *a)
		}
	}
	return list, nil
}

func (m *mockArticleRepo) GetByUserID(userID uint) ([]models.Article, error) {
	var list []models.Article
	for _, a := range m.articles {
		if a.UserID == userID {
			list = append(list, *a)
		}
	}
	return list, nil
}

func (m *mockArticleRepo) Update(article *models.Article) error {
	m.articles[article.ID] = article
	return nil
}

func (m *mockArticleRepo) Delete(id uint) error {
	delete(m.articles, id)
	return nil
}

type mockHospitalRepoForArticle struct {
	hospital *models.HospitalBlood
}

func (m *mockHospitalRepoForArticle) GetAll() ([]models.HospitalBlood, error) {
	return nil, nil
}
func (m *mockHospitalRepoForArticle) GetByID(id uint) (models.HospitalBlood, error) {
	return *m.hospital, nil
}
func (m *mockHospitalRepoForArticle) GetByUserID(userID uint) (*models.HospitalBlood, error) {
	if m.hospital != nil && m.hospital.UserID != nil && *m.hospital.UserID == userID {
		return m.hospital, nil
	}
	return nil, errors.New("not found")
}
func (m *mockHospitalRepoForArticle) Create(hospital *models.HospitalBlood) error { return nil }
func (m *mockHospitalRepoForArticle) FindByID(id int) (*models.HospitalBlood, error) {
	return m.hospital, nil
}
func (m *mockHospitalRepoForArticle) Update(hospital *models.HospitalBlood) error { return nil }
func (m *mockHospitalRepoForArticle) Delete(hospital *models.HospitalBlood) error { return nil }

type mockUserRepoForArticle struct{}

func (m *mockUserRepoForArticle) Create(user *models.User) error { return nil }
func (m *mockUserRepoForArticle) FindByEmail(email string) (models.User, error) {
	return models.User{}, nil
}
func (m *mockUserRepoForArticle) FindByID(id uint) (*models.User, error) {
	return &models.User{ID: id, Name: "RS Dr M Djamil", Role: "hospital"}, nil
}
func (m *mockUserRepoForArticle) Update(user *models.User) error   { return nil }
func (m *mockUserRepoForArticle) GetAllUsers(role string, status string, search string) ([]models.User, error) {
	return nil, nil
}
func (m *mockUserRepoForArticle) UpdateStatus(id uint, status string, rejectionReason string) (*models.User, error) {
	return nil, nil
}
func (m *mockUserRepoForArticle) Delete(id uint) error             { return nil }

func TestArticleApprovalWorkflow(t *testing.T) {
	aRepo := newMockArticleRepo()
	hUserID := uint(10)
	hID := uint(1)
	hRepo := &mockHospitalRepoForArticle{
		hospital: &models.HospitalBlood{
			ID:     hID,
			UserID: &hUserID,
			Name:   "RSUP Dr. M. Djamil",
		},
	}
	uRepo := &mockUserRepoForArticle{}

	service := NewArticleService(aRepo, hRepo, uRepo)

	// 1. Rumah sakit membuat artikel baru -> harus pending
	req := CreateArticleRequest{
		Title:   "Tips Menjaga Kadar Hemoglobin Sebelum Donor Darah",
		Content: "Kadar hemoglobin sangat penting agar proses donor darah berjalan aman...",
	}

	created, err := service.CreateHospitalArticle(hUserID, req)
	if err != nil {
		t.Fatalf("CreateHospitalArticle failed: %v", err)
	}

	if created.Status != "pending" {
		t.Errorf("Expected status to be 'pending', got '%s'", created.Status)
	}
	if created.HospitalID == nil || *created.HospitalID != hID {
		t.Errorf("Expected HospitalID to be %d, got %v", hID, created.HospitalID)
	}
	if created.AuthorName != "RSUP Dr. M. Djamil" {
		t.Errorf("Expected AuthorName to be 'RSUP Dr. M. Djamil', got '%s'", created.AuthorName)
	}

	// 2. Artikel pending TIDAK boleh muncul di daftar publik (Landing Page / User News)
	approvedList, err := service.GetApprovedArticles()
	if err != nil {
		t.Fatalf("GetApprovedArticles failed: %v", err)
	}
	if len(approvedList) != 0 {
		t.Errorf("Expected 0 approved articles, got %d", len(approvedList))
	}

	// 3. Admin menyetujui artikel -> status berubah menjadi approved
	approved, err := service.ApproveArticle(created.ID)
	if err != nil {
		t.Fatalf("ApproveArticle failed: %v", err)
	}
	if approved.Status != "approved" {
		t.Errorf("Expected status to be 'approved', got '%s'", approved.Status)
	}
	if approved.ApprovedAt == nil {
		t.Errorf("Expected ApprovedAt timestamp to be set")
	}

	// 4. Setelah disetujui, artikel SEKARANG harus muncul di daftar publik
	approvedListAfter, err := service.GetApprovedArticles()
	if err != nil {
		t.Fatalf("GetApprovedArticles failed: %v", err)
	}
	if len(approvedListAfter) != 1 {
		t.Errorf("Expected 1 approved article, got %d", len(approvedListAfter))
	}

	// 5. Admin mengatur artikel menjadi prioritas di landing page
	prioritized, err := service.TogglePriority(created.ID)
	if err != nil {
		t.Fatalf("TogglePriority failed: %v", err)
	}
	if !prioritized.IsPriority {
		t.Errorf("Expected IsPriority to be true, got %v", prioritized.IsPriority)
	}

	// Toggle kembali untuk menonaktifkan prioritas
	unprioritized, err := service.TogglePriority(created.ID)
	if err != nil {
		t.Fatalf("TogglePriority untoggle failed: %v", err)
	}
	if unprioritized.IsPriority {
		t.Errorf("Expected IsPriority to be false, got %v", unprioritized.IsPriority)
	}

	// 6. Admin menolak artikel
	rejected, err := service.RejectArticle(created.ID, "Gambar tidak jelas")
	if err != nil {
		t.Fatalf("RejectArticle failed: %v", err)
	}
	if rejected.Status != "rejected" {
		t.Errorf("Expected status to be 'rejected', got '%s'", rejected.Status)
	}
	if rejected.RejectionReason != "Gambar tidak jelas" {
		t.Errorf("Expected RejectionReason to be 'Gambar tidak jelas', got '%s'", rejected.RejectionReason)
	}
}
