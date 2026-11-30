// Fills a running site with demo viewers, reviews and ticket purchases through its public API.
// Safe to repeat: existing accounts are reused, existing reviews and purchases are kept.
//
//   DEMO_PASSWORD=<8-16 characters> node scripts/demo-data.mjs [http://localhost:8080]
//
// All people are invented; their addresses use the reserved example.com domain.
// There is no endpoint that deletes this data: remove it with SQL if it is no longer wanted.

const BASE_URL = process.argv[2] ?? 'http://localhost:8080'
const PASSWORD = process.env.DEMO_PASSWORD ?? ''
const MIN_PASSWORD_LENGTH = 8
const MAX_PASSWORD_LENGTH = 16
const BOOKING_DAYS = 7
const CONFLICT = 409

const VIEWERS = [
  { key: 'olena', name: 'Олена Коваленко', email: 'olena.kovalenko@example.com' },
  { key: 'taras', name: 'Тарас Мельник', email: 'taras.melnyk@example.com' },
  { key: 'iryna', name: 'Ірина Бондар', email: 'iryna.bondar@example.com' },
  { key: 'maksym', name: 'Максим Шевчук', email: 'maksym.shevchuk@example.com' },
  { key: 'sofiia', name: 'Софія Ткаченко', email: 'sofiia.tkachenko@example.com' },
  { key: 'andrii', name: 'Андрій Кравець', email: 'andrii.kravets@example.com' },
]

// movie title → [viewer, rating, text]
const REVIEWS = {
  'Остання орбіта': [
    ['taras', 9, 'Напруга тримається до останньої хвилини. Кадри на орбіті в IMAX виглядають неймовірно.'],
    ['olena', 8, 'Сильна акторська гра, хоча середина трохи затягнута. Фінал усе компенсує.'],
    ['maksym', 9, 'Давно не бачив такої правдоподібної космічної фантастики. Раджу дивитися на великому екрані.'],
    ['sofiia', 7, 'Гарно знято, але деякі рішення екіпажу викликають питання.'],
  ],
  'Місто без тіней': [
    ['iryna', 8, 'Атмосферний детектив. Нічне місто тут окремий персонаж.'],
    ['andrii', 9, 'Розвʼязку не вгадав, а це зі мною буває рідко.'],
    ['olena', 7, 'Похмуро й красиво. Хотілося б трохи більше про другорядних героїв.'],
  ],
  'Веселі сусіди': [
    ['sofiia', 8, 'Сміялася всією залою. Сцена з тортом найкраща.'],
    ['taras', 6, 'Приємна комедія на вечір, але жарти часом передбачувані.'],
    ['iryna', 8, 'Ходили з батьками, сподобалося всім трьом поколінням.'],
  ],
  'Дракон з Карпат': [
    ['olena', 10, 'Дитина в захваті, я теж. Карпати намальовані так, що хочеться їхати туди негайно.'],
    ['andrii', 9, 'Добра й світла історія без зайвої моралі.'],
    ['sofiia', 9, 'Музика і краєвиди чудові. Дракон дуже кумедний.'],
  ],
  'Глибина': [
    ['maksym', 8, 'Клаустрофобно до мурашок. Звук у залі робить половину роботи.'],
    ['taras', 7, 'Лякає чесно, без дешевих стрибків у кадр. Кінцівка спірна.'],
  ],
  'Серце степу': [
    ['iryna', 10, 'Дуже щира родинна історія. Виходила із зали зі сльозами.'],
    ['olena', 9, 'Неквапливе кіно, яке довго не відпускає.'],
  ],
  'Швидкість 9': [
    ['maksym', 7, 'Перегони зняті добре, сюжет простий, але від такого фільму більшого й не чекаєш.'],
    ['andrii', 6, 'Гучно й динамічно. Другий раз не пішов би.'],
  ],
  'Таємниця старого маяка': [
    ['sofiia', 8, 'Чудова пригода для всієї родини, загадки цікаво розгадувати разом з героями.'],
    ['taras', 7, 'Нагадало пригодницькі фільми з дитинства.'],
  ],
  'Три сестри та кіт': [
    ['olena', 9, 'Кіт переграв усіх. А якщо серйозно, дуже тепле кіно про сімʼю.'],
    ['iryna', 8, 'Львів у кадрі чарівний. Смішно й трохи сумно водночас.'],
    ['maksym', 8, 'Пішов за компанію і не пошкодував.'],
  ],
  'Лінія вогню': [
    ['andrii', 9, 'Чесний фільм про рятувальників без пафосу.'],
    ['taras', 8, 'Сцени пожежі вражають, тримає в напрузі.'],
  ],
  'Зоряні мандрівники': [
    ['sofiia', 8, 'Яскравий мультфільм, молодший брат просив сходити ще раз.'],
    ['olena', 7, 'Для малечі ідеально, дорослим трохи простувато.'],
  ],
  'Останній потяг до Львова': [
    ['maksym', 9, 'Увесь фільм в одному вагоні, а відірватися неможливо.'],
    ['iryna', 8, 'Відмінні діалоги та несподіваний поворот наприкінці.'],
  ],
  'Комета над Подолом': [
    ['andrii', 8, 'Затишна фантастика про впертість і мрію. Київ дуже гарний.'],
    ['sofiia', 9, 'Після сеансу захотілося купити телескоп.'],
  ],
  'Сміх без перерви': [
    ['taras', 7, 'Кілька дуже смішних скетчів, фінал трохи зімʼятий.'],
    ['andrii', 8, 'Живий гумор, головний актор чудово тримає темп.'],
  ],
}

