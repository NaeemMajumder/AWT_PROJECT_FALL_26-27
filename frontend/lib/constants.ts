// These rules are fixed in the backend (src/common/constants). Keep both sides the same.
export const MIN_START_PRICE = 50000;
export const MIN_BID_STEP = 5000;
export const MAX_AUCTION_HOURS = 48;
export const MAX_BID_EDITS = 3;
export const PET_PAY_HOURS = 24;
export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;
export const MAX_PHOTOS = 6;

// Tests by Baymard found 15 to 30 items at once works best on phones. 24 fills rows of 2, 3 and 4.
export const PAGE_SIZE = 24;

export const DISTRICTS = [
  "Bagerhat", "Bandarban", "Barguna", "Barishal", "Bhola", "Bogura", "Brahmanbaria", "Chandpur",
  "Chapainawabganj", "Chattogram", "Chuadanga", "Cox's Bazar", "Cumilla", "Dhaka", "Dinajpur", "Faridpur",
  "Feni", "Gaibandha", "Gazipur", "Gopalganj", "Habiganj", "Jamalpur", "Jashore", "Jhalokati",
  "Jhenaidah", "Joypurhat", "Khagrachhari", "Khulna", "Kishoreganj", "Kurigram", "Kushtia", "Lakshmipur",
  "Lalmonirhat", "Madaripur", "Magura", "Manikganj", "Meherpur", "Moulvibazar", "Munshiganj", "Mymensingh",
  "Naogaon", "Narail", "Narayanganj", "Narsingdi", "Natore", "Netrokona", "Nilphamari", "Noakhali",
  "Pabna", "Panchagarh", "Patuakhali", "Pirojpur", "Rajbari", "Rajshahi", "Rangamati", "Rangpur",
  "Satkhira", "Shariatpur", "Sherpur", "Sirajganj", "Sunamganj", "Sylhet", "Tangail", "Thakurgaon",
];

export const PRODUCT_CATEGORIES = [
  { value: "food", label: "Food" },
  { value: "care", label: "Care and grooming" },
  { value: "accessories", label: "Accessories" },
  { value: "toys", label: "Toys" },
  { value: "medicine", label: "Medicine" },
];

export function categoryLabel(value: string) {
  const known = PRODUCT_CATEGORIES.find((item) => item.value === value.toLowerCase());
  return known ? known.label : value.charAt(0).toUpperCase() + value.slice(1);
}
