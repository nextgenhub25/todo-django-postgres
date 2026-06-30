import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createFileRoute,
  useNavigate,
  useParams,
} from "@tanstack/react-router";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

interface Category {
  id: number;
  name: string;
  slug: string;
}

interface CategoryUpdateData {
  name: string;
  slug: string;
}

export const Route = createFileRoute("/dashboard/category/$id")({
  component: RouteComponent,
});

// ================= FETCH CATEGORY =================
const fetchCategory = async (id: string): Promise<Category> => {
  const res = await fetch(`http://127.0.0.1:8000/api/category/${id}/`);

  if (!res.ok) {
    throw new Error("Failed to fetch category");
  }

  return res.json();
};

// ================= UPDATE CATEGORY =================
const updateCategory = async (
  id: string,
  data: CategoryUpdateData
): Promise<Category> => {
  const formData = new FormData();

  formData.append("name", data.name);
  formData.append("slug", data.slug);

  const res = await fetch(
    `http://127.0.0.1:8000/api/category/${id}/`,
    {
      method: "PUT",
      body: formData,
    }
  );

  if (!res.ok) {
    let errorMessage = "Failed to update category";

    try {
      const errorData = await res.json();

      errorMessage =
        errorData.message ||
        errorData.detail ||
        JSON.stringify(errorData);
    } catch (error) {
      console.error("Could not parse error response");
    }

    throw new Error(errorMessage);
  }

  return res.json();
};

function RouteComponent() {
  const navigate = useNavigate();

  const { id } = useParams({
    from: "/dashboard/category/$id",
  });

  const queryClient = useQueryClient();

  const [isEditing, setIsEditing] = useState(false);

  const [formData, setFormData] = useState<CategoryUpdateData>({
    name: "",
    slug: "",
  });

  // ================= QUERY =================
  const {
    data: category,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["category", id],
    queryFn: () => fetchCategory(id),
  });

  // ================= PREFILL FORM =================
  useEffect(() => {
    if (category) {
      setFormData({
        name: category.name || "",
        slug: category.slug || "",
      });
    }
  }, [category]);

  // ================= MUTATION =================
  const updateMutation = useMutation({
    mutationFn: (data: CategoryUpdateData) =>
      updateCategory(id, data),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["categories"],
      });

      queryClient.invalidateQueries({
        queryKey: ["category", id],
      });

      toast.success("Category updated successfully");

      setIsEditing(false);

      navigate({
        to: "/dashboard/category",
      });
    },

    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  // ================= INPUT CHANGE =================
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ================= UPDATE HANDLER =================
  const handleUpdate = () => {
    if (!formData.name.trim()) {
      toast.error("Name is required");
      return;
    }

    updateMutation.mutate(formData);
  };

  // ================= CANCEL =================
  const handleCancel = () => {
    if (category) {
      setFormData({
        name: category.name || "",
        slug: category.slug || "",
      });
    }

    setIsEditing(false);
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (error instanceof Error) {
    return <div>{error.message}</div>;
  }

  return (
    <div className="p-6 max-w-xl">
      {!isEditing ? (
        <div>
          <h1 className="text-2xl font-bold">
            {category?.name}
          </h1>

          <p className="text-gray-600 mt-2">
            Slug: {category?.slug}
          </p>

          <div className="flex gap-3 mt-6">
            <button
              onClick={() => setIsEditing(true)}
              className="rounded bg-blue-600 px-4 py-2 text-white"
            >
              Edit
            </button>

            <button
              onClick={() =>
                navigate({
                  to: "/dashboard/category",
                })
              }
              className="rounded bg-black px-4 py-2 text-white"
            >
              Back
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div>
            <label className="block mb-1 font-medium">
              Name
            </label>

            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              className="w-full rounded border p-2"
            />
          </div>

          <div>
            <label className="block mb-1 font-medium">
              Slug
            </label>

            <input
              type="text"
              name="slug"
              value={formData.slug}
              onChange={handleInputChange}
              className="w-full rounded border p-2"
            />
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleUpdate}
              disabled={updateMutation.isPending}
              className="rounded bg-green-600 px-4 py-2 text-white"
            >
              {updateMutation.isPending
                ? "Updating..."
                : "Save"}
            </button>

            <button
              onClick={handleCancel}
              className="rounded bg-gray-500 px-4 py-2 text-white"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}