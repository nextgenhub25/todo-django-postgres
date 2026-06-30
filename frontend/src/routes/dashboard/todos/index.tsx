import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  createFileRoute,
  useNavigate,
} from "@tanstack/react-router";

import toast from "react-hot-toast";
import { useCartStore} from "../../../../lib/store";


export const Route = createFileRoute(
  "/dashboard/todos/"
)({
  component: RouteComponent,
});

type Todos = {
  id: number;
  name: string;
  image: string;
  brand: string;
  quantity: number;
  category: number;
  category_name: string;
  description: string;
  price: string;
};

const fetchTodos = async (): Promise<Todos[]> => {
  const res = await fetch(
    "http://127.0.0.1:8000/api/todos/"
  );

  if (!res.ok) {
    throw new Error(
      "Failed to fetch todos"
    );
  }

  return res.json();
};

function RouteComponent() {
  const navigate = useNavigate();

  const addToCart = useCartStore((state) => state.addToCart);

  const queryClient =
    useQueryClient();

  const {
    data: todos,
    isLoading,
    error,
  } = useQuery<Todos[]>({
    queryKey: ["todos"],
    queryFn: fetchTodos,
  });

  // console.log(todos)
  // DELETE TODO
  const deleteMutation =
    useMutation({
      mutationFn: async (
        id: number
      ) => {
        const res = await fetch(
          `http://127.0.0.1:8000/api/todos/${id}/`,
          {
            method: "DELETE",
          }
        );

        if (!res.ok) {
          throw new Error(
            "Failed to delete todo"
          );
        }

        return id;
      },

      onSuccess: () => {
        toast.success(
          "Todo deleted successfully"
        );

        queryClient.invalidateQueries(
          {
            queryKey: ["todos"],
          }
        );
      },

      onError: () => {
        toast.error(
          "Failed to delete todo"
        );
      },
    });

      const handleAddToCart = (todo: Todos) => {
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
    toast.success(`${todo.name} added to cart`);
  }


  if (isLoading) {
    return (
      <p className="p-10">
        Loading...
      </p>
    );
  }

  if (error instanceof Error) {
    return (
      <p className="p-10 text-red-500">
        Error: {error.message}
      </p>
    );
  }

  

  return (
    <div className="p-10">
      {/* HEADER */}
      <div className="flex justify-between items-center mb-5">
        <h2 className="text-3xl font-bold">
          Todos
        </h2>

        <button
          onClick={() =>
            navigate({
              to: "/dashboard/todos/createTodos",
            })
          }
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition cursor-pointer"
        >
          Create Todo
        </button>
      </div>

      {/* TABLE */}
      <div className="overflow-x-auto bg-white rounded-xl shadow">
        <table className="w-full border-collapse">
          <thead className="bg-gray-100">
            <tr>
              <th className="border p-3 text-left">
                ID
              </th>

              <th className="border p-3 text-left">
                Image
              </th>

              <th className="border p-3 text-left">
                Name
              </th>

              <th className="border p-3 text-left">
                Brand
              </th>

              <th className="border p-3 text-left">
                Quantity
              </th>

              <th className="border p-3 text-left">
                Description
              </th>

              <th className="border p-3 text-left">
                Category
              </th>

              <th className="border p-3 text-left">
                Price
              </th>

              <th className="border p-3 text-center">
                Actions
              </th>
            </tr>
          </thead>

          <tbody>
            {todos?.length ? (
              todos.map((todo) => (
                <tr
                  key={todo.id}
                  className="hover:bg-gray-50"
                >
                  <td className="border p-3">
                    {todo.id}
                  </td>

                  {/* IMAGE */}
                  <td className="border p-3">
                    {todo.image ? (
                      <img
                        src={`http://127.0.0.1:8000/${todo.image}`}
                        alt={todo.name}
                        className="w-16 h-16 object-cover rounded"
                      />
                    ) : (
                      <p>
                        No Image
                      </p>
                    )}
                  </td>

                  {/* NAME */}
                  <td className="border p-3">
                    {todo.name}
                  </td>

                  {/* BRAND */}
                  <td className="border p-3">
                    {todo.brand}
                  </td>

                  {/* QUANTITY */}
                  <td className="border p-3">
                    {todo.quantity}
                  </td>

                  {/* DESCRIPTION */}
                  <td className="border p-3 max-w-xs truncate">
                    {
                      todo.description
                    }
                  </td>

                  {/* CATEGORY */}
                  <td className="border p-3">
                    {todo.category_name}
                  </td>

                  {/* PRICE */}
                  <td className="border p-3">
                    ${todo.price}
                  </td>

                  {/* ACTIONS */}
                  <td className="border p-3">
                    <div className="flex gap-2 justify-center">
                      {/* EDIT */}
                      <button
                        onClick={() =>
                          navigate({
                            to: `/dashboard/todos/${todo.id}`,
                          })
                        }
                        className="bg-yellow-500 hover:bg-yellow-600 text-white px-3  rounded transition cursor-pointer text-xs"
                      >
                        View
                      </button>

                      {/* DELETE */}      
                      <button
                        onClick={() =>
                          deleteMutation.mutate(
                            todo.id
                          )
                        }
                        disabled={
                          deleteMutation.isPending
                        }
                        className="bg-red-500 hover:bg-red-600 text-white px-3  rounded transition cursor-pointer disabled:opacity-50 text-xs"
                      >
                        Delete
                      </button>
                         <button
                onClick={() => handleAddToCart(todo)}
                className="bg-blue-500 px-6 text-white rounded hover:bg-blue-600 transition text-xs"
              >
                Add To Cart
              </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={9}
                  className="text-center p-5 text-gray-500"
                >
                  No todos found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}