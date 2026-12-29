# დაბნეული — კარიერის აღმოჩენის პლატფორმა

> „დაბნეულობიდან შენს გზამდე“

**დაბნეული** IX–XII კლასის მოსწავლეებს ეხმარება პროფესიის არჩევაში: მოსწავლე პროფესიას ჯერ სიმულაციაში
გამოცდის (10 რეალისტური დავალება), შემდეგ ხედავს საკუთარ უნარებს რადარ-დიაგრამაზე და კითხვებს უსვამს მენტორებს.
ღია პასუხებს ხელოვნური ინტელექტი (Google Gemini) აფასებს და მოსწავლეს პირად უკუკავშირს აძლევს.

Full Stack დეველოპმენტის კურსის ფინალური პროექტი (თიბისის ტექსკოლა × ჯეოლაბი).

| | |
|---|---|
| Front-End (Vercel) | https://dabneuli.vercel.app |
| Back-End API (Render) | https://dabneuli-api.onrender.com |
| GitHub | https://github.com/SabaMuladze7/Final-Project--Dabneuli |

## ფუნქციონალი

- **AI კარიერის სიმულატორი** — 3 პროფესია, თითოს 3 სცენარი; ერთ სიმულაციაში 10 დავალება (5 არჩევითი, 5 ღია), ყოველ ჯერზე სხვა თანმიმდევრობით.
- **AI შეფასება (Gemini)** — ღია პასუხი ფასდება 0–2 ქულით, უნარებით და უკუკავშირით; არჩევითი დავალების არასავალდებულო დასაბუთებასაც ამოწმებს.
- **უნარების პროფილი** — 5 უნარი, რადარ-დიაგრამა, ქულები, რეკომენდებული პროფესიები და განვითარების რჩევები.
- **მენტორები** — პროფილები, ლექციების განრიგი, ანონიმური კითხვა, შეხვედრის მოთხოვნა (სადემონსტრაციო).
- **ლექციის ოთახი (დაცული გვერდი)** — მენტორისთვის კითხვების სრული CRUD: დასმა, ნახვა, რედაქტირება, წაშლა და მხარდაჭერა (ხმა). კითხვები ანონიმურია.
- **ავტორიზაცია** — რეგისტრაცია/შესვლა ელფოსტით და პაროლით (bcrypt + JWT) ან Google-ის ანგარიშით.

## ტექნოლოგიები

| ნაწილი | ტექნოლოგია |
|---|---|
| Front-End | React 19, React Router, Vite, Axios, სტანდარტული CSS (Mobile-First, მუქი/ღია თემა) |
| Back-End | Node.js, Express 5, RESTful API |
| მონაცემთა ბაზა | MongoDB Atlas, Mongoose |
| უსაფრთხოება | bcrypt, JWT, helmet, CORS, express-rate-limit, express-validator |
| AI | Google Gemini API (`@google/genai`) — მხოლოდ სერვერიდან |
| ტესტები | node:test, Supertest, mongodb-memory-server, GitHub Actions |
| ჰოსტინგი | Vercel (Front-End), Render (Back-End), MongoDB Atlas (ბაზა) |

## ფაილური სტრუქტურა

```
client/                     React აპლიკაცია
  src/
    api/                    axios (client.js) და ყველა API გამოძახება (endpoints.js)
    components/             ხელახლა გამოყენებადი კომპონენტები (Layout, Charts, Cards, GoogleButton…)
    context/                AuthContext, AppStateContext, UIContext
    data/                   პროფესიები, დავალებები, მენტორები, ლექციები
    lib/                    სიმულატორის ლოგიკა, AI შეფასების გამოძახება, hooks
    pages/                  Home, Dashboard, simulator/, Skills, Mentors, MentorProfile, Lecture, Auth
    styles/global.css
server/                     Express API
  src/
    config/                 env.js, db.js
    models/                 User, Question
    routes/                 auth, questions, eval
    controllers/            ლოგიკა
    middleware/             auth (JWT), validate, errorHandler, rateLimit
    validators/             express-validator-ის წესები
    services/               gemini.js, prompts.js
    seed/                   სანიმუშო კითხვები
  test/api.test.js          23 API ტესტი
docs/dabneuli.postman_collection.json
```

## ინსტალაცია (ლოკალურად)

საჭიროა Node.js 20+ და MongoDB Atlas-ის (ან ლოკალური MongoDB-ის) მისამართი.

