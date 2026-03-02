import { Box, Typography, Chip } from '@mui/material';
import type { PublicOrderStatusResponse } from '../../types';

type OrderStatusHeaderProps = {
  order: PublicOrderStatusResponse;
};

const OrderStatusHeader = ({ order }: OrderStatusHeaderProps) => {
  const statusLabel =
    order.status === 'IN_PROGRESS' ? 'In progress' : 'Ready to take';
  const statusColor = order.status === 'IN_PROGRESS' ? 'warning' : 'success';

  return (
    <>
      <Typography variant="h4" component="h1" gutterBottom align="center">
        {order.name || `Order #${order.id}`}
      </Typography>

      <Box display="flex" justifyContent="center" my={3}>
        <Chip
          label={statusLabel}
          color={statusColor}
          aria-label={`Order status: ${statusLabel}`}
        />
      </Box>
    </>
  );
};

export default OrderStatusHeader;
