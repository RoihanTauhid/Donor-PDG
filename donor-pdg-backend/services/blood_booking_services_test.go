package services

import (
	"donor-pdg-backend/models"
	"donor-pdg-backend/repositories"
	"testing"
)

func TestResolveBloodStockPointers(t *testing.T) {
	hospital := models.HospitalBlood{
		StockA:     15,
		StockAPos:  10,
		StockANeg:  5,
		StockB:     20,
		StockBPos:  18,
		StockBNeg:  2,
		StockAB:    7,
		StockABPos: 4,
		StockABNeg: 3,
		StockO:     25,
		StockOPos:  20,
		StockONeg:  5,
	}

	testCases := []struct {
		name             string
		bloodType        string
		expectedSubVal   int
		expectedAggVal   int
		expectError      bool
	}{
		{"A Positive", "A+", 10, 15, false},
		{"A Negative", "A-", 5, 15, false},
		{"B Positive", "B+", 18, 20, false},
		{"B Negative", "B-", 2, 20, false},
		{"AB Positive", "AB+", 4, 7, false},
		{"AB Negative", "AB-", 3, 7, false},
		{"O Positive", "O+", 20, 25, false},
		{"O Negative", "O-", 5, 25, false},
		{"Lowercase with space", "  o+ ", 20, 25, false},
		{"Invalid Type", "X+", 0, 0, true},
		{"Empty string", "", 0, 0, true},
	}

	for _, tc := range testCases {
		t.Run(tc.name, func(t *testing.T) {
			sub, _, _, agg, err := resolveBloodStockPointers(&hospital, tc.bloodType)
			if tc.expectError {
				if err == nil {
					t.Errorf("Expected error for blood type %s, got nil", tc.bloodType)
				}
				return
			}

			if err != nil {
				t.Fatalf("Unexpected error for %s: %v", tc.bloodType, err)
			}

			if *sub != tc.expectedSubVal {
				t.Errorf("Expected sub stock %d, got %d", tc.expectedSubVal, *sub)
			}

			if *agg != tc.expectedAggVal {
				t.Errorf("Expected aggregate stock %d, got %d", tc.expectedAggVal, *agg)
			}
		})
	}
}

type mockHospitalRepo struct {
	repositories.HospitalBloodRepository
	hospital models.HospitalBlood
}

func (m *mockHospitalRepo) GetByID(id uint) (models.HospitalBlood, error) {
	return m.hospital, nil
}

type mockBookingRepo struct {
	repositories.BloodBookingRepository
	created *models.BloodBooking
}

func (m *mockBookingRepo) Create(booking *models.BloodBooking) error {
	m.created = booking
	return nil
}

func TestCreateBookingStockValidation(t *testing.T) {
	hRepo := &mockHospitalRepo{
		hospital: models.HospitalBlood{
			ID:         1,
			Name:       "RSUP Dr. M. Djamil",
			StockABPos: 5,
			StockABNeg: 0,
		},
	}
	bRepo := &mockBookingRepo{}
	svc := NewBloodBookingService(bRepo, hRepo)

	// Test 1: Order exceeds stock (requested 6, available 5)
	err := svc.CreateBooking(&models.BloodBooking{
		HospitalID:  1,
		PatientName: "Budi",
		BloodType:   "AB+",
		Quantity:    6,
	})
	if err == nil {
		t.Errorf("Expected error when quantity exceeds stock, got nil")
	}

	// Test 2: Blood type has 0 stock
	err = svc.CreateBooking(&models.BloodBooking{
		HospitalID:  1,
		PatientName: "Budi",
		BloodType:   "AB-",
		Quantity:    1,
	})
	if err == nil {
		t.Errorf("Expected error when stock is 0, got nil")
	}

	// Test 3: Valid order within stock (requested 5, available 5)
	err = svc.CreateBooking(&models.BloodBooking{
		HospitalID:  1,
		PatientName: "Budi",
		BloodType:   "AB+",
		Quantity:    5,
	})
	if err != nil {
		t.Errorf("Expected success when quantity is within stock, got error: %v", err)
	}
}
