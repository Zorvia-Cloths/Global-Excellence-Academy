# Supabase Backend Setup Guide (Enquiry Forms)

Aapki website (`index.html`, `contact.html`, `courses.html`, `about.html`) mein already Supabase
integration ka code (`script.js`) maujood hai. Bas ye 3 steps follow karein aur backend live ho jayega:

## Step 1 — Supabase Project Banayein
1. https://supabase.com par jaake free account banayein / login karein.
2. **New Project** click karein, naam de dein (e.g. `institute-website`), password set karein, region select karein (e.g. Singapore/Mumbai — Pakistan ke qareeb).
3. Project create hone mein 1-2 minute lagega.

## Step 2 — Table Banayein (SQL Run Karein)
1. Left sidebar mein **SQL Editor** open karein.
2. **New Query** par click karein.
3. Is folder mein maujood `supabase_setup.sql` file ka poora content copy karke paste karein.
4. **Run** button dabayein.
5. Ye automatically:
   - `enquiries` table bana dega (columns: full_name, phone_number, email, interested_course, message, page_source, created_at)
   - Row Level Security (RLS) enable karega
   - Public forms se insert allow karne ki policy laga dega

## Step 3 — Credentials Apni Website Mein Daalein
1. Supabase dashboard mein **Settings → API** par jayein.
2. Wahan se copy karein:
   - **Project URL** (e.g. `https://xxxxxxxxxxxx.supabase.co`)
   - **anon public key** (lambi si string)
3. `supabase-config.js` file open karein aur top ki ye 2 lines update karein:

```js
const SUPABASE_URL = "https://YOUR_PROJECT_ID.supabase.co";   // <-- apna Project URL yahan
const SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_KEY";           // <-- apni anon key yahan
```

4. File save kar dein. (Ye ek hi file hai jahan credentials likhni hain — website ke sare pages aur admin panel, dono isi file ko use karte hain.)

## Step 4 — Test Karein
1. Website ko browser mein open karein (ya hosting par upload karein).
2. Contact form ya "Enquire Now" modal fill karke submit karein.
3. Supabase Dashboard → **Table Editor → enquiries** mein jaake check karein — nayi entry aa jani chahiye.

## Submissions Kahan Dekhein?
- Supabase Dashboard → **Table Editor → enquiries** — har form submission yahan row ke roop mein aayegi (naam, phone, email, course, message, kis page se aya).
- Chahen to CSV export bhi kar sakte hain (Table Editor mein export button).

## Note
- Website abhi static hai (HTML/CSS/JS) — koi separate server chalane ki zaroorat nahi, Supabase khud backend + database ka kaam karta hai.
- Agar future mein admin login panel chahiye jahan sirf aap enquiries dekh sakein (dusron ko access na ho), to bata dein — wo bhi Supabase Auth se add ho sakta hai.

---

## Naya: Fees Page (`fees.html`)

Ek nayi **Fees** page bana di gayi hai jo har page ke navbar aur footer mein link ho chuki hai.
Ye page fee structure **Supabase se live load** karti hai (`fee_structure` table se) — matlab
aapko HTML code kabhi edit nahi karna, sirf Supabase dashboard se numbers update karne hain.

### Kaise kaam karta hai
1. `supabase_setup.sql` file mein `fee_structure` table bhi bana di gayi hai (upar wale SQL ke saath hi run ho chuki hogi agar aapne Step 2 poora kiya).
2. Table mein already sample fees seed ki gayi hain (School Coaching + Computer Courses ke sab courses ke liye).
3. Website ka `fees.html` page load hote hi ye data fetch karke table mein dikha deta hai (School / Computer tabs ke sath).
4. Visitors sirf **dekh** sakte hain, edit nahi kar sakte (security ke liye) — sirf aap Supabase dashboard se update kar sakte hain.

