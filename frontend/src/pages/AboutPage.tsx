import { usePageTitle } from '../hooks/usePageTitle'

export default function AboutPage() {
  usePageTitle('Про нас')
  return (
    <div className="stack">
      <h1>Про нас</h1>
      <section id="history" className="stack">
        <h2>Наша історія</h2>
        <p>Ми відкрилися як невеликий міський кінотеатр і за роки виросли до трьох залів. Наша мета проста: щоб кожен візит до кіно залишав приємні враження.</p>
      </section>
      <section id="technology" className="stack">
        <h2>Технології</h2>
        <p>Лазерна проєкція, об’ємний звук Dolby Digital та зручні крісла з регульованим нахилом. У залі IMAX показуємо найбільші прем’єри у форматі 3D.</p>
      </section>
      <section id="service" className="stack">
        <h2>Сервіс</h2>
        <p>Зареєстровані глядачі купують квитки онлайн, обирають місця на схемі залу, бачать свої квитки в кабінеті та залишають відгуки про фільми.</p>
      </section>
    </div>
  )
}
