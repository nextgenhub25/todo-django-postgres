import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

import {
  createFileRoute,
  useNavigate,
} from '@tanstack/react-router'

import toast from 'react-hot-toast'

type Category = {
  id: string
  name: string
  slug: string
}

export const Route = createFileRoute(
  '/dashboard/category/'
)({
  component: RouteComponent,
})

const fetchCategories = async (): Promise<
  Category[]
> => {
  const res = await fetch(
    'http://127.0.0.1:8000/api/category/'
  )

  if (!res.ok) {
    throw new Error('Failed to fetch categories')
  }

  return res.json()
}

function RouteComponent() {
  const navigate = useNavigate()

  const queryClient = useQueryClient()

  const {
    data: categories,
    isLoading,
    error,
  } = useQuery<Category[]>({
    queryKey: ['categories'],
    queryFn: fetchCategories,
  })

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(
        `http://127.0.0.1:8000/api/category/${id}/`,
        {
          method: 'DELETE',
        }
      )

      if (!res.ok) {
        throw new Error(
          'Failed to delete category'
        )
      }

      return id
    },

    onSuccess: () => {
      toast.success(
        'Category deleted successfully'
      )

      queryClient.invalidateQueries({
        queryKey: ['categories'],
      })
    },

    onError: () => {
      toast.error('Failed to delete category')
    },
  })

  if (isLoading) {
    return <div>Loading...</div>
  }

  if (error instanceof Error) {
    return <div>Error: {error.message}</div>
  }

  return (
    <div className="p-10">
      <div className="flex justify-between items-center mb-5">
        <h1 className="text-2xl font-bold">
          Categories
        </h1>

        <button
          onClick={() =>
            navigate({
              to: '/dashboard/category/createCategory',
            })
          }
          className="bg-blue-500 text-white px-4 py-2 rounded"
        >
          Create Category
        </button>
      </div>

      <table className="w-full border-collapse border">
        <thead>
          <tr>
            <th className="border p-2">ID</th>
            <th className="border p-2">Name</th>
            <th className="border p-2">Slug</th>
            <th className="border p-2">
              Actions
            </th>
          </tr>
        </thead>

        <tbody>
          {categories?.map((category) => (
            <tr key={category.id}>
              <td className="border p-2">
                {category.id}
              </td>

              <td className="border p-2">
                {category.name}
              </td>

              <td className="border p-2">
                {category.slug}
              </td>

              <td className="border p-2 flex gap-2 justify-center">
                <button
                  onClick={() =>
                    navigate({
                      to: `/dashboard/category/${category.id}`,
                    })
                  }
                  className="bg-green-500 text-white px-4 py-2 rounded cursor-pointer"
                >
                  View
                </button>

                <button
                  onClick={() => {
                    deleteMutation.mutate(
                      category.id
                    )
                  }}
                  disabled={
                    deleteMutation.isPending
                  }
                  className="bg-red-500 text-white px-4 py-2 rounded cursor-pointer disabled:opacity-50"
                >
                  {deleteMutation.isPending
                    ? 'Deleting...'
                    : 'Delete'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}