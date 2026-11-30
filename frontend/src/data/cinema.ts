export const CINEMA = {
  name: 'Кінотеатр',
  address: 'м. Київ, вул. Хрещатик, 1',
  phone: '+380 44 123 45 67',
  email: 'info@cinema.com',
  hours: 'Щодня, 09:30 – 00:30',
  coordinates: [50.4474, 30.5226] as [number, number],
}

/** `sizes` of the slider images. index.html preloads the first one and must use the same value. */
export const HERO_SIZES = '100vw'

export const ABOUT_SECTIONS = [
  { id: 'history', title: 'Наша історія', photoId: 3, text: 'Ми відкрилися як невеликий міський кінотеатр і за роки виросли до трьох залів. Наша мета проста: щоб кожен візит до кіно залишав приємні враження.' },
  { id: 'technology', title: 'Технології', photoId: 11, text: 'Лазерна проєкція, об’ємний звук Dolby Digital та зручні крісла з регульованим нахилом. У залі IMAX показуємо найбільші прем’єри у форматі 3D.' },
  { id: 'service', title: 'Сервіс', photoId: 9, text: 'Зареєстровані глядачі купують квитки онлайн, обирають місця на схемі залу, бачать свої квитки в кабінеті та залишають відгуки про фільми.' },
] as const

export const HERO_SLIDES = [
  { id: 'hero-1', image: '/images/hero/1.jpg', alt: 'Глядацька зала з червоними кріслами перед екраном', title: 'Кіно, яке хочеться відчути', text: 'Нові прем’єри щотижня в залах із лазерною проєкцією.', to: '/movies?status=NOW', cta: 'Дивитися афішу' },
  { id: 'hero-2', image: '/images/hero/2.jpg', alt: 'Попкорн', title: 'Квитки онлайн', text: 'Реєструйтесь та обирайте найкращі місця на схемі залу без черги в касі.', to: '/register', cta: 'Зареєструватися' },
  { id: 'hero-3', image: '/images/hero/3.jpg', alt: 'Кіно-хлопавка на знімальному майданчику', title: 'Скоро на екранах', text: 'Дізнайтеся першими про майбутні прем’єри та оберіть найкращі місця заздалегідь.', to: '/movies?status=SOON', cta: 'Що чекає попереду' },
] as const
