import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import z from 'zod'
import { useUserStore } from '../../lib/store'
import { useMutation } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

export const Route = createFileRoute('/login')({
  component: RouteComponent,
})

type LoginProps = {
  email: string
  password: string
}

const loginItems: { name: keyof LoginProps }[] = [
  { name: 'email' },
  { name: 'password' },
]

const loginSchema = z.object({
  email: z.string().email('Invalid Email Address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

function RouteComponent() {
  const [showPass, setShowPass] = useState(false)

  const navigate = useNavigate()

  const { setUser } = useUserStore()

  const loginMutation = useMutation({
    mutationFn: async (data: LoginProps) => {
      const res = await fetch(
        "http://127.0.0.1:8000/api/users/login/",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            email: data.email,
            password: data.password,
          }),
        }
      );
      const result = await res.json()

      if (!res.ok) {
        throw new Error(result.message || 'Login failed')
      }

      return result
    },

    onSuccess: (data) => {
      setUser(data.user)

      toast.success('Login successful')

      reset()

      navigate({ to: '/' })
    },

    onError: (error: Error) => {
      toast.error(error.message)
    },
  })

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<LoginProps>({
    resolver: zodResolver(loginSchema),

    defaultValues: {
      email: '',
      password: '',
    },
  })

  const onSubmit = async (data: LoginProps) => {
    loginMutation.mutate(data)
  }

  return (
    <div className="px-6 md:px-20 py-10">
      <div className="flex flex-col justify-center items-center gap-6 rounded-2xl shadow-xl max-w-md mx-auto py-10 px-6 border border-gray-200">

        <h2 className="text-3xl font-bold">Login</h2>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="w-full space-y-5"
        >
          {loginItems.map((item) => (
            <div key={item.name} className="flex flex-col gap-2">
              <label
                htmlFor={item.name}
                className="font-medium capitalize"
              >
                {item.name}
              </label>

              {item.name === 'password' ? (
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    id={item.name}
                    placeholder={`Enter ${item.name}`}
                    {...register(item.name)}
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-black"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                  >
                    {showPass ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              ) : (
                <input
                  type="email"
                  id={item.name}
                  placeholder={`Enter ${item.name}`}
                  {...register(item.name)}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-black"
                />
              )}

              {errors[item.name] && (
                <p className="text-red-500 text-sm">
                  {errors[item.name]?.message}
                </p>
              )}
            </div>
          ))}

          <button
            type="submit"
            disabled={loginMutation.isPending}
            className="cursor-pointer w-full bg-black text-white py-3 rounded-lg hover:bg-gray-800 transition disabled:opacity-50"
          >
            {loginMutation.isPending ? 'Logging in...' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  )
}