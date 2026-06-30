import React, { useEffect, useState, useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createFileRoute,
  useNavigate,
  useParams,
} from "@tanstack/react-router";
import toast from "react-hot-toast";
import { useCartStore} from "../../../../lib/store";


interface Todo {
  id: number;
  name: string;
  image: string;
  brand: string;
  quantity: number;
  category: number;
  category_name: string;
  price: string;
  description: string;
}

interface TodoUpdateData {
  name: string;
  brand: string;
  quantity: number;
  category: number;
  price: string;
  description: string;
  image?: File | null;
}

export const Route = createFileRoute("/dashboard/todos/$id")({
  component: RouteComponent,
});

const fetchTodo = async (id: string): Promise<Todo> => {
  const res = await fetch(`http://127.0.0.1:8000/api/todos/${id}/`);

  if (!res.ok) {
    throw new Error("Failed to fetch todo");
  }

  return res.json();
};

const updateTodo = async (id: string, data: TodoUpdateData): Promise<Todo> => {
  const formData = new FormData();

  // Append all fields to FormData
  formData.append('name', data.name);
  formData.append('brand', data.brand);
  formData.append('quantity', data.quantity.toString());
  formData.append('category', data.category.toString());
  formData.append('price', data.price);
  formData.append('description', data.description || '');

  // Append image if a new file is selected
  if (data.image) {
    formData.append('image', data.image);
  }

  const res = await fetch(`http://127.0.0.1:8000/api/todos/${id}/`, {
    method: "PUT",
    body: formData, // Don't set Content-Type header, browser will set it with boundary
  });

  if (!res.ok) {
    const errorData = await res.json();
    console.log("DRF ERROR:", errorData);
    const errorMessage = Object.values(errorData).flat().join(", ");
    throw new Error(errorMessage || "Failed to update todo");
  }

  return res.json();
};

