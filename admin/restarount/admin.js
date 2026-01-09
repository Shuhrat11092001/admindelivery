// Sample data
let restaurants = [
    {
        id: 1,
        name: "Uzum Tezkor Main",
        type: "restaurant",
        city: "tashkent",
        description: "Основное заведение сети",
        dishes: 45,
        orders: 234,
        rating: 4.8
    },
    {
        id: 2,
        name: "Uzum Cafe",
        type: "cafe",
        city: "samarkand",
        description: "Уютное кафе в центре города",
        dishes: 32,
        orders: 156,
        rating: 4.6
    }
];

let dishes = [
    {
        id: 1,
        restaurantId: 1,
        name: "Лагман",
        category: "main",
        price: 35000,
        description: "Традиционный узбекский лагман",
        images: ["lagman1.jpg", "lagman2.jpg"]
    },
    {
        id: 2,
        restaurantId: 1,
        name: "Плов",
        category: "main",
        price: 45000,
        description: "Ферганский плов",
        images: ["plov1.jpg"]
    }
];

let addresses = [
    {
        id: 1,
        restaurantId: 1,
        address: "ул. Амира Темура, 15",
        latitude: 41.3111,
        longitude: 69.2797,
        district: "Мирабадский",
        deliveryTime: 30
    }
];

let orders = [
    {
        id: 1001,
        customer: "Ахмедов А.",
        restaurant: "Uzum Tezkor Main",
        amount: 85000,
        status: "preparing",
        time: "14:30"
    }
];

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    initializeNavigation();
    renderRestaurants();
    renderDishes();
    renderAddresses();
    renderOrders();
    setupFormHandlers();
    setupFilters();
});

// Navigation
function initializeNavigation() {
    const navLinks = document.querySelectorAll('.sidebar-nav a');
    const sections = document.querySelectorAll('.content-section');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetSection = this.getAttribute('data-section');
            
            // Update active nav
            navLinks.forEach(l => l.parentElement.classList.remove('active'));
            this.parentElement.classList.add('active');
            
            // Show target section
            sections.forEach(section => {
                section.classList.remove('active');
                if (section.id === targetSection) {
                    section.classList.add('active');
                }
            });
        });
    });
}

// Modal functions
function showAddRestaurantModal() {
    document.getElementById('addRestaurantModal').classList.add('show');
}

function showAddDishModal() {
    document.getElementById('addDishModal').classList.add('show');
}

function showAddAddressModal() {
    document.getElementById('addAddressModal').classList.add('show');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('show');
}

// Close modal on outside click
document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', function(e) {
        if (e.target === this) {
            this.classList.remove('show');
        }
    });
});

// Render functions
function renderRestaurants() {
    const grid = document.getElementById('restaurantsGrid');
    grid.innerHTML = '';
    
    restaurants.forEach(restaurant => {
        const card = createRestaurantCard(restaurant);
        grid.appendChild(card);
    });
    
    updateRestaurantSelectors();
}

function createRestaurantCard(restaurant) {
    const card = document.createElement('div');
    card.className = 'restaurant-card';
    card.innerHTML = `
        <div class="restaurant-header">
            <div class="restaurant-logo">🍔</div>
            <div class="restaurant-info">
                <h3>${restaurant.name}</h3>
                <p>${getTypeLabel(restaurant.type)} • ${getCityLabel(restaurant.city)}</p>
            </div>
        </div>
        <p>${restaurant.description}</p>
        <div class="restaurant-stats">
            <div class="stat-item">
                <div class="stat-value">${restaurant.dishes}</div>
                <div class="stat-label">Блюд</div>
            </div>
            <div class="stat-item">
                <div class="stat-value">${restaurant.orders}</div>
                <div class="stat-label">Заказов</div>
            </div>
            <div class="stat-item">
                <div class="stat-value">${restaurant.rating}</div>
                <div class="stat-label">Рейтинг</div>
            </div>
        </div>
        <div class="restaurant-actions">
            <button class="btn-small btn-view" onclick="viewRestaurant(${restaurant.id})">Просмотр</button>
            <button class="btn-small btn-edit" onclick="editRestaurant(${restaurant.id})">Редактировать</button>
            <button class="btn-small btn-delete" onclick="deleteRestaurant(${restaurant.id})">Удалить</button>
        </div>
    `;
    return card;
}

