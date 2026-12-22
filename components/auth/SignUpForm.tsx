"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Camera,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  UserRound,
} from "lucide-react";
import { ApiError } from "@/lib/api/http";
import {
  buildGoogleAuthUrl,
  oauthErrorMessage,
  resolvePostAuthPath,
  sanitizeCallback,
  signUp,
  uploadAvatar,
} from "@/lib/api/auth";
import AuthToast, { type ToastMessage } from "@/components/auth/AuthToast";
import GoogleButton from "@/components/auth/GoogleButton";

type FieldErrors = {
  name?: string;
  email?: string;
  password?: string;
  image?: string;
};

const inputClass =
  "w-full rounded-[10px] border border-[#EAE2D8] bg-[#FAF7F2] pl-10 pr-4 py-2.5 font-body text-sm leading-[21px] text-[#231F1E] placeholder:text-[#6E6561] transition-colors duration-150 focus:border-[#9D4E5A] focus:outline-none focus:ring-1 focus:ring-[#9D4E5A]";
const labelClass =
  "font-body text-[13px] font-semibold leading-[18px] tracking-[0.2px] text-[#231F1E]";
const fieldIconClass =
  "pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#6E6561]";
const errorClass = "font-body text-xs leading-4 text-[#BA1A1A]";

const chipBase =
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-body text-[12px] font-semibold leading-4 tracking-[0.4px] transition-colors duration-150";
const chipMet = "border-[#B7D8C4] bg-[#EAF4EE] text-[#206B41]";
const chipUnmet = "border-[#EAE2D8] bg-[#F3ECE3] text-[#6E6561]";

