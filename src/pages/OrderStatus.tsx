import { useParams } from 'react-router-dom';
import { Container, Box } from '@mui/material';
import { useOrderStatus } from '../hooks/useOrderStatus';
import CenteredSpinner from '../components/common/CenteredSpinner';
import OrderStatusError from '../components/orderStatus/OrderStatusError';
import OrderStatusContent from '../components/orderStatus/OrderStatusContent';

const OrderStatus = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const { order, loading, notFound, handleRetry } = useOrderStatus(orderId);

  if (loading && !order) {
    return (
      <Container maxWidth="sm">
        <CenteredSpinner ariaLabel="Loading order status" minHeight="50vh" />
      </Container>
    );
  }

  if (notFound) {
    return (
      <Container maxWidth="sm">
        <OrderStatusError message="Order not found" onRetry={handleRetry} />
      </Container>
    );
  }

  if (!order) {
    return null;
  }

  return (
    <Container maxWidth="sm">
      <Box mt={4}>
        <OrderStatusContent order={order} />
      </Box>
    </Container>
  );
};

export default OrderStatus;
