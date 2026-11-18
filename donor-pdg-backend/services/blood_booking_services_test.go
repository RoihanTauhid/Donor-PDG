package services

import (
	"donor-pdg-backend/models"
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
