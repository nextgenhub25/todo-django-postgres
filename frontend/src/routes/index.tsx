import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  createFileRoute,
  useNavigate,
} from "@tanstack/react-router";
import { useState } from 'react';
import useDebounce from '../../hooks/useDebounce';
import toast from "react-hot-toast";
import { useCartStore } from "../../lib/store";


export const Route = createFileRoute(
  "/"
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

const fetchTodos = async (params?: {
  search?: string;
  status?: string;
  priority?: string;
  page?: number;
}): Promise<Todos[]> => {
  const queryParams = new URLSearchParams();
  if (params?.search) queryParams.append('search', params.search);
  if (params?.status) queryParams.append('status', params.status);
  if (params?.priority) queryParams.append('priority', params.priority);
  if (params?.page) queryParams.append('page', String(params.page));

  const url = `http://127.0.0.1:8000/api/todos/${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error("Failed to fetch todos");
  }
  return res.json();
};

// Skeleton Card Component
function SkeletonCard() {
  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden animate-pulse">
      <div className="h-48 bg-gray-200" />
      <div className="p-6 space-y-3">
        <div className="h-5 bg-gray-200 rounded w-3/4" />
        <div className="h-3 bg-gray-200 rounded w-full" />
        <div className="h-3 bg-gray-200 rounded w-2/3" />
        <div className="flex gap-2 pt-4">
          <div className="h-9 bg-gray-200 rounded-lg flex-1" />
          <div className="h-9 bg-gray-200 rounded-lg flex-1" />
          <div className="h-9 bg-gray-200 rounded-lg flex-1" />
        </div>
      </div>
    </div>
  );
}

function RouteComponent() {
  const navigate = useNavigate();
  const addToCart = useCartStore((state) => state.addToCart);
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search, 500);

  const {
    data: todos,
    isLoading,
    error,
    isFetching,
  } = useQuery<Todos[]>({
    queryKey: ["todos", debouncedSearch, status, priority, page],
    queryFn: () => fetchTodos({
      search: debouncedSearch || undefined,
      status: status || undefined,
      priority: priority || undefined,
      page,
    }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(
        `http://127.0.0.1:8000/api/todos/${id}/`,
        { method: "DELETE" }
      );
      if (!res.ok) throw new Error("Failed to delete todo");
      return id;
    },
    onSuccess: () => {
      toast.success("Todo deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["todos"] });
    },
    onError: () => {
      toast.error("Failed to delete todo");
    },
  });

  const handleAddToCart = (todo: Todos) => {
    if (!todo) return;
    const cartItem = {
      id: todo.id,
      title: todo.name,
      name: todo.name,
      description: todo.description,
      brand: todo.brand,
      image: todo.image,
      price: todo.price,
      quantity: 1,
      category: todo.category,
    } as any;
    addToCart(cartItem);
    toast.success(`${todo.name} added to cart`);
  };

  if (error instanceof Error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-6">
          <div className="bg-red-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-3">Unable to Load Todos</h2>
          <p className="text-red-600 bg-red-50 rounded-lg p-4 border border-red-200">{error.message}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-6 px-6 py-2 bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const totalTodos = todos?.length || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 px-4 sm:px-6 lg:px-8 py-8">

      {/* TOP LOADING BAR */}
      <div className={`fixed top-0 left-0 w-full h-1 z-50 transition-opacity duration-300 ${isFetching ? 'opacity-100' : 'opacity-0'}`}>
        <div className="h-full bg-teal-500 animate-pulse" />
      </div>

      <div className="max-w-7xl mx-auto">

        {/* HEADER */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <div>
            <h2 className="text-4xl font-bold bg-gradient-to-r from-teal-600 to-blue-600 bg-clip-text text-transparent">
              All Todos
            </h2>
            <p className="text-gray-600 text-lg mt-2">Discover and browse through all available todos</p>
            {totalTodos > 0 && (
              <div className="inline-block mt-3 px-4 py-2 bg-teal-100 rounded-full">
                <span className="text-teal-700 font-semibold">
                  Total Todos: {totalTodos}
                </span>
              </div>
            )}
          </div>

          <button
            onClick={() => navigate({ to: "/dashboard/todos/createTodos" })}
            className="bg-teal-500 hover:bg-teal-600 text-white px-6 py-2 rounded-lg transition cursor-pointer flex items-center gap-2"
          >
            <span>+</span> Create Todo
          </button>
        </div>

        {/* FILTERS */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex-1 min-w-[200px]">
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search todos by title or description"
                className="w-full border border-gray-300 px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition"
              />
            </div>

            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              className="border border-gray-300 px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white"
            >
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
            </select>

            <select
              value={priority}
              onChange={(e) => {
                setPriority(e.target.value);
                setPage(1);
              }}
              className="border border-gray-300 px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white"
            >
              <option value="">All Priority</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>

            {(search || status || priority) && (
              <button
                onClick={() => {
                  setSearch("");
                  setStatus("");
                  setPriority("");
                  setPage(1);
                }}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
              >
                Clear Filters
              </button>
            )}
          </div>
        </div>

        {/* TODO GRID */}
        <div className="min-h-[400px]">
          {isLoading ? (
            // Initial load skeletons
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : todos?.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-lg shadow-md">
              <svg className="w-24 h-24 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <h3 className="text-xl font-semibold text-gray-600 mb-2">No todos found</h3>
              <p className="text-gray-500">Try adjusting your search or filters</p>
            </div>
          ) : (
            <div
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 transition-opacity duration-300"
              style={{ opacity: isFetching ? 0.5 : 1 }}
            >
              {todos?.map((todo) => (
                <div
                  key={todo.id}
                  className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group flex flex-col"
                >
                  {/* Image */}
                  {todo.image && (
                    <div className="relative h-48 overflow-hidden">
                      <img
                        src={`http://127.0.0.1:8000/${todo.image}`}
                        alt={todo.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  )}

                  <div className="p-6 flex flex-col flex-1">
                    <div className="flex justify-between items-start mb-3">
                      <h2 className="font-bold text-xl text-gray-800 group-hover:text-teal-600 transition line-clamp-2 flex-1 mr-2">
                        {todo.name}
                      </h2>
                      {todo.brand && (
                        <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full whitespace-nowrap">
                          {todo.brand}
                        </span>
                      )}
                    </div>

                    <p className="text-gray-600 mb-4 line-clamp-3 flex-1">
                      {todo.description || "No description provided"}
                    </p>

                    <div className="flex flex-col gap-2 mb-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-500">Quantity:</span>
                        <span className="text-sm font-semibold text-gray-700">{todo.quantity}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-500">Category:</span>
                        <span className="text-sm font-semibold text-gray-700">{todo.category_name}</span>
                      </div>
                      {todo.price && (
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-500">Price:</span>
                          <span className="text-lg font-bold text-teal-600">${todo.price}</span>
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2 mt-auto">
                      <button
                        onClick={() => navigate({ to: `/dashboard/todos/${todo.id}` })}
                        className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-lg transition text-sm font-medium"
                      >
                        View
                      </button>
                      <button
                        onClick={() => handleAddToCart(todo)}
                        className="flex-1 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition text-sm font-medium"
                      >
                        Add to Cart
                      </button>
                      <button
                        onClick={() => deleteMutation.mutate(todo.id)}
                        disabled={deleteMutation.isPending}
                        className="flex-1 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition disabled:opacity-50 text-sm font-medium"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}