function renderDishes() {
    const grid = document.getElementById('dishesGrid');
    grid.innerHTML = '';
    
    const restaurantId = document.getElementById('restaurantForDishes').value;
    const restaurantDishes = restaurantId 
        ? dishes.filter(d => d.restaurantId == restaurantId)
        : dishes;
    
    restaurantDishes.forEach(dish => {
        const card = createDishCard(dish);
        grid.appendChild(card);
    });
}

function createDishCard(dish) {
    const card = document.createElement('div');
    card.className = 'dish-card';
    
    // Создаем HTML для изображений
    let imageHtml = '';
    if (dish.images && dish.images.length > 0) {
        imageHtml = `<img src="https://picsum.photos/seed/${dish.images[0]}/280/180.jpg" alt="${dish.name}">`;
    } else {
        imageHtml = '<div class="dish-image-placeholder">🍽️</div>';
    }
    
    card.innerHTML = `
        <div class="dish-image">${imageHtml}</div>
        <div class="dish-info">
            <div class="dish-name">${dish.name}</div>
            <div class="dish-category">${getCategoryLabel(dish.category)}</div>
            <div class="dish-price">${dish.price.toLocaleString()} сум</div>
            <div class="dish-actions">
                <button class="btn-small btn-edit" onclick="editDish(${dish.id})">Редактировать</button>
                <button class="btn-small btn-delete" onclick="deleteDish(${dish.id})">Удалить</button>
            </div>
        </div>
    `;
    return card;
}

function renderAddresses() {
    const list = document.getElementById('addressesList');
    list.innerHTML = '';
    
    const restaurantId = document.getElementById('restaurantForAddresses').value;
    const restaurantAddresses = restaurantId 
        ? addresses.filter(a => a.restaurantId == restaurantId)
        : addresses;
    
    restaurantAddresses.forEach(address => {
        const item = createAddressItem(address);
        list.appendChild(item);
    });
}

function createAddressItem(address) {
    const item = document.createElement('div');
    item.className = 'address-item';
    item.innerHTML = `
        <div class="address-info">
            <h4>${address.address}</h4>
            <p>${address.district} район</p>
            <div class="address-meta">
                <span class="meta-item">📍 ${address.latitude}, ${address.longitude}</span>
                <span class="meta-item">⏱️ ${address.deliveryTime} мин</span>
            </div>
        </div>
        <div class="address-actions">
            <button class="btn-small btn-edit" onclick="editAddress(${address.id})">Редактировать</button>
            <button class="btn-small btn-delete" onclick="deleteAddress(${address.id})">Удалить</button>
        </div>
    `;
    return item;
}

function renderOrders() {
    const tbody = document.getElementById('ordersTableBody');
    tbody.innerHTML = '';
    
    orders.forEach(order => {
        const row = createOrderRow(order);
        tbody.appendChild(row);
    });
}

function createOrderRow(order) {
    const row = document.createElement('tr');
    row.innerHTML = `
        <td>#${order.id}</td>
        <td>${order.customer}</td>
        <td>${order.restaurant}</td>
        <td>${order.amount.toLocaleString()} сум</td>
        <td>
            <select class="status-select" onchange="updateOrderStatus(${order.id}, this.value)">
                <option value="pending" ${order.status === 'pending' ? 'selected' : ''}>Ожидает</option>
                <option value="preparing" ${order.status === 'preparing' ? 'selected' : ''}>Готовится</option>
                <option value="ready" ${order.status === 'ready' ? 'selected' : ''}>Готов</option>
                <option value="delivering" ${order.status === 'delivering' ? 'selected' : ''}>Доставляется</option>
                <option value="completed" ${order.status === 'completed' ? 'selected' : ''}>Завершен</option>
            </select>
        </td>
        <td>${order.time}</td>
        <td>
            <button class="btn-small btn-view" onclick="viewOrder(${order.id})">Просмотр</button>
        </td>
    `;
    return row;
}

