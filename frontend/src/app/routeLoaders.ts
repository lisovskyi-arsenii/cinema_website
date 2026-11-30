export const routeLoaders = {
  home: () => import('../pages/HomePage'),
  
  movies: () => import('../pages/MoviesPage'),
  
  movieDetails: () => import('../pages/MovieDetailsPage'),
  
  schedule: () => import('../pages/SchedulePage'),
  
  about: () => import('../pages/AboutPage'),
  
  halls: () => import('../pages/HallsPage'),
  
  gallery: () => import('../pages/GalleryPage'),
  
  contacts: () => import('../pages/ContactsPage'),
  
  login: () => import('../pages/LoginPage'),
  
  register: () => import('../pages/RegisterPage'),
  
  profile: () => import('../pages/ProfilePage'),
  
  booking: () => import('../pages/BookingPage'),
  
  notFound: () => import('../pages/NotFoundPage'),
}

const loaderByPath: Record<string, () => Promise<unknown>> = {
  '/': routeLoaders.home,
  '/movies': routeLoaders.movies,
  '/schedule': routeLoaders.schedule,
  '/cinema/about': routeLoaders.about,
  '/cinema/halls': routeLoaders.halls,
  '/cinema/gallery': routeLoaders.gallery,
  '/contacts': routeLoaders.contacts,
  '/login': routeLoaders.login,
  '/register': routeLoaders.register,
  '/profile': routeLoaders.profile,
}

export function preloadRoute(path: string) {
  const pathname = path.split('?')[0]
  const loader = /^\/movies\/\d+$/.test(pathname) ? routeLoaders.movieDetails : loaderByPath[pathname]
  void loader?.()
}
