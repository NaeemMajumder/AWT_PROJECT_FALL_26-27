// Fills the site with demo pets, products, auctions, vets and orders.
// It uses the normal API, the same way a person would, so every rule of the backend is followed.
//
// 1. In backend:  pnpm seeder:refresh:dev   (clears the tables and adds the basic accounts)
// 2. In backend:  pnpm start:dev
// 3. In frontend: pnpm demo:data

import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const API = (process.env.API_URL || "http://localhost:5000").replace(/\/$/, "");
const PHOTOS = path.join(path.dirname(fileURLToPath(import.meta.url)), "demo-photos");
const PASSWORD = "123456";

// More photos of the same animal or product. They come from Unsplash while the script runs,
// so this part needs internet. Without it the listings keep the photos of the demo-photos folder.
const UNSPLASH = process.env.UNSPLASH_URL || "https://images.unsplash.com";
const whole = (id) => `${UNSPLASH}/photo-${id}?w=1200&q=75&fm=jpg`;
/** A close-up, cut from the big original. x and y say where, from 0 to 1. */
const near = (id, x, y, zoom) => `${UNSPLASH}/photo-${id}?w=900&h=900&q=80&fm=jpg&fit=crop&crop=focalpoint&fp-x=${x}&fp-y=${y}&fp-z=${zoom}`;

const MORE = {
  "beagle-puppy": ["1774440865389-194cf5acba8c", "1774440865384-f26022125340", "1774440865482-81a8c9b92e76", "1752387632374-eb81132c53c0"].map(whole),
  "golden-baby": ["1760615303598-d9d2252be741", "1760615303284-64a42fac2e98", "1760615303386-d025db9d6ae2"].map(whole),
  "lab-puppy": [near("1586671267731-da2cf3ceeb80", 0.55, 0.31, 2)],
  "maine-coon": [near("1573865526739-10659fec78a5", 0.42, 0.39, 2.2), near("1573865526739-10659fec78a5", 0.55, 0.82, 1.8)],
  maltipoo: [near("1534361960057-19889db9621e", 0.65, 0.44, 2.2)],
  "rabbit-grey": [near("1609151354448-c4a53450c6e9", 0.53, 0.36, 2.2)],
  harness: [near("1773086727839-8d9180b510fc", 0.43, 0.52, 2.6), near("1773086727839-8d9180b510fc", 0.62, 0.9, 2.4)],
  "red-collar": [near("1667716705760-233650f8f3fe", 0.4, 0.35, 2.4)],
  "felt-cave": [near("1763931770943-74ba1f5dcc6e", 0.74, 0.45, 2)],
  "cat-tree": [near("1636543459628-12fbfb7478c6", 0.42, 0.8, 1.7), near("1636543459628-12fbfb7478c6", 0.6, 0.42, 2.2)],
  aquarium: [near("1579967327980-2a4117da0e4a", 0.55, 0.62, 2)],
  "knitted-bed": [near("1787295145697-00a724d91aa1", 0.41, 0.73, 2.2)],
};
// Used instead of the photo in the folder, because it is another dog
const INSTEAD = {
  "corgi-red": ["1785941762860-84435847c67e", "1785941762809-f09c4c2ffd6a", "1785941845292-833f1776b472"].map(whole),
};
// Their owners allow them on other sites
const VIDEOS = {
  "corgi-red": "https://www.youtube.com/watch?v=Nu-PIxtjhO0",
  harness: "https://www.youtube.com/watch?v=zyf2A8NrWAE",
  aquarium: "https://www.youtube.com/watch?v=H_-rKDVL3uY",
};

class Offline extends Error {}

