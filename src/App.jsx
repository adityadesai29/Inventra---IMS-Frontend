import { Route, Routes } from 'react-router-dom'
import './App.css'

import WelcomePage from './pages/WelcomePage'
import Register from './pages/Register'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Products from './pages/Products'
import User from './pages/User'
import PurchaseOrders from './pages/PurchaseOrders'
import Reports from './pages/Reports'
import Sales from './pages/Sales'
import Suppliers from './pages/Suppliers'
import ProtectedLayout from './components/ProtectedLayout'

function App() {


  return (
    <>

      <Routes>
        <Route path='/' element={<WelcomePage />}> </Route>
        <Route path='/register' element={<Register />}> </Route>
        <Route path='/login' element={<Login />}> </Route>
        <Route
          path="/dashboard"
          element={
            <ProtectedLayout>
              <Dashboard />
            </ProtectedLayout>
          }
        />
        <Route
          path="/products"
          element={
            <ProtectedLayout>
              <Products />
            </ProtectedLayout>
          }
        />
        <Route
          path="/users"
          element={
            <ProtectedLayout>
              <User />
            </ProtectedLayout>
          }
        />
        <Route
          path="/orders"
          element={
            <ProtectedLayout>
              <PurchaseOrders />
            </ProtectedLayout>
          }
        />
        <Route
          path="/reports"
          element={
            <ProtectedLayout>
              <Reports />
            </ProtectedLayout>
          }
        />
        <Route
          path="/sales"
          element={
            <ProtectedLayout>
              <Sales />
            </ProtectedLayout>
          }
        />
        <Route
          path="/suppliers"
          element={
            <ProtectedLayout>
              <Suppliers />
            </ProtectedLayout>
          }
        />

      </Routes>


    </>
  )
}

export default App
