import AppRoutes from './routes/AppRoutes'
import Layout from './components/layouts/Layout'
import NewsProvider from './components/common/NewsProvider'
import './styles/about.css'
import './styles/careers.css'
import './styles/home.css'
import './styles/pages.css'
import './styles/publication.css'
import './styles/research.css'
import './styles/home-motion.css'

function App() {
  return (
    <NewsProvider><Layout>
      <AppRoutes />
    </Layout></NewsProvider>
  )
}

export default App