export default function SignUpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = sanitizeCallback(searchParams.get("callbackUrl"));
  const linkQuery = callbackUrl ? `?callbackUrl=${encodeURIComponent(callbackUrl)}` : "";
  const oauthError = searchParams.get("oauthError");

  /* ------------------------------- form fields ----------------------------- */
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  /* ----------------------------- profile image ----------------------------- */
  const [imageTab, setImageTab] = useState<"upload" | "url">("upload");
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState("");
  const [previewFailed, setPreviewFailed] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [toast, setToast] = useState<ToastMessage>(() => {
    const message = oauthErrorMessage(oauthError);
    return message ? { type: "error", message } : null;
  });
  const dismissToast = useCallback(() => setToast(null), []);

  const rules = {
    length: password.length >= 6,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
  };

  const previewSrc = imageTab === "upload" ? filePreview : imageUrl.trim();

  const clearError = (key: keyof FieldErrors) => {
    setFieldErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
  };

  /* ------------------------------ file upload ------------------------------ */

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadError(null);
    clearError("image");

    if (!file.type.startsWith("image/")) {
      const message = "Please choose an image file (PNG, JPG, WEBP or GIF).";
      setUploadError(message);
      setToast({ type: "error", message });
      event.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      const message = "Image is too large. Please choose a file under 5 MB.";
      setUploadError(message);
      setToast({ type: "error", message });
      event.target.value = "";
      return;
    }

    setFileName(file.name);
    setUploadedUrl(null);
    setPreviewFailed(false);
    setUploading(true);

    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("Could not read that file."));
        reader.readAsDataURL(file);
      });
      setFilePreview(dataUrl);

      const url = await uploadAvatar(dataUrl);
      setUploadedUrl(url);
      setUploadError(null);
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : "We couldn't upload your image. Please try again or switch to Image URL.";
      setUploadError(message);
      setToast({ type: "error", message });
    } finally {
      setUploading(false);
    }
  };

  /* -------------------------------- submit --------------------------------- */

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const errors: FieldErrors = {};

    if (!trimmedName) errors.name = "Full name is required";
    if (!trimmedEmail) errors.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail))
      errors.email = "Enter a valid email address";

    if (!password) errors.password = "Password is required";
    else if (!rules.length) errors.password = "Password must be at least 6 characters";
    else if (!rules.upper) errors.password = "Password must include at least one uppercase letter";
    else if (!rules.lower) errors.password = "Password must include at least one lowercase letter";

    let image: string | null = null;
    if (imageTab === "upload") {
      if (uploading) {
        setToast({ type: "info", message: "Please wait for your image to finish uploading." });
        return;
      }
      if (fileName && !uploadedUrl) {
        errors.image =
          uploadError || "Your photo hasn't been uploaded yet. Try again or switch to Image URL.";
      } else if (uploadedUrl) {
        image = uploadedUrl;
      } else if (uploadError) {
        errors.image = uploadError;
      }
    } else {
      const trimmedUrl = imageUrl.trim();
      if (trimmedUrl) {
        if (!/^https?:\/\/\S+$/i.test(trimmedUrl)) {
          errors.image = "Enter a valid image URL (starting with http:// or https://).";
        } else {
          image = trimmedUrl;
        }
      }
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setToast({
        type: "error",
        message: errors.image || "Please fix the highlighted fields and try again.",
      });
      return;
    }

    setSubmitting(true);
    try {
      const user = await signUp({
        name: trimmedName,
        email: trimmedEmail,
        password,
        image,
      });

      setToast({ type: "success", message: "Account created successfully. Welcome to SalonBook!" });
      const destination = resolvePostAuthPath(user, callbackUrl);
      window.setTimeout(() => {
        router.replace(destination);
        router.refresh();
      }, 800);
    } catch (error) {
      if (error instanceof ApiError) {
        const serverErrors = error.errors;
        if (serverErrors) {
          setFieldErrors({
            ...(serverErrors.name ? { name: serverErrors.name } : {}),
            ...(serverErrors.email ? { email: serverErrors.email } : {}),
            ...(serverErrors.password ? { password: serverErrors.password } : {}),
            ...(serverErrors.image ? { image: serverErrors.image } : {}),
          });
        }
        if (error.code === "EMAIL_TAKEN") {
          setFieldErrors((prev) => ({ ...prev, email: error.message }));
        }
        setToast({
          type: "error",
          message: error.message || "We couldn't create your account. Please try again.",
        });
      } else {
        setToast({
          type: "error",
          message: "Something went wrong while creating your account. Please try again.",
        });
      }
      setSubmitting(false);
    }
  };

  const handleGoogle = () => {
    setGoogleLoading(true);
    window.location.assign(buildGoogleAuthUrl({ callbackUrl, returnTo: "/sign-up" }));
  };

  /* -------------------------------- render --------------------------------- */

  return (
    <>
      {/* Heading & Subtitle */}
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-[28px] font-semibold leading-9 text-[#231F1E]">
          Create an Account
        </h1>
        <p className="font-body text-sm leading-[21px] text-[#6E6561]">
          Join SalonBook as a customer to book your next visit.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {/* Profile Image Section */}
        <div className="flex items-center gap-4 rounded-[12px] border border-[#EAE2D8] bg-[#FAF7F2] p-3">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#EAE2D8] bg-[#F3ECE3]">
            {previewSrc && !previewFailed ? (
              // eslint-disable-next-line @next/next/no-img-element -- local data URL / remote profile URL preview
              <img
                src={previewSrc}
                alt="Profile preview"
                className="h-full w-full object-cover"
                onError={() => setPreviewFailed(true)}
              />
            ) : (
              <UserRound className="h-6 w-6 text-[#6E6561]" aria-hidden="true" />
            )}
          </div>

          <div className="flex min-w-0 flex-1 flex-col gap-1">
            {/* Segmented Toggle Tabs */}
            <div
              role="tablist"
              aria-label="Profile image method"
              className="inline-flex self-start rounded-full border border-[#EAE2D8] bg-white p-0.5"
            >
              <button
                type="button"
                id="tab-upload"
                role="tab"
                aria-selected={imageTab === "upload"}
                onClick={() => {
                  setImageTab("upload");
                  setPreviewFailed(false);
                  clearError("image");
                }}
                className={`rounded-full px-3 py-1 font-body text-[12px] font-semibold leading-4 tracking-[0.4px] transition-colors duration-150 ${
                  imageTab === "upload"
                    ? "bg-[#9D4E5A] text-white"
                    : "text-[#6E6561] hover:text-[#231F1E]"
                }`}
              >
                Upload Image
              </button>
              <button
                type="button"
                id="tab-url"
                role="tab"
                aria-selected={imageTab === "url"}
                onClick={() => {
                  setImageTab("url");
                  setPreviewFailed(false);
                  clearError("image");
                }}
                className={`rounded-full px-3 py-1 font-body text-[12px] font-semibold leading-4 tracking-[0.4px] transition-colors duration-150 ${
                  imageTab === "url"
                    ? "bg-[#9D4E5A] text-white"
                    : "text-[#6E6561] hover:text-[#231F1E]"
                }`}
              >
                Image URL
              </button>
            </div>

            {imageTab === "upload" ? (
              <div>
                <label
                  htmlFor="profile-file-input"
                  className="inline-flex max-w-full cursor-pointer items-center gap-1 rounded-[10px] border border-dashed border-[#EAE2D8] bg-white px-3 py-1.5 font-body text-[12px] font-semibold leading-4 tracking-[0.4px] text-[#231F1E] transition-colors duration-150 hover:border-[#9D4E5A] hover:text-[#9D4E5A]"
                >
                  {uploading ? (
                    <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#C8A26A]" aria-hidden="true" />
                  ) : (
                    <Camera className="h-4 w-4 shrink-0 text-[#C8A26A]" aria-hidden="true" />
                  )}
                  <span className="truncate">
                    {uploading ? "Uploading…" : fileName || "Choose photo"}
                  </span>
                </label>
                <input
                  ref={fileInputRef}
                  id="profile-file-input"
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={handleFileChange}
                />
              </div>
            ) : (
              <div>
                <label htmlFor="profile-url-input" className="sr-only">
                  Profile image URL
                </label>
                <input
                  id="profile-url-input"
                  type="url"
                  value={imageUrl}
                  onChange={(event) => {
                    setImageUrl(event.target.value);
                    setPreviewFailed(false);
                    clearError("image");
                  }}
                  placeholder="https://example.com/photo.jpg"
                  className="w-full rounded-[10px] border border-[#EAE2D8] bg-white px-3 py-1.5 font-body text-sm leading-[21px] text-[#231F1E] placeholder:text-[#6E6561] focus:border-[#9D4E5A] focus:outline-none focus:ring-1 focus:ring-[#9D4E5A]"
                />
              </div>
            )}

            {fieldErrors.image || (imageTab === "upload" && uploadError) ? (
              <p role="alert" className={errorClass}>
                {fieldErrors.image || uploadError}
              </p>
            ) : null}
          </div>
        </div>

        {/* 1. Full Name */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="full-name" className={labelClass}>
            Full Name
          </label>
          <div className="relative">
            <UserRound className={fieldIconClass} aria-hidden="true" />
            <input
              id="full-name"
              name="fullName"
              type="text"
              autoComplete="name"
              required
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                clearError("name");
              }}
              aria-invalid={Boolean(fieldErrors.name)}
              placeholder="Enter your full name"
              className={inputClass}
            />
          </div>
          {fieldErrors.name ? (
            <p role="alert" className={errorClass}>
              {fieldErrors.name}
            </p>
          ) : null}
        </div>

        {/* 2. Email Address */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="email-address" className={labelClass}>
            Email Address
          </label>
          <div className="relative">
            <Mail className={fieldIconClass} aria-hidden="true" />
            <input
              id="email-address"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                clearError("email");
              }}
              aria-invalid={Boolean(fieldErrors.email)}
              placeholder="you@example.com"
              className={inputClass}
            />
          </div>
          {fieldErrors.email ? (
            <p role="alert" className={errorClass}>
              {fieldErrors.email}
            </p>
          ) : null}
        </div>

        {/* 3. Password */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="password-input" className={labelClass}>
            Password
          </label>
          <div className="relative">
            <Lock className={fieldIconClass} aria-hidden="true" />
            <input
              id="password-input"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                clearError("password");
              }}
              aria-invalid={Boolean(fieldErrors.password)}
              placeholder="Create a password"
              className={`${inputClass} pr-11`}
            />
            <button
              id="toggle-password"
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-[6px] p-0.5 text-[#6E6561] transition-colors hover:text-[#231F1E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A]"
            >
              {showPassword ? (
                <EyeOff className="h-[18px] w-[18px]" aria-hidden="true" />
              ) : (
                <Eye className="h-[18px] w-[18px]" aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Inline Password Requirement Hint Chips */}
          <div className="flex flex-wrap items-center gap-1 pt-0.5" aria-live="polite">
            <span className={`${chipBase} ${rules.length ? chipMet : chipUnmet}`}>
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>6+ characters</span>
            </span>
            <span className={`${chipBase} ${rules.upper ? chipMet : chipUnmet}`}>
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>1 uppercase</span>
            </span>
            <span className={`${chipBase} ${rules.lower ? chipMet : chipUnmet}`}>
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>1 lowercase</span>
            </span>
          </div>
          {fieldErrors.password ? (
            <p role="alert" className={errorClass}>
              {fieldErrors.password}
            </p>
          ) : null}
        </div>

        {/* Primary CTA */}
        <button
          type="submit"
          disabled={submitting || uploading}
          className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#9D4E5A] px-6 py-3 font-body text-[15px] font-semibold leading-5 tracking-[0.1px] text-white shadow-sm transition-colors duration-150 hover:bg-[#823B46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : null}
          <span>{submitting ? "Creating Account…" : "Create Account"}</span>
        </button>
      </form>

      {/* Divider */}
      <div className="relative flex items-center py-0.5">
        <div className="flex-grow border-t border-[#EAE2D8]" />
        <span className="mx-3 shrink font-body text-sm leading-[21px] text-[#6E6561]">
          or sign up with
        </span>
        <div className="flex-grow border-t border-[#EAE2D8]" />
      </div>

      {/* Google Button */}
      <GoogleButton
        label="Continue with Google"
        onClick={handleGoogle}
        loading={googleLoading}
        disabled={submitting}
      />

      {/* Bottom Helper Link */}
      <p className="pt-1 text-center font-body text-sm leading-[21px] text-[#6E6561]">
        Already have an account?{" "}
        <Link
          href={`/sign-in${linkQuery}`}
          className="font-body text-[13px] font-semibold leading-[18px] tracking-[0.2px] text-[#9D4E5A] transition-colors duration-150 hover:text-[#823B46]"
        >
          Sign In
        </Link>
      </p>

      <AuthToast toast={toast} onDismiss={dismissToast} />
    </>
  );
}