// how many of the coming screenings each viewer buys tickets for, and how many seats
const PURCHASES = [
  { key: 'olena', screenings: 3, seats: 2 },
  { key: 'taras', screenings: 2, seats: 4 },
  { key: 'iryna', screenings: 2, seats: 3 },
  { key: 'maksym', screenings: 3, seats: 1 },
  { key: 'sofiia', screenings: 2, seats: 2 },
  { key: 'andrii', screenings: 2, seats: 5 },
]

/** A browser-like client: keeps cookies and sends the CSRF token with every change. */
function createClient() {
  const cookies = new Map()

  async function request(method, path, body) {
    const headers = { Cookie: [...cookies].map(([name, value]) => `${name}=${value}`).join('; ') }
    if (body !== undefined) headers['Content-Type'] = 'application/json'
    if (method !== 'GET' && cookies.has('XSRF-TOKEN')) headers['X-XSRF-TOKEN'] = cookies.get('XSRF-TOKEN')

    const response = await fetch(BASE_URL + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) })
    for (const header of response.headers.getSetCookie()) {
      const [pair] = header.split(';')
      const separator = pair.indexOf('=')
      const value = pair.slice(separator + 1)
      if (value) cookies.set(pair.slice(0, separator), value)
      else cookies.delete(pair.slice(0, separator))
    }
    const text = await response.text()
    return { status: response.status, data: text ? JSON.parse(text) : null }
  }

  /** Same as `request`, but any status outside the expected ones stops the script. */
  async function expect(statuses, method, path, body) {
    const result = await request(method, path, body)
    if (!statuses.includes(result.status)) {
      throw new Error(`${method} ${path} answered ${result.status}: ${result.data?.message ?? 'no message'}`)
    }
    return result
  }

  return { expect }
}

async function signIn(viewer) {
  const client = createClient()
  await client.expect([200], 'GET', '/api/v1/movies') // gives the CSRF cookie
  const account = { email: viewer.email, name: viewer.name, password: PASSWORD }
  const registered = await client.expect([201, CONFLICT], 'POST', '/api/v1/auth/register', account)
  if (registered.status === CONFLICT) {
    await client.expect([200], 'POST', '/api/v1/auth/login', { email: viewer.email, password: PASSWORD })
  }
  return client
}

async function addReviews(clients) {
  const { data: movies } = await clients.get('olena').expect([200], 'GET', '/api/v1/movies')
  let added = 0
  let kept = 0
  for (const [title, reviews] of Object.entries(REVIEWS)) {
    const movie = movies.find((candidate) => candidate.title === title)
    if (!movie) {
      console.warn(`no movie "${title}" on this site, its reviews are skipped`)
      continue
    }
    for (const [key, rating, text] of reviews) {
      const result = await clients.get(key).expect([200, 201, CONFLICT], 'POST', `/api/v1/movies/${movie.id}/reviews`, { rating, text })
      if (result.status === CONFLICT) kept++
      else added++
    }
  }
  console.log(`reviews: ${added} added, ${kept} already there`)
}

async function comingScreenings(client) {
  const screenings = []
  for (let offset = 1; offset <= BOOKING_DAYS; offset++) {
    const date = new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10)
    const { data } = await client.expect([200], 'GET', `/api/v1/screenings?date=${date}`)
    screenings.push(...data)
  }
  return screenings
}

/** The first free block of neighbouring seats, searching from the middle rows outwards. */
function freeSeats(seatMap, count) {
  const taken = new Set(seatMap.takenSeats.map((seat) => `${seat.row}:${seat.number}`))
  const middle = Math.ceil(seatMap.rows / 2)
  const rows = Array.from({ length: seatMap.rows }, (_, index) => index + 1).sort((a, b) => Math.abs(a - middle) - Math.abs(b - middle))
  const start = Math.max(1, Math.floor((seatMap.seatsPerRow - count) / 2))
  for (const row of rows) {
    for (let first = start; first + count - 1 <= seatMap.seatsPerRow; first++) {
      const block = Array.from({ length: count }, (_, index) => ({ row, number: first + index }))
      if (block.every((seat) => !taken.has(`${seat.row}:${seat.number}`))) return block
    }
  }
  return null
}

async function addPurchases(clients) {
  const screenings = await comingScreenings(clients.get('olena'))
  if (screenings.length === 0) throw new Error('the site has no coming screenings')
  let added = 0
  for (const [viewerIndex, purchase] of PURCHASES.entries()) {
    const client = clients.get(purchase.key)
    const { data: existing } = await client.expect([200], 'GET', '/api/v1/bookings/me')
    if (existing.length > 0) continue

    for (let n = 0; n < purchase.screenings; n++) {
      // viewers share some screenings, so that seat maps look partly sold
      const screening = screenings[(viewerIndex % 3) + n * 7] ?? screenings[n]
      const { data: seatMap } = await client.expect([200], 'GET', `/api/v1/screenings/${screening.id}/seats`)
      const seats = freeSeats(seatMap, purchase.seats)
      if (!seats) continue
      await client.expect([200, 201], 'POST', '/api/v1/bookings', { screeningId: screening.id, seats })
      added++
    }
  }
  console.log(`purchases: ${added} added`)
}

async function main() {
  if (PASSWORD.length < MIN_PASSWORD_LENGTH || PASSWORD.length > MAX_PASSWORD_LENGTH) {
    throw new Error(`set DEMO_PASSWORD (${MIN_PASSWORD_LENGTH}-${MAX_PASSWORD_LENGTH} characters) for the demo accounts`)
  }
  const clients = new Map()
  for (const viewer of VIEWERS) clients.set(viewer.key, await signIn(viewer))
  console.log(`viewers: ${VIEWERS.map((viewer) => viewer.email).join(', ')}`)

  await addReviews(clients)
  await addPurchases(clients)
}

main().catch((error) => {
  console.error(`demo data was not completed: ${error.message}`)
  process.exitCode = 1
})
