import { Typography, List, ListItem, ListItemText, Box } from '@mui/material';
import type { OrderItem } from '../../types';

type OrderItemsListProps = {
  items: OrderItem[];
};

const OrderItemsList = ({ items }: OrderItemsListProps) => {
  return (
    <>
      <Typography variant="h6" gutterBottom>
        Items:
      </Typography>
      <List>
        {items.map((item) => (
          <ListItem key={item.id} divider>
            <ListItemText
              primary={
                <Typography variant="body1" fontWeight="medium">
                  {item.dish?.name || `Dish #${item.dishId}`}
                </Typography>
              }
              secondary={
                <Box component="span">
                  <Typography variant="body2" component="span">
                    Quantity: {item.quantity}
                  </Typography>
                </Box>
              }
            />
          </ListItem>
        ))}
      </List>
    </>
  );
};

export default OrderItemsList;
