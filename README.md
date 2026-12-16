# VakarOP.lt – miesto renginiai

Svetainė, kurioje miesto gyventojai ir svečiai randa renginius, gali juos įvertinti ir paskelbti savo.

- **Lankytojas** (neprisijungęs) ieško renginių pagal kategoriją ir laiką, vertina juos žvaigždute.
- **Vartotojas** prideda, keičia ir trina savo renginius.
- **Administratorius** tvirtina ir blokuoja renginius, blokuoja vartotojus, įveda kategorijas.

## Technologijos

- Serveris: Node.js, Express (REST API)
- Duomenų bazė: MongoDB
- Svetainė: React, Bootstrap

## Kaip paleisti

Reikia įdiegti [Node.js](https://nodejs.org) ir [MongoDB](https://www.mongodb.com/try/download/community).

**1. Atsisiųsti projektą**

```bash
git clone https://github.com/EimantasDauksys/miesto-renginiai.git
cd miesto-renginiai
```

**2. Paruošti serverį**

```bash
cd server
npm install
cp .env.example .env
```

Faile `server/.env` prie `JWT_SECRET=` įrašyti bet kokį ilgą tekstą.

**3. Paleisti serverį**

```bash
npm run db:setup
npm start
```

`db:setup` sukuria duomenų bazę, paskyras ir pavyzdinius renginius.

**4. Paleisti svetainę** (naujame terminale, projekto aplanke)

```bash
cd client
npm install
npm run dev
```

**5. Atidaryti** http://localhost:5173

## Prisijungimai

Prisijungti galima adresu http://localhost:5173/admin

| Kas | El. paštas | Slaptažodis |
|---|---|---|
| Administratorius | `admin@renginiai.lt` | `admin12345` |
| Vartotojas (klientas) | `jonas@renginiai.lt` | `jonas12345` |

## Duomenų bazė

- `users` – vartotojai (slaptažodžiai saugomi kaip bcrypt hash)
- `categories` – renginių kategorijos
- `events` – renginiai, susieti su autoriumi ir kategorija

## Nuotraukos

Iš [Unsplash](https://unsplash.com/license): Colin Lloyd, Krys Amon, Daniels Joffe, Larisa Birta, Kyle Head, Zalfa Imani, Jens Thekkeveettil, Mārtiņš Zemlickis.
