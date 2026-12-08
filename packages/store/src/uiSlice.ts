import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { taxYearFor } from "@croonster/landlord-core";

export interface UiState {
  selectedTaxYear: string;
  selectedLandlordId: string | null;
  propertyFilter: string | null;
}

const initialState: UiState = {
  selectedTaxYear: taxYearFor(new Date()),
  selectedLandlordId: null,
  propertyFilter: null,
};

export const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    setTaxYear: (state, action: PayloadAction<string>) => {
      state.selectedTaxYear = action.payload;
    },
    setLandlord: (state, action: PayloadAction<string | null>) => {
      state.selectedLandlordId = action.payload;
    },
    setPropertyFilter: (state, action: PayloadAction<string | null>) => {
      state.propertyFilter = action.payload;
    },
  },
});

export const { setTaxYear, setLandlord, setPropertyFilter } = uiSlice.actions;
