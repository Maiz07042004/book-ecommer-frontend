import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Address, addresses as initialAddresses } from "@/data/addresses";

interface AddressStore {
  addresses: Address[];
  addAddress: (address: Omit<Address, "id">) => void;
  updateAddress: (id: string, address: Partial<Address>) => void;
  deleteAddress: (id: string) => void;
  setDefaultAddress: (id: string, userId: string) => void;
  getAddressesByUser: (userId: string) => Address[];
}

export const useAddressStore = create<AddressStore>()(
  persist(
    (set, get) => ({
      addresses: initialAddresses,

      addAddress: (addressData) => {
        const newAddress: Address = {
          ...addressData,
          id: `addr${Date.now()}`,
        };

        // If this is set as default, remove default from others
        if (newAddress.isDefault) {
          set((state) => ({
            addresses: [
              ...state.addresses.map((addr) =>
                addr.userId === newAddress.userId
                  ? { ...addr, isDefault: false }
                  : addr
              ),
              newAddress,
            ],
          }));
        } else {
          set((state) => ({
            addresses: [...state.addresses, newAddress],
          }));
        }
      },

      updateAddress: (id, addressData) => {
        set((state) => ({
          addresses: state.addresses.map((addr) =>
            addr.id === id ? { ...addr, ...addressData } : addr
          ),
        }));
      },

      deleteAddress: (id) => {
        set((state) => ({
          addresses: state.addresses.filter((addr) => addr.id !== id),
        }));
      },

      setDefaultAddress: (id, userId) => {
        set((state) => ({
          addresses: state.addresses.map((addr) =>
            addr.userId === userId
              ? { ...addr, isDefault: addr.id === id }
              : addr
          ),
        }));
      },

      getAddressesByUser: (userId) => {
        return get().addresses.filter((addr) => addr.userId === userId);
      },
    }),
    {
      name: "address-storage",
    }
  )
);
