'use client';

import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  SearchX,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { ConsultantTableSkeleton } from '@/components/loading';
import {
  getUserAvatarInitials,
  resolveUserDisplayName,
} from '@/lib/consultantFormatters';
import { SaneduApiError, formatApiErrorDetails } from '@/lib/saneduApi';
import { cn } from '@/lib/utils';

const ROLE_FILTERS = [
  { value: 'all', label: 'Semua' },
  { value: 'student', label: 'student' },
  { value: 'consultant', label: 'consultant' },
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function formatDeleteErrorMessage(error) {
  if (error instanceof SaneduApiError) {
    if (error.status === 422 || error.code === 'INVALID_INPUT') {
      return 'Akun pengguna ini tidak dapat dihapus karena masih memiliki data terkait (sesi asesmen atau tinjauan konsultan).';
    }
    if (error.status === 404 || error.code === 'USER_NOT_FOUND') {
      return 'Akun pengguna tidak ditemukan atau sudah dihapus sebelumnya.';
    }
    return error.message || 'Gagal menghapus akun pengguna.';
  }
  return error?.message || 'Gagal menghapus akun pengguna.';
}

function formatFormErrorMessage(error, fallback) {
  if (error instanceof SaneduApiError) {
    const detail = formatApiErrorDetails(error.details);
    if (detail) {
      return `${error.message || fallback} (${detail})`;
    }
    return error.message || fallback;
  }
  return error?.message || fallback;
}

function UserFormModal({
  mode,
  initialUser,
  loadingDetail = false,
  detailError = '',
  detailErrorCode = null,
  isSubmitting,
  serverError,
  onRetryDetail,
  onClose,
  onSubmit,
}) {
  const isEdit = mode === 'edit';

  const [formData, setFormData] = useState(() => ({
    full_name: initialUser?.full_name || '',
    email: initialUser?.email || '',
    role: initialUser?.role || 'student',
    password: '',
  }));
  const [errors, setErrors] = useState({});
  const [noChangesNotice, setNoChangesNotice] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isSubmitting) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSubmitting, onClose]);

  const validate = () => {
    const nextErrors = {};
    const trimmedName = formData.full_name.trim();
    const trimmedEmail = formData.email.trim();

    if (formData.role === 'student' && !trimmedName) {
      nextErrors.full_name = 'Nama lengkap wajib diisi untuk akun siswa.';
    } else if (trimmedName.length > 150) {
      nextErrors.full_name = 'Nama lengkap maksimal 150 karakter.';
    }

    if (!trimmedEmail) {
      nextErrors.email = 'Email wajib diisi.';
    } else if (trimmedEmail.length > 150 || !EMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.email = 'Format email tidak valid (maks. 150 karakter).';
    }

    if (!['student', 'consultant'].includes(formData.role)) {
      nextErrors.role = 'Peran pengguna harus student atau consultant.';
    }

    if (!isEdit) {
      if (!formData.password) {
        nextErrors.password = 'Kata sandi wajib diisi.';
      } else if (formData.password.length < 8 || formData.password.length > 128) {
        nextErrors.password = 'Kata sandi harus 8–128 karakter.';
      }
    } else if (
      formData.password &&
      (formData.password.length < 8 || formData.password.length > 128)
    ) {
      nextErrors.password = 'Kata sandi baru harus 8–128 karakter.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting || loadingDetail || detailError) return;
    setNoChangesNotice('');
    if (!validate()) return;

    const trimmedName = formData.full_name.trim();
    const trimmedEmail = formData.email.trim().toLowerCase();

    if (!isEdit) {
      const createPayload = {
        email: trimmedEmail,
        password: formData.password,
        role: formData.role,
      };
      if (trimmedName) {
        createPayload.full_name = trimmedName;
      }
      await onSubmit(createPayload);
      return;
    }

    // Mode Edit (PATCH /users/:id): hanya kirim field yang benar-benar berubah & tidak null/kosong
    const patchPayload = {};
    if (trimmedEmail !== (initialUser?.email || '').trim().toLowerCase()) {
      patchPayload.email = trimmedEmail;
    }
    if (formData.role !== initialUser?.role) {
      patchPayload.role = formData.role;
    }
    if (formData.password) {
      patchPayload.password = formData.password;
    }
    const previousName = (initialUser?.full_name || '').trim();
    if (trimmedName && trimmedName !== previousName) {
      patchPayload.full_name = trimmedName;
    }

    if (Object.keys(patchPayload).length === 0) {
      setNoChangesNotice('Belum ada perubahan data untuk disimpan.');
      return;
    }

    await onSubmit(patchPayload);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="user-form-modal-title"
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#0A1931]/45 p-4 backdrop-blur-[2px]"
      onClick={() => !isSubmitting && onClose()}
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#EBF3FF] text-[#0055CC]">
              {isEdit ? (
                <Pencil aria-hidden="true" className="size-4" />
              ) : (
                <UserPlus aria-hidden="true" className="size-5" />
              )}
            </span>
            <div>
              <h3
                id="user-form-modal-title"
                className="text-base font-bold text-[#0A1931]"
              >
                {isEdit ? 'Edit Pengguna' : 'Tambah Pengguna Baru'}
              </h3>
              <p className="mt-0.5 text-xs text-[#64748B]">
                {isEdit
                  ? 'Perbarui data profil atau peran akun pengguna.'
                  : 'Daftarkan akun siswa atau konsultan baru ke Sanedu.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isSubmitting}
            aria-label="Tutup modal pengguna"
            onClick={onClose}
            className="grid size-8 cursor-pointer place-items-center rounded-lg text-[#64748B] transition-colors hover:bg-slate-100 hover:text-[#0A1931]"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        </div>

        {loadingDetail ? (
          <div
            role="status"
            aria-live="polite"
            className="mt-6 flex flex-col items-center justify-center gap-3 py-10 text-center"
          >
            <Loader2
              aria-hidden="true"
              className="size-6 animate-spin text-[#0055CC]"
            />
            <p className="text-xs font-medium text-[#64748B]">
              Memuat data terbaru pengguna dari server...
            </p>
          </div>
        ) : detailError ? (
          <div className="mt-5 space-y-4">
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs font-medium text-rose-700"
            >
              <AlertCircle
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0"
              />
              <span>{detailError}</span>
            </div>
            <div className="flex items-center justify-end gap-2.5">
              {onRetryDetail && detailErrorCode !== 'USER_NOT_FOUND' && (
                <button
                  type="button"
                  onClick={onRetryDetail}
                  className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#0055CC] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#003F99] sm:text-sm"
                >
                  <RefreshCw aria-hidden="true" className="size-3.5" />
                  <span>Coba Lagi</span>
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-10 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-[#0A1931] transition-colors hover:bg-slate-50 sm:text-sm"
              >
                Tutup
              </button>
            </div>
          </div>
        ) : (
          <>
            {serverError && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
              >
                <AlertTriangle
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0"
                />
                <span>{serverError}</span>
              </div>
            )}

            {noChangesNotice && !serverError && (
              <div
                role="status"
                className="mt-4 rounded-xl border border-[#0055CC]/20 bg-[#EBF3FF]/70 px-3.5 py-2.5 text-xs font-medium text-[#0A1931]"
              >
                {noChangesNotice}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
              {/* Nama Lengkap */}
              <div>
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="user-full-name"
                    className="block text-xs font-bold text-[#0A1931]"
                  >
                    Nama Lengkap
                  </label>
                  <span className="text-[11px] text-[#64748B]">
                    {formData.role === 'consultant'
                      ? 'Opsional untuk konsultan'
                      : 'Wajib diisi'}
                  </span>
                </div>
                <input
                  id="user-full-name"
                  type="text"
                  maxLength={150}
                  value={formData.full_name}
                  disabled={isSubmitting}
                  onChange={(event) => {
                    setNoChangesNotice('');
                    setFormData((prev) => ({
                      ...prev,
                      full_name: event.target.value,
                    }));
                    if (errors.full_name) {
                      setErrors((prev) => ({ ...prev, full_name: '' }));
                    }
                  }}
                  placeholder={
                    formData.role === 'consultant'
                      ? 'Opsional (jika kosong, gunakan email)'
                      : 'Contoh: Raka Pratama Wijaya'
                  }
                  className={cn(
                    'mt-1.5 h-10 w-full rounded-xl border bg-white px-3 text-sm text-[#0A1931] placeholder:text-[#64748B] focus-visible:outline-2 focus-visible:outline-[#0055CC]/20',
                    errors.full_name
                      ? 'border-rose-400 focus-visible:border-rose-500'
                      : 'border-slate-200 focus-visible:border-[#0055CC]'
                  )}
                />
                {errors.full_name && (
                  <p className="mt-1 text-xs font-medium text-rose-600">
                    {errors.full_name}
                  </p>
                )}
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="user-email"
                  className="block text-xs font-bold text-[#0A1931]"
                >
                  Email
                </label>
                <input
                  id="user-email"
                  type="email"
                  maxLength={150}
                  value={formData.email}
                  disabled={isSubmitting}
                  onChange={(event) => {
                    setNoChangesNotice('');
                    setFormData((prev) => ({
                      ...prev,
                      email: event.target.value,
                    }));
                    if (errors.email) {
                      setErrors((prev) => ({ ...prev, email: '' }));
                    }
                  }}
                  placeholder="nama@email.com"
                  className={cn(
                    'mt-1.5 h-10 w-full rounded-xl border bg-white px-3 text-sm text-[#0A1931] placeholder:text-[#64748B] focus-visible:outline-2 focus-visible:outline-[#0055CC]/20',
                    errors.email
                      ? 'border-rose-400 focus-visible:border-rose-500'
                      : 'border-slate-200 focus-visible:border-[#0055CC]'
                  )}
                />
                {errors.email && (
                  <p className="mt-1 text-xs font-medium text-rose-600">
                    {errors.email}
                  </p>
                )}
              </div>

              {/* Peran */}
              <div>
                <label
                  htmlFor="user-role"
                  className="block text-xs font-bold text-[#0A1931]"
                >
                  Peran
                </label>
                <select
                  id="user-role"
                  value={formData.role}
                  disabled={isSubmitting}
                  onChange={(event) => {
                    setNoChangesNotice('');
                    const nextRole = event.target.value;
                    setFormData((prev) => ({ ...prev, role: nextRole }));
                    if (nextRole === 'consultant' && errors.full_name) {
                      setErrors((prev) => ({ ...prev, full_name: '' }));
                    }
                  }}
                  className="mt-1.5 h-10 w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-[#0A1931] focus-visible:border-[#0055CC] focus-visible:outline-2 focus-visible:outline-[#0055CC]/20"
                >
                  <option value="student">student (Peserta Siswa)</option>
                  <option value="consultant">
                    consultant (Konsultan / Admin)
                  </option>
                </select>
                {errors.role && (
                  <p className="mt-1 text-xs font-medium text-rose-600">
                    {errors.role}
                  </p>
                )}
              </div>

              {/* Kata Sandi */}
              <div>
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="user-password"
                    className="block text-xs font-bold text-[#0A1931]"
                  >
                    Kata Sandi
                  </label>
                  <span className="text-[11px] text-[#64748B]">
                    {isEdit
                      ? 'Opsional (kosongkan jika tidak diubah)'
                      : '8–128 karakter'}
                  </span>
                </div>
                <div className="relative mt-1.5">
                  <input
                    id="user-password"
                    type={showPassword ? 'text' : 'password'}
                    maxLength={128}
                    value={formData.password}
                    disabled={isSubmitting}
                    onChange={(event) => {
                      setNoChangesNotice('');
                      setFormData((prev) => ({
                        ...prev,
                        password: event.target.value,
                      }));
                      if (errors.password) {
                        setErrors((prev) => ({ ...prev, password: '' }));
                      }
                    }}
                    placeholder={
                      isEdit
                        ? 'Biarkan kosong untuk tetap sama'
                        : 'Minimal 8 karakter'
                    }
                    className={cn(
                      'h-10 w-full rounded-xl border bg-white pr-10 pl-3 text-sm text-[#0A1931] placeholder:text-[#64748B] focus-visible:outline-2 focus-visible:outline-[#0055CC]/20',
                      errors.password
                        ? 'border-rose-400 focus-visible:border-rose-500'
                        : 'border-slate-200 focus-visible:border-[#0055CC]'
                    )}
                  />
                  <button
                    type="button"
                    aria-label={
                      showPassword
                        ? 'Sembunyikan kata sandi'
                        : 'Tampilkan kata sandi'
                    }
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded-md p-1 text-[#64748B] hover:text-[#0A1931]"
                  >
                    {showPassword ? (
                      <EyeOff aria-hidden="true" className="size-4" />
                    ) : (
                      <Eye aria-hidden="true" className="size-4" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1 text-xs font-medium text-rose-600">
                    {errors.password}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={onClose}
                  className="inline-flex h-10 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-[#0A1931] transition-colors hover:bg-slate-50 sm:text-sm"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0055CC] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#003F99] disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2
                        aria-hidden="true"
                        className="size-4 animate-spin"
                      />
                      <span>Menyimpan...</span>
                    </>
                  ) : (
                    <span>
                      {isEdit ? 'Simpan Perubahan' : 'Tambah Pengguna'}
                    </span>
                  )}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

function DeleteUserModal({
  user,
  isDeleting,
  deleteError,
  onClose,
  onConfirm,
}) {
  useEffect(() => {
    if (!user) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isDeleting) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [user, isDeleting, onClose]);

  if (!user) return null;

  const displayName = resolveUserDisplayName(user);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-user-modal-title"
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#0A1931]/45 p-4 backdrop-blur-[2px]"
      onClick={() => !isDeleting && onClose()}
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
      >
        <div className="flex size-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
          <Trash2 aria-hidden="true" className="size-5" />
        </div>

        <h3
          id="delete-user-modal-title"
          className="mt-4 text-base font-bold text-[#0A1931]"
        >
          Hapus Akun Pengguna?
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-[#64748B] sm:text-sm">
          Anda akan menghapus akun{' '}
          <span className="font-bold text-[#0A1931]">{displayName}</span> (
          <span className="font-mono text-xs">{user.email}</span>, peran{' '}
          <span className="font-mono text-xs font-semibold text-[#0A1931]">
            {user.role}
          </span>
          {user.participant_code ? `, kode ${user.participant_code}` : ''}).
          Tindakan ini tidak dapat dibatalkan.
        </p>

        {deleteError && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs leading-relaxed font-medium text-rose-700"
          >
            <AlertTriangle
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0"
            />
            <span>{deleteError}</span>
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            disabled={isDeleting}
            onClick={onClose}
            className="inline-flex h-10 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-[#0A1931] transition-colors hover:bg-slate-50 sm:text-sm"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={isDeleting}
            onClick={() => onConfirm(user)}
            className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 text-xs font-semibold text-white transition-colors hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
          >
            {isDeleting ? (
              <>
                <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                <span>Menghapus...</span>
              </>
            ) : (
              <span>Ya, Hapus</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function UsersModule({
  users,
  meta,
  loading,
  error = null,
  filters,
  onFiltersChange,
  onRetry,
  onPageChange,
  onFetchUserDetail,
  onCreateUser,
  onUpdateUser,
  onDeleteUser,
}) {
  const searchRef = useRef(null);
  const editDetailAbortRef = useRef(null);
  const editDetailRequestIdRef = useRef(0);
  const deleteInFlightRef = useRef(false);

  const [formModalState, setFormModalState] = useState({
    open: false,
    mode: 'create',
    targetUserId: null,
    user: null,
    loadingDetail: false,
    detailError: '',
    detailErrorCode: null,
  });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteError, setDeleteError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [modalError, setModalError] = useState('');

  useEffect(() => {
    return () => {
      editDetailAbortRef.current?.abort();
    };
  }, []);

  const hasActiveFilters =
    filters.role !== 'all' || Boolean(filters.q?.trim());

  const openCreateModal = () => {
    editDetailAbortRef.current?.abort();
    setModalError('');
    setFormModalState({
      open: true,
      mode: 'create',
      targetUserId: null,
      user: null,
      loadingDetail: false,
      detailError: '',
      detailErrorCode: null,
    });
  };

  const loadEditUserDetail = async (userId) => {
    editDetailAbortRef.current?.abort();
    const controller = new AbortController();
    editDetailAbortRef.current = controller;
    const requestId = ++editDetailRequestIdRef.current;

    setModalError('');
    setFormModalState({
      open: true,
      mode: 'edit',
      targetUserId: userId,
      user: null,
      loadingDetail: true,
      detailError: '',
      detailErrorCode: null,
    });

    try {
      const freshUser = await onFetchUserDetail(userId, controller.signal);
      if (
        controller.signal.aborted ||
        requestId !== editDetailRequestIdRef.current
      ) {
        return;
      }
      setFormModalState({
        open: true,
        mode: 'edit',
        targetUserId: userId,
        user: freshUser,
        loadingDetail: false,
        detailError: '',
        detailErrorCode: null,
      });
    } catch (err) {
      if (controller.signal.aborted || err?.name === 'AbortError') return;
      if (requestId !== editDetailRequestIdRef.current) return;
      const errCode = err instanceof SaneduApiError ? err.code : null;
      const errMessage =
        errCode === 'USER_NOT_FOUND'
          ? 'Data pengguna tidak ditemukan di server. Daftar mungkin perlu dimuat ulang.'
          : err?.message || 'Gagal memuat detail terbaru pengguna.';
      setFormModalState((prev) => ({
        ...prev,
        loadingDetail: false,
        detailError: errMessage,
        detailErrorCode: errCode,
      }));
    }
  };

  const openEditModal = (user) => {
    if (!user?.id) return;
    loadEditUserDetail(user.id);
  };

  const closeFormModal = () => {
    editDetailAbortRef.current?.abort();
    setModalError('');
    setFormModalState((prev) => ({
      ...prev,
      open: false,
      loadingDetail: false,
      detailError: '',
      detailErrorCode: null,
    }));
  };

  const handleSubmitForm = async (payload) => {
    setIsSubmitting(true);
    setModalError('');
    try {
      if (formModalState.mode === 'edit' && formModalState.user?.id) {
        await onUpdateUser(formModalState.user.id, payload);
      } else {
        await onCreateUser(payload);
      }
      closeFormModal();
    } catch (err) {
      setModalError(
        formatFormErrorMessage(err, 'Gagal menyimpan data pengguna.')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenDeleteModal = (user) => {
    setDeleteError('');
    setDeleteTarget(user);
  };

  const handleCloseDeleteModal = () => {
    if (isDeleting) return;
    setDeleteError('');
    setDeleteTarget(null);
  };

  const handleConfirmDelete = async (user) => {
    if (!user?.id || deleteInFlightRef.current) return;
    deleteInFlightRef.current = true;
    setIsDeleting(true);
    setDeleteError('');
    try {
      await onDeleteUser(user.id);
      setDeleteTarget(null);
      setDeleteError('');
    } catch (err) {
      // Jangan tutup modal ketika penghapusan gagal (mis. HTTP 422 FK constraint)
      setDeleteError(formatDeleteErrorMessage(err));
    } finally {
      deleteInFlightRef.current = false;
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <section
        aria-labelledby="users-table-heading"
        className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs"
      >
        {/* Toolbar Atas */}
        <div className="border-b border-slate-100 px-4 py-4 sm:px-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2
                id="users-table-heading"
                className="text-base font-bold tracking-tight text-[#0A1931]"
              >
                Manajemen Akun Pengguna
              </h2>
              <p className="mt-0.5 text-xs text-[#64748B]">
                Kelola akun siswa dan konsultan yang memiliki akses ke platform
                Sanedu.
              </p>
            </div>

            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0055CC] px-4 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#003F99] sm:text-sm"
            >
              <Plus aria-hidden="true" className="size-4" />
              <span>Tambah Pengguna</span>
            </button>
          </div>

          <div className="mt-4 flex flex-col justify-between gap-3 md:flex-row md:items-center">
            {/* Search q */}
            <div className="relative w-full md:max-w-sm">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#64748B]"
              />
              <input
                ref={searchRef}
                type="search"
                maxLength={150}
                aria-label="Cari nama lengkap atau email pengguna"
                placeholder="Cari nama lengkap atau email..."
                value={filters.q}
                onChange={(event) =>
                  onFiltersChange({ ...filters, q: event.target.value, page: 1 })
                }
                className="h-10 w-full rounded-xl border border-slate-200 bg-[#FAFAFC] pr-9 pl-9 text-sm text-[#0A1931] transition-colors placeholder:text-[#64748B] focus:bg-white focus-visible:border-[#0055CC] focus-visible:outline-2 focus-visible:outline-[#0055CC]/20 [&::-webkit-search-cancel-button]:hidden"
              />
              {filters.q && (
                <button
                  type="button"
                  aria-label="Hapus pencarian pengguna"
                  onClick={() => {
                    onFiltersChange({ ...filters, q: '', page: 1 });
                    searchRef.current?.focus();
                  }}
                  className="absolute top-1/2 right-2 grid size-6 -translate-y-1/2 cursor-pointer place-items-center rounded-md text-[#64748B] hover:bg-slate-200/70 hover:text-[#0A1931]"
                >
                  <X aria-hidden="true" className="size-3.5" />
                </button>
              )}
            </div>

            {/* Role Filter Pills */}
            <div
              role="group"
              aria-label="Filter peran pengguna"
              className="flex flex-wrap items-center gap-1.5"
            >
              {ROLE_FILTERS.map(({ value, label }) => {
                const active = filters.role === value;
                return (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      onFiltersChange({ ...filters, role: value, page: 1 })
                    }
                    className={cn(
                      'min-h-9 cursor-pointer rounded-full px-3.5 text-xs font-semibold transition-colors',
                      active
                        ? 'bg-[#0055CC] text-white hover:bg-[#003F99]'
                        : 'bg-slate-100 text-[#64748B] hover:bg-[#EBF3FF] hover:text-[#0055CC]'
                    )}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Users Table */}
        <div className="relative overflow-x-auto">
          {loading ? (
            <ConsultantTableSkeleton rows={5} variant="users" />
          ) : error ? (
            <div
              role="alert"
              className="flex flex-col items-center px-6 py-14 text-center"
            >
              <span className="grid size-11 place-items-center rounded-2xl bg-rose-50 text-rose-600">
                <AlertCircle aria-hidden="true" className="size-5" />
              </span>
              <p className="mt-3 text-sm font-bold text-[#0A1931]">
                Gagal Memuat Daftar Pengguna
              </p>
              <p className="mt-1 max-w-md text-xs leading-relaxed text-[#64748B]">
                {error}
              </p>
              {onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="mt-4 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-[#0055CC] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#003F99]"
                >
                  <RefreshCw aria-hidden="true" className="size-3.5" />
                  <span>Muat Ulang</span>
                </button>
              )}
            </div>
          ) : users.length > 0 ? (
            <table className="w-full min-w-[760px] text-left text-xs text-[#64748B]">
              <thead className="border-b border-slate-100 bg-slate-50/90 text-[11px] font-semibold tracking-wide text-[#64748B] uppercase">
                <tr>
                  <th scope="col" className="py-3.5 pr-3 pl-4 sm:pl-6">
                    Nama Lengkap
                  </th>
                  <th scope="col" className="px-3 py-3.5">
                    Email
                  </th>
                  <th scope="col" className="px-3 py-3.5">
                    Peran
                  </th>
                  <th scope="col" className="px-3 py-3.5">
                    Kode Peserta
                  </th>
                  <th
                    scope="col"
                    className="py-3.5 pr-4 pl-3 text-right sm:pr-6"
                  >
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((user) => {
                  const isConsultant = user.role === 'consultant';
                  const displayName = resolveUserDisplayName(user);
                  const avatarInitials = getUserAvatarInitials(user);

                  return (
                    <tr
                      key={user.id}
                      className="transition-colors hover:bg-[#F7FAFF]"
                    >
                      <td className="py-3.5 pr-3 pl-4 sm:pl-6">
                        <div className="flex items-center gap-3">
                          <span
                            aria-hidden="true"
                            className={cn(
                              'grid size-9 shrink-0 place-items-center rounded-full text-xs font-bold',
                              isConsultant
                                ? 'bg-[#0A1931] text-white'
                                : 'bg-[#EBF3FF] text-[#0055CC]'
                            )}
                          >
                            {avatarInitials}
                          </span>
                          <span className="text-sm font-semibold text-[#0A1931]">
                            {displayName}
                          </span>
                        </div>
                      </td>

                      <td className="px-3 py-3.5 text-xs font-medium text-[#64748B] sm:text-sm">
                        {user.email}
                      </td>

                      <td className="px-3 py-3.5">
                        <span
                          className={cn(
                            'inline-flex items-center rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold',
                            isConsultant
                              ? 'bg-[#0A1931] text-white'
                              : 'border border-[#0055CC]/20 bg-[#EBF3FF] text-[#0055CC]'
                          )}
                        >
                          {user.role}
                        </span>
                      </td>

                      <td className="px-3 py-3.5">
                        {user.participant_code ? (
                          <span className="inline-flex rounded-md border border-slate-200/80 bg-slate-50 px-2 py-0.5 font-mono text-xs font-semibold text-[#0A1931]">
                            {user.participant_code}
                          </span>
                        ) : (
                          <span className="text-sm text-slate-400">-</span>
                        )}
                      </td>

                      <td className="py-3.5 pr-4 pl-3 text-right sm:pr-6">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            aria-label={`Edit ${displayName}`}
                            title="Edit pengguna"
                            onClick={() => openEditModal(user)}
                            className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-[#64748B] transition-colors hover:border-[#0055CC] hover:bg-[#EBF3FF]/50 hover:text-[#0055CC]"
                          >
                            <Pencil aria-hidden="true" className="size-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Hapus ${displayName}`}
                            title="Hapus pengguna"
                            onClick={() => handleOpenDeleteModal(user)}
                            className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-[#64748B] transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 aria-hidden="true" className="size-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div className="flex flex-col items-center px-6 py-14 text-center">
              <span className="grid size-11 place-items-center rounded-2xl bg-[#EBF3FF] text-[#0055CC]">
                <SearchX aria-hidden="true" className="size-5" />
              </span>
              <p className="mt-3 text-sm font-bold text-[#0A1931]">
                {hasActiveFilters
                  ? 'Pengguna tidak ditemukan'
                  : 'Belum ada akun pengguna'}
              </p>
              <p className="mt-1 text-xs text-[#64748B]">
                {hasActiveFilters
                  ? 'Coba gunakan kata kunci pencarian lain atau ubah filter peran.'
                  : 'Tambahkan akun siswa atau konsultan baru untuk memulai.'}
              </p>
            </div>
          )}
        </div>

        {/* Pagination Footer (meta: page, page_size, total, total_pages) */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-4 py-3.5 text-xs text-[#64748B] sm:flex-row sm:px-6">
          <p>
            Menampilkan{' '}
            <span className="font-bold text-[#0A1931]">{users.length}</span>{' '}
            dari <span className="font-bold text-[#0A1931]">{meta.total}</span>{' '}
            pengguna (Halaman{' '}
            <span className="font-bold text-[#0A1931]">{meta.page}</span> dari{' '}
            <span className="font-bold text-[#0A1931]">{meta.total_pages}</span>)
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={meta.page <= 1 || loading}
              onClick={() => onPageChange(meta.page - 1)}
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-[#0A1931] transition-colors hover:border-[#0055CC] hover:text-[#0055CC] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <ChevronLeft aria-hidden="true" className="size-3.5" />
              Sebelumnya
            </button>
            <button
              type="button"
              disabled={meta.page >= meta.total_pages || loading}
              onClick={() => onPageChange(meta.page + 1)}
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-[#0A1931] transition-colors hover:border-[#0055CC] hover:text-[#0055CC] disabled:cursor-not-allowed disabled:opacity-45"
            >
              Berikutnya
              <ChevronRight aria-hidden="true" className="size-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Modal Tambah / Edit Pengguna */}
      {formModalState.open && (
        <UserFormModal
          key={`${formModalState.mode}-${formModalState.targetUserId || 'new'}-${formModalState.user?.id || 'loading'}`}
          mode={formModalState.mode}
          initialUser={formModalState.user}
          loadingDetail={formModalState.loadingDetail}
          detailError={formModalState.detailError}
          detailErrorCode={formModalState.detailErrorCode}
          isSubmitting={isSubmitting}
          serverError={modalError}
          onRetryDetail={
            formModalState.targetUserId
              ? () => loadEditUserDetail(formModalState.targetUserId)
              : undefined
          }
          onClose={closeFormModal}
          onSubmit={handleSubmitForm}
        />
      )}

      {/* Modal Konfirmasi Hapus */}
      <DeleteUserModal
        user={deleteTarget}
        isDeleting={isDeleting}
        deleteError={deleteError}
        onClose={handleCloseDeleteModal}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
