export interface User {
  id: string;
  email: string;
  name: string;
  phone: string;
  address: string;
  avatar?: string;
  role: 'admin' | 'user';
  createdAt: string;
  status: 'active' | 'inactive';
}

export const users: User[] = [
  {
    id: "1",
    email: "admin@bookstore.com",
    name: "Admin",
    phone: "0901234567",
    address: "123 Đường Sách, Q.1, TP.HCM",
    role: "admin",
    createdAt: "2024-01-01",
    status: "active",
  },
  {
    id: "2",
    email: "demo@example.com",
    name: "Nguyễn Văn A",
    phone: "0912345678",
    address: "456 Nguyễn Huệ, Q.1, TP.HCM",
    role: "user",
    createdAt: "2024-02-15",
    status: "active",
  },
  {
    id: "3",
    email: "user2@example.com",
    name: "Trần Thị B",
    phone: "0987654321",
    address: "789 Lê Lợi, Q.3, TP.HCM",
    role: "user",
    createdAt: "2024-03-20",
    status: "active",
  },
  {
    id: "4",
    email: "user3@example.com",
    name: "Lê Văn C",
    phone: "0909876543",
    address: "321 Hai Bà Trưng, Q.1, TP.HCM",
    role: "user",
    createdAt: "2024-04-10",
    status: "inactive",
  },
];
