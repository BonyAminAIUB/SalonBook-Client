"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  ChevronDown,
  CirclePlus,
  ImageIcon,
  Info,
  Loader2,
} from "lucide-react";
import AuthToast, { type ToastMessage } from "@/components/auth/AuthToast";
import { ApiError } from "@/lib/api/http";
import {
  createAdminService,
  fetchAdminServiceById,
  updateAdminService,
  uploadServiceImage,
  type AdminServiceInput,
} from "@/lib/api/admin";
import { redirectIfAdminAuthError } from "@/lib/admin/auth-redirect";
import type { Service } from "@/lib/data/services";
import { useAdminResource } from "./useAdminResource";
import { AdminErrorState } from "./AdminStates";
import { AdminFormSkeleton } from "./AdminSkeletons";

/** The seven salon categories accepted by the backend. */
const CATEGORIES = [
  "Haircut & Styling",
  "Hair Coloring",
  "Hair Treatment",
  "Facial & Skincare",
  "Makeup",
  "Manicure & Pedicure",
  "Spa & Massage",
] as const;

type FieldErrors = {
  serviceName?: string;
  category?: string;
  description?: string;
  price?: string;
  duration?: string;
  image?: string;
  status?: string;
};

const labelClass =
  "font-body text-[13px] font-semibold leading-[18px] tracking-[0.2px] text-[#231F1E]";
const errorClass = "font-body text-xs leading-4 text-[#BA1A1A]";
const inputClass =
  "w-full rounded-[10px] border border-[#EAE2D8] bg-[#FAF7F2] px-3.5 py-2.5 font-body text-sm leading-[21px] text-[#231F1E] placeholder:text-[#6E6561] transition-colors duration-150 focus:border-[#9D4E5A] focus:outline-none focus:ring-1 focus:ring-[#9D4E5A] aria-[invalid=true]:border-[#BA1A1A]";
const selectClass = `${inputClass} appearance-none pr-10`;
const outlineButton =
  "inline-flex items-center justify-center gap-2 rounded-full border border-[#EAE2D8] bg-white px-5 py-2.5 font-body text-[13px] font-semibold leading-[18px] tracking-[0.2px] text-[#231F1E] transition-colors duration-150 hover:border-[#9D4E5A] hover:text-[#9D4E5A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2";
const primaryButton =
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#9D4E5A] px-6 py-3 font-body text-[15px] font-semibold leading-5 tracking-[0.1px] text-white shadow-sm transition-colors duration-150 hover:bg-[#823B46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

type FormStateProps = { initialService?: Service };

function FormFieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className={errorClass}>
      {message}
    </p>
  );
}

/**
 * Service create/edit form.
 * Image handling is upload-only through the server's ImgBB endpoint —
 * there is intentionally no image URL input.
 */
