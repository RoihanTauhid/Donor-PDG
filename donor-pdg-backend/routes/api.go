package routes

import (
	"donor-pdg-backend/controllers"
	"donor-pdg-backend/middlewares"
	"donor-pdg-backend/repositories"
	"donor-pdg-backend/services"

	"github.com/gin-gonic/gin"
)

func SetupRouter(r *gin.Engine) {
	// --- Dependency Hospital ---
	hospitalRepo := repositories.NewHospitalBloodRepository()
	hospitalService := services.NewHospitalBloodService(hospitalRepo)
	hospitalController := controllers.NewHospitalBloodController(hospitalService)

	// --- Dependency User ---
	userRepo := repositories.NewUserRepository()
	userService := services.NewUserService(userRepo)
	userController := controllers.NewUserController(userService)

	// Grouping endpoint API Umum (Publik)
	api := r.Group("/api")
	{
		api.POST("/register", userController.Register)
		api.POST("/login", userController.Login)
	}

	// Grouping endpoint yang DILINDUNGI (Harus Login / Pakai Token)
	protected := r.Group("/api")
	protected.Use(middlewares.AuthMiddleware()) 
	{
		// Semua user yang login boleh akses ini
		protected.GET("/profile", userController.GetProfile)
		protected.GET("/hospitals", hospitalController.GetHospitals)

		// --- GRUP KHUSUS ADMIN ---
		adminOnly := protected.Group("/")
		adminOnly.Use(middlewares.AdminOnly()) // <-- Pasang satpam admin di sini
		{
			// Hanya admin yang bisa menambah, mengubah, dan menghapus
			adminOnly.POST("/hospitals", hospitalController.CreateHospital)
			adminOnly.PUT("/hospitals/:id", hospitalController.UpdateHospital)
			adminOnly.DELETE("/hospitals/:id", hospitalController.DeleteHospital)
		}
	}
}