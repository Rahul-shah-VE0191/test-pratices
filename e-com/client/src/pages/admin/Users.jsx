import { useState } from 'react';
import { motion } from 'framer-motion';
import { HiOutlineTrash } from 'react-icons/hi';
import { apiSlice } from '../../store/api/apiSlice';
import Loader from '../../components/common/Loader';
import toast from 'react-hot-toast';

// Inject admin endpoints
const adminApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getAdminUsers: builder.query({
      query: (params) => ({ url: '/admin/users', params }),
      providesTags: ['Users'],
    }),
    changeUserRole: builder.mutation({
      query: ({ id, role }) => ({ url: `/admin/users/${id}/role`, method: 'PUT', body: { role } }),
      invalidatesTags: ['Users'],
    }),
    deleteUser: builder.mutation({
      query: (id) => ({ url: `/admin/users/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Users'],
    }),
  }),
});

const { useGetAdminUsersQuery, useChangeUserRoleMutation, useDeleteUserMutation } = adminApi;

const AdminUsers = () => {
  const { data, isLoading } = useGetAdminUsersQuery({ limit: 50 });
  const [changeRole] = useChangeUserRoleMutation();
  const [deleteUser] = useDeleteUserMutation();

  const handleRoleChange = async (id, newRole) => {
    try {
      await changeRole({ id, role: newRole }).unwrap();
      toast.success(`Role updated to ${newRole}`);
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to update role');
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Delete user "${name}"? This cannot be undone.`)) {
      try {
        await deleteUser(id).unwrap();
        toast.success('User deleted');
      } catch (err) {
        toast.error(err?.data?.message || 'Failed to delete user');
      }
    }
  };

  if (isLoading) return <Loader />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="font-heading text-3xl font-bold">User Management</h1>
        <p className="text-gray-400 text-sm mt-1">
          Manage user roles and access. Assign users as Admin, Seller, or User.
        </p>
      </div>

      {/* Role Legend */}
      <div className="flex gap-4 mb-6 text-xs">
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-400"></span> Admin — Full control</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-yellow-400"></span> Seller — Add products</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-400"></span> User — Customer</span>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-white/5">
              <tr>
                <th className="text-left p-4 font-medium text-gray-400">User</th>
                <th className="text-left p-4 font-medium text-gray-400">Email</th>
                <th className="text-left p-4 font-medium text-gray-400">Role</th>
                <th className="text-left p-4 font-medium text-gray-400">Joined</th>
                <th className="text-right p-4 font-medium text-gray-400">Actions</th>
              </tr>
            </thead>
            <tbody>
              {data?.users?.map((user) => (
                <tr key={user._id} className="border-t border-white/5 hover:bg-white/5">
                  <td className="p-4 font-medium">{user.name}</td>
                  <td className="p-4 text-gray-400">{user.email}</td>
                  <td className="p-4">
                    <select
                      value={user.role}
                      onChange={(e) => handleRoleChange(user._id, e.target.value)}
                      className="bg-dark border border-white/10 rounded px-2 py-1 text-xs focus:border-primary outline-none"
                    >
                      <option value="user">User</option>
                      <option value="seller">Seller</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td className="p-4 text-gray-400 text-xs">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => handleDelete(user._id, user.name)}
                      className="p-2 hover:text-red-400 transition-colors"
                      title="Delete user"
                    >
                      <HiOutlineTrash />
                    </button>
                  </td>
                </tr>
              ))}
              {(!data?.users || data.users.length === 0) && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-gray-400">No users found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {data?.total > 0 && (
        <p className="text-gray-400 text-xs mt-4">
          Showing {data.users.length} of {data.total} users
        </p>
      )}
    </div>
  );
};

export default AdminUsers;
