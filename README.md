# VakarOP.lt – miesto renginiai

WEB programa, kurioje miesto gyventojai ir svečiai randa informaciją apie mieste vykstančius renginius, gali juos skelbti ir įvertinti.

## Programos dalys

- **Administracinė sritis** – tik prisijungusiems. Vartotojas prideda, keičia ir trina savo renginius. Administratorius tvirtina renginius, blokuoja netinkamą turinį ir vartotojus, įveda kategorijas.
- **Vieša sritis** – renginių paieška pagal kategoriją ir laiką, vertinimas žvaigždute. Duomenis gauna per REST API.

## Technologijos

| Dalis | Technologijos |
|---|---|
| Serveris | Node.js, Express, REST API |
| Duomenų bazė | MongoDB (biblioteka Mongoose) |
| Vartotojo sąsaja | React, Bootstrap |
| Versijų valdymas | Git, GitHub |
