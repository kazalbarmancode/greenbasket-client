"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

import {
  UserRound,
  Mail,
  Phone,
  Camera,
  Save,
  Loader2,
  ArrowLeft,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Pencil,
  X,
  CalendarDays,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const IMGBB_API_KEY = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

interface UserProfile {
  id: string;
  name: string;
  email: string;
  role?: string;
  phoneNumber?: string;
  image?: string;
  createdAt?: string;
}

export default function AdminProfilePage() {
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  const [profile, setProfile] = useState<UserProfile | null>(null);

  const [name, setName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");

  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewImage, setPreviewImage] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [isEditing, setIsEditing] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch admin profile
  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.replace(
        "/signIn?callbackURL=/dashboard/admin/profile"
      );
      return;
    }

    const sessionRole = (
      session.user as typeof session.user & { role?: string }
    ).role;

    if (sessionRole !== "admin") {
      router.replace("/dashboard");
      return;
    }

    let isMounted = true;

    const loadProfile = async () => {
      try {
        const response = await fetch(`${API_URL}/api/users/me`, {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load profile.");
        }

        if (!isMounted) return;

        const user: UserProfile = data.user;

        setProfile(user);
        setName(user.name || "");
        setPhoneNumber(user.phoneNumber || "");
        setPreviewImage(user.image || "");
      } catch (err) {
        if (!isMounted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong."
        );
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    void loadProfile();

    return () => {
      isMounted = false;
    };
  }, [isPending, session, router]);

  // Enter edit mode
  const handleEdit = () => {
    if (!profile) return;

    setName(profile.name || "");
    setPhoneNumber(profile.phoneNumber || "");
    setPreviewImage(profile.image || "");
    setSelectedImage(null);

    setError("");
    setSuccess("");

    setIsEditing(true);
  };

  // Cancel editing
  const handleCancel = () => {
    if (!profile) return;

    setName(profile.name || "");
    setPhoneNumber(profile.phoneNumber || "");
    setPreviewImage(profile.image || "");
    setSelectedImage(null);

    setError("");
    setSuccess("");

    setIsEditing(false);
  };

  // Select profile image
  const handleImageChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5MB.");
      return;
    }

    setSelectedImage(file);
    setPreviewImage(URL.createObjectURL(file));

    setError("");
    setSuccess("");
  };

  // Upload image to ImgBB
  const uploadImageToImgBB = async (
    file: File
  ): Promise<string> => {
    if (!IMGBB_API_KEY) {
      throw new Error("ImgBB API key is missing.");
    }

    const formData = new FormData();

    formData.append("image", file);

    const response = await fetch(
      `https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`,
      {
        method: "POST",
        body: formData,
      }
    );

    const data = await response.json();

    if (!response.ok || !data.success || !data.data?.url) {
      throw new Error(
        data.error?.message || "Image upload failed."
      );
    }

    return data.data.url;
  };

  // Save admin profile
  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (name.trim().length < 2) {
      setError("Name must contain at least 2 characters.");
      return;
    }

    setSaving(true);

    try {
      let imageUrl = profile?.image || "";

      if (selectedImage) {
        imageUrl = await uploadImageToImgBB(selectedImage);
      }

      const response = await fetch(`${API_URL}/api/users/me`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          name: name.trim(),
          phoneNumber: phoneNumber.trim(),
          image: imageUrl,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Profile update failed.");
      }

      const updatedUser: UserProfile = {
        ...profile!,
        ...data.user,
        image: data.user?.image || imageUrl,
        name: data.user?.name || name.trim(),
        phoneNumber:
          data.user?.phoneNumber ?? phoneNumber.trim(),
      };

      setProfile(updatedUser);
      setName(updatedUser.name);
      setPhoneNumber(updatedUser.phoneNumber || "");
      setPreviewImage(updatedUser.image || "");
      setSelectedImage(null);

      setIsEditing(false);
      setSuccess("Admin profile updated successfully!");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  };

  // Loading
  if (isPending || loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-violet-600" />
      </div>
    );
  }

  // Profile error
  if (!session || !profile) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 p-6">
        <AlertCircle className="h-10 w-10 text-red-500" />

        <p className="text-center text-gray-600">
          {error || "Unable to load your admin profile."}
        </p>

        <button
          onClick={() => router.back()}
          className="rounded-lg bg-violet-600 px-5 py-2 text-white hover:bg-violet-700"
        >
          Go Back
        </button>
      </div>
    );
  }

  const displayName = profile.name || "Administrator";

  const joinedDate = profile.createdAt
    ? new Date(profile.createdAt).toLocaleDateString("en-BD", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Not available";

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 p-4 md:p-6">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={() => router.back()}
            className="mb-3 flex items-center gap-2 text-sm text-gray-500 hover:text-violet-700"
          >
            <ArrowLeft size={16} />
            Back
          </button>

          <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">
            Admin Profile
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            View and manage your administrator account information.
          </p>
        </div>

        {!isEditing ? (
          <button
            type="button"
            onClick={handleEdit}
            className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700"
          >
            <Pencil size={17} />
            Edit Profile
          </button>
        ) : (
          <button
            type="button"
            onClick={handleCancel}
            disabled={saving}
            className="flex items-center gap-2 rounded-xl border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
          >
            <X size={17} />
            Cancel Editing
          </button>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Success */}
      {success && (
        <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <CheckCircle2 size={18} />
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="grid gap-6 lg:grid-cols-3">

          {/* Profile Photo */}
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="mb-5 font-semibold text-gray-900">
              Profile Photo
            </h2>

            <div className="flex flex-col items-center">
              <div className="relative h-32 w-32 overflow-hidden rounded-full border-4 border-violet-100 bg-violet-50">
                {previewImage ? (
                  <Image
                    src={previewImage}
                    alt="Admin profile photo"
                    fill
                    unoptimized
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <UserRound
                      size={55}
                      className="text-violet-600"
                    />
                  </div>
                )}
              </div>

              {isEditing && (
                <>
                  <label className="mt-5 flex cursor-pointer items-center gap-2 rounded-lg border border-violet-600 px-4 py-2 text-sm font-medium text-violet-700 transition hover:bg-violet-50">
                    <Camera size={17} />
                    Change Photo

                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>

                  <p className="mt-3 text-center text-xs text-gray-400">
                    JPG, PNG or WebP. Maximum 5MB.
                  </p>
                </>
              )}

              {!isEditing && (
                <>
                  <h3 className="mt-4 text-lg font-bold text-gray-900">
                    {displayName}
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    {profile.email}
                  </p>

                  <span className="mt-3 rounded-full bg-violet-100 px-4 py-1.5 text-xs font-semibold capitalize text-violet-700">
                    Administrator
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Profile Information */}
          <div className="space-y-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm lg:col-span-2">

            <h2 className="font-semibold text-gray-900">
              Personal Information
            </h2>

            {/* Name */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Full Name
              </label>

              {isEditing ? (
                <div className="relative">
                  <UserRound className="absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-gray-400" />

                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    required
                    minLength={2}
                    className="w-full rounded-lg border border-gray-300 py-3 pr-4 pl-11 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                  />
                </div>
              ) : (
                <div className="flex items-center gap-3 rounded-lg border border-gray-100 bg-gray-50 p-3">
                  <UserRound size={19} className="text-violet-600" />
                  <span className="text-sm font-medium text-gray-800">
                    {profile.name || "Not provided"}
                  </span>
                </div>
              )}
            </div>

            {/* Email */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Email Address
              </label>

              <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 p-3">
                <Mail size={19} className="text-violet-600" />
                <span className="break-all text-sm text-gray-700">
                  {profile.email}
                </span>
              </div>

              <p className="mt-1 text-xs text-gray-400">
                Email address cannot be changed here.
              </p>
            </div>

            {/* Phone */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Phone Number
              </label>

              {isEditing ? (
                <div className="relative">
                  <Phone className="absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-gray-400" />

                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="Enter your phone number"
                    className="w-full rounded-lg border border-gray-300 py-3 pr-4 pl-11 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                  />
                </div>
              ) : (
                <div className="flex items-center gap-3 rounded-lg border border-gray-100 bg-gray-50 p-3">
                  <Phone size={19} className="text-violet-600" />
                  <span className="text-sm font-medium text-gray-800">
                    {profile.phoneNumber || "Not provided"}
                  </span>
                </div>
              )}
            </div>

            {/* Role */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Account Role
              </label>

              <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 p-3">
                <ShieldCheck className="text-violet-600" size={20} />

                <span className="text-sm font-medium text-gray-700">
                  Administrator
                </span>
              </div>
            </div>

            {/* Account Created */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Member Since
              </label>

              <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 p-3">
                <CalendarDays className="text-violet-600" size={20} />

                <span className="text-sm font-medium text-gray-700">
                  {joinedDate}
                </span>
              </div>
            </div>

            {/* Save and Cancel */}
            {isEditing && (
              <div className="flex flex-col-reverse justify-end gap-3 border-t border-gray-100 pt-5 sm:flex-row">

                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={saving}
                  className="flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-6 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
                >
                  <X size={18} />
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save size={18} />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}