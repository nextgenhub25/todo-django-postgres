import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createFileRoute,
  useNavigate,
  useParams,
} from "@tanstack/react-router";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  password: string;
  created_at?: string;
}

interface UserUpdateData {
  name: string;
  email: string;
  role: string;
  password: string;
}

export const Route = createFileRoute("/dashboard/users/$id")({
  component: RouteComponent,
});

const fetchUser = async (id: string): Promise<User> => {
  const res = await fetch(`http://127.0.0.1:8000/api/users/${id}/`);

  if (!res.ok) {
    throw new Error("Failed to fetch user");
  }

  return res.json();
};

const updateUser = async (
  id: string,
  data: UserUpdateData
): Promise<User> => {
  const formData = new FormData();

  formData.append("name", data.name);
  formData.append("email", data.email);
  formData.append("role", data.role);

  if (data.password.trim()) {
    formData.append("password", data.password);
  }

  const res = await fetch(`http://127.0.0.1:8000/api/users/${id}/`, {
    method: "PUT",
    body: formData,
  });

  if (!res.ok) {
    let errorMessage = "Failed to update user";

    try {
      const errorData = await res.json();

      errorMessage =
        errorData.message ||
        errorData.detail ||
        JSON.stringify(errorData);
    } catch {
      console.error("Could not parse error response");
    }

    throw new Error(errorMessage);
  }

  return res.json();
};

function RouteComponent() {
  const navigate = useNavigate();

  const { id } = useParams({
    from: "/dashboard/users/$id",
  });

  const queryClient = useQueryClient();

  const [isEditing, setIsEditing] = useState(false);

  const [formData, setFormData] = useState<UserUpdateData>({
    name: "",
    email: "",
    role: "user",
    password: "",
  });

  const {
    data: user,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["user", id],
    queryFn: () => fetchUser(id),
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        email: user.email || "",
        role: user.role || "user",
        password: "",
      });
    }
  }, [user]);

  const updateMutation = useMutation({
    mutationFn: (data: UserUpdateData) => updateUser(id, data),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["users"],
      });

      queryClient.invalidateQueries({
        queryKey: ["user", id],
      });

      toast.success("User updated successfully");

      setIsEditing(false);

      navigate({
        to: "/dashboard/users",
      });
    },

    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCancel = () => {
    if (user) {
      setFormData({
        name: user.name || "",
        email: user.email || "",
        role: user.role || "user",
        password: "",
      });
    }

    setIsEditing(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate(formData);
  };

  if (isLoading) return <div>Loading...</div>;

  if (error instanceof Error) {
    return <div>{error.message}</div>;
  }

  return (
    <div className="max-w-xl p-6">
      {!isEditing ? (
        <div className="space-y-4">
          <h2 className="text-2xl font-bold">{user?.name}</h2>

          <p>
            <strong>Email:</strong> {user?.email}
          </p>

          <p>
            <strong>Role:</strong> {user?.role}
          </p>

          <button
            onClick={() => setIsEditing(true)}
            className="rounded bg-blue-500 px-4 py-2 text-white"
          >
            Edit User
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label>Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              className="w-full rounded border p-2"
            />
          </div>

          <div>
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              className="w-full rounded border p-2"
            />
          </div>

          <div>
            <label>Role</label>
            <select
              name="role"
              value={formData.role}
              onChange={handleInputChange}
              className="w-full rounded border p-2"
            >
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <div>
            <label>New Password (optional)</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleInputChange}
              className="w-full rounded border p-2"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={updateMutation.isPending}
              className="rounded bg-green-500 px-4 py-2 text-white"
            >
              {updateMutation.isPending ? "Saving..." : "Save"}
            </button>

            <button
              type="button"
              onClick={handleCancel}
              className="rounded bg-gray-500 px-4 py-2 text-white"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}