```bash
git clone https://github.com/SabaMuladze7/Final-Project--Dabneuli.git
cd Final-Project--Dabneuli

# Back-End
cd server
npm install
cp .env.example .env        # შეავსე მნიშვნელობები (იხ. ქვემოთ)
npm run dev                 # http://localhost:5000

# Front-End (ახალ ტერმინალში)
cd client
npm install
cp .env.example .env.local  # შეავსე მნიშვნელობები
npm run dev                 # http://localhost:5173
```

ტესტები: `cd server && npm test` (დროებით, მეხსიერებაში ქმნის MongoDB-ს; Gemini ტესტებში ჩანაცვლებულია).

## გარემოს ცვლადები

`.env` ფაილები GitHub-ზე არ იტვირთება (`.gitignore`). მნიშვნელობები აქ არ არის — მხოლოდ სახელები.

**server/.env**

| ცვლადი | აღწერა |
|---|---|
| `PORT` | სერვერის პორტი (ლოკალურად 5000; Render თავად აწვდის) |
| `NODE_ENV` | `development` / `production` |
| `MONGODB_URI` | MongoDB Atlas-ის connection string |
| `JWT_SECRET` | JWT-ის ხელმოწერის გრძელი შემთხვევითი გასაღები |
| `JWT_EXPIRES_IN` | ტოკენის ვადა, მაგ. `7d` |
| `CLIENT_ORIGIN` | Front-End-ის მისამართ(ებ)ი CORS-ისთვის, მძიმით გამოყოფილი |
| `GEMINI_API_KEY` | Google AI Studio-ს API გასაღები |
| `GEMINI_MODEL` | Gemini-ის მოდელი, მაგ. `gemini-3.8-flash` |
| `GEMINI_FALLBACK_MODELS` | სათადარიგო მოდელები, თუ მთავარი გადატვირთულია (მძიმით), მაგ. `gemini-3.5-flash-lite,gemini-3.6-flash` |
| `GEMINI_THINKING` | რამდენს „ფიქრობს“ მოდელი პასუხამდე: `MINIMAL`/`LOW`/`MEDIUM`/`HIGH` (ნაგულისხმევი `LOW` — სწრაფი შეფასება) |
| `GEMINI_TIMEOUT_MS` | ერთი შეფასების მაქსიმალური დრო მილიწამებში, ყველა მოდელის ჩათვლით (ნაგულისხმევი `35000`; საიტი 40 წამს ელოდება) |
| `GOOGLE_CLIENT_ID` | Google OAuth Client ID (Google-ით შესვლისთვის) |

**client/.env.local**

| ცვლადი | აღწერა |
|---|---|
| `VITE_API_URL` | Back-End-ის მისამართი (`/api`-ს გარეშე) |
| `VITE_GOOGLE_CLIENT_ID` | იგივე Google OAuth Client ID |

## მონაცემთა ბაზის სქემა

**User**

| ველი | ტიპი | შენიშვნა |
|---|---|---|
| `name` | String | სავალდებულო, 2–60 სიმბოლო |
| `email` | String | სავალდებულო, უნიკალური, პატარა ასოებით |
| `password` | String | bcrypt ჰეში (12 რაუნდი); `select: false` — მოთხოვნებში არ ბრუნდება |
| `googleId` | String | უნიკალური (sparse) — Google-ით შესვლისას |
| `picture` | String | პროფილის სურათი (Google) |
| `createdAt`, `updatedAt` | Date | ავტომატურად |

**Question** — მთავარი CRUD ობიექტი

| ველი | ტიპი | შენიშვნა |
|---|---|---|
| `lecture` | String | ლექციის id: `l1`, `l2`, `l3` (ინდექსირებული) |
| `text` | String | სავალდებულო, 3–300 სიმბოლო |
| `author` | ObjectId → User | ვინ დასვა; კლიენტს არ ეგზავნება (ანონიმურობა) |
| `votes` | [ObjectId → User] | ვინ დაუჭირა მხარი (ერთი ხმა თითო მომხმარებელზე) |
| `baseVotes` | Number | სანიმუშო კითხვების საწყისი ხმები |
| `createdAt`, `updatedAt` | Date | ავტომატურად |

## API Endpoints

საბაზო მისამართი: `/api`. დაცულ მარშრუტებს სჭირდება სათაური `Authorization: Bearer <token>`.
შეცდომები ყოველთვის ერთი ფორმით ბრუნდება: `{ "error": "...", "details": { "ველი": "პრობლემა" } }`.

