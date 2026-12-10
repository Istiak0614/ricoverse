// client/src/store/uiStore.ts
// UI state that several components share. The bag drawer lives in the Header, but
// "Add to bag" on the product page also needs to open it.
import { create } from 'zustand';

interface UiState {
  bagOpen: boolean;
  openBag: () => void;
  closeBag: () => void;
}

export const useUiStore = create<UiState>()((set) => ({
  bagOpen: false,
  openBag: () => set({ bagOpen: true }),
  closeBag: () => set({ bagOpen: false }),
}));
