class OrderService {
  async createOrder(orderData) {
    try {
      const order = await window.httpClient.post('/orders', {
        ...orderData,
        createdAt: new Date().toISOString(),
      });

      this.saveOrderToLocalStorage(order);
      
      return order;
    } catch (error) {
      console.error('Error creating order:', error);
      throw error;
    }
  }

  saveOrderToLocalStorage(order) {
    try {
      const orders = this.getOrdersFromLocalStorage();
      orders.push(order);
      localStorage.setItem('it-courses-orders', JSON.stringify(orders));
    } catch (error) {
      console.error('Error saving order to localStorage:', error);
    }
  }

  getOrdersFromLocalStorage() {
    try {
      const stored = localStorage.getItem('it-courses-orders');
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Error reading orders from localStorage:', error);
      return [];
    }
  }

  async getAllOrders() {
    try {
      const orders = await window.httpClient.get('/orders');
      return orders;
    } catch (error) {
      console.error('Error fetching orders:', error);
      return this.getOrdersFromLocalStorage();
    }
  }
}

const orderService = new OrderService();
window.orderService = orderService;

