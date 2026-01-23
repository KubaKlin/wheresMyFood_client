import { useParams } from 'react-router-dom';
import { Container, Box } from '@mui/material';
import { useOrderStatus } from '../hooks/useOrderStatus';
import CenteredSpinner from '../components/common/CenteredSpinner';
import OrderStatusError from '../components/orderStatus/OrderStatusError';
import OrderStatusContent from '../components/orderStatus/OrderStatusContent';

const OrderStatus = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const { order, loading, error, notFound, canRetry, handleRetry } =
    useOrderStatus(orderId);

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
        <OrderStatusError
          message="Order not found"
          onRetry={canRetry ? handleRetry : undefined}
        />
      </Container>
    );
  }

  if (!order) {
    return (
      <Container maxWidth="sm">
        <OrderStatusError
          message={error ?? 'Failed to load order status'}
          onRetry={canRetry ? handleRetry : undefined}
        />
      </Container>
    );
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
