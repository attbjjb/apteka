async function loadOrders() {
    const ordersGrid = document.getElementById('ordersGrid');

    try {
        console.log('Загружаем заказы...');
        const response = await fetch('/api/admin/orders');

        if (!response.ok) {
            throw new Error(`Ошибка сервера: ${response.status}`);
        }

        const orders = await response.json();
        console.log('Заказы загружены:', orders);

        ordersGrid.innerHTML = '';

        if (orders.length === 0) {
            ordersGrid.innerHTML = '<div class="no-orders">Заказов нет</div>';
            return;
        }

        orders.forEach(order => {
            const orderCard = document.createElement('div');
            orderCard.className = 'order-card';
            orderCard.innerHTML = `
                <div class="order-header">
                    <h3>Заказ #${order.id}</h3>
                    <span class="status status-${order.status}">${getStatusText(order.status)}</span>
                </div>
                <p><strong>Клиент:</strong> ${order.customer_name}</p>
                <p><strong>Телефон:</strong> ${order.customer_phone}</p>
                <p><strong>Товары:</strong> ${order.products || 'Нет информации'}</p>
                <p><strong>Общая сумма:</strong> ${order.total_amount} ₽</p>
                <p><strong>Дата:</strong> ${new Date(order.created_at).toLocaleString('ru-RU')}</p>
                <div style="margin-top: 15px;">
                    <label>Статус: </label>
                    <select onchange="updateOrderStatus(${order.id}, this.value)">
                        <option value="new" ${order.status === 'new' ? 'selected' : ''}>Новый</option>
                        <option value="processing" ${order.status === 'processing' ? 'selected' : ''}>В обработке</option>
                        <option value="completed" ${order.status === 'completed' ? 'selected' : ''}>Выполнен</option>
                        <option value="cancelled" ${order.status === 'cancelled' ? 'selected' : ''}>Отменен</option>
                    </select>
                </div>
            `;
            ordersGrid.appendChild(orderCard);
        });

    } catch (error) {
        console.error('Ошибка загрузки заказов:', error);
        ordersGrid.innerHTML = `
            <div style="text-align: center; padding: 20px; color: red; background: #ffe6e6;">
                <strong>Ошибка загрузки заказов!</strong><br>
                ${error.message}<br>
                <small>Проверьте консоль (F12) для подробностей</small>
            </div>
        `;
    }
}

function getStatusText(status) {
    const statusMap = {
        'new': 'Новый',
        'processing': 'В обработке',
        'completed': 'Выполнен',
        'cancelled': 'Отменен'
    };
    return statusMap[status] || status;
}

async function updateOrderStatus(orderId, newStatus) {
    try {
        const response = await fetch(`/api/admin/orders/${orderId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ status: newStatus })
        });

        const result = await response.json();
        if (result.success) {
            alert('Статус заказа обновлен');
            loadOrders();
        }
    } catch (error) {
        console.error('Ошибка обновления статуса:', error);
        alert('Ошибка обновления статуса');
    }
}


document.addEventListener('DOMContentLoaded', loadOrders);