function AdminServiceForm({ initialService }: FormStateProps) {
  const router = useRouter();
  const isEdit = Boolean(initialService);
  const savedImage = initialService?.image ?? "";

  const [serviceName, setServiceName] = useState(initialService?.serviceName ?? "");
  const [category, setCategory] = useState(initialService?.category ?? "");
  const [description, setDescription] = useState(initialService?.description ?? "");
  const [price, setPrice] = useState(
    initialService ? String(initialService.price ?? "") : ""
  );
  const [duration, setDuration] = useState(
    initialService ? String(initialService.duration ?? "") : ""
  );
  const [status, setStatus] = useState<AdminServiceInput["status"]>(
    initialService?.status === "inactive" ? "inactive" : "active"
  );

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<ToastMessage>(null);
  const dismissToast = useCallback(() => setToast(null), []);

  /* ------------------------------ service image ----------------------------- */

  const [uploadedImage, setUploadedImage] = useState(savedImage);
  const [previewSrc, setPreviewSrc] = useState(savedImage);
  const [fileName, setFileName] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [previewFailed, setPreviewFailed] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
    if (file.size > MAX_IMAGE_BYTES) {
      const message = "Image is too large. Please choose a file under 5 MB.";
      setUploadError(message);
      setToast({ type: "error", message });
      event.target.value = "";
      return;
    }

    const previousImage = uploadedImage;
    setFileName(file.name);
    setPreviewFailed(false);
    setUploading(true);

    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("Could not read that file."));
        reader.readAsDataURL(file);
      });

      // Show the local preview immediately while the server upload runs.
      setPreviewSrc(dataUrl);

      const hostedUrl = await uploadServiceImage(dataUrl);
      setUploadedImage(hostedUrl);
      setUploadError(null);
      setFieldErrors((previous) => ({ ...previous, image: undefined }));
    } catch (error) {
      // Keep the previous image (if any) so the form state stays truthful.
      setPreviewSrc(previousImage);
      setFileName("");
      const message =
        error instanceof ApiError
          ? error.message
          : "We couldn't upload the service image. Please try again.";
      setUploadError(message);
      setToast({ type: "error", message });
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  /* -------------------------------- submit --------------------------------- */

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;

    const trimmedName = serviceName.trim();
    const trimmedDescription = description.trim();
    const trimmedPrice = price.trim();
    const trimmedDuration = duration.trim();
    const errors: FieldErrors = {};

    if (!trimmedName) errors.serviceName = "Service name is required";
    else if (trimmedName.length > 160) errors.serviceName = "Service name is too long";

    if (!category) errors.category = "Category is required";
    else if (!CATEGORIES.includes(category as (typeof CATEGORIES)[number])) {
      errors.category = "Choose a valid category";
    }

    if (!trimmedDescription) errors.description = "Description is required";
    else if (trimmedDescription.length > 600) {
      errors.description = "Description is too long (max 600 characters)";
    }

    const parsedPrice = Number(trimmedPrice);
    if (!trimmedPrice || !Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      errors.price = "Price must be greater than 0";
    }

    const parsedDuration = Number(trimmedDuration);
    if (!trimmedDuration || !Number.isFinite(parsedDuration) || parsedDuration <= 0) {
      errors.duration = "Duration must be greater than 0 minutes";
    }

    if (uploading) {
      setToast({ type: "info", message: "Please wait for the image upload to finish." });
      return;
    }
    if (!uploadedImage) {
      errors.image =
        uploadError || "Upload a service image before saving.";
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setToast({
        type: "error",
        message: "Please fix the highlighted fields and try again.",
      });
      return;
    }

    const payload: AdminServiceInput = {
      serviceName: trimmedName,
      category,
      description: trimmedDescription,
      price: parsedPrice,
      duration: parsedDuration,
      image: uploadedImage,
      status,
    };

    setSaving(true);
    try {
      if (initialService) {
        await updateAdminService(initialService.id, payload);
        router.push("/admin/services?updated=1");
      } else {
        await createAdminService(payload);
        router.push("/admin/services?created=1");
      }
    } catch (error) {
      if (redirectIfAdminAuthError(error, router)) return;

      if (error instanceof ApiError) {
        if (error.errors) {
          setFieldErrors({
            ...(error.errors.serviceName ? { serviceName: error.errors.serviceName } : {}),
            ...(error.errors.category ? { category: error.errors.category } : {}),
            ...(error.errors.description
              ? { description: error.errors.description }
              : {}),
            ...(error.errors.price ? { price: error.errors.price } : {}),
            ...(error.errors.duration ? { duration: error.errors.duration } : {}),
            ...(error.errors.image ? { image: error.errors.image } : {}),
            ...(error.errors.status ? { status: error.errors.status } : {}),
          });
        }
        setToast({
          type: "error",
          message: error.message || "We couldn't save the service. Please try again.",
        });
      } else {
        setToast({
          type: "error",
          message: "Something went wrong while saving the service. Please try again.",
        });
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      {/* Top bar */}
      <div className="flex flex-col gap-3">
        <Link
          href="/admin/services"
          className="inline-flex items-center gap-1 self-start font-body text-[13px] font-semibold leading-[18px] tracking-[0.2px] text-[#6E6561] transition-colors duration-150 hover:text-[#9D4E5A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Services</span>
        </Link>
        <div className="flex flex-col gap-1">
          <h1 className="font-heading text-[28px] font-semibold leading-9 text-balance text-[#231F1E] md:text-[36px] md:leading-[44px]">
            {isEdit ? "Update Service" : "Add Service"}
          </h1>
          <p className="font-body text-base leading-6 text-[#6E6561]">
            {isEdit
              ? "Edit the service details shown to customers across SalonBook."
              : "Create a new salon service for customers to browse and book."}
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex w-full max-w-3xl flex-col gap-6 rounded-[16px] border border-[#EAE2D8] bg-white p-6 shadow-sm"
      >
        <div className="flex flex-col gap-1">
          <h2 className="font-heading text-[22px] font-semibold leading-[30px] text-[#231F1E]">
            Service Information
          </h2>
          <p className="font-body text-sm leading-[21px] text-[#6E6561]">
            All fields are required. Price and duration must be greater than zero.
          </p>
        </div>

        {/* Name + category */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="service-name" className={labelClass}>
              Service Name
            </label>
            <input
              id="service-name"
              name="serviceName"
              type="text"
              autoComplete="off"
              value={serviceName}
              onChange={(event) => {
                setServiceName(event.target.value);
                clearError("serviceName");
              }}
              aria-invalid={Boolean(fieldErrors.serviceName)}
              aria-describedby={fieldErrors.serviceName ? "service-name-error" : undefined}
              placeholder="e.g. Signature Haircut & Blowout"
              className={inputClass}
              maxLength={160}
            />
            <FormFieldError id="service-name-error" message={fieldErrors.serviceName} />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="service-category" className={labelClass}>
              Category
            </label>
            <div className="relative">
              <select
                id="service-category"
                name="category"
                value={category}
                onChange={(event) => {
                  setCategory(event.target.value);
                  clearError("category");
                }}
                aria-invalid={Boolean(fieldErrors.category)}
                aria-describedby={
                  fieldErrors.category ? "service-category-error" : undefined
                }
                className={selectClass}
              >
                <option value="">Select a category</option>
                {CATEGORIES.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E6561]"
                aria-hidden="true"
              />
            </div>
            <FormFieldError id="service-category-error" message={fieldErrors.category} />
          </div>
        </div>

        {/* Description */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="service-description" className={labelClass}>
              Description
            </label>
            <span className="font-body text-xs leading-4 text-[#6E6561] tabular-nums">
              {description.length}/600
            </span>
          </div>
          <textarea
            id="service-description"
            name="description"
            rows={4}
            value={description}
            onChange={(event) => {
              setDescription(event.target.value);
              clearError("description");
            }}
            aria-invalid={Boolean(fieldErrors.description)}
            aria-describedby={
              fieldErrors.description ? "service-description-error" : undefined
            }
            placeholder="Describe what the service includes and what customers can expect."
            className={`${inputClass} resize-y`}
            maxLength={600}
          />
          <FormFieldError id="service-description-error" message={fieldErrors.description} />
        </div>

        {/* Price + duration */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="service-price" className={labelClass}>
              Price (USD)
            </label>
            <div className="relative">
              <span
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-body text-sm leading-[21px] text-[#6E6561]"
                aria-hidden="true"
              >
                $
              </span>
              <input
                id="service-price"
                name="price"
                type="number"
                inputMode="decimal"
                min="0.01"
                step="0.01"
                value={price}
                onChange={(event) => {
                  setPrice(event.target.value);
                  clearError("price");
                }}
                aria-invalid={Boolean(fieldErrors.price)}
                aria-describedby={fieldErrors.price ? "service-price-error" : undefined}
                placeholder="65"
                className={`${inputClass} pl-7 tabular-nums`}
              />
            </div>
            <FormFieldError id="service-price-error" message={fieldErrors.price} />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="service-duration" className={labelClass}>
              Duration (minutes)
            </label>
            <input
              id="service-duration"
              name="duration"
              type="number"
              inputMode="numeric"
              min="1"
              step="1"
              value={duration}
              onChange={(event) => {
                setDuration(event.target.value);
                clearError("duration");
              }}
              aria-invalid={Boolean(fieldErrors.duration)}
              aria-describedby={
                fieldErrors.duration ? "service-duration-error" : undefined
              }
              placeholder="45"
              className={`${inputClass} tabular-nums`}
            />
            <FormFieldError id="service-duration-error" message={fieldErrors.duration} />
          </div>
        </div>

        {/* Service image upload (server ImgBB endpoint only — no URL input) */}
        <div className="flex flex-col gap-1.5">
          <span className={labelClass}>Service Image</span>
          <div className="flex flex-col gap-4 rounded-[12px] border border-[#EAE2D8] bg-[#FAF7F2] p-4 sm:flex-row sm:items-center">
            <div className="relative flex h-28 w-full max-w-[180px] shrink-0 items-center justify-center overflow-hidden rounded-[12px] border border-[#EAE2D8] bg-white sm:h-24 sm:w-32">
              {previewSrc && !previewFailed ? (
                // eslint-disable-next-line @next/next/no-img-element -- local preview / external ImgBB or legacy Stitch URL
                <img
                  src={previewSrc}
                  alt="Service image preview"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                  onError={() => setPreviewFailed(true)}
                />
              ) : (
                <ImageIcon className="h-8 w-8 text-[#C8A26A]" aria-hidden="true" />
              )}
              {uploading ? (
                <span className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-[#231F1E]/55 font-body text-[11px] font-semibold text-white">
                  <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                  Uploading…
                </span>
              ) : null}
            </div>

            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <label
                  htmlFor="service-image-input"
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[10px] border border-dashed border-[#EAE2D8] bg-white px-3.5 py-2 font-body text-[12px] font-semibold leading-4 tracking-[0.4px] text-[#231F1E] transition-colors duration-150 hover:border-[#9D4E5A] hover:text-[#9D4E5A] focus-within:ring-2 focus-within:ring-[#9D4E5A] ${
                    uploading ? "pointer-events-none opacity-70" : ""
                  }`}
                >
                  {uploading ? (
                    <Loader2
                      className="h-4 w-4 shrink-0 animate-spin text-[#C8A26A]"
                      aria-hidden="true"
                    />
                  ) : (
                    <Camera className="h-4 w-4 shrink-0 text-[#C8A26A]" aria-hidden="true" />
                  )}
                  <span>
                    {uploading
                      ? "Uploading…"
                      : uploadedImage
                        ? "Replace Image"
                        : "Upload Image"}
                  </span>
                </label>
                <input
                  ref={fileInputRef}
                  id="service-image-input"
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  disabled={uploading}
                  onChange={handleFileChange}
                />
                {fileName && !uploading ? (
                  <span className="max-w-[180px] truncate font-body text-xs leading-4 text-[#6E6561]">
                    {fileName}
                  </span>
                ) : null}
              </div>
              <p className="font-body text-xs leading-4 text-[#6E6561]">
                PNG, JPG, WEBP or GIF up to 5 MB. The image is uploaded securely through the
                SalonBook server — no image URL required.
              </p>
              {uploadError || fieldErrors.image ? (
                <p role="alert" className={errorClass}>
                  {fieldErrors.image || uploadError}
                </p>
              ) : null}
            </div>
          </div>
        </div>

        {/* Status */}
        <div className="flex flex-col gap-1.5">
          <span id="service-status-label" className={labelClass}>
            Status
          </span>
          <div
            role="group"
            aria-labelledby="service-status-label"
            className="inline-flex self-start rounded-full border border-[#EAE2D8] bg-[#FAF7F2] p-0.5"
          >
            {(
              [
                { value: "active", label: "Active" },
                { value: "inactive", label: "Inactive" },
              ] as const
            ).map((option) => {
              const selected = status === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    setStatus(option.value);
                    clearError("status");
                  }}
                  className={`rounded-full px-4 py-1.5 font-body text-[12px] font-semibold leading-4 tracking-[0.4px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4E5A] focus-visible:ring-offset-2 ${
                    selected
                      ? "bg-[#9D4E5A] text-white shadow-sm"
                      : "text-[#6E6561] hover:text-[#231F1E]"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
          <p className="flex items-start gap-1.5 font-body text-xs leading-4 text-[#6E6561]">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9D4E5A]" aria-hidden="true" />
            <span>
              {status === "active"
                ? "Active services are visible in the public catalog and can be booked."
                : "Inactive services stay in the catalog but are hidden from customers."}
            </span>
          </p>
          <FormFieldError message={fieldErrors.status} id="service-status-error" />
        </div>

        {/* Footer actions */}
        <div className="flex flex-col-reverse gap-3 border-t border-[#EAE2D8] pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-body text-xs leading-4 text-[#6E6561]">
            {isEdit
              ? "Changes become visible to customers right away."
              : "The service will be added to the SalonBook catalog immediately."}
          </p>
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center">
            <Link href="/admin/services" className={outlineButton}>
              Cancel
            </Link>
            <button
              type="submit"
              disabled={saving || uploading}
              className={primaryButton}
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : isEdit ? (
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              ) : (
                <CirclePlus className="h-4 w-4" aria-hidden="true" />
              )}
              <span>
                {saving
                  ? "Saving…"
                  : isEdit
                    ? "Update Service"
                    : "Create Service"}
              </span>
            </button>
          </div>
        </div>
      </form>

      <AuthToast toast={toast} onDismiss={dismissToast} />
    </>
  );
}

function AdminServiceEditLoader({ serviceId }: { serviceId: string }) {
  const fetcher = useCallback(
    (options: { signal?: AbortSignal }) => fetchAdminServiceById(serviceId, options),
    [serviceId]
  );
  const { data, loading, error, requiresSignIn, requiresAdmin, refresh } =
    useAdminResource(fetcher);

  if (loading) return <AdminFormSkeleton />;

  if (error) {
    return (
      <AdminErrorState
        title="We couldn't load this service"
        message={error}
        onRetry={refresh}
        requiresSignIn={requiresSignIn}
        requiresAdmin={requiresAdmin}
        signInCallback={`/admin/services/${encodeURIComponent(serviceId)}/edit`}
        secondaryHref="/admin/services"
        secondaryLabel="Back to Services"
      />
    );
  }

  if (!data) {
    return (
      <AdminErrorState
        title="Service not found"
        message="This service may have been removed. Return to Manage Services to pick another."
        onRetry={refresh}
        secondaryHref="/admin/services"
        secondaryLabel="Back to Services"
      />
    );
  }

  return <AdminServiceForm key={data.id} initialService={data} />;
}

/** Add Service (no id) or Update Service (edit loader) screen. */
export default function AdminServiceFormView({ serviceId }: { serviceId?: string }) {
  if (serviceId) return <AdminServiceEditLoader serviceId={serviceId} />;
  return <AdminServiceForm />;
}
