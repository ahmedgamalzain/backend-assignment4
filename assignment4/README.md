# Assignment 4 - Route Academy (MySQL)

Ahmed Gamal Zain

## What is inside

```
assignment4/
├── part1-erd/
│   └── erd-musicana.png          Part 1 - ERD for the Musicana database (Chen notation)
├── part2-mapping/
│   ├── schema-mapping.png        Part 2 - the User/Product ERD mapped to tables
│   └── schema.sql                Part 2 - the same mapping as runnable SQL
├── part3-api/                    Part 3 - Node.js + Express + MySQL API (16 items)
│   ├── server.js
│   ├── src/                      routes, database pool, helpers
│   ├── sql/                      table definitions and the store_manager script
│   ├── scripts/seed.js           the starting data from the terminal
│   ├── postman/                  every endpoint, grouped by item number
│   └── README.md                 setup, endpoint list, troubleshooting
├── bonus.txt                     LeetCode 1581 - Customer Who Visited but Did Not Make Any Transactions
├── FILE-BY-FILE-AR.md            شرح عربي: كل ملف بيعمل إيه في سطرين
└── API-TEST-RESULTS.md           real requests and responses from a full run against MySQL 8.0
```

## Part 1 - Musicana ERD

Four entities: **MUSICIAN** (MusicianID, Name, Phone, Address = Street + City), **INSTRUMENT** (InstrumentName, MusicalKey),
**ALBUM** (AlbumID, Title, CopyrightDate) and **SONG** (SongTitle, Author).

Four relationships:

| Relationship | Between | Cardinality |
| --- | --- | --- |
| PLAYS | MUSICIAN - INSTRUMENT | M : N (a musician plays several instruments, an instrument is played by several musicians) |
| PERFORMS | MUSICIAN - SONG | M : N (a song is performed by one or more musicians) |
| PRODUCES | MUSICIAN - ALBUM | 1 : N (each album has exactly one producer, a producer makes several albums) |
| CONTAINS | ALBUM - SONG | 1 : N (an album has many songs, a song belongs to one album) |

Relational version: Musician, Instrument, Album(ProducerID), Song(AlbumID), Plays(MusicianID, InstrumentName), Performs(MusicianID, SongTitle).

## Part 2 - schema mapping

- `User` becomes **users**(id PK, username, firstName, lastName, email, role, password).
- `phone` is a multivalued attribute (double oval), so it becomes **user_phones**(user_id, phone) with a composite primary key and a foreign key back to users.
- `Product` becomes **products**(id PK, name, stock, price, isDeleted, user_id FK).
- `Own` is 1 : N, so the foreign key `user_id` sits in `products`, the many side.

## Part 3 - the API

```bash
cd part3-api
npm install
copy .env.example .env
npm start
```

Defaults are XAMPP's: MySQL on `localhost:3306`, user `root`, empty password. Change them in `.env` if your setup differs.
The database `store_db` and its three tables are created automatically on the first start.
`part3-api/README.md` lists every endpoint, the order to test them in, and the fixes for the usual errors.

## Bonus

`bonus.txt` holds the accepted LeetCode 1581 query (`LEFT JOIN` on `visit_id`, keep the visits with no transaction).