// Form handlers
function setupFormHandlers() {
    // Add Restaurant Form
    document.getElementById('addRestaurantForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const formData = new FormData(this);
        const newRestaurant = {
            id: restaurants.length + 1,
            name: formData.get('name'),
            type: formData.get('type'),
            city: formData.get('city'),
            description: formData.get('description'),
            dishes: 0,
            orders: 0,
            rating: 0
        };
        restaurants.push(newRestaurant);
        renderRestaurants();
        closeModal('addRestaurantModal');
        this.reset();
        showNotification('Заведение успешно добавлено!');
    });

    // Add Dish Form
    document.getElementById('addDishForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const formData = new FormData(this);
        const restaurantId = document.getElementById('restaurantForDishes').value;
        
        if (!restaurantId) {
            showNotification('Пожалуйста, выберите заведение', 'error');
            return;
        }
        
        const newDish = {
            id: dishes.length + 1,
            restaurantId: parseInt(restaurantId),
            name: formData.get('name'),
            category: formData.get('category'),
            price: parseFloat(formData.get('price')),
            description: formData.get('description'),
            images: [] // В реальном приложении здесь будут загруженные изображения
        };
        dishes.push(newDish);
        renderDishes();
        closeModal('addDishModal');
        this.reset();
        showNotification('Блюдо успешно добавлено!');
    });

    // Edit Dish Form
    document.getElementById('editDishForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const formData = new FormData(this);
        const dishId = parseInt(formData.get('dishId'));
        
        const dish = dishes.find(d => d.id === dishId);
        if (dish) {
            dish.name = formData.get('name');
            dish.category = formData.get('category');
            dish.price = parseFloat(formData.get('price'));
            dish.description = formData.get('description');
            
            // В реальном приложении здесь будет обработка новых изображений
            const imageFiles = document.getElementById('editDishImages').files;
            if (imageFiles.length > 0) {
                // Добавляем новые изображения (имитация)
                for (let i = 0; i < imageFiles.length; i++) {
                    dish.images.push(`new_image_${Date.now()}_${i}.jpg`);
                }
            }
            
            renderDishes();
            closeModal('editDishModal');
            showNotification('Блюдо успешно обновлено!');
        }
    });

    // Add Address Form
    document.getElementById('addAddressForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const formData = new FormData(this);
        const restaurantId = document.getElementById('restaurantForAddresses').value;
        
        if (!restaurantId) {
            showNotification('Пожалуйста, выберите заведение', 'error');
            return;
        }
        
        const newAddress = {
            id: addresses.length + 1,
            restaurantId: parseInt(restaurantId),
            address: formData.get('address'),
            latitude: parseFloat(formData.get('latitude')),
            longitude: parseFloat(formData.get('longitude')),
            district: formData.get('district'),
            deliveryTime: parseInt(formData.get('deliveryTime'))
        };
        addresses.push(newAddress);
        renderAddresses();
        closeModal('addAddressModal');
        this.reset();
        showNotification('Адрес успешно добавлен!');
    });
}

