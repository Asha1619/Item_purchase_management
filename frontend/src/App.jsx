import { Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Sidebar from './components/Sidebar.jsx';
import Dashboard from './pages/Dashboard.jsx';
import ItemTypes from './pages/ItemTypes.jsx';
import Items from './pages/Items.jsx';
import AddItem from './pages/AddItem.jsx';
import EditItem from './pages/EditItem.jsx';
import ItemDetails from './pages/ItemDetails.jsx';
import CreatePurchase from './pages/CreatePurchase.jsx';
import Purchases from './pages/Purchases.jsx';
import PurchaseDetails from './pages/PurchaseDetails.jsx';
import Stock from './pages/Stock.jsx';
import './styles/App.css';

export default function App() {
  return (
    <div className="app">
      <Navbar />
      <div className="app-body">
        <Sidebar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/item-types" element={<ItemTypes />} />
            <Route path="/items" element={<Items />} />
            <Route path="/items/add" element={<AddItem />} />
            <Route path="/items/:id/edit" element={<EditItem />} />
            <Route path="/items/:id" element={<ItemDetails />} />
            <Route path="/purchases/create" element={<CreatePurchase />} />
            <Route path="/purchases" element={<Purchases />} />
            <Route path="/purchases/:id" element={<PurchaseDetails />} />
            <Route path="/stock" element={<Stock />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
