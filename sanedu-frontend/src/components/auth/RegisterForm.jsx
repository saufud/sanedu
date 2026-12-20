'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  CheckCircle2,
  Loader2,
  Lock,
  Mail,
  User,
} from 'lucide-react';
import { apiErrorMessage, storeAuthToken } from '@/lib/axios';
import { registerStudent } from '@/lib/studentApi';
import { AuthInputField } from './AuthFields';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegisterForm() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const [requestError, setRequestError] = useState('');

  const handleFieldChange = (field) => (event) => {
    setRequestError('');
    const nextValue = event.target.value;
    setFormData((prev) => {
      const updated = { ...prev, [field]: nextValue };

      setErrors((prevErrors) => {
        const nextErrors = { ...prevErrors, [field]: '' };
        if (
          (field === 'password' || field === 'confirmPassword') &&
          updated.confirmPassword &&
          updated.password === updated.confirmPassword
        ) {
          nextErrors.confirmPassword = '';
        }
        return nextErrors;
      });

      return updated;
    });
  };

  const validate = () => {
    const nextErrors = {};
    const trimmedName = formData.fullName.trim();
    const trimmedEmail = formData.email.trim();

    if (!trimmedName) {
      nextErrors.fullName = 'Nama lengkap wajib diisi';
    } else if (trimmedName.length > 150) {
      nextErrors.fullName = 'Nama lengkap maksimal 150 karakter';
    }

    if (!trimmedEmail) {
      nextErrors.email = 'Email wajib diisi';
    } else if (trimmedEmail.length > 150 || !EMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.email = 'Format email belum valid';
    }

    if (!formData.password) {
      nextErrors.password = 'Kata sandi wajib diisi';
    } else if (formData.password.length < 8 || formData.password.length > 128) {
      nextErrors.password = 'Gunakan 8–128 karakter';
    }

    if (!formData.confirmPassword) {
      nextErrors.confirmPassword = 'Konfirmasi kata sandi wajib diisi';
    } else if (formData.confirmPassword !== formData.password) {
      nextErrors.confirmPassword = 'Kata sandi tidak cocok';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting || submitSuccess || !validate()) return;

    setRequestError('');
    setIsSubmitting(true);
    try {
      const { access_token } = await registerStudent({
        full_name: formData.fullName.trim(),
        email: formData.email.trim(),
        password: formData.password,
      });
      storeAuthToken(access_token);
      setSubmitSuccess(true);
      router.replace('/siswa/dashboard');
    } catch (error) {
      if (error.response?.data?.error?.code === 'EMAIL_ALREADY_REGISTERED') {
        setErrors((prev) => ({ ...prev, email: 'Email sudah terdaftar' }));
      } else {
        setRequestError(apiErrorMessage(error, 'Gagal mendaftar. Silakan coba lagi.'));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const passwordsMatch =
    Boolean(formData.password) &&
    Boolean(formData.confirmPassword) &&
    formData.password === formData.confirmPassword;

  const confirmHint = passwordsMatch ? (
    <p className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
      <CheckCircle2 className="size-3.5" aria-hidden="true" />
      <span>Kata sandi cocok</span>
    </p>
  ) : null;

  return (
    <div>
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0A1931]">
          Buat Akun Siswa Baru
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-[#64748B]">
          Lengkapi data singkat di bawah ini untuk memulai tes minat &amp;
          bakat.
        </p>
      </div>

      {/* Success Banner */}
      {submitSuccess && (
        <div
          role="status"
          className="mt-5 flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-700"
        >
          <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
          <span>Akun berhasil dibuat! Mengarahkan ke dashboard siswa...</span>
        </div>
      )}

      {/* Register Form (API Contract: fullName, email, password, confirmPassword) */}
      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        {requestError && (
          <p role="alert" className="rounded-lg bg-rose-50 p-2.5 text-sm text-rose-700">
            {requestError}
          </p>
        )}
        <AuthInputField
          id="register-fullname"
          name="fullName"
          label="Nama Lengkap"
          value={formData.fullName}
          onChange={handleFieldChange('fullName')}
          placeholder="Contoh: Budi Santoso"
          icon={User}
          autoComplete="name"
          error={errors.fullName}
          disabled={isSubmitting || submitSuccess}
        />

        <AuthInputField
          id="register-email"
          name="email"
          label="Email"
          type="email"
          value={formData.email}
          onChange={handleFieldChange('email')}
          placeholder="nama@email.com"
          icon={Mail}
          autoComplete="email"
          error={errors.email}
          disabled={isSubmitting || submitSuccess}
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <AuthInputField
            id="register-password"
            name="password"
            label="Kata Sandi"
            type="password"
            value={formData.password}
            onChange={handleFieldChange('password')}
            placeholder="Min. 6 karakter"
            icon={Lock}
            autoComplete="new-password"
            error={errors.password}
            disabled={isSubmitting || submitSuccess}
          />

          <AuthInputField
            id="register-confirm-password"
            name="confirmPassword"
            label="Konfirmasi Kata Sandi"
            type="password"
            value={formData.confirmPassword}
            onChange={handleFieldChange('confirmPassword')}
            placeholder="Ulangi kata sandi"
            icon={Lock}
            autoComplete="new-password"
            error={errors.confirmPassword}
            hint={confirmHint}
            disabled={isSubmitting || submitSuccess}
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting || submitSuccess}
          className="group mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0055CC] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#003F99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0055CC] active:translate-y-px disabled:cursor-not-allowed disabled:opacity-75"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              <span>Mendaftarkan Akun...</span>
            </>
          ) : submitSuccess ? (
            <>
              <CheckCircle2 className="size-4" aria-hidden="true" />
              <span>Akun Terdaftar</span>
            </>
          ) : (
            <>
              <span>Daftar &amp; Mulai Tes</span>
              <ArrowRight
                className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </>
          )}
        </button>
      </form>

      {/* Footer Switch */}
      <p className="mt-6 text-center text-sm text-[#64748B]">
        Sudah punya akun?{' '}
        <Link
          href="/login"
          className="font-semibold text-[#0055CC] transition-colors hover:text-[#003F99]"
        >
          Masuk di sini
        </Link>
      </p>
    </div>
  );
}
