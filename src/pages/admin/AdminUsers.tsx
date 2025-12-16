import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { userApi } from "@/api/userApi";
import { User, Role, Status, Gender } from "@/types/user";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Pencil, Search, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface FormData {
  fullName: string;
  email: string;
  phoneNumber: string;
  password: string;
  gender: Gender;
  role: Role;
  status: Status;
}

const defaultFormData: FormData = {
  fullName: "",
  email: "",
  phoneNumber: "",
  password: "",
  gender: Gender.UNKNOWN,
  role: Role.USER,
  status: Status.ACTIVE,
};

export default function AdminUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formData, setFormData] = useState<FormData>(defaultFormData);

  // Fetch users from API
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        const data = await userApi.list({});
        setUsers(data);
      } catch (error) {
        console.error("Error fetching users:", error);
        toast.error("Không thể tải danh sách người dùng");
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const filteredUsers = users.filter(
    (user) =>
      user.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const resetForm = () => {
    setFormData(defaultFormData);
    setEditingUser(null);
  };

  const handleOpenDialog = (user?: User) => {
    if (user) {
      setEditingUser(user);
      setFormData({
        fullName: user.fullName,
        email: user.email,
        phoneNumber: user.phoneNumber || "",
        password: "",
        gender: user.gender,
        role: user.role,
        status: user.status,
      });
    } else {
      resetForm();
    }
    setIsDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!formData.email || !formData.fullName) {
      toast.error("Vui lòng điền đầy đủ thông tin bắt buộc");
      return;
    }

    try {
      setActionLoading(true);

      if (editingUser) {
        // Update existing user based on role
        if (
          editingUser.role === Role.ADMIN ||
          editingUser.role === Role.SUPPER_ADMIN
        ) {
          // For admin users, use updateAdmin API
          await userApi.updateAdmin(editingUser.id, {
            fullName: formData.fullName,
            phoneNumber: formData.phoneNumber || undefined,
            gender: formData.gender,
            status: formData.status,
            password: formData.password ? formData.password : undefined,
          });
        } else {
          // For regular users, only update status
          await userApi.updateUserStatus(editingUser.id, formData.status);
        }
        toast.success("Cập nhật người dùng thành công");
      } else {
        // Create new admin user
        if (!formData.password) {
          toast.error("Vui lòng nhập mật khẩu");
          setActionLoading(false);
          return;
        }
        await userApi.createAdmin({
          email: formData.email,
          fullName: formData.fullName,
          phoneNumber: formData.phoneNumber || undefined,
          password: formData.password,
          gender: formData.gender,
        });
        toast.success("Thêm admin thành công");
      }

      // Refresh users list from API
      const data = await userApi.list({});
      setUsers(data);

      setIsDialogOpen(false);
      resetForm();
    } catch (error) {
      console.error("Error saving user:", error);
      toast.error("Không thể lưu người dùng");
    } finally {
      setActionLoading(false);
    }
  };

  const getRoleLabel = (role: Role) => {
    switch (role) {
      case Role.ADMIN:
        return "Admin";
      case Role.SUPPER_ADMIN:
        return "Super Admin";
      default:
        return "Người dùng";
    }
  };

  const getStatusLabel = (status: Status) => {
    switch (status) {
      case Status.ACTIVE:
        return "Hoạt động";
      case Status.INACTIVE:
        return "Tạm khóa";
      case Status.PENDING:
        return "Chờ xác nhận";
      case Status.BANNED:
        return "Đã cấm";
      case Status.DELETED:
        return "Đã xóa";
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <AdminLayout title="Quản lý người dùng" description="Đang tải...">
        <div className="flex justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout
      title="Quản lý người dùng"
      description={`${users.length} người dùng`}
    >
      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Tìm kiếm người dùng..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => handleOpenDialog()}>
              <Plus className="h-4 w-4 mr-2" />
              Thêm Admin
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingUser ? "Chỉnh sửa người dùng" : "Thêm Admin mới"}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div>
                <Label>Email *</Label>
                <Input
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  placeholder="email@example.com"
                  disabled={!!editingUser}
                />
              </div>
              <div>
                <Label>Họ tên *</Label>
                <Input
                  value={formData.fullName}
                  onChange={(e) =>
                    setFormData({ ...formData, fullName: e.target.value })
                  }
                  placeholder="Nguyễn Văn A"
                />
              </div>
              {!editingUser && (
                <div>
                  <Label>Mật khẩu *</Label>
                  <Input
                    type="password"
                    value={formData.password}
                    onChange={(e) =>
                      setFormData({ ...formData, password: e.target.value })
                    }
                    placeholder="••••••••"
                  />
                </div>
              )}
              <div>
                <Label>Số điện thoại</Label>
                <Input
                  value={formData.phoneNumber}
                  onChange={(e) =>
                    setFormData({ ...formData, phoneNumber: e.target.value })
                  }
                  placeholder="0901234567"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Giới tính</Label>
                  <Select
                    value={formData.gender}
                    onValueChange={(value: Gender) =>
                      setFormData({ ...formData, gender: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={Gender.MALE}>Nam</SelectItem>
                      <SelectItem value={Gender.FEMALE}>Nữ</SelectItem>
                      <SelectItem value={Gender.UNKNOWN}>Khác</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {editingUser && (
                  <div>
                    <Label>Trạng thái</Label>
                    <Select
                      value={formData.status}
                      onValueChange={(value: Status) =>
                        setFormData({ ...formData, status: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={Status.ACTIVE}>Hoạt động</SelectItem>
                        <SelectItem value={Status.INACTIVE}>
                          Tạm khóa
                        </SelectItem>
                        {/* Banned status only for regular users, not for admins */}
                        {editingUser.role === Role.USER && (
                          <SelectItem value={Status.BANNED}>Đã cấm</SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>
              <Button
                onClick={handleSubmit}
                className="w-full"
                disabled={actionLoading}
              >
                {actionLoading && (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                )}
                {editingUser ? "Cập nhật" : "Thêm mới"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Table */}
      <div className="bg-card rounded-xl shadow-soft overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                  Họ tên
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                  Email
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                  SĐT
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                  Vai trò
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                  Trạng thái
                </th>
                <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.id} className="border-t border-border">
                  <td className="py-3 px-4 font-medium">{user.fullName}</td>
                  <td className="py-3 px-4 text-muted-foreground">
                    {user.email}
                  </td>
                  <td className="py-3 px-4">{user.phoneNumber || "-"}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        user.role === Role.ADMIN ||
                        user.role === Role.SUPPER_ADMIN
                          ? "bg-primary/20 text-primary"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {getRoleLabel(user.role)}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        user.status === Status.ACTIVE
                          ? "bg-secondary/20 text-secondary"
                          : user.status === Status.BANNED
                          ? "bg-destructive/20 text-destructive"
                          : "bg-amber-500/20 text-amber-600"
                      }`}
                    >
                      {getStatusLabel(user.status)}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleOpenDialog(user)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredUsers.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="py-8 text-center text-muted-foreground"
                  >
                    Không có người dùng nào
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}
