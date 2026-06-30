import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { z } from 'zod'

export const Route = createFileRoute(
  '/dashboard/category/createCategory'
)({
  component: RouteComponent,
})

type CategoryProps = {
  name: string
  slug: string
}

const categoryItems: { name: keyof CategoryProps }[] = [
  { name: 'name' },
  { name: 'slug' },
]

const registerSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  slug: z.string().min(1, 'Slug is required'),
})

function RouteComponent() {
  const navigate = useNavigate()

  const categoryMutation = useMutation({
    mutationFn: async (data: CategoryProps) => {
      const res = await fetch('http://127.0.0.1:8000/api/category/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      if (!res.ok) {
        throw new Error('Failed to create category')
      }

      return res.json()
    },
  })

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CategoryProps>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      slug: '',
    },
  })

  const onSubmit = async (data: CategoryProps) => {
    try {
      await categoryMutation.mutateAsync(data)

      toast.success('Category created successfully')

      reset()

      navigate({ to: '/dashboard/category' })
    } catch (error) {
      toast.error('Failed to create category')
    }
  }

  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-white rounded shadow">
      <h2 className="text-2xl font-bold mb-6">
        Create Category
      </h2>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-4"
      >
        {categoryItems.map((item) => (
          <div key={item.name}>
            <label className="block text-sm font-medium mb-1 capitalize">
              {item.name}
            </label>

            <input
              type="text"
              {...register(item.name)}
              className={`w-full px-3 py-2 border rounded ${
                errors[item.name]
                  ? 'border-red-500'
                  : 'border-gray-300'
              }`}
            />

            {errors[item.name] && (
              <p className="text-red-500 text-sm mt-1">
                {errors[item.name]?.message}
              </p>
            )}
          </div>
        ))}

        <button
          type="submit"
          disabled={categoryMutation.isPending}
          className="cursor-pointer w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition disabled:opacity-50"
        >
          {categoryMutation.isPending
            ? 'Creating...'
            : 'Create Category'}
        </button>
      </form>
    </div>
  )
}