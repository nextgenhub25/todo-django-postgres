import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";

export const Route = createFileRoute(
  "/dashboard/todos/createTodos"
)({
  component: RouteComponent,
});

type Category = {
  id: number;
  name: string;
};

type TodosProps = {
  name: string;
  image: FileList;
  brand: string;
  quantity: number;
  category: number;
  description: string;
  price: string;
  status: string;
  priority: string;
};

function RouteComponent() {
  const navigate = useNavigate();

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["categories"],
    queryFn: async () => {
      const res = await fetch("http://127.0.0.1:8000/api/categories/");
      if (!res.ok) throw new Error("Failed to fetch categories");
      return res.json();
    },
  });

  const todosMutation = useMutation({
    mutationFn: async (data: TodosProps) => {
      const formData = new FormData();

      formData.append("name", data.name);
      formData.append("brand", data.brand);
      formData.append("quantity", String(data.quantity));
      formData.append("category", String(data.category));
      formData.append("description", data.description);
      formData.append("price", data.price);
      formData.append("status", data.status);
      formData.append("priority", data.priority);

      if (data.image && data.image[0]) {
        formData.append("image", data.image[0]);
      }

      const res = await fetch("http://127.0.0.1:8000/api/todos/", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Failed to create todo");
      return res.json();
    },
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TodosProps>({
    defaultValues: {
      name: "",
      brand: "",
      quantity: 0,
      category: 0,
      description: "",
      price: "",
      status: "pending",
      priority: "medium",
    },
  });

  const onSubmit = async (data: TodosProps) => {
    try {
      await todosMutation.mutateAsync(data);
      toast.success("Todo created successfully");
      reset();
      navigate({ to: "/dashboard/todos" });
    } catch (error) {
      toast.error("Failed to create todo");
    }
  };

  return (
    <div className="max-w-2xl mx-auto mt-10 bg-white p-6 rounded-xl shadow">
      <h2 className="text-3xl font-bold mb-6">Create Todo</h2>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

        {/* NAME */}
        <div>
          <label className="block mb-1 font-medium">Name</label>
          <input
            type="text"
            {...register("name", { required: "Name is required" })}
            className={`w-full border rounded-lg px-4 py-2 outline-none ${
              errors.name ? "border-red-500" : "border-gray-300"
            }`}
          />
          {errors.name && (
            <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>
          )}
        </div>

        {/* IMAGE */}
        <div>
          <label className="block mb-1 font-medium">Image</label>
          <input
            type="file"
            accept="image/*"
            {...register("image")}
            className="w-full border border-gray-300 rounded-lg px-4 py-2"
          />
        </div>

        {/* BRAND */}
        <div>
          <label className="block mb-1 font-medium">Brand</label>
          <input
            type="text"
            {...register("brand", { required: "Brand is required" })}
            className={`w-full border rounded-lg px-4 py-2 outline-none ${
              errors.brand ? "border-red-500" : "border-gray-300"
            }`}
          />
          {errors.brand && (
            <p className="text-red-500 text-sm mt-1">{errors.brand.message}</p>
          )}
        </div>

        {/* QUANTITY */}
        <div>
          <label className="block mb-1 font-medium">Quantity</label>
          <input
            type="number"
            {...register("quantity", {
              required: "Quantity is required",
              valueAsNumber: true,
            })}
            className={`w-full border rounded-lg px-4 py-2 outline-none ${
              errors.quantity ? "border-red-500" : "border-gray-300"
            }`}
          />
          {errors.quantity && (
            <p className="text-red-500 text-sm mt-1">{errors.quantity.message}</p>
          )}
        </div>

        {/* CATEGORY */}
        <div>
          <label className="block mb-1 font-medium">Category</label>
          <select
            {...register("category", {
              required: "Category is required",
              valueAsNumber: true,
            })}
            className={`w-full border rounded-lg px-4 py-2 outline-none ${
              errors.category ? "border-red-500" : "border-gray-300"
            }`}
          >
            <option value="">Select Category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          {errors.category && (
            <p className="text-red-500 text-sm mt-1">{errors.category.message}</p>
          )}
        </div>

        {/* STATUS & PRIORITY - side by side */}
        <div className="grid grid-cols-2 gap-4">

          {/* STATUS */}
          <div>
            <label className="block mb-1 font-medium">Status</label>
            <select
              {...register("status", { required: "Status is required" })}
              className={`w-full border rounded-lg px-4 py-2 outline-none ${
                errors.status ? "border-red-500" : "border-gray-300"
              }`}
            >
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
            </select>
            {errors.status && (
              <p className="text-red-500 text-sm mt-1">{errors.status.message}</p>
            )}
          </div>

          {/* PRIORITY */}
          <div>
            <label className="block mb-1 font-medium">Priority</label>
            <select
              {...register("priority", { required: "Priority is required" })}
              className={`w-full border rounded-lg px-4 py-2 outline-none ${
                errors.priority ? "border-red-500" : "border-gray-300"
              }`}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
            {errors.priority && (
              <p className="text-red-500 text-sm mt-1">{errors.priority.message}</p>
            )}
          </div>

        </div>

        {/* DESCRIPTION */}
        <div>
          <label className="block mb-1 font-medium">Description</label>
          <textarea
            rows={4}
            {...register("description")}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none"
          />
        </div>

        {/* PRICE */}
        <div>
          <label className="block mb-1 font-medium">Price</label>
          <input
            type="number"
            step="0.01"
            {...register("price", { required: "Price is required" })}
            className={`w-full border rounded-lg px-4 py-2 outline-none ${
              errors.price ? "border-red-500" : "border-gray-300"
            }`}
          />
          {errors.price && (
            <p className="text-red-500 text-sm mt-1">{errors.price.message}</p>
          )}
        </div>

        {/* SUBMIT */}
        <button
          type="submit"
          disabled={todosMutation.isPending}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg transition disabled:opacity-50 cursor-pointer"
        >
          {todosMutation.isPending ? "Creating..." : "Create Todo"}
        </button>

      </form>
    </div>
  );
}