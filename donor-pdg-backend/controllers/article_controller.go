package controllers

import (
	"donor-pdg-backend/services"
	"net/http"
	"strconv"
	"strings"

	"github.com/gin-gonic/gin"
)

type ArticleController struct {
	service services.ArticleService
}

func NewArticleController(service services.ArticleService) *ArticleController {
	return &ArticleController{service: service}
}

// GetPublicArticles mengambil daftar artikel yang sudah disetujui untuk ditampilkan di landing page & menu berita
func (c *ArticleController) GetPublicArticles(ctx *gin.Context) {
	articles, err := c.service.GetApprovedArticles()
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal mengambil daftar artikel"})
		return
	}

	ctx.JSON(http.StatusOK, gin.H{
		"message": "Daftar artikel terverifikasi berhasil diambil",
		"data":    articles,
	})
}

// GetArticleByID mengambil detail satu artikel berdasarkan ID
func (c *ArticleController) GetArticleByID(ctx *gin.Context) {
	idParam := ctx.Param("id")
	id, err := strconv.ParseUint(idParam, 10, 32)
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "ID artikel tidak valid"})
		return
	}

	article, err := c.service.GetArticleByID(uint(id))
	if err != nil {
		ctx.JSON(http.StatusNotFound, gin.H{"error": "Artikel tidak ditemukan"})
		return
	}

	ctx.JSON(http.StatusOK, gin.H{
		"message": "Detail artikel berhasil diambil",
		"data":    article,
	})
}

// GetHospitalArticles mengambil seluruh artikel yang diajukan oleh rumah sakit yang sedang login
func (c *ArticleController) GetHospitalArticles(ctx *gin.Context) {
	rawUserID, exists := ctx.Get("userID")
	if !exists {
		ctx.JSON(http.StatusUnauthorized, gin.H{"error": "Sesi tidak valid"})
		return
	}
	userID := uint(rawUserID.(float64))

	articles, err := c.service.GetHospitalArticles(userID)
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal mengambil artikel rumah sakit"})
		return
	}

	ctx.JSON(http.StatusOK, gin.H{
		"message": "Daftar artikel rumah sakit berhasil diambil",
		"data":    articles,
	})
}

// CreateHospitalArticle membuat artikel baru oleh rumah sakit (status default: pending)
func (c *ArticleController) CreateHospitalArticle(ctx *gin.Context) {
	rawUserID, exists := ctx.Get("userID")
	if !exists {
		ctx.JSON(http.StatusUnauthorized, gin.H{"error": "Sesi tidak valid"})
		return
	}
	userID := uint(rawUserID.(float64))

	var req services.CreateArticleRequest

	contentType := ctx.ContentType()
	if strings.Contains(contentType, "multipart/form-data") {
		req.Title = ctx.PostForm("title")
		req.Category = ctx.PostForm("category")
		req.Summary = ctx.PostForm("summary")
		req.Content = ctx.PostForm("content")
		req.AuthorName = ctx.PostForm("author_name")

		imagePath := saveUserUploadedFile(ctx, "image", "article")
		if imagePath != "" {
			req.Image = imagePath
		} else {
			req.Image = ctx.PostForm("image_url")
		}
	} else {
		if err := ctx.ShouldBindJSON(&req); err != nil {
			ctx.JSON(http.StatusBadRequest, gin.H{"error": "Format data artikel tidak valid: " + err.Error()})
			return
		}
	}

	if strings.TrimSpace(req.Title) == "" || strings.TrimSpace(req.Content) == "" {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "Judul dan isi konten artikel wajib diisi"})
		return
	}

	article, err := c.service.CreateHospitalArticle(userID, req)
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal menyimpan artikel: " + err.Error()})
		return
	}

	ctx.JSON(http.StatusCreated, gin.H{
		"message": "Artikel berhasil diajukan dan sedang menunggu verifikasi/persetujuan Administrator sebelum dipublikasikan",
		"data":    article,
	})
}

// UpdateHospitalArticle memperbarui artikel oleh rumah sakit
func (c *ArticleController) UpdateHospitalArticle(ctx *gin.Context) {
	rawUserID, exists := ctx.Get("userID")
	if !exists {
		ctx.JSON(http.StatusUnauthorized, gin.H{"error": "Sesi tidak valid"})
		return
	}
	userID := uint(rawUserID.(float64))

	idParam := ctx.Param("id")
	id, err := strconv.ParseUint(idParam, 10, 32)
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "ID artikel tidak valid"})
		return
	}

	var req services.CreateArticleRequest
	contentType := ctx.ContentType()
	if strings.Contains(contentType, "multipart/form-data") {
		req.Title = ctx.PostForm("title")
		req.Category = ctx.PostForm("category")
		req.Summary = ctx.PostForm("summary")
		req.Content = ctx.PostForm("content")
		req.AuthorName = ctx.PostForm("author_name")

		imagePath := saveUserUploadedFile(ctx, "image", "article")
		if imagePath != "" {
			req.Image = imagePath
		} else {
			req.Image = ctx.PostForm("image_url")
		}
	} else {
		if err := ctx.ShouldBindJSON(&req); err != nil {
			ctx.JSON(http.StatusBadRequest, gin.H{"error": "Format data artikel tidak valid"})
			return
		}
	}

	article, err := c.service.UpdateHospitalArticle(userID, uint(id), req)
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	ctx.JSON(http.StatusOK, gin.H{
		"message": "Artikel berhasil diperbarui dan diajukan ulang untuk diverifikasi Administrator",
		"data":    article,
	})
}