function RouteComponent() {
  const navigate = useNavigate();
  const { id } = useParams({ from: "/dashboard/todos/$id" });
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addToCart = useCartStore((state) => state.addToCart);


  const [formData, setFormData] = useState<TodoUpdateData>({
    name: "",
    brand: "",
    quantity: 0,
    category: 0,
    price: "",
    description: "",
    image: null,
  });

  const {
    data: todo,
    isLoading,
    error,
  } = useQuery<Todo>({
    queryKey: ["todo", id],
    queryFn: () => fetchTodo(id),
  });

  useEffect(() => {
    if (todo) {
      setFormData({
        name: todo.name ?? "",
        brand: todo.brand ?? "",
        quantity: todo.quantity ?? 0,
        category: todo.category ?? 0,
        price: todo.price ?? "",
        description: todo.description ?? "",
        image: null,
      });
      setPreviewImage(todo.image ? `http://127.0.0.1:8000/${todo.image}` : null);
    }
  }, [todo]);

  const updateMutation = useMutation({
    mutationFn: (data: TodoUpdateData) => updateTodo(id, data),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["todo", id] });
      queryClient.invalidateQueries({ queryKey: ["todos"] });
      toast.success("Todo updated successfully");
      setIsEditing(false);
      setPreviewImage(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      navigate({ to: "/dashboard/todos" });
    },

    onError: (error: Error) => {
      toast.error(error.message || "Failed to update todo");
    },
  });

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: name === "quantity" || name === "category"
        ? Number(value)
        : value,
    }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      if (!validTypes.includes(file.type)) {
        toast.error('Please upload a valid image file (JPEG, PNG, or WEBP)');
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image size should be less than 5MB');
        return;
      }

      setFormData((prev) => ({
        ...prev,
        image: file,
      }));

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpdate = () => {
    // Validation
    if (!formData.name.trim()) {
      toast.error("Name is required");
      return;
    }

    if (!formData.brand.trim()) {
      toast.error("Brand is required");
      return;
    }

    if (!formData.price.trim()) {
      toast.error("Price is required");
      return;
    }

    if (!formData.category || formData.category <= 0) {
      toast.error("Valid category ID is required");
      return;
    }

    if (formData.quantity < 0) {
      toast.error("Quantity cannot be negative");
      return;
    }

    updateMutation.mutate(formData);
  };

  const handleCancel = () => {
    if (todo) {
      setFormData({
        name: todo.name ?? "",
        brand: todo.brand ?? "",
        quantity: todo.quantity ?? 0,
        category: todo.category ?? 0,
        price: todo.price ?? "",
        description: todo.description ?? "",
        image: null,
      });
      setPreviewImage(todo.image ? `http://127.0.0.1:8000/${todo.image}` : null);
    }
    setIsEditing(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  if (isLoading) {
    return <div className="flex justify-center items-center h-40">Loading...</div>;
  }

  if (error) {
    return <div className="p-5 text-red-500">Error: {(error as Error).message}</div>;
  }

  const handleAddToCart = () => {
    if (!todo) return;

    const cartItem = {
      id: todo.id,
      // map fields expected by CartItem in the store
      title: todo.name,
      name: todo.name,
      description: todo.description,
      status: (todo as any).status ?? null,
      priority: (todo as any).priority ?? null,
      brand: todo.brand,
      image: todo.image,
      price: todo.price,
      quantity: 1,
      category: todo.category,
    } as any;
    addToCart(cartItem);
    toast.success(`${todo.name} added to cart`)
  }
  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white shadow-lg rounded-xl p-6">
        <h1 className="text-3xl font-bold mb-6">Todo Details</h1>

        {/* Image Section */}
        <div className="mb-6">
          <label className="block font-semibold mb-2">Image</label>

          {(previewImage || formData.image) && (
            <div className="mb-3">
              <img
                src={previewImage || (todo?.image ? `http://127.0.0.1:8000/${todo.image}` : '')}
                alt={formData.name}
                className="w-48 h-48 object-cover rounded-lg border"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "/placeholder.jpg";
                }}
              />
            </div>
          )}

          {isEditing ? (
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp"
                onChange={handleImageChange}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              />
              <p className="text-xs text-gray-500 mt-1">
                Leave empty to keep current image. Max size: 5MB (JPEG, PNG, WEBP)
              </p>
            </div>
          ) : (
            !previewImage && !todo?.image && <p className="text-gray-500">No image</p>
          )}
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <InputField
            label="Name"
            name="name"
            value={formData.name}
            editing={isEditing}
            onChange={handleInputChange}
            required
          />

          <InputField
            label="Brand"
            name="brand"
            value={formData.brand}
            editing={isEditing}
            onChange={handleInputChange}
            required
          />

          <InputField
            label="Quantity"
            name="quantity"
            type="number"
            value={formData.quantity}
            editing={isEditing}
            onChange={handleInputChange}
          />

          <InputField
            label="Category ID"
            name="category"
            type="number"
            value={formData.category}
            editing={isEditing}
            onChange={handleInputChange}
            required
          />

          <InputField
            label="Price"
            name="price"
            value={formData.price}
            editing={isEditing}
            onChange={handleInputChange}
            required
          />
        </div>

        <div className="mt-4">
          <label className="font-semibold block mb-2">Description</label>
          {isEditing ? (
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={5}
              className="w-full border rounded p-3"
              placeholder="Enter description (optional)"
            />
          ) : (
            <p className="text-gray-700">{formData.description || "No description"}</p>
          )}
        </div>

        <div className="mt-8 flex gap-3">
          {isEditing ? (
            <>
              <button
                onClick={handleUpdate}
                disabled={updateMutation.isPending}
                className="bg-blue-500 text-white px-5 py-2 rounded hover:bg-blue-600 disabled:opacity-50 transition"
              >
                {updateMutation.isPending ? "Saving..." : "Save Changes"}
              </button>
              <button
                onClick={handleCancel}
                className="bg-gray-500 text-white px-5 py-2 rounded hover:bg-gray-600 transition"
              >
                Cancel
              </button>
            </>
          ) : (
            <div className="flex justify-baseline gap-2">
              <button
                onClick={() => setIsEditing(true)}
                className="bg-green-500 text-white px-5 py-2 rounded hover:bg-green-600 transition"
              >
                Edit Todo
              </button>
              <button
                onClick={handleAddToCart}
                className="bg-blue-500 px-6 py-2 text-white rounded hover:bg-blue-600 transition"
              >
                Add To Cart
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface InputFieldProps {
  label: string;
  name: string;
  value: string | number;
  editing: boolean;
  type?: string;
  placeholder?: string;
  required?: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
}

function InputField({
  label,
  name,
  value,
  editing,
  type = "text",
  placeholder,
  required,
  onChange,
}: InputFieldProps) {
  return (
    <div>
      <label className="block font-semibold mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {editing ? (
        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className="w-full border rounded p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      ) : (
        <p className="text-gray-700">{value || "—"}</p>
      )}
    </div>
  );
}