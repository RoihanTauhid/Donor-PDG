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

	// --- Dependency Donation ---
	donationRepo := repositories.NewDonationRepository()
	donationService := services.NewDonationService(donationRepo, userRepo, hospitalRepo)
	donationController := controllers.NewDonationController(donationService, hospitalService)

	// --- Dependency Blood Booking ---
	bookingRepo := repositories.NewBloodBookingRepository()
	bookingService := services.NewBloodBookingService(bookingRepo, hospitalRepo)
	bookingController := controllers.NewBloodBookingController(bookingService, hospitalService)

	// Grouping endpoint API Umum (Publik / Tanpa Login)
	api := r.Group("/api")
	{
		api.POST("/register", userController.Register)
		api.POST("/login", userController.Login)

		// Rute Rumah Sakit terbuka untuk umum
		api.GET("/hospitals", hospitalController.GetHospitals)
		api.GET("/hospitals/:id", hospitalController.GetHospitalByID)
	}

	// Grouping endpoint yang DILINDUNGI (Harus Login / Pakai Token)
	protected := r.Group("/api")
	protected.Use(middlewares.AuthMiddleware()) 
	{
		// User yang sudah login
		protected.GET("/profile", userController.GetProfile)
		protected.PUT("/profile", userController.UpdateProfile)
		protected.POST("/donations", donationController.CreateDonation)   
		protected.GET("/my-donations", donationController.GetMyDonations)
		protected.POST("/bookings", bookingController.CreateBooking)
		protected.GET("/my-bookings", bookingController.GetMyBookings)

		// --- GRUP KHUSUS RUMAH SAKIT ---
		hospitalOnly := protected.Group("/hospital")
		hospitalOnly.Use(middlewares.HospitalOnly())
		{
			hospitalOnly.GET("/my-hospital", hospitalController.GetMyHospital)
			hospitalOnly.PUT("/my-hospital", hospitalController.UpdateMyHospital)
			hospitalOnly.GET("/donations", donationController.GetHospitalDonations)
			hospitalOnly.PUT("/donations/:id/approve", donationController.ApproveDonation)
			hospitalOnly.PUT("/donations/:id/reject", donationController.RejectDonation)
			hospitalOnly.GET("/bookings", bookingController.GetHospitalBookings)
			hospitalOnly.PUT("/bookings/:id/status", bookingController.UpdateBookingStatus)
		}

		// --- GRUP KHUSUS ADMIN ---
		adminOnly := protected.Group("/")
		adminOnly.Use(middlewares.AdminOnly()) // Satpam admin
		{
			adminOnly.POST("/hospitals", hospitalController.CreateHospital)
			adminOnly.PUT("/hospitals/:id", hospitalController.UpdateHospital)
			adminOnly.DELETE("/hospitals/:id", hospitalController.DeleteHospital)
			adminOnly.GET("/admin/donations", donationController.GetAllDonations) 
			adminOnly.PUT("/admin/donations/:id/approve", donationController.ApproveDonation)
			adminOnly.PUT("/admin/donations/:id/reject", donationController.RejectDonation)
			adminOnly.GET("/admin/stats", donationController.GetAdminStats)
			adminOnly.GET("/admin/bookings", bookingController.GetAllBookings)
			// User verification & management (Super Admin)
			adminOnly.GET("/admin/users", userController.GetAdminUsers)
			adminOnly.PUT("/admin/users/:id/verify", userController.VerifyUser)
			adminOnly.DELETE("/admin/users/:id", userController.DeleteUser)
		}
	}   
}