// Filters
function setupFilters() {
    // Restaurant search
    document.getElementById('restaurantSearch').addEventListener('input', function() {
        const searchTerm = this.value.toLowerCase();
        const cards = document.querySelectorAll('.restaurant-card');
        
        cards.forEach(card => {
            const name = card.querySelector('h3').textContent.toLowerCase();
            const description = card.querySelector('p').textContent.toLowerCase();
            
            if (name.includes(searchTerm) || description.includes(searchTerm)) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
    });

    // City filter
    document.getElementById('cityFilter').addEventListener('change', function() {
        const city = this.value;
        const cards = document.querySelectorAll('.restaurant-card');
        
        cards.forEach(card => {
            const cardCity = card.querySelector('.restaurant-info p').textContent;
            
            if (!city || cardCity.includes(getCityLabel(city))) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
    });

    // Restaurant selectors for dishes and addresses
    document.getElementById('restaurantForDishes').addEventListener('change', renderDishes);
    document.getElementById('restaurantForAddresses').addEventListener('change', renderAddresses);
}

// Update selectors
function updateRestaurantSelectors() {
    const dishSelector = document.getElementById('restaurantForDishes');
    const addressSelector = document.getElementById('restaurantForAddresses');
    
    const options = '<option value="">Выберите заведение</option>' +
        restaurants.map(r => `<option value="${r.id}">${r.name}</option>`).join('');
    
    dishSelector.innerHTML = options;
    addressSelector.innerHTML = options;
}

// Action functions
function viewRestaurant(id) {
    const restaurant = restaurants.find(r => r.id === id);
    showNotification(`Просмотр заведения: ${restaurant.name}`);
}

function editRestaurant(id) {
    const restaurant = restaurants.find(r => r.id === id);
    showNotification(`Редактирование заведения: ${restaurant.name}`);
}

function deleteRestaurant(id) {
    if (confirm('Вы уверены, что хотите удалить это заведение?')) {
        restaurants = restaurants.filter(r => r.id !== id);
        renderRestaurants();
        showNotification('Заведение удалено');
    }
}

function editDish(id) {
    const dish = dishes.find(d => d.id === id);
    if (dish) {
        // Заполняем форму данными блюда
        document.getElementById('editDishId').value = dish.id;
        document.getElementById('editDishName').value = dish.name;
        document.getElementById('editDishCategory').value = dish.category;
        document.getElementById('editDishPrice').value = dish.price;
        document.getElementById('editDishDescription').value = dish.description || '';
        
        // Отображаем текущие изображения
        const currentImagesContainer = document.getElementById('currentDishImages');
        currentImagesContainer.innerHTML = '';
        
        if (dish.images && dish.images.length > 0) {
            dish.images.forEach((image, index) => {
                const imageDiv = document.createElement('div');
                imageDiv.className = 'current-image';
                imageDiv.innerHTML = `
                    <img src="https://picsum.photos/seed/${image}/100/100.jpg" alt="${dish.name}">
                    <button type="button" class="image-remove-btn" onclick="removeDishImage(${id}, ${index})">×</button>
                `;
                currentImagesContainer.appendChild(imageDiv);
            });
        }
        
        // Показываем модальное окно
        document.getElementById('editDishModal').classList.add('show');
    }
}

function removeDishImage(dishId, imageIndex) {
    const dish = dishes.find(d => d.id === dishId);
    if (dish && dish.images) {
        dish.images.splice(imageIndex, 1);
        editDish(dishId); // Перерисовываем изображения
        showNotification('Изображение удалено');
    }
}

function deleteDish(id) {
    if (confirm('Вы уверены, что хотите удалить это блюдо?')) {
        dishes = dishes.filter(d => d.id !== id);
        renderDishes();
        showNotification('Блюдо удалено');
    }
}

function editAddress(id) {
    const address = addresses.find(a => a.id === id);
    showNotification(`Редактирование адреса: ${address.address}`);
}

function deleteAddress(id) {
    if (confirm('Вы уверены, что хотите удалить этот адрес?')) {
        addresses = addresses.filter(a => a.id !== id);
        renderAddresses();
        showNotification('Адрес удален');
    }
}

function viewOrder(id) {
    const order = orders.find(o => o.id === id);
    showNotification(`Просмотр заказа #${order.id}`);
}

function updateOrderStatus(orderId, newStatus) {
    const order = orders.find(o => o.id === orderId);
    if (order) {
        const oldStatus = getStatusLabel(order.status);
        order.status = newStatus;
        const newStatusLabel = getStatusLabel(newStatus);
        
        showNotification(`Статус заказа #${orderId} изменен с "${oldStatus}" на "${newStatusLabel}"`);
        
        // Обновляем время в зависимости от статуса
        const now = new Date();
        order.time = now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
        
        // Перерисовываем таблицу заказов
        renderOrders();
    }
}

// Helper functions
function getTypeLabel(type) {
    const types = {
        restaurant: 'Ресторан',
        cafe: 'Кафе',
        fastfood: 'Быстрое питание',
        bakery: 'Пекарня',
        coffee: 'Кофейня',
        bar: 'Бар'
    };
    return types[type] || type;
}

function getCityLabel(city) {
    const cities = {
        tashkent: 'Ташкент',
        samarkand: 'Самарканд',
        bukhara: 'Бухара',
        andijan: 'Андижан',
        namangan: 'Наманган',
        fergana: 'Фергана',
        nukus: 'Нукус'
    };
    return cities[city] || city;
}

function getCategoryLabel(category) {
    const categories = {
        main: 'Основные блюда',
        appetizer: 'Закуски',
        dessert: 'Десерты',
        drink: 'Напитки'
    };
    return categories[category] || category;
}

function getStatusLabel(status) {
    const statuses = {
        pending: 'Ожидает',
        preparing: 'Готовится',
        ready: 'Готов',
        delivering: 'Доставляется',
        completed: 'Завершен'
    };
    return statuses[status] || status;
}

// Notification system
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        background: ${type === 'success' ? '#27ae60' : '#e74c3c'};
        color: white;
        border-radius: 8px;
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
        z-index: 2000;
        animation: slideInRight 0.3s ease-out;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease-out';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Add animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOutRight {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);
