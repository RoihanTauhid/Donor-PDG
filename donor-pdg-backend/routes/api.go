package routes

import (
	"donor-pdg-backend/controllers"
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

	// Grouping endpoint API
	api := r.Group("/api")
	{
		// Endpoint Rumah Sakit
		api.GET("/hospitals", hospitalController.GetHospitals)
		api.POST("/hospitals", hospitalController.CreateHospital)
		api.PUT("/hospitals/:id", hospitalController.UpdateHospital)
		api.DELETE("/hospitals/:id", hospitalController.DeleteHospital)

		// Endpoint Auth User
		api.POST("/register", userController.Register)
		api.POST("/login", userController.Login)
	}
}