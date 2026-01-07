import { Box, Paper, Alert, Typography } from '@mui/material';
import type { PublicOrderStatusResponse } from '../../types';
import OrderStatusHeader from './OrderStatusHeader';
import OrderItemsList from './OrderItemsList';

type OrderStatusContentProps = {
  order: PublicOrderStatusResponse;
};

const OrderStatusContent = ({ order }: OrderStatusContentProps) => {
  return (
    <Paper elevation={3} sx={{ p: 3 }}>
      <OrderStatusHeader order={order} />

      {order.status === 'READY_TO_TAKE' && (
        <Alert severity="success" sx={{ mb: 3, fontSize: '1.1rem' }}>
          Your order is ready — please collect it.
        </Alert>
      )}

      {order.additionalInfo && (
        <Box mb={3}>
          <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
            Additional Information:
          </Typography>
          <Typography variant="body1">{order.additionalInfo}</Typography>
        </Box>
      )}

      <OrderItemsList items={order.items} />
    </Paper>
  );
};

export default OrderStatusContent;
