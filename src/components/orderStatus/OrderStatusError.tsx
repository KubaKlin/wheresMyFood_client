import { Box, Button } from '@mui/material';
import ErrorAlert from '../common/ErrorAlert';

type OrderStatusErrorProps = {
  message: string;
  onRetry?: () => void;
};

const OrderStatusError = ({ message, onRetry }: OrderStatusErrorProps) => {
  return (
    <Box mt={4}>
      <ErrorAlert message={message} />
      {onRetry && (
        <Button
          type="button"
          variant="contained"
          onClick={onRetry}
          fullWidth
          sx={{ mt: 2 }}
          aria-label="Retry loading order status"
        >
          Retry
        </Button>
      )}
    </Box>
  );
};

export default OrderStatusError;
