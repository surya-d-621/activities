import { Routes, Route } from 'react-router-dom'
import { Layout } from './components/Layout'
import { ActivityGroupList } from './pages/ActivityGroupList'
import { ActivityGroupDetail } from './pages/ActivityGroupDetail'

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<ActivityGroupList />} />
        <Route path="/groups/:id" element={<ActivityGroupDetail />} />
      </Routes>
    </Layout>
  )
}

export default App
