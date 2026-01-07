import { BrowserRouter, Routes, Route } from 'react-router-dom';
import OrderStatus from '../pages/OrderStatus';

const AppContent = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/o/:orderId" element={<OrderStatus />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppContent;