// GetAllArticlesAdmin mengambil semua artikel untuk ditinjau oleh Admin
func (c *ArticleController) GetAllArticlesAdmin(ctx *gin.Context) {
	articles, err := c.service.GetAllArticlesForAdmin()
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal mengambil daftar artikel"})
		return
	}

	ctx.JSON(http.StatusOK, gin.H{
		"message": "Seluruh artikel berhasil diambil untuk manajemen admin",
		"data":    articles,
	})
}

// CreateAdminArticle membuat artikel langsung oleh Admin (otomatis approved)
func (c *ArticleController) CreateAdminArticle(ctx *gin.Context) {
	rawUserID, exists := ctx.Get("userID")
	if !exists {
		ctx.JSON(http.StatusUnauthorized, gin.H{"error": "Sesi tidak valid"})
		return
	}
	userID := uint(rawUserID.(float64))

	var req services.CreateArticleRequest
	contentType := ctx.ContentType()
	if strings.Contains(contentType, "multipart/form-data") {
		req.Title = ctx.PostForm("title")
		req.Category = ctx.PostForm("category")
		req.Summary = ctx.PostForm("summary")
		req.Content = ctx.PostForm("content")
		req.AuthorName = ctx.PostForm("author_name")

		imagePath := saveUserUploadedFile(ctx, "image", "article")
		if imagePath != "" {
			req.Image = imagePath
		} else {
			req.Image = ctx.PostForm("image_url")
		}
	} else {
		if err := ctx.ShouldBindJSON(&req); err != nil {
			ctx.JSON(http.StatusBadRequest, gin.H{"error": "Format data artikel tidak valid"})
			return
		}
	}

	if strings.TrimSpace(req.Title) == "" || strings.TrimSpace(req.Content) == "" {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "Judul dan isi konten artikel wajib diisi"})
		return
	}

	article, err := c.service.CreateAdminArticle(userID, req)
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal menerbitkan artikel: " + err.Error()})
		return
	}

	ctx.JSON(http.StatusCreated, gin.H{
		"message": "Artikel resmi berhasil diterbitkan langsung",
		"data":    article,
	})
}

// ApproveArticle menyetujui artikel rumah sakit oleh Admin
func (c *ArticleController) ApproveArticle(ctx *gin.Context) {
	idParam := ctx.Param("id")
	id, err := strconv.ParseUint(idParam, 10, 32)
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "ID artikel tidak valid"})
		return
	}

	article, err := c.service.ApproveArticle(uint(id))
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	ctx.JSON(http.StatusOK, gin.H{
		"message": "Artikel berhasil disetujui dan kini tayang di landing page serta menu berita",
		"data":    article,
	})
}

// RejectArticle menolak artikel rumah sakit oleh Admin
func (c *ArticleController) RejectArticle(ctx *gin.Context) {
	idParam := ctx.Param("id")
	id, err := strconv.ParseUint(idParam, 10, 32)
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "ID artikel tidak valid"})
		return
	}

	var payload struct {
		Reason string `json:"reason"`
	}
	_ = ctx.ShouldBindJSON(&payload)

	article, err := c.service.RejectArticle(uint(id), payload.Reason)
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	ctx.JSON(http.StatusOK, gin.H{
		"message": "Artikel berhasil ditolak",
		"data":    article,
	})
}

// TogglePriority mengubah status prioritas artikel di landing page oleh Admin
func (c *ArticleController) TogglePriority(ctx *gin.Context) {
	idParam := ctx.Param("id")
	id, err := strconv.ParseUint(idParam, 10, 32)
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "ID artikel tidak valid"})
		return
	}

	article, err := c.service.TogglePriority(uint(id))
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	msg := "Artikel berhasil dihapus dari slot prioritas landing page"
	if article.IsPriority {
		msg = "Artikel berhasil dijadikan prioritas utama di landing page"
	}

	ctx.JSON(http.StatusOK, gin.H{
		"message": msg,
		"data":    article,
	})
}

// DeleteArticle menghapus artikel (oleh admin atau rumah sakit pemiliknya)
func (c *ArticleController) DeleteArticle(ctx *gin.Context) {
	rawUserID, exists := ctx.Get("userID")
	if !exists {
		ctx.JSON(http.StatusUnauthorized, gin.H{"error": "Sesi tidak valid"})
		return
	}
	userID := uint(rawUserID.(float64))

	rawRole, _ := ctx.Get("userRole")
	role, _ := rawRole.(string)

	idParam := ctx.Param("id")
	id, err := strconv.ParseUint(idParam, 10, 32)
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "ID artikel tidak valid"})
		return
	}

	if err := c.service.DeleteArticle(uint(id), userID, role); err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	ctx.JSON(http.StatusOK, gin.H{
		"message": "Artikel berhasil dihapus",
	})
}
