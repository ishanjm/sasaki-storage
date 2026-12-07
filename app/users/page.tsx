"use client";

import { useEffect, useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import ConfirmModal from "@/components/ui/ConfirmModal";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  fetchUsersAsync,
  createUserAsync,
  updateUserAsync,
  deleteUserAsync,
} from "@/store/userSlice";
import { fetchRolesAsync } from "@/store/roleSlice";
import { usePermission } from "@/hooks/usePermission";
import { UserPermission, RolePermissionEnum } from "@/types/permission";
import { User } from "@/types/user";
import Navbar from "@/components/Navbar";
import { Plus, Pencil, Trash2, X } from "lucide-react";

export default function UsersPage() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { user: currentUser, hasPermission } = usePermission();
  const { users, loading, error } = useAppSelector((state) => state.users);
  const { roles } = useAppSelector((state) => state.roles);

  const canRead = hasPermission(UserPermission.read);
  const canCreate = hasPermission(UserPermission.create);
  const canUpdate = hasPermission(UserPermission.update);
  const canDelete = hasPermission(UserPermission.delete);
  const canReadRoles = hasPermission(RolePermissionEnum.read);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [form, setForm] = useState({
    firstname: "",
    lastname: "",
    email: "",
    password: "",
    phoneNumber: "",
    address: "",
    role: "user",
    status: "active",
  });

  useEffect(() => {
    if (currentUser && !canRead) {
      router.replace("/");
    }
  }, [currentUser, canRead, router]);

  useEffect(() => {
    if (canRead) {
      dispatch(fetchUsersAsync());
    }
    if (canReadRoles) {
      dispatch(fetchRolesAsync());
    }
  }, [dispatch, canRead, canReadRoles]);

  if (currentUser && !canRead) return null;

  const openCreate = () => {
    setEditingUser(null);
    setFormError(null);
    setForm({
      firstname: "",
      lastname: "",
      email: "",
      password: "",
      phoneNumber: "",
      address: "",
      role: "user",
      status: "active",
    });
    setModalOpen(true);
  };

  const openEdit = (u: User) => {
    setEditingUser(u);
    setFormError(null);
    setForm({
      firstname: u.firstname,
      lastname: u.lastname,
      email: u.email,
      password: "",
      phoneNumber: u.phoneNumber || "",
      address: u.address || "",
      role: u.role || "user",
      status: u.status || "active",
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (editingUser) {
      const payload: any = {
        firstname: form.firstname,
        lastname: form.lastname,
        email: form.email,
        phoneNumber: form.phoneNumber,
        address: form.address,
        role: form.role,
        status: form.status,
      };
      if (form.password) payload.password = form.password;
      const res = await dispatch(updateUserAsync({ id: editingUser.id, data: payload }));
      if (updateUserAsync.rejected.match(res)) {
        setFormError(res.payload as string);
        return;
      }
    } else {
      const res = await dispatch(createUserAsync(form));
      if (createUserAsync.rejected.match(res)) {
        setFormError(res.payload as string);
        return;
      }
    }
    setModalOpen(false);
  };

  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [approveTarget, setApproveTarget] = useState<User | null>(null);
  const [approving, setApproving] = useState(false);

  const handleDelete = (u: User) => {
    setDeleteTarget(u);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    await dispatch(deleteUserAsync(deleteTarget.id));
    setDeleting(false);
    setDeleteTarget(null);
  };

  const handleConfirmApprove = async () => {
    if (!approveTarget) return;
    setApproving(true);
    await dispatch(
      updateUserAsync({ id: approveTarget.id, data: { status: "active" } })
    );
    setApproving(false);
    setApproveTarget(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Users</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Manage user accounts and assigned roles
            </p>
          </div>
          {canCreate && (
            <button
              onClick={openCreate}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium"
            >
              <Plus className="w-4 h-4" />
              Add User
            </button>
          )}
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-sm text-red-700 dark:text-red-300">
            {error}
          </div>
        )}

        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Email</th>
                  <th className="px-4 py-3 font-medium">Role</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  {(canUpdate || canDelete) && (
                    <th className="px-4 py-3 font-medium text-right">Actions</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {loading && users.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                      Loading users...
                    </td>
                  </tr>
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                      No users found.
                    </td>
                  </tr>
                ) : (
                  users.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                        {u.firstname} {u.lastname}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{u.email}</td>
                      <td className="px-4 py-3">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                          {u.role || "user"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            u.status === "active"
                              ? "bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-300"
                              : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                          }`}
                        >
                          {u.status || "active"}
                        </span>
                      </td>
                      {(canUpdate || canDelete) && (
                        <td className="px-4 py-3 text-right space-x-2">
                          {canUpdate &&
                            u.status === "pending" &&
                            (u.isEmailVerified ? (
                              <button
                                type="button"
                                onClick={() => setApproveTarget(u)}
                                className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-emerald-600 text-white hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                                title="Approve pending user"
                              >
                                Approve
                              </button>
                            ) : (
                              <span
                                className="inline-flex items-center px-2 py-1 rounded-lg text-xs font-medium bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-300"
                                title="User must verify email before approval"
                              >
                                Unverified
                              </span>
                            ))}
                          {canUpdate && (
                            <button
                              onClick={() => openEdit(u)}
                              className="inline-flex items-center p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                              title="Edit user"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                          )}
                          {canDelete && (
                            <button
                              onClick={() => handleDelete(u)}
                              className="inline-flex items-center p-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
                              title="Delete user"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {editingUser ? "Edit User" : "Add User"}
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="mb-3 p-2.5 rounded-lg bg-red-50 dark:bg-red-900/30 text-xs text-red-700 dark:text-red-300">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    First Name
                  </label>
                  <input
                    required
                    value={form.firstname}
                    onChange={(e) => setForm({ ...form, firstname: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Last Name
                  </label>
                  <input
                    required
                    value={form.lastname}
                    onChange={(e) => setForm({ ...form, lastname: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Password {editingUser && "(leave blank to keep current)"}
                </label>
                <input
                  type="password"
                  required={!editingUser}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Role
                  </label>
                  <select
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  >
                    {roles.length > 0 ? (
                      roles.map((r) => (
                        <option key={r.id} value={r.name}>
                          {r.displayName} ({r.name})
                        </option>
                      ))
                    ) : (
                      <>
                        <option value="user">user</option>
                        <option value="admin">admin</option>
                      </>
                    )}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  >
                    <option
                      value="active"
                      disabled={Boolean(editingUser && !editingUser.isEmailVerified)}
                    >
                      active
                    </option>
                    <option value="pending">pending</option>
                    <option value="inactive">inactive</option>
                  </select>
                  {editingUser && !editingUser.isEmailVerified && (
                    <p className="mt-1 text-[11px] text-amber-600 dark:text-amber-400">
                      Email must be verified before activating this user.
                    </p>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium"
                >
                  {editingUser ? "Save Changes" : "Create User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <ConfirmModal
        open={Boolean(approveTarget)}
        title="Approve User"
        message={
          approveTarget
            ? `Approve ${approveTarget.firstname} ${approveTarget.lastname} (${approveTarget.email}) to access the system?`
            : ""
        }
        confirmLabel="Approve"
        loading={approving}
        onConfirm={handleConfirmApprove}
        onClose={() => setApproveTarget(null)}
      />

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete User"
        message={
          deleteTarget
            ? `Are you sure you want to delete user ${deleteTarget.firstname} ${deleteTarget.lastname}?`
            : ''
        }
        confirmLabel="Delete"
        variant="danger"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