### Fees Update Karne Ka Tareeqa
1. Supabase Dashboard → **Table Editor → fee_structure** open karein.
2. Kisi bhi row mein `admission_fee` ya `monthly_fee` cell par click karke naya amount likh dein aur Enter dabayein.
3. Website par refresh karte hi naya fee automatically show ho jayega — koi code change nahi.
4. Naya course add karna ho to **Insert row** button se naya row add karein:
   - `category` → `school` ya `computer` (chhota, exact yehi likhna hai)
   - `course_name`, `duration`, `admission_fee`, `monthly_fee`, `display_order` (chhota number = upar dikhega)

### Enquire Now Button
Fees table ke har row mein "Enquire Now" button hai — jo click karne par same modal form khulta hai jo pehle se Supabase `enquiries` table mein data save karta hai. Koi extra setup nahi chahiye.

---

## Naya: Admin Panel (`admin.html`) — Bina Code Poori Website Edit Karein

Ab website mein ek secure, login-protected **Admin Panel** hai jahan se aap ye sab bina code chuye edit kar sakte hain:
- Homepage ka hero text, badge, aur stats (3+, 100+, 5+, 98% waghera)
- About page ka poora text (story, mission, vision, stats)
- Contact page ki address, phone, email, working hours
- Website ka logo aur footer description
- Fees & Courses (naya course add/edit/delete, fees update)
- Teachers (naya teacher add/edit/delete, photo upload)
- Website par aane wali sari **Enquiries** dekhna aur delete karna

**Zaroori: Ye sirf login karne walon ko dikhta hai — koi aur is se edit nahi kar sakta.**

### Setup Steps (Sirf Ek Baar Karna Hai)

**Step 1 — SQL Run Karein**
Agar aapne pehle wala `supabase_setup.sql` run kiya tha, to naye wale ko dobara run karein (SQL Editor mein paste → Run). Ismein ab `admins`, `site_content`, aur `teachers` tables bhi shamil hain.

**Step 2 — Apna Admin Login Email Set Karein**
SQL Editor mein ye query chalayein (apna real email daal kar):
```sql
update public.admins set email = 'yourrealemail@gmail.com' where email = 'admin@example.com';
```

**Step 3 — Wahi Email Se Login Account Banayein**
1. Supabase Dashboard → **Authentication → Users** → **Add User** click karein.
2. Same email (jo Step 2 mein daala) aur ek strong password set karein.
3. "Auto Confirm User" ON rakhein (taake email verify na karna pare).

**Step 4 — Public Sign-ups Band Karein (Security)**
1. Supabase Dashboard → **Authentication → Sign In / Providers** (ya Settings) mein jaake **"Allow new users to sign up"** ko OFF kar dein.
   (Isse koi bhi bahar wala insaan khud se account bana kar admin panel access nahi kar sakega.)

**Step 5 — Image Upload Ke Liye Storage Bucket Banayein**
1. Supabase Dashboard → **Storage** → **New Bucket**.
2. Naam likhein: `site-images`
3. **Public bucket** toggle ON kar dein → Create.
   (Ye logo aur teacher photos upload karne ke kaam aata hai.)

**Step 6 — Credentials `supabase-config.js` Mein Dalein**
Ab credentials sirf ek jagah likhni hain — `supabase-config.js` file kholein aur ye 2 lines update karein:
```js
const SUPABASE_URL = "https://YOUR_PROJECT_ID.supabase.co";
const SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_KEY";
```
(Note: ab `script.js` mein ye lines nahi hain — sab pages `supabase-config.js` se hi credentials leti hain.)

### Admin Panel Kaise Use Karein
1. Website ke sath `admin.html` bhi upload/host karein (e.g. `www.yoursite.com/admin.html`).
2. Us email aur password se login karein jo Step 3 mein banaya tha.
3. Sidebar se **Site Content / Fees & Courses / Teachers / Enquiries** mein se koi bhi section choose karein.
4. Jo bhi tabdeeli karein, **Save** button dabate hi turant live website par update ho jayegi.

### Note
- `admin.html` ka link kahin bhi navbar/footer mein nahi diya gaya — sirf jo URL jaanta hai wahi wahan pohonch sakta hai, aur login ke baghair kuch nazar nahi aayega.
- Agar future mein aur logo/teacher/course ke ilawa kuch aur editable karna ho, bata dein.
