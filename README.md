# VakarOP.lt – miesto renginiai

WEB programa, kurioje miesto gyventojai ir svečiai randa informaciją apie mieste vykstančius renginius, gali juos skelbti ir įvertinti.

## Programos dalys

- **Administracinė sritis** – tik prisijungusiems. Vartotojas prideda, keičia ir trina savo renginius. Administratorius tvirtina renginius, blokuoja netinkamą turinį ir vartotojus, įveda kategorijas.
- **Vieša sritis** – renginių paieška pagal kategoriją ir laiką, vertinimas žvaigždute (iš vienos naršyklės – kartą). Prisijungti nereikia. Duomenis gauna per REST API.

## Technologijos

| Dalis | Technologijos |
|---|---|
| Serveris | Node.js, Express, REST API |
| Duomenų bazė | MongoDB (biblioteka Mongoose) |
| Vartotojo sąsaja | React, Bootstrap |
| Versijų valdymas | Git, GitHub |

## Paleidimas

Reikia: [Node.js](https://nodejs.org) 22 ar naujesnės versijos ir įjungtos [MongoDB](https://www.mongodb.com/try/download/community) (`127.0.0.1:27017`).

**1. Atsisiųsti projektą**

```bash
git clone https://github.com/EimantasDauksys/miesto-renginiai.git
cd miesto-renginiai
```

**2. Paleisti serverį** (pirmas terminalas)

```bash
cd server
npm install
cp .env.example .env
```

Atidaryti `server/.env` ir prie `JWT_SECRET=` įrašyti bet kokį ilgą tekstą. Tada:

```bash
npm run db:setup
npm start
```

`db:setup` sukuria paskyras, kategorijas ir pavyzdinius renginius. Duomenų bazės rankomis kurti nereikia.

**3. Paleisti svetainę** (antras terminalas, iš projekto aplanko)

```bash
cd client
npm install
npm run dev
```

**4. Atidaryti naršyklėje**

| Dalis | Adresas |
|---|---|
| Vieša sritis | http://localhost:5173 |
| Administracinė sritis | http://localhost:5173/admin |

## Prisijungimo duomenys

| Dalis | El. paštas | Slaptažodis |
|---|---|---|
| Administratorius | `admin@renginiai.lt` | `admin12345` |
| Vartotojas (klientas) | `jonas@renginiai.lt` | `jonas12345` |

Naują vartotoją galima sukurti ir puslapyje „Registruotis“. Duomenys skirti tik bandymui savo kompiuteryje.

## Duomenų bazė

MongoDB duomenų bazė `miesto_renginiai`, trys kolekcijos:

| Kolekcija | Laukai |
|---|---|
| `users` | `name`, `email` (unikalus), `passwordHash` (slaptažodžio maiša (bcrypt), pats slaptažodis nesaugomas), `role` (`user` / `admin`), `blocked` |
| `categories` | `name` (unikalus) |
| `events` | `title`, `description`, `price`, `priceFrom` (ar tai pigiausio bilieto kaina), `category` → `categories`, `date`, `place`, `photo` (failo vardas), `author` → `users`, `status` (`pending` / `approved` / `blocked`), `rating`, `voters` |

Vienas vartotojas gali turėti daug renginių, viena kategorija – daug renginių.

## REST API

| Metodas | Adresas | Kas gali | Ką daro |
|---|---|---|---|
| POST | `/api/auth/register` | visi | Registracija |
| POST | `/api/auth/login` | visi | Prisijungimas, grąžina žetoną (JWT) |
| GET | `/api/auth/me` | prisijungę | Kas prisijungęs |
| GET | `/api/events?category=&from=&to=` | visi | Patvirtinti renginiai, paieška |
| GET | `/api/events/:id` | visi | Vieno renginio informacija |
| POST / DELETE | `/api/events/:id/rate` | visi | Įvertinti / atšaukti įvertinimą |
| GET | `/api/events/manage` | prisijungę | Savo renginiai, administratoriui – visi |
| POST | `/api/events` | prisijungę | Pridėti renginį |
| PUT / DELETE | `/api/events/:id` | autorius, administratorius | Keisti / ištrinti |
| PATCH | `/api/events/:id/status` | administratorius | Patvirtinti arba blokuoti |
| GET | `/api/categories` | visi | Kategorijos |
| POST / DELETE | `/api/categories`, `/api/categories/:id` | administratorius | Pridėti / ištrinti kategoriją |
| GET | `/api/users` | administratorius | Vartotojų sąrašas |
| PATCH | `/api/users/:id/blocked` | administratorius | Blokuoti / atblokuoti vartotoją |

## Projekto struktūra

```
server/            Node.js serveris
  src/models/      duomenų bazės modeliai
  src/routes/      REST API maršrutai
  src/middleware/  prisijungimo patikrinimas, nuotraukų įkėlimas
  db/setup.js      pradiniai duomenys
  test/            automatiniai testai
client/            React svetainė
  src/pages/       puslapiai (admin/ – administracinė sritis)
  src/components/  bendri komponentai
  src/theme.css    spalvos ir išvaizda
docs/              pirminis dizaino prototipas
```

## Testai

```bash
cd server
npm test
```

Testai naudoja atskiras laikinas duomenų bazes, tikri duomenys neliečiami.

## Nuotraukos

Nuotraukos iš [Unsplash](https://unsplash.com/license) (nemokama licencija):

- Pradinis puslapis – Colin Lloyd: [diena](https://unsplash.com/photos/people-gathering-on-concert-during-daytime-eiQqGBAMgIE), [vakaras](https://unsplash.com/photos/people-watching-concert-during-daytime-8H72wMWxj90)
- Prisijungimas ir registracija – [Krys Amon](https://unsplash.com/photos/people-in-front-of-stage-vn8Falk7JbU)
- Pavyzdiniai renginiai – [Daniels Joffe](https://unsplash.com/photos/lit-village-pkDKjsPAAi4), [Larisa Birta](https://unsplash.com/photos/people-playing-violin-inside-dim-room-slbOcNlWNHA), [Kyle Head](https://unsplash.com/photos/silhouette-of-three-performers-on-stage-p6rNTdAPbuk), [Zalfa Imani](https://unsplash.com/photos/woman-in-black-coat-standing-in-front-of-paintings-1xp5VxvyKL0), [Jens Thekkeveettil](https://unsplash.com/photos/person-playing-saxophone-dBWvUqBoOU8), [Mārtiņš Zemlickis](https://unsplash.com/photos/people-running-on-road-during-daytime-NPFu4GfFZ7E)
