// Global variables
let map;
let courierMarker;
let restaurantMarkers = [];
let customerMarkers = [];
let currentOrder = null;
let courierLocation = { lat: 41.311081, lng: 69.240562 }; // Tashkent coordinates

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    initializeMap();
    initializeEventListeners();
    simulateOrders();
    updateCourierPosition();
});

// Initialize Leaflet map
function initializeMap() {
    // Create map
    map = L.map('map').setView([courierLocation.lat, courierLocation.lng], 13);

    // Add tile layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    // Add courier marker
    courierMarker = L.marker([courierLocation.lat, courierLocation.lng], {
        icon: createCustomIcon('courier')
    }).addTo(map);

    courierMarker.bindPopup('Ваше местоположение').openPopup();

    // Add sample restaurant markers
    addSampleRestaurants();
}

// Create custom icons
function createCustomIcon(type) {
    const iconUrls = {
        courier: '🏃‍♂️',
        restaurant: '🍽️',
        customer: '🏠'
    };

    return L.divIcon({
        html: `<div style="font-size: 24px;">${iconUrls[type]}</div>`,
        iconSize: [30, 30],
        className: 'custom-marker'
    });
}

// Add sample restaurants
function addSampleRestaurants() {
    const restaurants = [
        { name: 'EVOS', lat: 41.315081, lng: 69.245562 },
        { name: 'Milliy Taom', lat: 41.305081, lng: 69.235562 },
        { name: 'Burger King', lat: 41.320081, lng: 69.250562 },
        { name: 'Лаваш', lat: 41.308081, lng: 69.238562 }
    ];

    restaurants.forEach(restaurant => {
        const marker = L.marker([restaurant.lat, restaurant.lng], {
            icon: createCustomIcon('restaurant')
        }).addTo(map);

        marker.bindPopup(`<b>${restaurant.name}</b><br>Ресторан`);
        restaurantMarkers.push(marker);
    });
}

// Initialize event listeners
function initializeEventListeners() {
    // Status bar
    document.querySelectorAll('.status-item').forEach(item => {
        item.addEventListener('click', function() {
            document.querySelectorAll('.status-item').forEach(i => i.classList.remove('active'));
            this.classList.add('active');
            updateCourierStatus(this.dataset.status);
        });
    });

    // Map controls
    document.getElementById('centerMap').addEventListener('click', centerMapOnCourier);
    document.getElementById('toggleMapStyle').addEventListener('click', toggleMapStyle);

    // Order accept buttons
    document.querySelectorAll('.btn-accept').forEach(btn => {
        btn.addEventListener('click', function() {
            const orderCard = this.closest('.order-card');
            acceptOrder(orderCard);
        });
    });

    // Bottom navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', function() {
            document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
            this.classList.add('active');
            handleNavigation(this.querySelector('span').textContent);
        });
    });

    // Notification button
    document.querySelector('.notification-btn').addEventListener('click', showNotifications);
}

// Update courier status
function updateCourierStatus(status) {
    console.log('Status changed to:', status);
    // Here you would send status to server
    showNotification(`Статус изменен: ${getStatusText(status)}`);
}

function getStatusText(status) {
    const statusTexts = {
        'available': 'Доступен',
        'busy': 'Занят',
        'offline': 'Офлайн'
    };
    return statusTexts[status] || status;
}

// Center map on courier
function centerMapOnCourier() {
    if (courierMarker) {
        map.setView([courierLocation.lat, courierLocation.lng], 15);
        courierMarker.openPopup();
    }
}

// Toggle map style
let currentMapStyle = 'street';
function toggleMapStyle() {
    // This is a simplified version - in production you'd switch between different tile layers
    currentMapStyle = currentMapStyle === 'street' ? 'satellite' : 'street';
    showNotification(`Стиль карты: ${currentMapStyle === 'street' ? 'Улицы' : 'Спутник'}`);
}

// Accept order
function acceptOrder(orderCard) {
    const orderId = orderCard.querySelector('.order-id').textContent;
    const orderAmount = orderCard.querySelector('.order-amount').textContent;
    
    // Show confirmation
    if (confirm(`Принять заказ ${orderId} на сумму ${orderAmount}?`)) {
        // Remove from available orders
        orderCard.style.transform = 'translateX(100%)';
        orderCard.style.opacity = '0';
        
        setTimeout(() => {
            orderCard.remove();
            showCurrentOrder(orderId);
        }, 300);

        showNotification(`Заказ ${orderId} принят!`);
    }
}

// Show current order
function showCurrentOrder(orderId) {
    const currentOrderDiv = document.getElementById('currentOrder');
    currentOrderDiv.style.display = 'block';
    currentOrderDiv.classList.add('slide-in-up');
    
    // Update order status
    const statusElement = currentOrderDiv.querySelector('.order-status');
    statusElement.textContent = 'В пути к ресторану';
    statusElement.style.background = '#fff3cd';
    statusElement.style.color = '#856404';

    // Add route to map
    addOrderRouteToMap();
}

