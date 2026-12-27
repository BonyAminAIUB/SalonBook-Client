"use client";

import { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Camera,
  Loader2,
  Mail,
  Phone,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { ApiError, clearAuthToken } from "@/lib/api/http";
import { updateProfile, uploadAvatar, type AuthUser } from "@/lib/api/auth";
import { setAuthUser } from "@/lib/auth-store";
import AuthToast, { type ToastMessage } from "@/components/auth/AuthToast";
import { useDashboardUser } from "./DashboardShell";

type FieldErrors = {
  name?: string;
  phone?: string;
  image?: string;
};

const inputClass =
  "w-full rounded-[10px] border border-[#EAE2D8] bg-[#FAF7F2] pl-10 pr-4 py-2.5 font-body text-sm leading-[21px] text-[#231F1E] placeholder:text-[#6E6561] transition-colors duration-150 focus:border-[#9D4E5A] focus:outline-none focus:ring-1 focus:ring-[#9D4E5A]";
const labelClass =
  "font-body text-[13px] font-semibold leading-[18px] tracking-[0.2px] text-[#231F1E]";
const fieldIconClass =
  "pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#6E6561]";
const errorClass = "font-body text-xs leading-4 text-[#BA1A1A]";

const PHONE_PATTERN = /^[+()\-.\s\d]{7,30}$/;
const IMAGE_URL_PATTERN = /^https?:\/\/\S+$/i;

/**
 * Shared self-profile form (name, phone, profile image only — role/isBlocked
 * are never editable). Reused by the Customer Dashboard and Admin Profile.
 */
export function ProfileEditor({
  user,
  signInCallback = "/dashboard/profile",
}: {
  user: AuthUser;
  signInCallback?: string;
}) {
  const router = useRouter();
  const savedImage = user.image ?? null;

  const [name, setName] = useState(user.name ?? "");
  const [phone, setPhone] = useState(user.phone ?? "");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<ToastMessage>(null);
  const dismissToast = useCallback(() => setToast(null), []);

  /* ----------------------------- profile image ----------------------------- */
  const [imageTab, setImageTab] = useState<"upload" | "url">(savedImage ? "url" : "upload");
  const [imageUrl, setImageUrl] = useState(savedImage ?? "");
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [previewFailed, setPreviewFailed] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const previewSrc =
    imageTab === "upload"
      ? filePreview ?? uploadedUrl ?? savedImage
      : imageUrl.trim();

  const clearError = (key: keyof FieldErrors) => {
    setFieldErrors((previous) =>
      previous[key] ? { ...previous, [key]: undefined } : previous
    );
  };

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

      const hostedUrl = await uploadAvatar(dataUrl);
      setUploadedUrl(hostedUrl);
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
    if (saving) return;

    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();
    const errors: FieldErrors = {};

    if (!trimmedName) errors.name = "Full name is required";
    else if (trimmedName.length > 120) errors.name = "Name is too long";

    if (trimmedPhone && !PHONE_PATTERN.test(trimmedPhone)) {
      errors.phone = "Enter a valid phone number (7–30 digits).";
    }

    let image: string | null = null;
    if (imageTab === "upload") {
      if (uploading) {
        setToast({ type: "info", message: "Please wait for your image to finish uploading." });
        return;
      }
      if (fileName && !uploadedUrl) {
        errors.image =
          uploadError ||
          "Your new photo hasn't been uploaded yet. Try again or switch to Image URL.";
      } else if (uploadedUrl) {
        image = uploadedUrl;
      } else {
        image = savedImage;
      }
    } else {
      const trimmedUrl = imageUrl.trim();
      if (trimmedUrl) {
        if (!IMAGE_URL_PATTERN.test(trimmedUrl)) {
          errors.image = "Enter a valid image URL (starting with http:// or https://).";
        } else {
          image = trimmedUrl;
        }
      } else {
        image = null;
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

    setSaving(true);
    try {
      const updated = await updateProfile({
        name: trimmedName,
        phone: trimmedPhone,
        image,
      });

      setName(updated.name ?? "");
      setPhone(updated.phone ?? "");
      setImageUrl(updated.image ?? "");
      setUploadedUrl(updated.image ?? null);
      setFilePreview(null);
      setFileName("");
      setUploadError(null);
      setFieldErrors({});
      setToast({ type: "success", message: "Your profile has been updated." });
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.status === 401) {
          clearAuthToken();
          setAuthUser(null);
          router.replace(`/sign-in?callbackUrl=${encodeURIComponent(signInCallback)}`);
          return;
        }
        if (error.errors) {
          setFieldErrors({
            ...(error.errors.name ? { name: error.errors.name } : {}),
            ...(error.errors.phone ? { phone: error.errors.phone } : {}),
            ...(error.errors.image ? { image: error.errors.image } : {}),
          });
        }
        setToast({
          type: "error",
          message: error.message || "We couldn't update your profile. Please try again.",
        });
      } else {
        setToast({
          type: "error",
          message: "Something went wrong while updating your profile. Please try again.",
        });
      }
    } finally {
      setSaving(false);
    }
  };

  /* -------------------------------- render --------------------------------- */

  return (
    <>
      {/* Top bar */}
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-[28px] font-semibold leading-9 text-balance text-[#231F1E] md:text-[36px] md:leading-[44px]">
          My Profile
        </h1>
        <p className="font-body text-base leading-6 text-[#6E6561]">
          Manage your personal details and how you appear across SalonBook.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex w-full max-w-2xl flex-col gap-6 rounded-[16px] border border-[#EAE2D8] bg-white p-6 shadow-sm"
      >
        <div className="flex flex-col gap-1">
          <h2 className="font-heading text-[22px] font-semibold leading-[30px] text-[#231F1E]">
            Personal Information
          </h2>
          <p className="font-body text-sm leading-[21px] text-[#6E6561]">
            Update your name, contact phone number and profile photo.
          </p>
        </div>

        {/* Profile image */}
        <div className="flex flex-col gap-1.5">
          <span className={labelClass}>Profile Image</span>
          <div className="flex flex-col gap-4 rounded-[12px] border border-[#EAE2D8] bg-[#FAF7F2] p-4 sm:flex-row sm:items-center">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#EAE2D8] bg-[#F3ECE3]">
              {previewSrc && !previewFailed ? (
                // eslint-disable-next-line @next/next/no-img-element -- local data URL / external profile image URL
                <img
                  src={previewSrc}
                  alt="Profile preview"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                  onError={() => setPreviewFailed(true)}
                />
              ) : (
                <UserRound className="h-7 w-7 text-[#6E6561]" aria-hidden="true" />
              )}
            </div>

            <div className="flex min-w-0 flex-1 flex-col gap-2">
              {/* Segmented toggle tabs */}
              <div
                role="tablist"
                aria-label="Profile image method"
                className="inline-flex self-start rounded-full border border-[#EAE2D8] bg-white p-0.5"
              >
                <button
                  type="button"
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
                      <Loader2
                        className="h-4 w-4 shrink-0 animate-spin text-[#C8A26A]"
                        aria-hidden="true"
                      />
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
        </div>

        {/* Editable fields: name + phone */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="profile-name" className={labelClass}>
              Full Name
            </label>
            <div className="relative">
              <UserRound className={fieldIconClass} aria-hidden="true" />
              <input
                id="profile-name"
                name="name"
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

          <div className="flex flex-col gap-1.5">
            <label htmlFor="profile-phone" className={labelClass}>
              Phone Number <span className="font-normal text-[#6E6561]">(optional)</span>
            </label>
            <div className="relative">
              <Phone className={fieldIconClass} aria-hidden="true" />
              <input
                id="profile-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={(event) => {
                  setPhone(event.target.value);
                  clearError("phone");
                }}
                aria-invalid={Boolean(fieldErrors.phone)}
                placeholder="+1 (555) 123-4567"
                className={inputClass}
              />
            </div>
            {fieldErrors.phone ? (
              <p role="alert" className={errorClass}>
                {fieldErrors.phone}
              </p>
            ) : null}
          </div>
        </div>

        {/* Read-only email */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="profile-email" className={labelClass}>
            Email Address
          </label>
          <div className="relative">
            <Mail className={fieldIconClass} aria-hidden="true" />
            <input
              id="profile-email"
              type="email"
              value={user.email}
              readOnly
              disabled
              aria-describedby="profile-email-hint"
              className="w-full cursor-not-allowed rounded-[10px] border border-[#EAE2D8] bg-[#F3ECE3] pl-10 pr-4 py-2.5 font-body text-sm leading-[21px] text-[#6E6561]"
            />
          </div>
          <p id="profile-email-hint" className="font-body text-xs leading-4 text-[#6E6561]">
            Email can&apos;t be changed from your profile.
          </p>
        </div>

        {/* Read-only account note */}
        <div className="flex items-start gap-2 rounded-[12px] border border-[#EAE2D8] bg-[#FAF7F2] px-3.5 py-3">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#9D4E5A]" aria-hidden="true" />
          <p className="font-body text-xs leading-4 text-[#6E6561]">
            Your account role, email and account status are managed by SalonBook and can&apos;t be
            edited here.
          </p>
        </div>

        {/* Footer actions */}
        <div className="flex flex-col-reverse gap-3 border-t border-[#EAE2D8] pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-body text-xs leading-4 text-[#6E6561]">
            Changes are saved to your SalonBook account immediately.
          </p>
          <button
            type="submit"
            disabled={saving || uploading}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#9D4E5A] px-6 py-3 font-body text-[15px] font-semibold leading-5 tracking-[0.1px] text-white shadow-sm transition-colors duration-150 hover:bg-[#823B46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
            <span>{saving ? "Saving…" : "Save Changes"}</span>
          </button>
        </div>
      </form>

      <AuthToast toast={toast} onDismiss={dismissToast} />
    </>
  );
}

/** Customer Dashboard → My Profile: edit name, phone and profile image only. */
export default function ProfileView() {
  const user = useDashboardUser();
  return <ProfileEditor user={user} signInCallback="/dashboard/profile" />;
}
