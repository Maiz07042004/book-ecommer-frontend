export interface Address {
  id: string;
  userId: string;
  receiverName: string;
  receiverPhone: string;
  address: string;
  city: string;
  district: string;
  isDefault: boolean;
}

export const addresses: Address[] = [
  {
    id: "addr1",
    userId: "1",
    receiverName: "Nguyễn Văn Demo",
    receiverPhone: "0912345678",
    address: "123 Nguyễn Huệ, Phường Bến Nghé",
    city: "TP. Hồ Chí Minh",
    district: "Quận 1",
    isDefault: true,
  },
  {
    id: "addr2",
    userId: "1",
    receiverName: "Nguyễn Văn Demo",
    receiverPhone: "0987654321",
    address: "456 Lê Lợi, Phường Bến Thành",
    city: "TP. Hồ Chí Minh",
    district: "Quận 1",
    isDefault: false,
  },
];
