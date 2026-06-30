import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import toast from "react-hot-toast";

export const Route = createFileRoute("/dashboard/users/")({
  component: RouteComponent,
});

type User = {
  id: number;
  name: number;
  email: string;
  role: string;
  created_at?: string;
};

const fetchUsers = async (): Promise<User[]> => {
  const res = await fetch(
    "http://127.0.0.1:8000/api/users/"
  );

  if (!res.ok) {
    throw new Error("Failed to fetch users");
  }

  return res.json();
};

function RouteComponent() {
  const {
    data: users,
    isLoading,
    error,
  } = useQuery<User[]>({
    queryKey: ["users"],
    queryFn: fetchUsers,
  });

  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const deleteMutation = useMutation<number, Error, number>({
    mutationFn: async (id: number) => {
      const res = await fetch(
        `http://127.0.0.1:8000/api/users/${id}/`,
        { method: "DELETE" }
      );

      if (!res.ok) {
        throw new Error("Failed to delete user");
      }
      return id
    },
    onSuccess:()=>{
      toast.success(
        "User deleted successfully"
      )
      queryClient.invalidateQueries({
        queryKey:['users'],
      })
    },
    onError:()=>{
      toast.error('Failed to delete user')
    }
  });

  if (isLoading) {
    return (
      <div className="p-10">
        <p>Loading users...</p>
      </div>
    );
  }

  if (error instanceof Error) {
    return (
      <div className="p-10">
        <p className="text-red-500">
          Error: {error.message}
        </p>
      </div>
    );
  }

  return (
    <div className="p-10">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">
          Users
        </h1>

        <span className="text-sm text-gray-500">
          Total Users: {users?.length ?? 0}
        </span>
      </div>

      <div className="overflow-x-auto rounded-xl bg-white shadow">
        <table className="w-full border-collapse">
          <thead className="bg-gray-100">
            <tr>
              <th className="border p-3 text-left">
                ID
              </th>
              <th className="border p-3 text-left">
                Name
              </th>
              <th className="border p-3 text-left">
                Email
              </th>
              <th className="border p-3 text-left">
                Role
              </th>
              <th className="border p-3 text-left">
                Created At
              </th>
              <th className="border p-3 text-left">
                Action
              </th>
            </tr>
          </thead>

          <tbody>
            {users && users.length > 0 ? (
              users.map((user) => (
                <tr
                  key={user.id}
                  className="hover:bg-gray-50 transition"
                >
                  <td className="border p-3">
                    {user.id}
                  </td>

                  <td className="border p-3">
                    {user.name}
                  </td>

                  <td className="border p-3">
                    {user.email}
                  </td>

                  <td className="border p-3">
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        user.role === "admin"
                          ? "bg-red-100 text-red-700"
                          : "bg-blue-100 text-blue-700"
                      }`}
                    >
                      {user.role}
                    </span>
                  </td>

                  <td className="border p-3">
                    {user.created_at
                      ? new Date(
                          user.created_at
                        ).toLocaleDateString()
                      : "-"}
                  </td>
                  <td className="border p-3 flex gap-2 justify-center">
                    <button onClick={() => navigate({
                      to: `/dashboard/users/${user.id}`
                    })} className="bg-green-500 text-white px-4 py-2 rounded cursor-pointer">View</button>

                    <button
                    onClick={() => {
                      deleteMutation.mutate(
                        user.id
                      );
                    }}
                    disabled={deleteMutation.isPending}
                   className="bg-red-500 text-white px-4 py-2 rounded cursor-pointer disabled:opacity-50"
                >
                  {deleteMutation.isPending
                    ? 'Deleting...'
                    : 'Delete'}</button>
                  </td>

                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={5}
                  className="border p-6 text-center text-gray-500"
                >
                  No users found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}