// Add order route to map
function addOrderRouteToMap() {
    // Clear existing route markers
    customerMarkers.forEach(marker => map.removeLayer(marker));
    customerMarkers = [];

    // Add customer marker
    const customerLocation = { lat: 41.305081, lng: 69.235562 };
    const customerMarker = L.marker([customerLocation.lat, customerLocation.lng], {
        icon: createCustomIcon('customer')
    }).addTo(map);

    customerMarker.bindPopup('Адрес доставки').openPopup();
    customerMarkers.push(customerMarker);

    // Draw route (simplified - in production use routing service)
    const routeCoordinates = [
        [courierLocation.lat, courierLocation.lng],
        [41.315081, 69.245562], // Restaurant
        [customerLocation.lat, customerLocation.lng] // Customer
    ];

    const routeLine = L.polyline(routeCoordinates, {
        color: '#4caf50',
        weight: 4,
        opacity: 0.7
    }).addTo(map);

    // Fit map to show route
    map.fitBounds(routeLine, { padding: [50, 50] });
}

// Handle navigation
function handleNavigation(page) {
    console.log('Navigating to:', page);
    // Here you would implement page navigation
    showNotification(`Переход на страницу: ${page}`);
}

// Show notifications
function showNotifications() {
    const notifications = [
        'Новый заказ доступен',
        'Статус заказа #1230 изменен',
        'Бонус за доставку начислен'
    ];
    
    showNotification('Уведомления: ' + notifications.length);
}

// Show notification (toast)
function showNotification(message) {
    // Remove existing notification
    const existingToast = document.querySelector('.toast');
    if (existingToast) {
        existingToast.remove();
    }

    // Create new toast
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: #333;
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        z-index: 1000;
        font-size: 14px;
        box-shadow: 0 2px 10px rgba(0,0,0,0.2);
        animation: slideInDown 0.3s ease-out;
    `;

    document.body.appendChild(toast);

    // Remove after 3 seconds
    setTimeout(() => {
        toast.style.animation = 'slideOutUp 0.3s ease-out';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Simulate orders
function simulateOrders() {
    // Add new order every 30 seconds
    setInterval(() => {
        if (Math.random() > 0.7) { // 30% chance
            addNewOrder();
        }
    }, 30000);
}

// Add new order to the list
function addNewOrder() {
    const ordersList = document.getElementById('ordersList');
    const newOrderId = '#' + Math.floor(Math.random() * 9000 + 1000);
    
    const orderCard = document.createElement('div');
    orderCard.className = 'order-card slide-in-up';
    orderCard.innerHTML = `
        <div class="order-header">
            <div class="order-info">
                <span class="order-id">${newOrderId}</span>
                <span class="order-time">${getCurrentTime()}</span>
            </div>
            <div class="order-amount">${Math.floor(Math.random() * 50000 + 20000)} сум</div>
        </div>
        <div class="order-route-info">
            <div class="route-point-mini">
                <i class="fas fa-store"></i>
                <span>Ресторан (${(Math.random() * 3 + 0.5).toFixed(1)} км)</span>
            </div>
            <div class="route-point-mini">
                <i class="fas fa-home"></i>
                <span>Адрес клиента (${(Math.random() * 5 + 1).toFixed(1)} км)</span>
            </div>
        </div>
        <div class="order-footer">
            <div class="order-details">
                <span class="delivery-time">${Math.floor(Math.random() * 20 + 15)}-${Math.floor(Math.random() * 10 + 30)} мин</span>
                <span class="payment-type">${Math.random() > 0.5 ? 'Карта' : 'Наличные'}</span>
            </div>
            <button class="btn btn-accept">Принять</button>
        </div>
    `;

    ordersList.insertBefore(orderCard, ordersList.firstChild);

    // Add event listener to new accept button
    orderCard.querySelector('.btn-accept').addEventListener('click', function() {
        acceptOrder(orderCard);
    });

    showNotification(`Новый заказ ${newOrderId} доступен!`);
}

// Get current time
function getCurrentTime() {
    const now = new Date();
    return now.getHours().toString().padStart(2, '0') + ':' + 
           now.getMinutes().toString().padStart(2, '0');
}

// Update courier position (simulate movement)
function updateCourierPosition() {
    setInterval(() => {
        // Simulate small movement
        courierLocation.lat += (Math.random() - 0.5) * 0.001;
        courierLocation.lng += (Math.random() - 0.5) * 0.001;

        if (courierMarker) {
            courierMarker.setLatLng([courierLocation.lat, courierLocation.lng]);
        }
    }, 5000); // Update every 5 seconds
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInDown {
        from {
            transform: translate(-50%, -100%);
            opacity: 0;
        }
        to {
            transform: translate(-50%, 0);
            opacity: 1;
        }
    }

    @keyframes slideOutUp {
        from {
            transform: translate(-50%, 0);
            opacity: 1;
        }
        to {
            transform: translate(-50%, -100%);
            opacity: 0;
        }
    }

    .custom-marker {
        background: transparent;
        border: none;
        text-align: center;
    }
`;
document.head.appendChild(style);
