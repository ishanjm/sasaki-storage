"use client";

import { useEffect, useState, FormEvent, useMemo } from "react";
import { useRouter } from "next/navigation";
import AlertBanner from "@/components/ui/AlertBanner";
import ConfirmModal from "@/components/ui/ConfirmModal";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  fetchRolesAsync,
  createRoleAsync,
  updateRoleAsync,
  deleteRoleAsync,
  assignRolePermissionsAsync,
} from "@/store/roleSlice";
import { fetchPermissionsAsync } from "@/store/permissionSlice";
import { usePermission } from "@/hooks/usePermission";
import { RolePermissionEnum, PermissionItem } from "@/types/permission";
import { Role } from "@/types/role";
import Navbar from "@/components/Navbar";
import { Plus, Pencil, Trash2, ShieldCheck, X } from "lucide-react";

export default function RolesPage() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { user: currentUser, hasPermission } = usePermission();
  const { roles, loading, error } = useAppSelector((state) => state.roles);
  const { permissions } = useAppSelector((state) => state.permissions);

  const canRead = hasPermission(RolePermissionEnum.read);
  const canCreate = hasPermission(RolePermissionEnum.create);
  const canUpdate = hasPermission(RolePermissionEnum.update);
  const canDelete = hasPermission(RolePermissionEnum.delete);

  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [selectedPermIds, setSelectedPermIds] = useState<number[]>([]);
  const [savingPerms, setSavingPerms] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", displayName: "", description: "" });

  useEffect(() => {
    if (currentUser && !canRead) {
      router.replace("/");
    }
  }, [currentUser, canRead, router]);

  useEffect(() => {
    if (canRead) {
      dispatch(fetchRolesAsync());
      dispatch(fetchPermissionsAsync());
    }
  }, [dispatch, canRead]);

  useEffect(() => {
    if (roles.length > 0 && !selectedRole) {
      const first = roles[0];
      setSelectedRole(first);
      setSelectedPermIds((first.permissions || []).map((p: any) => p.id));
    } else if (selectedRole) {
      const updated = roles.find((r) => r.id === selectedRole.id);
      if (updated) {
        setSelectedRole(updated);
        setSelectedPermIds((updated.permissions || []).map((p: any) => p.id));
      }
    }
  }, [roles, selectedRole]);

  const groupedPermissions = useMemo(() => {
    const groups: Record<string, PermissionItem[]> = {};
    for (const p of permissions) {
      if (!groups[p.module]) groups[p.module] = [];
      groups[p.module].push(p);
    }
    return groups;
  }, [permissions]);

  if (currentUser && !canRead) return null;

  const handleSelectRole = (role: Role) => {
    setSelectedRole(role);
    setSelectedPermIds((role.permissions || []).map((p: any) => p.id));
  };

  const togglePermission = (permId: number) => {
    if (!canUpdate || selectedRole?.name === "admin") return;
    setSelectedPermIds((prev) =>
      prev.includes(permId) ? prev.filter((id) => id !== permId) : [...prev, permId]
    );
  };

  const handleSavePermissions = async () => {
    if (!selectedRole || !canUpdate) return;
    setSavingPerms(true);
    await dispatch(
      assignRolePermissionsAsync({ roleId: selectedRole.id, permissionIds: selectedPermIds })
    );
    setSavingPerms(false);
  };

  const openCreate = () => {
    setEditingRole(null);
    setFormError(null);
    setForm({ name: "", displayName: "", description: "" });
    setModalOpen(true);
  };

  const openEdit = (role: Role) => {
    setEditingRole(role);
    setFormError(null);
    setForm({
      name: role.name,
      displayName: role.displayName,
      description: role.description || "",
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (editingRole) {
      const res = await dispatch(
        updateRoleAsync({
          id: editingRole.id,
          data: { displayName: form.displayName, description: form.description },
        })
      );
      if (updateRoleAsync.rejected.match(res)) {
        setFormError(res.payload as string);
        return;
      }
    } else {
      const res = await dispatch(createRoleAsync(form));
      if (createRoleAsync.rejected.match(res)) {
        setFormError(res.payload as string);
        return;
      }
    }
    setModalOpen(false);
  };

  const [deleteTarget, setDeleteTarget] = useState<Role | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const handleDelete = (role: Role) => {
    setDeleteError(null);
    setDeleteTarget(role);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await dispatch(deleteRoleAsync(deleteTarget.id));
    setDeleting(false);
    if (deleteRoleAsync.rejected.match(res)) {
      setDeleteError(res.payload as string);
    } else if (selectedRole?.id === deleteTarget.id) {
      setSelectedRole(null);
    }
    setDeleteTarget(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />
      <main className="max-w-7xl mx-auto px-6 py-8">
        {deleteError && (
          <div className="mb-4">
            <AlertBanner variant="error" message={deleteError} />
          </div>
        )}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Roles &amp; Permissions
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Manage roles and configure module permissions
            </p>
          </div>
          {canCreate && (
            <button
              onClick={openCreate}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium"
            >
              <Plus className="w-4 h-4" />
              Add Role
            </button>
          )}
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-sm text-red-700 dark:text-red-300">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Roles List */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2">
            <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300 px-2 mb-2">
              Roles ({roles.length})
            </h2>
            {loading && roles.length === 0 ? (
              <p className="text-sm text-slate-500 px-2 py-4">Loading roles...</p>
            ) : (
              roles.map((role) => (
                <div
                  key={role.id}
                  onClick={() => handleSelectRole(role)}
                  className={`p-3 rounded-lg border cursor-pointer transition-colors flex items-center justify-between ${
                    selectedRole?.id === role.id
                      ? "border-blue-500 bg-blue-50/60 dark:bg-blue-900/20"
                      : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  }`}
                >
                  <div>
                    <div className="font-medium text-sm text-slate-900 dark:text-white flex items-center gap-2">
                      {role.displayName}
                      {role.isSystem && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                          System
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {role.name} &bull; {role.userCount ?? 0} user(s)
                    </div>
                  </div>
                  <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                    {canUpdate && (
                      <button
                        onClick={() => openEdit(role)}
                        className="p-1.5 rounded text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                        title="Edit role"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {canDelete && !role.isSystem && (
                      <button
                        onClick={() => handleDelete(role)}
                        className="p-1.5 rounded text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
                        title="Delete role"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Permission Matrix */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6">
            {selectedRole ? (
              <>
                <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-200 dark:border-slate-800">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <ShieldCheck className="w-5 h-5 text-blue-600" />
                      {selectedRole.displayName} Permissions
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {selectedRole.name === "admin"
                        ? "Administrator has full wildcard (*) access to all modules."
                        : selectedRole.description || "Select permissions for this role."}
                    </p>
                  </div>
                  {canUpdate && selectedRole.name !== "admin" && (
                    <button
                      onClick={handleSavePermissions}
                      disabled={savingPerms}
                      className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-medium"
                    >
                      {savingPerms ? "Saving..." : "Save Permissions"}
                    </button>
                  )}
                </div>

                <div className="space-y-6">
                  {Object.entries(groupedPermissions).map(([moduleName, perms]) => (
                    <div key={moduleName}>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                        {moduleName}
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {perms.map((perm) => {
                          const checked =
                            selectedRole.name === "admin" || selectedPermIds.includes(perm.id);
                          return (
                            <label
                              key={perm.id}
                              className={`flex items-start gap-3 p-3 rounded-lg border text-sm ${
                                selectedRole.name === "admin" || !canUpdate
                                  ? "opacity-75 cursor-not-allowed border-slate-200 dark:border-slate-800"
                                  : "cursor-pointer border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                disabled={selectedRole.name === "admin" || !canUpdate}
                                onChange={() => togglePermission(perm.id)}
                                className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                              />
                              <div>
                                <div className="font-medium text-slate-900 dark:text-white">
                                  {perm.displayName}
                                </div>
                                <div className="text-xs text-slate-500 font-mono">{perm.name}</div>
                              </div>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="py-12 text-center text-slate-500 text-sm">
                Select a role to view and manage its permissions.
              </div>
            )}
          </div>
        </div>
      </main>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {editingRole ? "Edit Role" : "Create Role"}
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
              {!editingRole && (
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Role Key (e.g. storage_manager)
                  </label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Display Name
                </label>
                <input
                  required
                  value={form.displayName}
                  onChange={(e) => setForm({ ...form, displayName: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                />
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
                  {editingRole ? "Save Changes" : "Create Role"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Role"
        message={
          deleteTarget
            ? `Are you sure you want to delete role "${deleteTarget.displayName}"?`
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
