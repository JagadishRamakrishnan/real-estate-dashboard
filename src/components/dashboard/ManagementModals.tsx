"use client";

import { useState, type FormEvent } from "react";
import { ImagePlus, Trash2, X } from "lucide-react";
import {
  getErrorMessage,
  type Agent,
  type AgentInput,
  type HeroContent,
  type HeroContentInput,
  type HeroPage,
  type Project,
  type ProjectInput,
  type ManagedProperty,
  type PropertyFormInput,
  type PropertyStatus,
  type PropertyType,
} from "@/lib/api";
import {
  ErrorNotice,
  Field,
  fieldClass,
  Modal,
  ModalActions,
} from "./shared";

export function ProjectModal({
  project,
  onClose,
  onSave,
}: {
  project: Project | null;
  onClose: () => void;
  onSave: (input: ProjectInput) => Promise<void>;
}) {
  const [name, setName] = useState(project?.name ?? "");
  const [place, setPlace] = useState(project?.place ?? "");
  const [status, setStatus] = useState(project?.status ?? "");
  const [type, setType] = useState(project?.type ?? "");
  const [image, setImage] = useState(project?.image ?? "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      await onSave({
        name: name.trim(),
        place: place.trim(),
        status: status.trim(),
        type: type.trim(),
        image: image.trim(),
      });
      onClose();
    } catch (saveError) {
      setError(getErrorMessage(saveError, "Could not save this project."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal title={project ? "Edit project" : "Add a project"} onClose={onClose}>
      <form onSubmit={submit} className="grid gap-4">
        <Field label="Project name">
          <input
            required
            minLength={2}
            maxLength={120}
            value={name}
            onChange={(event) => setName(event.target.value)}
            className={fieldClass}
          />
        </Field>
        <Field label="Location">
          <input
            required
            minLength={2}
            maxLength={180}
            value={place}
            onChange={(event) => setPlace(event.target.value)}
            className={fieldClass}
          />
        </Field>
        <Field label="Project type">
          <input
            required
            minLength={2}
            maxLength={100}
            value={type}
            onChange={(event) => setType(event.target.value)}
            placeholder="e.g. Garden residences"
            className={fieldClass}
          />
        </Field>
        <Field label="Project status">
          <input
            required
            minLength={2}
            maxLength={80}
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            placeholder="e.g. Now selling"
            className={fieldClass}
          />
        </Field>
        <Field label="Image URL">
          <input
            type="url"
            required
            maxLength={2048}
            value={image}
            onChange={(event) => setImage(event.target.value)}
            placeholder="https://example.com/project.jpg"
            className={fieldClass}
          />
        </Field>
        {error && <ErrorNotice>{error}</ErrorNotice>}
        <ModalActions
          onClose={onClose}
          saving={saving}
          label={project ? "Save changes" : "Create project"}
        />
      </form>
    </Modal>
  );
}

const heroPages: { value: HeroPage; label: string }[] = [
  { value: "HOME", label: "Homepage" },
  { value: "ABOUT", label: "About" },
  { value: "CONTACT", label: "Contact" },
  { value: "PROJECTS", label: "Projects" },
  { value: "PROPERTIES", label: "Properties" },
  { value: "SERVICES", label: "Services" },
];

export function HeroContentModal({
  hero,
  heroes,
  nextHomePosition,
  onClose,
  onSave,
}: {
  hero: HeroContent | null;
  heroes: HeroContent[];
  nextHomePosition: number;
  onClose: () => void;
  onSave: (input: HeroContentInput, image?: File) => Promise<void>;
}) {
  const [page, setPage] = useState<HeroPage>(hero?.page ?? "HOME");
  const [position, setPosition] = useState(
    hero?.position ?? nextHomePosition,
  );
  const [eyebrow, setEyebrow] = useState(hero?.eyebrow ?? "");
  const [searchTitle, setSearchTitle] = useState(hero?.searchTitle ?? "");
  const [title, setTitle] = useState(hero?.title ?? "");
  const [description, setDescription] = useState(hero?.description ?? "");
  const [imageUrl, setImageUrl] = useState(hero?.imageUrl ?? "");
  const [imageFile, setImageFile] = useState<File>();
  const [card1Title, setCard1Title] = useState(hero?.card1Title ?? "");
  const [card1ImageUrl, setCard1ImageUrl] = useState(
    hero?.card1ImageUrl ?? "",
  );
  const [card2Title, setCard2Title] = useState(hero?.card2Title ?? "");
  const [card2ImageUrl, setCard2ImageUrl] = useState(
    hero?.card2ImageUrl ?? "",
  );
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const availablePages = hero
    ? [hero.page]
    : heroPages
        .filter(
          ({ value }) =>
            value === "HOME" || !heroes.some((existing) => existing.page === value),
        )
        .map(({ value }) => value);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!imageFile && !imageUrl.trim()) {
      setError("Provide an image URL or choose an image to upload.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      await onSave(
        {
          page,
          position: page === "HOME" ? Number(position) : 0,
          eyebrow: eyebrow.trim() || null,
          searchTitle: page === "HOME" ? searchTitle.trim() || null : null,
          title: title.trim(),
          description: description.trim(),
          ...(imageFile ? {} : { imageUrl: imageUrl.trim() }),
          card1Title: card1Title.trim() || null,
          card1ImageUrl: card1ImageUrl.trim() || null,
          card2Title: card2Title.trim() || null,
          card2ImageUrl: card2ImageUrl.trim() || null,
        },
        imageFile,
      );
      onClose();
    } catch (saveError) {
      setError(getErrorMessage(saveError, "Could not save hero content."));
    } finally {
      setSaving(false);
    }
  }

  function chooseImage(file: File | undefined) {
    if (file && !["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Choose a JPEG, PNG, or WebP image.");
      return;
    }
    setImageFile(file);
    setError("");
  }

  return (
    <Modal
      title={hero ? "Edit hero content" : "Add hero content"}
      onClose={onClose}
      wide
    >
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <Field label="Page">
          {hero ? (
            <input
              value={heroPages.find((item) => item.value === hero.page)?.label ?? hero.page}
              disabled
              className={fieldClass}
            />
          ) : (
            <select
              value={page}
              onChange={(event) => setPage(event.target.value as HeroPage)}
              className={fieldClass}
            >
              {availablePages.map((value) => (
                <option key={value} value={value}>
                  {heroPages.find((item) => item.value === value)?.label ?? value}
                </option>
              ))}
            </select>
          )}
        </Field>
        {page === "HOME" ? (
          <Field label="Slide order">
            <input
              type="number"
              min={0}
              max={999}
              required
              value={position}
              onChange={(event) => setPosition(Number(event.target.value))}
              className={fieldClass}
            />
          </Field>
        ) : (
          <Field label="Slide order">
            <input value="1" disabled className={fieldClass} />
          </Field>
        )}
        <Field label="Eyebrow" optional wide>
          <input
            maxLength={80}
            value={eyebrow}
            onChange={(event) => setEyebrow(event.target.value)}
            className={fieldClass}
          />
        </Field>
        <Field label={`Title (${title.length}/120)`} wide>
          <input
            required
            minLength={2}
            maxLength={120}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className={fieldClass}
          />
        </Field>
        {page === "HOME" && (
          <Field label="Search card title" optional wide>
            <input
              maxLength={80}
              value={searchTitle}
              onChange={(event) => setSearchTitle(event.target.value)}
              className={fieldClass}
            />
          </Field>
        )}
        <Field label={`Description (${description.length}/500)`} wide>
          <textarea
            required
            minLength={2}
            maxLength={500}
            rows={3}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            className={fieldClass}
          />
        </Field>
        <Field label="Hero background image URL" optional wide>
          <input
            type="url"
            maxLength={2048}
            value={imageUrl}
            onChange={(event) => setImageUrl(event.target.value)}
            placeholder="https://example.com/hero.jpg (or upload below)"
            className={fieldClass}
          />
        </Field>
        <Field label="Upload hero image" optional wide>
          <label className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-full border border-[#e5e4dc] px-4 py-2.5 text-xs text-[#596158] transition hover:bg-[#f8f8f4]">
            <ImagePlus size={15} />
            {imageFile ? "Choose a different image" : "Choose image"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={(event) => {
                chooseImage(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
          </label>
          {imageFile && (
            <span className="ml-3 text-xs text-[#777a74]">{imageFile.name}</span>
          )}
          <span className="mt-1 block text-[10px] text-[#92958e]">
            JPEG, PNG, or WebP. Uploading requires Cloudinary to be configured.
          </span>
        </Field>
        {page !== "HOME" && (
          <>
            <Field label="Floating card 1 title" optional>
              <input
                maxLength={80}
                value={card1Title}
                onChange={(event) => setCard1Title(event.target.value)}
                className={fieldClass}
              />
            </Field>
            <Field label="Floating card 1 image URL" optional>
              <input
                type="url"
                maxLength={2048}
                value={card1ImageUrl}
                onChange={(event) => setCard1ImageUrl(event.target.value)}
                className={fieldClass}
              />
            </Field>
            <Field label="Floating card 2 title" optional>
              <input
                maxLength={80}
                value={card2Title}
                onChange={(event) => setCard2Title(event.target.value)}
                className={fieldClass}
              />
            </Field>
            <Field label="Floating card 2 image URL" optional>
              <input
                type="url"
                maxLength={2048}
                value={card2ImageUrl}
                onChange={(event) => setCard2ImageUrl(event.target.value)}
                className={fieldClass}
              />
            </Field>
          </>
        )}
        {error && (
          <div className="sm:col-span-2">
            <ErrorNotice>{error}</ErrorNotice>
          </div>
        )}
        <div className="sm:col-span-2">
          <ModalActions
            onClose={onClose}
            saving={saving}
            label={hero ? "Save changes" : "Create hero"}
          />
        </div>
      </form>
    </Modal>
  );
}

export function AgentModal({
  agent,
  onClose,
  onSave,
}: {
  agent: Agent | null;
  onClose: () => void;
  onSave: (input: AgentInput) => Promise<void>;
}) {
  const [name, setName] = useState(agent?.name ?? "");
  const [email, setEmail] = useState(agent?.email ?? "");
  const [phone, setPhone] = useState(agent?.phone ?? "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      await onSave({
        name: name.trim(),
        email: email.trim(),
        ...(phone.trim() ? { phone: phone.trim() } : {}),
        ...(!agent ? { password } : {}),
      });
      onClose();
    } catch (saveError) {
      setError(getErrorMessage(saveError, "Could not save this agent."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal title={agent ? "Edit agent" : "Add a new agent"} onClose={onClose}>
      <form onSubmit={submit} className="grid gap-4">
        <Field label="Full name">
          <input
            required
            minLength={2}
            maxLength={120}
            value={name}
            onChange={(event) => setName(event.target.value)}
            className={fieldClass}
          />
        </Field>
        <Field label="Email address">
          <input
            type="email"
            required
            maxLength={320}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={fieldClass}
          />
        </Field>
        <Field label="Phone number" optional>
          <input
            type="tel"
            maxLength={32}
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            className={fieldClass}
          />
        </Field>
        {!agent && (
          <Field label="Temporary password">
            <input
              type="password"
              required
              minLength={12}
              maxLength={72}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className={fieldClass}
            />
            <span className="mt-1.5 block text-[10px] text-[#92958e]">
              Use at least 12 characters. Share this password securely.
            </span>
          </Field>
        )}
        {error && <ErrorNotice>{error}</ErrorNotice>}
        <ModalActions onClose={onClose} saving={saving} label={agent ? "Save changes" : "Create agent"} />
      </form>
    </Modal>
  );
}

export function PropertyModal({
  property,
  canUpdateStatus,
  onClose,
  onSave,
  onDeleteImage,
}: {
  property: ManagedProperty | null;
  canUpdateStatus: boolean;
  onClose: () => void;
  onSave: (input: PropertyFormInput, images: File[]) => Promise<void>;
  onDeleteImage: (propertyId: string, imageId: string) => Promise<void>;
}) {
  const [title, setTitle] = useState(property?.title ?? "");
  const [description, setDescription] = useState(property?.description ?? "");
  const [propertyType, setPropertyType] = useState<PropertyType>(
    property?.propertyType ?? "APARTMENT",
  );
  const [city, setCity] = useState(property?.city ?? "");
  const [locality, setLocality] = useState(property?.locality ?? "");
  const [bedrooms, setBedrooms] = useState(property?.bedrooms ?? 2);
  const [bathrooms, setBathrooms] = useState(
    property?.bathrooms?.toString() ?? "",
  );
  const [area, setArea] = useState(property ? Number(property.area) : 1000);
  const [price, setPrice] = useState(property?.price ?? "");
  const [currency, setCurrency] = useState(property?.currency ?? "INR");
  const [areaUnit, setAreaUnit] = useState(property?.areaUnit ?? "sq.ft.");
  const [areaDescription, setAreaDescription] = useState(
    property?.areaDescription ?? "",
  );
  const [features, setFeatures] = useState(
    property?.features.join("\n") ?? "",
  );
  const [label, setLabel] = useState(property?.label ?? "");
  const [status, setStatus] = useState<PropertyStatus>(
    property?.status ?? "DRAFT",
  );
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imageError, setImageError] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingImageId, setDeletingImageId] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      await onSave({
        title: title.trim(),
        description: description.trim(),
        propertyType,
        city: city.trim(),
        locality: locality.trim(),
        bedrooms: propertyType === "LAND" ? 0 : Number(bedrooms),
        bathrooms:
          propertyType === "LAND" || bathrooms === ""
            ? null
            : Number(bathrooms),
        area: Number(area),
        price: price.trim() ? Number(price) : null,
        currency: currency.trim().toUpperCase(),
        areaUnit: areaUnit.trim(),
        areaDescription: areaDescription.trim() || null,
        features: features
          .split(/\r?\n/)
          .map((feature) => feature.trim())
          .filter(Boolean),
        label: label.trim() || null,
        ...(property && canUpdateStatus ? { status } : {}),
      }, imageFiles);
      onClose();
    } catch (saveError) {
      setError(getErrorMessage(saveError, "Could not save this listing."));
    } finally {
      setSaving(false);
    }
  }

  function addImages(files: FileList | null) {
    if (!files?.length) return;

    const selected = Array.from(files);
    setImageError("");

    if (imageFiles.length + selected.length > 5) {
      setImageError("Select up to 5 images per upload.");
      return;
    }

    if ((property?.images.length ?? 0) + imageFiles.length + selected.length > 20) {
      setImageError("A property can have at most 20 images.");
      return;
    }

    if (selected.some((file) => !["image/jpeg", "image/png", "image/webp"].includes(file.type))) {
      setImageError("Choose JPEG, PNG, or WebP images.");
      return;
    }

    setImageFiles((current) => [...current, ...selected]);
  }

  async function removeImage(imageId: string) {
    if (!property) return;

    setDeletingImageId(imageId);
    setError("");
    try {
      await onDeleteImage(property.id, imageId);
    } catch (deleteError) {
      setError(getErrorMessage(deleteError, "Could not delete this image."));
    } finally {
      setDeletingImageId(null);
    }
  }

  return (
    <Modal
      title={property ? "Edit listing" : "Create a listing"}
      onClose={onClose}
      wide
    >
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <Field label="Property title" wide>
          <input
            required
            minLength={4}
            maxLength={180}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className={fieldClass}
          />
        </Field>
        <Field label="Property type">
          <select
            value={propertyType}
            onChange={(event) => {
              const nextType = event.target.value as PropertyType;
              if (nextType === "LAND") {
                setBedrooms(0);
                setBathrooms("");
              } else if (propertyType === "LAND") {
                setBedrooms(1);
              }
              setPropertyType(nextType);
            }}
            className={fieldClass}
          >
            <option value="VILLA">Villa</option>
            <option value="APARTMENT">Apartment</option>
            <option value="HOUSE">House</option>
            <option value="COMMERCIAL">Commercial</option>
            <option value="LAND">Land</option>
          </select>
        </Field>
        <Field label="City">
          <input
            required
            minLength={2}
            maxLength={100}
            value={city}
            onChange={(event) => setCity(event.target.value)}
            className={fieldClass}
          />
        </Field>
        <Field label="Locality">
          <input
            required
            minLength={2}
            maxLength={140}
            value={locality}
            onChange={(event) => setLocality(event.target.value)}
            className={fieldClass}
          />
        </Field>
        <Field label="Price" optional>
          <input
            type="number"
            min={0}
            step="any"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            className={fieldClass}
          />
        </Field>
        <Field label="Currency">
          <input
            required
            minLength={3}
            maxLength={3}
            value={currency}
            onChange={(event) => setCurrency(event.target.value.toUpperCase())}
            className={fieldClass}
          />
        </Field>
        {propertyType !== "LAND" && (
          <>
            <Field label="Bedrooms">
              <input
                type="number"
                min={0}
                max={50}
                required
                value={bedrooms}
                onChange={(event) => setBedrooms(Number(event.target.value))}
                className={fieldClass}
              />
            </Field>
            <Field label="Bathrooms" optional>
              <input
                type="number"
                min={0}
                max={50}
                value={bathrooms}
                onChange={(event) => setBathrooms(event.target.value)}
                className={fieldClass}
              />
            </Field>
          </>
        )}
        <Field label="Area">
          <input
            type="number"
            min={1}
            required
            value={area}
            onChange={(event) => setArea(Number(event.target.value))}
            className={fieldClass}
          />
        </Field>
        <Field label="Area unit">
          <input
            required
            maxLength={20}
            value={areaUnit}
            onChange={(event) => setAreaUnit(event.target.value)}
            className={fieldClass}
          />
        </Field>
        <Field label="Area description" optional>
          <input
            maxLength={120}
            value={areaDescription}
            onChange={(event) => setAreaDescription(event.target.value)}
            placeholder="e.g. 40 x 60 ft plot"
            className={fieldClass}
          />
        </Field>
        <Field label="Listing label" optional>
          <input
            maxLength={80}
            value={label}
            onChange={(event) => setLabel(event.target.value)}
            placeholder="e.g. Premium"
            className={fieldClass}
          />
        </Field>
        <Field label="Features" optional wide>
          <textarea
            rows={3}
            value={features}
            onChange={(event) => setFeatures(event.target.value)}
            placeholder={"Enter one feature per line"}
            className={fieldClass}
          />
        </Field>
        <Field label="Description" wide>
          <textarea
            required
            minLength={20}
            maxLength={10000}
            rows={4}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            className={fieldClass}
          />
        </Field>
        {property && canUpdateStatus && (
          <Field label="Listing status">
            <select
              value={status}
              onChange={(event) =>
                setStatus(event.target.value as PropertyStatus)
              }
              className={fieldClass}
            >
              {(["DRAFT", "PUBLISHED", "SOLD", "RENTED"] as const).map(
                (nextStatus) => (
                  <option key={nextStatus} value={nextStatus}>
                    {nextStatus.toLowerCase()}
                  </option>
                ),
              )}
            </select>
          </Field>
        )}
        <section className="grid gap-3 sm:col-span-2">
          <div>
            <h3 className="text-xs font-medium text-[#596158]">Property images</h3>
            <p className="mt-1 text-[10px] text-[#92958e]">
              JPEG, PNG, or WebP. Up to 5 images per upload and 20 per listing.
            </p>
          </div>
          {property?.images.length ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {property.images.map((image) => (
                <div
                  key={image.id}
                  className="relative overflow-hidden rounded-xl border border-[#e9e8e1]"
                >
                  <img
                    src={image.url}
                    alt={image.altText ?? property.title}
                    className="h-24 w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => void removeImage(image.id)}
                    disabled={deletingImageId === image.id}
                    aria-label={`Delete image from ${property.title}`}
                    className="absolute right-1.5 top-1.5 grid size-7 place-items-center rounded-full bg-white/90 text-[#9b4e45] disabled:opacity-50"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="rounded-xl bg-[#f7f7f3] px-4 py-3 text-xs text-[#8b8e86]">
              No images uploaded yet.
            </p>
          )}
          {imageFiles.length > 0 && (
            <ul className="grid gap-2">
              {imageFiles.map((file, index) => (
                <li
                  key={`${file.name}-${file.lastModified}`}
                  className="flex items-center justify-between rounded-lg bg-[#f7f7f3] px-3 py-2 text-xs text-[#596158]"
                >
                  <span className="truncate">{file.name}</span>
                  <button
                    type="button"
                    aria-label={`Remove ${file.name}`}
                    onClick={() =>
                      setImageFiles((current) =>
                        current.filter((_, fileIndex) => fileIndex !== index),
                      )
                    }
                    className="ml-3 shrink-0 rounded-full p-1 text-[#8b8e86] hover:bg-[#ecece5]"
                  >
                    <X size={14} />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <label className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-full border border-[#e5e4dc] px-4 py-2.5 text-xs text-[#596158] transition hover:bg-[#f8f8f4]">
            <ImagePlus size={15} />
            Choose images
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="sr-only"
              onChange={(event) => {
                addImages(event.target.files);
                event.target.value = "";
              }}
            />
          </label>
          {imageError && <ErrorNotice>{imageError}</ErrorNotice>}
        </section>
        {error && (
          <div className="sm:col-span-2">
            <ErrorNotice>{error}</ErrorNotice>
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2">
          {!property && (
            <p className="text-[10px] text-[#8d9189]">
              New listings start as drafts. An administrator can publish them.
            </p>
          )}
          <ModalActions
            onClose={onClose}
            saving={saving}
            label={property ? "Save changes" : "Create listing"}
          />
        </div>
      </form>
    </Modal>
  );
}