| მეთოდი | მისამართი | დაცული | აღწერა |
|---|---|---|---|
| GET | `/` (`/api`-ის გარეშე) | — | API-ის მოკლე აღწერა |
| GET | `/health` | — | სერვერის შემოწმება |
| POST | `/auth/register` | — | `{ name, email, password }` → `{ token, user }` (201) |
| POST | `/auth/login` | — | `{ email, password }` → `{ token, user }` |
| POST | `/auth/google` | — | `{ credential }` (Google ID token) → `{ token, user }` |
| GET | `/auth/me` | ✓ | შესული მომხმარებელი |
| GET | `/questions?lecture=l1` | ✓ | ლექციის კითხვები, ხმების მიხედვით |
| POST | `/questions` | ✓ | `{ lecture, text }` → ახალი კითხვა (201) |
| PATCH | `/questions/:id` | ✓ ავტორი | `{ text }` → განახლებული კითხვა |
| DELETE | `/questions/:id` | ✓ ავტორი | წაშლა (204) |
| POST | `/questions/:id/vote` | ✓ | მხარდაჭერის ჩართვა/მოხსნა |
| POST | `/eval` | — | AI შეფასება. `mode: "open"` → `{ score, skills, feedback }`; `mode: "why"` → `{ relevant, feedback }` |

სტატუსები: 400 (ვალიდაცია), 401 (შესვლა საჭიროა), 403 (სხვისი კითხვა), 404, 409 (ელფოსტა დაკავებულია), 429 (ბევრი მოთხოვნა), 503 (AI მიუწვდომელია).

API-ის შესამოწმებლად Postman-ში შემოიტანე `docs/dabneuli.postman_collection.json`, ცვლადი `baseUrl` დააყენე `https://dabneuli-api.onrender.com/api`-ზე (ან ლოკალურად `http://localhost:5000/api`) და გაუშვი ზემოდან ქვემოთ:
შესვლა ტოკენს თავად ინახავს, კითხვის შექმნა — მის id-ს.

## უსაფრთხოება

- Gemini-ის გასაღები მხოლოდ სერვერზეა; ბრაუზერი AI-ს მხოლოდ `/api/eval`-ით უკავშირდება.
- პაროლები ინახება bcrypt ჰეშით; შესვლის შეცდომისას შეტყობინება არ ამხელს, ელფოსტა არსებობს თუ არა.
- კითხვის შეცვლა/წაშლა მხოლოდ ავტორს შეუძლია (სერვერზე მოწმდება).
- ყველა შემომავალი მონაცემი მოწმდება სერვერზეც (express-validator) და ფორმებშიც.
- AI-ის პასუხიც მოწმდება (ქულის დიაპაზონი, ველები); გაფუჭებული პასუხისას სიმულატორი მიახლოებით შეფასებაზე გადადის.
- შესვლაზე და AI-ზე მოთხოვნების ლიმიტია; CORS მხოლოდ საკუთარ Front-End-ს უშვებს.

## დეპლოიმენტი

1. **MongoDB Atlas** — M0 კლასტერი, ბაზის მომხმარებელი, Network Access: `0.0.0.0/0`, connection string-ში ბაზის სახელი `dabneuli`.
2. **Render** (Web Service) — Root Directory: `server`, Build: `npm install`, Start: `npm start`; Environment-ში `server/.env`-ის ცვლადები (`NODE_ENV=production`).
3. **Vercel** — Root Directory: `client` (Vite), Environment: `VITE_API_URL` = Render-ის მისამართი, `VITE_GOOGLE_CLIENT_ID`.
4. Render-ში `CLIENT_ORIGIN` = Vercel-ის მისამართი.
5. Google Cloud → OAuth client → Authorized JavaScript origins: დაამატე Vercel-ის მისამართი.

Render-ის უფასო სერვერი უმოქმედობისას „იძინებს“ — პირველ მოთხოვნას ~50 წამი შეიძლება დასჭირდეს.

AI შეფასებისთვის სერვერი ჯერ `GEMINI_MODEL`-ს იყენებს; თუ Google-ის მხარეს მოდელი გადატვირთულია, ავტომატურად გადადის `GEMINI_FALLBACK_MODELS`-ზე. თუ `GEMINI_TIMEOUT_MS`-ში პასუხი არ მოვიდა, მოთხოვნა წყდება და საიტი პასუხს თავისი, უფრო მარტივი შემოწმებით აფასებს.

## AI-ის გამოყენება დეველოპმენტში

პროექტზე მუშაობისას AI გამოყენებულია როგორც „Pair Programmer“: არქიტექტურის დაგეგმვა, კოდის წერა, ტესტები და დებაგინგი.
ყველა ნაწილი გადამოწმებულია ავტომატური ტესტებით (GitHub Actions) და ხელით.

---

კონტენტი (პროფესიები, მენტორები, ლექციები) სადემონსტრაციოა. თიბისის ლოგო ბმულით — [TBC Education](https://tbcbank.ge/ka/tbc-education).
