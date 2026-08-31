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
	protected.Use(middlewares.AuthMiddleware()) // <-- Satpam dipasang di sini
	{
		// Contoh rute rumah sakit yang sekarang dikunci
		protected.GET("/hospitals", hospitalController.GetHospitals)
		protected.POST("/hospitals", hospitalController.CreateHospital)
		protected.PUT("/hospitals/:id", hospitalController.UpdateHospital)
		protected.DELETE("/hospitals/:id", hospitalController.DeleteHospital)
	}
}