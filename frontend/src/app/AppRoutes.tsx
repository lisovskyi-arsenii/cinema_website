import { lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import { CinemaLayout } from '../components/CinemaLayout'
import { Layout } from '../components/Layout'
import { RequireAuth } from '../features/auth/RequireAuth'
import { routeLoaders } from './routeLoaders'
import HomePage from '../pages/HomePage'

const MoviesPage = lazy(routeLoaders.movies)
const MovieDetailsPage = lazy(routeLoaders.movieDetails)
const SchedulePage = lazy(routeLoaders.schedule)
const AboutPage = lazy(routeLoaders.about)
const HallsPage = lazy(routeLoaders.halls)
const GalleryPage = lazy(routeLoaders.gallery)
const ContactsPage = lazy(routeLoaders.contacts)
const LoginPage = lazy(routeLoaders.login)
const RegisterPage = lazy(routeLoaders.register)
const ProfilePage = lazy(routeLoaders.profile)
const BookingPage = lazy(routeLoaders.booking)
const NotFoundPage = lazy(routeLoaders.notFound)

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="movies" element={<MoviesPage />} />
        <Route path="movies/:movieId" element={<MovieDetailsPage />} />
        <Route path="schedule" element={<SchedulePage />} />
        <Route path="cinema" element={<CinemaLayout />}>
          <Route index element={<Navigate to="about" replace />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="halls" element={<HallsPage />} />
          <Route path="gallery" element={<GalleryPage />} />
        </Route>
        <Route path="contacts" element={<ContactsPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route element={<RequireAuth />}>
          <Route path="profile" element={<ProfilePage />} />
          <Route path="booking/:screeningId" element={<BookingPage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