async function call(method, url, { token, body, form } = {}) {
  const response = await fetch(API + url, {
    method,
    headers: {
      ...(token && { Authorization: `Bearer ${token}` }),
      ...(body && { "Content-Type": "application/json" }),
    },
    body: form ?? (body && JSON.stringify(body)),
  }).catch(() => {
    throw new Offline(`Nothing answers at ${API}. Start the backend first (pnpm start:dev in the backend folder) and wait for "successfully started".`);
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(`${method} ${url} answered ${response.status}: ${JSON.stringify(data?.message)}`);
  return data;
}

const login = async (email) => (await call("POST", "/auth/login", { body: { email, password: PASSWORD } })).access_token;

async function join(name, email, phone) {
  await call("POST", "/auth/register", { body: { name, email, phone, password: PASSWORD } });
  return login(email);
}

let missing = 0;

async function load(source) {
  if (!source.startsWith("http")) return readFile(path.join(PHOTOS, source)).catch(() => null);
  const response = await fetch(source, { signal: AbortSignal.timeout(30000) }).catch(() => null);
  if (response?.ok && response.headers.get("content-type") === "image/jpeg") return response.arrayBuffer();
  missing++;
  return null;
}

/** The main photo first: name.jpg, name-2.jpg, name-3.jpg from the folder, then the ones from the internet */
async function photosOf(folder, name) {
  if (INSTEAD[name]) {
    const others = await Promise.all(INSTEAD[name].map(load));
    if (others.every(Boolean)) return others;
  }
  const own = ["", "-2", "-3", "-4"].map((number) => `${folder}/${name}${number}.jpg`);
  return (await Promise.all([...own, ...(MORE[name] ?? [])].map(load))).filter(Boolean);
}

function formOf(fields, key, photos = []) {
  const form = new FormData();
  for (const [name, value] of Object.entries(fields)) if (value !== undefined) form.append(name, String(value));
  photos.forEach((bytes, index) => form.append(index ? "gallery" : key, new Blob([bytes], { type: "image/jpeg" }), "photo.jpg"));
  return form;
}

const day = (daysFromNow) => new Date(Date.now() + daysFromNow * 86400000 + 6 * 3600000).toISOString().slice(0, 10);
const born = (months) => day(-Math.round(months * 30.44 + 9));

async function main() {
  const admin = await login("admin@petbazaar.com").catch((error) => {
    if (error instanceof Offline) throw error;
    throw new Error("The basic accounts are missing. Run `pnpm seeder:refresh:dev` in the backend folder first.");
  });
  const users = await call("GET", "/admin/users", { token: admin });
  if (users.some((user) => user.email === "tanvir@gmail.com")) {
    throw new Error("The demo data is already here. Run `pnpm seeder:refresh:dev` in the backend folder to start again.");
  }

  const [rahim, karim, sabbir, nusrat, hasan, mitu] = await Promise.all(
    ["rahim@gmail.com", "karim@gmail.com", "sabbir@gmail.com", "nusrat@gmail.com", "hasan.vet@gmail.com", "mitu.vet@gmail.com"].map(login),
  );

  // More people
  const tanvir = await join("Tanvir Alam", "tanvir@gmail.com", "01811111111");
  const farhana = await join("Farhana Yasmin", "farhana@gmail.com", "01822222222");
  const imran = await join("Imran Kabir", "imran@gmail.com", "01833333333");
  const sadia = await join("Sadia Rahman", "sadia@gmail.com", "01844444444");
  const lamia = await join("Dr. Lamia Sultana", "lamia.vet@gmail.com", "01855555555");
  const arif = await join("Dr. Arif Chowdhury", "arif.vet@gmail.com", "01866666666");
  const rokeya = await join("Dr. Rokeya Khatun", "rokeya.vet@gmail.com", "01877777777");
  const jahid = await join("Jahid Hasan", "jahid@gmail.com", "01888888888");

  // Sellers. Farhana and Jahid stay waiting so the admin has something to check.
  for (const [token, shop, type] of [
    [tanvir, "Port City Kennel", "shop"],
    [farhana, "Farhana's Cattery", "individual"],
  ]) {
    await call("POST", "/sellers/apply", { token, form: formOf({ shop_name: shop, seller_type: type }) });
  }
  const sellers = await call("GET", "/admin/sellers?status=pending", { token: admin });
  const kennel = sellers.find((seller) => seller.shop_name === "Port City Kennel");
  await call("PATCH", `/admin/sellers/${kennel.id}/review`, { token: admin, body: { status: "approved" } });

  // Vets
  const vetForms = [
    [lamia, { registration_no: "BVC-30415", specialisation: "Cats and dogs, skin problems", district: "Chattogram", upazila: "Panchlaish", chamber_address: "Pet Care Point, O R Nizam Road, Panchlaish", fee: 600, modes: ["online", "chamber"] }],
    [arif, { registration_no: "BVC-18820", specialisation: "Surgery and bone injuries", district: "Dhaka", upazila: "Dhanmondi", chamber_address: "House 7, Road 9A, Dhanmondi", fee: 800, modes: ["chamber"] }],
    [rokeya, { registration_no: "BVC-27766", specialisation: "Birds, rabbits and small pets", district: "Sylhet", upazila: "Sylhet Sadar", chamber_address: "Amberkhana Point, Sylhet", fee: 450, modes: ["online"] }],
  ];
  for (const [token, body] of vetForms) await call("POST", "/vets/apply", { token, body });
  const waitingVets = await call("GET", "/admin/vets?status=pending", { token: admin });
  for (const vet of waitingVets.filter((item) => item.registration_no !== "BVC-27766")) {
    await call("PATCH", `/admin/vets/${vet.id}/review`, { token: admin, body: { status: "approved" } });
  }

  // The basic listings have no photos, so they make room for the new ones
  for (const token of [rahim, karim, sabbir, nusrat]) {
    for (const pet of await call("GET", "/pets/my", { token })) if (pet.status === "available") await call("DELETE", `/pets/${pet.id}`, { token });
  }
  for (const token of [sabbir, nusrat]) {
    for (const product of await call("GET", "/products/my", { token })) await call("PATCH", `/products/${product.id}`, { token, body: { is_active: false } });
  }

  // Pets. The last one in this list is shown first on the site.
  const species = Object.fromEntries((await call("GET", "/species")).map((item) => [item.name, item.id]));
  // owner, kind, photo, title, breed, gender, months old, price (0 is adoption), district, area, rescued
  const pets = [
    [tanvir, "Dog", "cockapoo", "Black Cockapoo, calm with children", "Cockapoo", "male", 14, 38000, "Chattogram", "Khulshi"],
    [sabbir, "Goat", "goat-pair", "Two goat kids, sold together", "Black Bengal cross", "unknown", 5, 14000, "Kushtia", "Kumarkhali"],
    [nusrat, "Dog", "golden", "Golden Retriever, trained", "Golden Retriever", "male", 26, 55000, "Rajshahi", "Padma Abashik"],
    [sabbir, "Bird", "brahma-hen", "Light Brahma hen, laying", "Brahma", "female", 11, 2500, "Gazipur", "Joydebpur"],
    [rahim, "Dog", "pug-senior", "Gentle older dog, sleeps all day", "Pug mix", "female", 96, 0, "Dhaka", "Mohammadpur"],
    [nusrat, "Dog", "aussie", "Australian Shepherd, loves water", "Australian Shepherd", "male", 20, 65000, "Khulna", "Sonadanga"],
    [tanvir, "Cow", "calf-black", "Friesian calf, eats well", "Holstein Friesian", "male", 4, 48000, "Sirajganj", "Shahjadpur"],
    [karim, "Cat", "black-cat-basket", "Black cat, needs a quiet home", "Deshi", "female", 24, 0, "Dhaka", "Badda"],
    [sabbir, "Cat", "burmese", "Burmese cross, 1 year", "Burmese cross", "female", 13, 15000, "Dhaka", "Banani"],
    [nusrat, "Fish", "betta", "Red and blue betta", "Halfmoon Betta", "male", 6, 900, "Dhaka", "Katabon"],
    [tanvir, "Dog", "corgi-tri", "Tricolour Corgi, 9 months", "Pembroke Corgi", "female", 9, 78000, "Chattogram", "Nasirabad"],
    [sabbir, "Cat", "tabby", "Brown tabby, 1 year", "Domestic Shorthair", "male", 12, 8000, "Cumilla", "Kandirpar"],
    [karim, "Rabbit", "rabbit-brown", "Brown lop rabbit, lets you hold him", "Holland Lop", "male", 14, 0, "Dhaka", "Rampura"],
    [nusrat, "Cat", "lynx-point", "Lynx point Siamese, blue eyes", "Siamese", "female", 10, 25000, "Sylhet", "Zindabazar"],
    [tanvir, "Cow", "cow-jersey", "Jersey heifer, very gentle", "Jersey", "female", 15, 92000, "Pabna", "Ishwardi"],
    [tanvir, "Dog", "pug", "Pug puppy, 5 months", "Pug", "male", 5, 45000, "Sylhet", "Uposhohor"],
    [sabbir, "Goat", "goat-white", "White goat kid, 4 months", "Jamunapari cross", "female", 4, 8500, "Jhenaidah", "Kaliganj"],
    [sabbir, "Cat", "silver-tabby", "Silver tabby kitten", "British Shorthair cross", "male", 4, 18000, "Dhaka", "Uttara"],
    [rahim, "Dog", "terrier-tan", "Faye, rescued from Tejgaon", "Terrier mix", "female", 18, 0, "Dhaka", "Tejgaon", true],
    [nusrat, "Bird", "budgies", "Three budgies, one family", "Budgerigar", "unknown", 8, 1800, "Dhaka", "Mirpur 1"],
    [nusrat, "Dog", "bernedoodle", "Bernedoodle, 1 year", "Bernedoodle", "male", 12, 72000, "Dhaka", "Gulshan"],
    [rahim, "Cat", "tabby-green", "Green eyed tabby from Hatirjheel", "Deshi", "female", 16, 0, "Dhaka", "Hatirjheel", true],
    [sabbir, "Rabbit", "rabbit-lop", "Brown and white lop rabbit", "English Lop", "female", 7, 2200, "Narayanganj", "Chashara"],
    [tanvir, "Dog", "corgi-red", "Red Corgi, vaccinated and trained", "Pembroke Corgi", "male", 15, 85000, "Dhaka", "Bashundhara"],
    [karim, "Cat", "ginger", "Ginger and white cat, 2 years", "Deshi", "male", 25, 0, "Chattogram", "Agrabad"],
    [tanvir, "Cow", "calf-white", "White calf, 5 months", "Charolais cross", "female", 5, 56000, "Bogura", "Sherpur Road"],
    [sabbir, "Cat", "white-cat", "White cat with blue eyes", "Turkish Angora cross", "female", 8, 12000, "Dhaka", "Mirpur 2"],
    [nusrat, "Fish", "goldfish", "Orange fantail goldfish", "Fantail", "unknown", 5, 450, "Dhaka", "Katabon"],
    [karim, "Dog", "maltipoo", "Coco loves to run", "Maltipoo", "male", 22, 0, "Dhaka", "Banasree"],
    [sabbir, "Goat", "goat-brown", "Brown goat kid with small horns", "Black Bengal", "male", 6, 9500, "Chuadanga", "Alamdanga"],
    [karim, "Cat", "basket-kitten", "Rescued kitten, black and white", "Deshi", "female", 3, 0, "Dhaka", "Lalmatia", true],
    [nusrat, "Dog", "beagle", "Happy Beagle, 2 years", "Beagle", "male", 24, 42000, "Dhaka", "Dhanmondi"],
    [nusrat, "Dog", "spaniel", "Ruby Cavalier Spaniel", "Cavalier King Charles", "male", 16, 60000, "Dhaka", "Baridhara"],
    [nusrat, "Bird", "budgie", "Green budgie who whistles", "Budgerigar", "male", 9, 700, "Dhaka", "Mohakhali"],
    [sabbir, "Rabbit", "rabbit-grey", "Grey rabbit, house trained", "Netherland Dwarf cross", "male", 10, 2800, "Dhaka", "Uttara"],
    [rahim, "Cat", "tuxedo", "Calm cat for a small flat", "Deshi", "male", 34, 0, "Dhaka", "Shyamoli"],
    [tanvir, "Dog", "pomsky", "Pomsky puppy, thick coat", "Pomsky", "male", 6, 95000, "Chattogram", "Halishahar"],
    [sabbir, "Rabbit", "rabbit-white", "White rabbit, 4 months", "New Zealand White", "female", 4, 1200, "Dhaka", "Khilgaon"],
    [nusrat, "Dog", "beagle-puppy", "Beagle puppy, 4 months", "Beagle", "male", 4, 35000, "Dhaka", "Dhanmondi"],
    [sabbir, "Dog", "lab-puppy", "Yellow Labrador puppy", "Labrador Retriever", "male", 3, 32000, "Dhaka", "Mirpur 10"],
    [sabbir, "Cat", "maine-coon", "Ginger Maine Coon, 11 months", "Maine Coon", "male", 11, 65000, "Dhaka", "Gulshan"],
    [tanvir, "Dog", "golden-baby", "Golden Retriever puppy, 3 months", "Golden Retriever", "male", 3, 52000, "Chattogram", "Khulshi"],
    [tanvir, "Dog", "golden-puppy", "Golden Retriever puppy, 7 months", "Golden Retriever", "female", 7, 58000, "Chattogram", "GEC"],
    [sabbir, "Dog", "lab-cross", "Labrador cross, 8 months", "Labrador cross", "male", 8, 22000, "Dhaka", "Mirpur 10"],
  ];
  const listed = {};
  for (const [token, kind, file, title, breed, gender, months, price, district, area, rescue] of pets) {
    const photos = await photosOf("pets", file);
    if (!photos.length) continue; // Only happens without internet
    const form = formOf(
      { species_id: species[kind], title, breed, gender, birth_date: born(months), vaccinated: !["Fish", "Bird"].includes(kind), listing_type: price ? "sale" : "adoption", is_rescue: rescue || undefined, district, area, price, video_url: VIDEOS[file] },
      "photo",
      photos,
    );
    const pet = await call("POST", "/pets", { token, form });
    await call("PATCH", `/pets/${pet.id}/review`, { token: admin, body: { status: "available" } });
    listed[file] = pet;
  }
  // Two that wait for the admin, one of them without a photo
  await call("POST", "/pets", {
    token: imran,
    form: formOf({ species_id: species.Rabbit, title: "Two white rabbits, brother and sister", breed: "New Zealand White", gender: "unknown", birth_date: born(7), vaccinated: false, listing_type: "adoption", district: "Dhaka", area: "Khilgaon", price: 0 }),
  });
  await call("POST", "/pets", {
    token: rahim,
    form: formOf({ species_id: species.Cat, title: "Playful white kitten", breed: "Deshi", gender: "male", birth_date: born(4), vaccinated: true, listing_type: "adoption", district: "Dhaka", area: "Mohammadpur", price: 0 }, "photo", await photosOf("pets", "white-cat-young")),
  });

  // Products, shown newest first too
  // seller, name, category, for which pet, price, stock, photo, description
  const products = [
    [tanvir, "Carrier bag for small dogs and cats", "accessories", "", 4200, 3, "carrier-bag", "Holds up to 5 kg. Both ends have mesh so air goes through, and a clip inside keeps the pet from jumping out."],
    [nusrat, "Vitamin drops, 30 ml", "medicine", "Bird", 280, 40, "vitamin-drops", "For budgies and other small birds. Mix into the drinking water as the leaflet says."],
    [sabbir, "Cotton bandana with collar band", "accessories", "Dog", 250, 28, "bandana", "Soft striped cotton, fits necks from 25 to 35 cm. Wash by hand."],
    [tanvir, "Planted glass aquarium, 45 litres", "accessories", "Fish", 8900, 2, "aquarium", "60 cm long, with the light and the filter pipe you see in the photo. Fish are not included."],
    [nusrat, "Round bird cage, brass colour", "accessories", "Bird", 2100, 5, "bird-cage", "45 cm across, for one or two small birds. The tray slides out for cleaning. A nest ball and two cups come with it."],
    [sabbir, "Pompom teaser for cats", "toys", "Cat", 180, 50, "pompom", "A soft ball on an elastic string. Do not leave the cat alone with it."],
    [tanvir, "Trimming scissors, curved tip", "care", "Dog", 850, 11, "trimming-scissors", "Stainless steel, 17 cm. The rounded tip is safer around eyes and paws."],
    [nusrat, "Knitted bed, 60 by 45 cm", "accessories", "Cat", 1950, 6, "knitted-bed", "Hand knitted from thick cotton rope. Can go in the machine at 30 degrees."],
    [sabbir, "Feather wand with string", "toys", "Cat", 220, 36, "feather-wand", "40 cm stick with real feathers. The feathers can be changed."],
    [tanvir, "Carrier backpack, up to 7 kg", "accessories", "", 2650, 8, "carrier-backpack", "You wear it on the front or the back. Mesh on three sides and a clip for the collar."],
    [nusrat, "Coat oil with omega 3, 100 ml", "care", "Dog", 690, 17, "coat-oil", "A few drops on the food, once a day. Ask a vet first if your dog takes medicine."],
    [sabbir, "Elephant toy with squeaker", "toys", "Dog", 380, 30, "elephant", "Knitted cotton, 25 cm. For small and medium dogs."],
    [nusrat, "Cat tower, 90 cm", "accessories", "Cat", 3200, 4, "cat-tower", "One tall sisal post with a soft seat on top. The base is 45 by 45 cm so it does not fall over."],
    [tanvir, "Ear cleaning drops, 100 ml", "medicine", "", 420, 25, "ear-drops", "For dogs and cats over 12 weeks. If the ear smells or bleeds, see a vet before you use it."],
    [sabbir, "Bone biscuits, 400 g", "food", "Dog", 340, 45, "bone-biscuits", "Three tastes: chicken, beef and milk. Not more than four a day for a small dog."],
    [nusrat, "Steel comb and scissors set", "care", "", 560, 21, "comb-set", "The comb has wide and narrow teeth. Works for long and short hair."],
    [tanvir, "Red harness, lead and small bag", "accessories", "Dog", 1450, 13, "harness", "Medium, for chests from 45 to 60 cm. The lead has a part that stretches, so pulling hurts less."],
    [nusrat, "Cat tree with house", "accessories", "Cat", 4800, 3, "cat-tree", "70 cm high, with a hiding place below and a seat above. You put it together in 10 minutes."],
    [sabbir, "Spiky rubber ball", "toys", "Dog", 160, 60, "spiky-ball", "7 cm, bounces and floats. The soft spikes clean the teeth a little."],
    [nusrat, "Felt cave for cats", "accessories", "Cat", 2800, 5, "felt-cave", "Made from wool, 45 cm across. Warm in winter and it keeps its shape."],
    [tanvir, "Red leather collar, brass buckle", "accessories", "Dog", 650, 14, "red-collar", "Real leather, fits necks from 35 to 45 cm. The name tag is not included."],
    [sabbir, "Dry food for small dogs, 1.5 kg", "food", "Dog", 890, 24, "small-bites", "Small round pieces that are easy to chew. Chicken and rice."],
    [nusrat, "Scratching post, 60 cm", "accessories", "Cat", 1250, 12, "scratching-post", "Sisal rope on a heavy base. Put it beside the sofa your cat likes to scratch."],
    [nusrat, "Cat food, tuna and rice, 1 kg", "food", "Cat", 680, 26, "cat-food-fish", "Dry food for cats over 1 year. A grown cat eats about 60 g a day."],
    [tanvir, "Dog food with vegetables, 3 kg", "food", "Dog", 1650, 22, "dog-food-mix", "Chicken, carrot and peas. For dogs over 1 year, 10 to 25 kg."],
    [sabbir, "Cat bowl with drawings, 300 ml", "accessories", "Cat", 390, 0, "cat-bowl", "Heavy ceramic, so it does not slide. The food in the photo is not included."],
    [nusrat, "Puppy food, chicken and rice, 3 kg", "food", "Dog", 1950, 22, "puppy-food", "Dry food for puppies from 2 to 12 months. The amount for each weight is on the back."],
    [tanvir, "Lamb dog food, no wheat, 2 kg", "food", "Dog", 1480, 18, "dog-food-lamb", "Soft pieces for dogs with a sensitive stomach. Lamb and potato."],
  ];
  const shop = {};
  for (const [token, name, category, for_species, price, stock, file, description] of products) {
    const form = formOf({ name, category, for_species: for_species || undefined, price, stock, description, video_url: VIDEOS[file] }, "image", await photosOf("products", file));
    shop[file] = await call("POST", "/products", { token, form });
  }

  // Auctions: two live ones with bids, one that starts tomorrow, one waiting for the admin
  const auction = async (token, pet, start_price, duration_hours, start_time) => {
    const made = await call("POST", "/auctions", { token, body: { pet_id: listed[pet].id, start_price, duration_hours } });
    if (start_time !== null) await call("PATCH", `/auctions/${made.id}/review`, { token: admin, body: { decision: "approved", ...(start_time && { start_time }) } });
    return made.id;
  };
  const pomsky = await auction(tanvir, "pomsky", 90000, 30);
  const spaniel = await auction(nusrat, "spaniel", 55000, 6);
  await auction(tanvir, "corgi-tri", 70000, 24, new Date(Date.now() + 20 * 3600000).toISOString());
  await auction(nusrat, "aussie", 60000, 24, null);

  // Requests
  const ask = (token, pet, type, message) => call("POST", "/pet-requests", { token, body: { pet_id: listed[pet].id, type, message } });
  await ask(rahim, "basket-kitten", "adoption", "We have a quiet flat in Dhanmondi and a cat already. My mother is home all day.");
  await ask(sadia, "basket-kitten", "adoption", "I lost my cat last year and I am ready again. I can pick her up on Friday.");
  await ask(imran, "lab-cross", "purchase", "We have a house with a roof garden in Mirpur. Can I see him this week?");
  await ask(sadia, "lab-cross", "purchase", "First dog for my family. I read about training already. Is he good with children?");

  // Paid orders and reviews
  const buy = async (token, items, method, rating, comment) => {
    for (const [name, quantity] of items) await call("POST", "/cart/items", { token, body: { product_id: shop[name].id, quantity } });
    const order = await call("POST", "/orders/checkout", { token, body: { payment_method: method } });
    if (rating === undefined) return order;
    await call("POST", `/payments/${order.id}/pay`, { token, body: { method } });
    if (rating) await call("POST", "/reviews", { token, body: { order_id: order.id, rating, comment } });
    return order;
  };
  await buy(rahim, [["puppy-food", 2]], "online_simulated", 5, "Fresh stock, the date on the bag was good for a year. Came in two days.");
  await buy(karim, [["cat-food-fish", 1], ["feather-wand", 1]], "cash_on_delivery", 4, "Good food. The wand lost one feather on the first day, but he still loves it.");
  await buy(sadia, [["knitted-bed", 1]], "online_simulated", 5, "My cat moved in the same evening.");
  await buy(imran, [["dog-food-lamb", 1], ["ear-drops", 1]], "cash_on_delivery", 5, "No more upset stomach since we changed to this food.");
  await buy(jahid, [["red-collar", 1], ["spiky-ball", 1]], "online_simulated", 4, "Nice collar. A bit stiff in the first week.");
  await buy(rahim, [["scratching-post", 1]], "cash_on_delivery");

  // Vet visits: finished ones with reviews, then coming ones
  const vets = await call("GET", "/vets");
  const vetId = (name) => vets.find((vet) => vet.user.name === name).id;
  const book = (token, vet, kind, pet_name, problem_note, days, start_time, mode) =>
    call("POST", "/consultations", { token, body: { vet_id: vetId(vet), species_id: species[kind], pet_name, problem_note, date: day(days), start_time, mode } });
  const finish = async (vetToken, visit, token, rating, comment) => {
    await call("PATCH", `/consultations/${visit.id}/confirm`, { token: vetToken });
    await call("PATCH", `/consultations/${visit.id}/complete`, { token: vetToken });
    await call("POST", "/reviews", { token, body: { consultation_id: visit.id, rating, comment } });
  };
  await finish(hasan, await book(sadia, "Dr. Hasan Mahmud", "Cat", "Mishti", "Scratching her ears a lot since last week", 1, "10:00", "online"), sadia, 5, "He looked at the photos I sent and explained everything slowly.");
  await finish(hasan, await book(imran, "Dr. Hasan Mahmud", "Dog", "Rocky", "Yearly vaccine and a general check", 1, "11:00", "chamber"), imran, 4, "Good doctor. We waited 15 minutes.");
  await finish(lamia, await book(karim, "Dr. Lamia Sultana", "Cat", "Kalu", "Losing hair in two round spots on the back", 2, "11:00", "online"), karim, 5, "The cream she gave worked in ten days.");
  await finish(mitu, await book(jahid, "Dr. Mitu Akter", "Cow", "Lali", "Eating less and giving less milk for three days", 2, "10:00", "online"), jahid, 5, "She answered at once and told us what to change in the feed.");
  await book(karim, "Dr. Hasan Mahmud", "Cat", "Kalu", "Second vaccine, he is afraid of travelling", 1, "12:00", "chamber");
  await book(sadia, "Dr. Hasan Mahmud", "Cat", "Mishti", "Ear check after the treatment", 2, "16:30", "online");

  // The scheduler starts auctions once a minute, bids can only come after that
  process.stdout.write("Waiting for the auctions to go live (up to 1 minute) ");
  for (let i = 0; i < 40; i++) {
    const now = await call("GET", `/auctions/${pomsky}`);
    const other = await call("GET", `/auctions/${spaniel}`);
    if (now.status === "live" && other.status === "live") break;
    process.stdout.write(".");
    await new Promise((done) => setTimeout(done, 2000));
  }
  const bid = (token, id, amount) => call("POST", `/auctions/${id}/bids`, { token, body: { amount } });
  await bid(rahim, pomsky, 90000);
  await bid(imran, pomsky, 97000);
  await bid(sadia, pomsky, 105000);
  await bid(karim, spaniel, 55000);
  await bid(imran, spaniel, 62000);

  console.log("\nDone. Every account uses the password 123456.");
  if (missing) console.log(`${missing} extra photos did not load from the internet. Everything works, those listings only have fewer photos.`);
}

main().catch((error) => {
  console.error("\n" + error.message);
  process.exit(1);
});
