import { z } from "zod";
import { cleanNumber, cleanPhone } from "@/lib/bangla";
import { DISTRICTS, MAX_AUCTION_HOURS, MIN_START_PRICE } from "@/lib/constants";
import { youtubeId, youtubeLink } from "@/lib/youtube";

// The same rules run in the browser (React Hook Form) and again in the server action

const phone = z
  .string()
  .transform(cleanPhone)
  .pipe(z.string().regex(/^01[3-9]\d{8}$/, "Write an 11 digit number like 01712345678"));

const optionalPhone = z
  .string()
  .transform(cleanPhone)
  .pipe(z.union([z.literal(""), z.string().regex(/^01[3-9]\d{8}$/, "Write an 11 digit number like 01712345678")]));

const money = (message: string, min = 0) =>
  z
    .string()
    .transform(cleanNumber)
    .pipe(z.string().min(1, message).regex(/^\d+(\.\d{1,2})?$/, "Use numbers only, like 1500"))
    .refine((value) => Number(value) >= min, message);

const whole = (message: string, min: number, max: number) =>
  z
    .string()
    .transform(cleanNumber)
    .pipe(z.string().min(1, message).regex(/^\d+$/, "Use a whole number"))
    .refine((value) => Number(value) >= min && Number(value) <= max, message);

const text = (message: string, max: number, min = 1) =>
  z.string().trim().min(min, message).max(max, `Keep it under ${max} characters`);

const district = z.enum(DISTRICTS as [string, ...string[]], { message: "Choose a district" });

/** Any YouTube link or the embed code. Saved as one normal link, or empty for no video. */
const video = z
  .string()
  .trim()
  .refine((value) => !value || !!youtubeId(value), "This is not a YouTube link. Copy it from the Share button under the video.")
  .transform((value) => {
    const id = youtubeId(value);
    return id ? youtubeLink(id) : "";
  });

export const gallerySchema = z.object({ video_url: video });

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Write your full email address")),
  password: z.string().min(1, "Write your password"),
});

export const registerSchema = z
  .object({
    name: text("Write your name", 60, 2),
    email: z.string().trim().toLowerCase().pipe(z.email("Write your full email address")),
    phone,
    password: z.string().min(6, "Use at least 6 characters"),
    confirm: z.string(),
  })
  .refine((form) => form.password === form.confirm, { path: ["confirm"], message: "The two passwords are not the same" });

export const profileSchema = z.object({ name: text("Write your name", 60, 2), phone: optionalPhone });

export const phoneSchema = z.object({ phone });

export const passwordSchema = z
  .object({
    old_password: z.string().min(1, "Write your current password"),
    new_password: z.string().min(6, "Use at least 6 characters"),
    confirm: z.string(),
  })
  .refine((form) => form.new_password === form.confirm, {
    path: ["confirm"],
    message: "The two passwords are not the same",
  });

export const requestSchema = z.object({
  pet_id: z.uuid(),
  type: z.enum(["purchase", "adoption"]),
  message: text("Write at least 10 characters so the owner can decide", 1000, 10),
});

export const petSchema = z
  .object({
    listing_type: z.enum(["sale", "adoption"]),
    species_id: z.uuid("Choose what kind of pet it is"),
    title: text("Give the listing a title of at least 5 characters", 80, 5),
    breed: text("Write the breed. For a local breed write Deshi.", 60),
    gender: z.enum(["male", "female", "unknown"]),
    birth_date: z
      .string()
      .min(1, "Choose the birth date. A close guess is fine.")
      .refine((value) => new Date(value) <= new Date(), "The birth date can not be in the future"),
    vaccinated: z.enum(["yes", "no"], { message: "Choose yes or no" }),
    is_rescue: z.boolean().optional(),
    district,
    area: text("Write the area, like Mirpur 10", 80),
    price: z.string().transform(cleanNumber),
    video_url: video,
  })
  .superRefine((form, ctx) => {
    if (form.listing_type !== "sale") return;
    if (!/^\d+(\.\d{1,2})?$/.test(form.price) || Number(form.price) <= 0) {
      ctx.addIssue({ code: "custom", path: ["price"], message: "Write the price in taka, like 15000" });
    }
  });

export const petUpdateSchema = z.object({
  title: text("Give the listing a title of at least 5 characters", 80, 5),
  breed: text("Write the breed", 60),
  district,
  area: text("Write the area, like Mirpur 10", 80),
  vaccinated: z.enum(["yes", "no"]),
  price: z.string().transform(cleanNumber),
});

export const productSchema = z.object({
  name: text("Write the product name", 100, 3),
  category: z.string().min(1, "Choose a category"),
  for_species: z.string(),
  description: z.string().trim().max(1000, "Keep it under 1000 characters"),
  price: money("Write the price in taka", 1),
  stock: whole("Write how many you have", 0, 100000),
  video_url: video,
});

export const productUpdateSchema = productSchema.omit({ category: true, for_species: true, video_url: true });

export const bidSchema = z.object({ amount: whole("Write your bid in taka", 1, 100000000) });

export const auctionSchema = z.object({
  pet_id: z.uuid("Choose a pet"),
  start_price: whole("The lowest starting price is ৳50,000", MIN_START_PRICE, 100000000),
  duration_hours: whole("Choose how long it runs", 1, MAX_AUCTION_HOURS),
});

export const bookingSchema = z.object({
  vet_id: z.uuid(),
  species_id: z.uuid("Choose what kind of pet it is"),
  pet_name: text("Write your pet's name", 60),
  problem_note: text("Write at least 10 characters about the problem", 500, 10),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a day"),
  start_time: z.string().regex(/^\d{2}:\d{2}$/, "Choose a time"),
  mode: z.enum(["online", "chamber"], { message: "Choose online or chamber" }),
});

export const reviewSchema = z.object({
  order_id: z.uuid().optional(),
  consultation_id: z.uuid().optional(),
  rating: z.number({ message: "Choose a rating" }).int().min(1, "Choose a rating").max(5),
  comment: z.string().trim().max(500, "Keep it under 500 characters"),
});

export const sellerApplySchema = z.object({
  shop_name: text("Write the name buyers will see", 80, 2),
  seller_type: z.enum(["individual", "shop"]),
});

const modes = z.array(z.enum(["online", "chamber"])).min(1, "Choose at least one");

export const vetApplySchema = z.object({
  registration_no: text("Write your BVC registration number", 40, 3),
  specialisation: text("Write what you treat, like Small animals", 80, 3),
  district,
  upazila: text("Write the upazila or thana", 60),
  chamber_address: text("Write the chamber address", 160, 5),
  fee: money("Write the fee. Write 0 if it is free."),
  modes,
});

export const vetProfileSchema = z
  .object({
    specialisation: text("Write what you treat", 80, 3),
    chamber_address: text("Write the chamber address", 160, 5),
    fee: money("Write the fee. Write 0 if it is free."),
    work_start: z.string().regex(/^\d{2}:\d{2}$/, "Choose a time"),
    work_end: z.string().regex(/^\d{2}:\d{2}$/, "Choose a time"),
    slot_minutes: whole("Choose the length of a visit", 10, 120),
    modes,
  })
  .refine((form) => form.work_start < form.work_end, {
    path: ["work_end"],
    message: "The closing time must be after the opening time",
  });

export const speciesSchema = z.object({
  name: text("Write the name", 40, 2),
  category: text("Choose a group", 40),
  min_age_weeks: whole("Write the lowest age in weeks", 0, 520),
  vaccination_required: z.boolean(),
  is_allowed: z.boolean(),
});
