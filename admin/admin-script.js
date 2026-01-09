// Sample data
let restaurants = [
    {
        id: 1,
        name: "Uzum Tezkor Main",
        type: "restaurant",
        city: "tashkent",
        address: "ул. Амира Темура, 15",
        phone: "+998 90 123 45 67",
        description: "Основное заведение сети с традиционной узбекской кухней",
        dishes: 45,
        orders: 234,
        rating: 4.8,
        logo: "uzum_main.jpg"
    },
    {
        id: 2,
        name: "Uzum Cafe",
        type: "cafe",
        city: "samarkand",
        address: "ул. Регистан, 8",
        phone: "+998 91 234 56 78",
        description: "Уютное кафе в центре Самарканда",
        dishes: 32,
        orders: 156,
        rating: 4.6,
        logo: "uzum_cafe.jpg"
    },
    {
        id: 3,
        name: "Uzum Fast Food",
        type: "fastfood",
        city: "bukhara",
        address: "ул. Бахоуддин Накшбанди, 12",
        phone: "+998 93 345 67 89",
        description: "Быстрое питание в центре Бухары",
        dishes: 28,
        orders: 189,
        rating: 4.5,
        logo: "uzum_fast.jpg"
    }
];

let couriers = [];
let categories = [];
let currentView = 'grid';
let currentTab = 'restaurants';
let restaurantToDelete = null;

const API_BASE_URL = 'http://localhost:8000/api';

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    loadRestaurants();
    loadCouriers();
    loadCategories();
    setupEventListeners();
});

// Setup event listeners
function setupEventListeners() {
    // Form submission
    const addRestaurantForm = document.getElementById('addRestaurantForm');
    if (addRestaurantForm) {
        addRestaurantForm.addEventListener('submit', handleAddRestaurant);
    }
    
    const addCourierForm = document.getElementById('addCourierForm');
    if (addCourierForm) {
        addCourierForm.addEventListener('submit', handleAddCourier);
    }
    
    const addCategoryForm = document.getElementById('addCategoryForm');
    if (addCategoryForm) {
        addCategoryForm.addEventListener('submit', handleAddCategory);
    }
    
    // Category icon preview
    const categoryIconInput = document.getElementById('categoryIconInput');
    if (categoryIconInput) {
        categoryIconInput.addEventListener('change', handleCategoryIconPreview);
    }
    
    // Search functionality
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', debounce(filterRestaurants, 300));
    }
    
    const cityFilter = document.getElementById('cityFilter');
    if (cityFilter) {
        cityFilter.addEventListener('change', filterRestaurants);
    }
    
    // Courier filters
    const courierStatusFilter = document.getElementById('courierStatusFilter');
    if (courierStatusFilter) {
        courierStatusFilter.addEventListener('change', filterCouriers);
    }
    
    const courierVehicleFilter = document.getElementById('courierVehicleFilter');
    if (courierVehicleFilter) {
        courierVehicleFilter.addEventListener('change', filterCouriers);
    }
    
    // Category filters
    const categoryStatusFilter = document.getElementById('categoryStatusFilter');
    if (categoryStatusFilter) {
        categoryStatusFilter.addEventListener('change', filterCategories);
    }
}

// Tab switching
function switchTab(tab) {
    currentTab = tab;
    
    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tab}"]`).classList.add('active');
    
    // Show/hide sections
    const restaurantsSection = document.getElementById('restaurantsSection');
    const categoriesSection = document.getElementById('categoriesSection');
    const couriersSection = document.getElementById('couriersSection');
    const restaurantSearch = document.getElementById('restaurantSearchContainer');
    
    if (tab === 'restaurants') {
        restaurantsSection.style.display = 'block';
        categoriesSection.style.display = 'none';
        couriersSection.style.display = 'none';
        restaurantSearch.style.display = 'flex';
    } else if (tab === 'categories') {
        restaurantsSection.style.display = 'none';
        categoriesSection.style.display = 'block';
        couriersSection.style.display = 'none';
        restaurantSearch.style.display = 'none';
    } else {
        restaurantsSection.style.display = 'none';
        categoriesSection.style.display = 'none';
        couriersSection.style.display = 'block';
        restaurantSearch.style.display = 'none';
    }
}

// Load restaurants from API
async function loadRestaurants() {
    try {
        const response = await fetch(`${API_BASE_URL}/restaurants`);
        if (response.ok) {
            restaurants = await response.json();
            renderRestaurants();
        } else {
            console.error('Error loading restaurants:', response.statusText);
            loadMockRestaurants();
        }
    } catch (error) {
        console.error('Network error:', error);
        loadMockRestaurants();
    }
}

// Load mock restaurants for demo
function loadMockRestaurants() {
    restaurants = [
        {
            id: 1,
            name: "Uzum Tezkor Main",
            type: "restaurant",
            city: "tashkent",
            address: "ул. Амира Темура, 15",
            phone: "+998 90 123 45 67",
            description: "Основное заведение сети с традиционной узбекской кухней",
            dishes: 45,
            orders: 234,
            rating: 4.8,
            logo: "uzum_main.jpg"
        },
        {
            id: 2,
            name: "Uzum Cafe",
            type: "cafe",
            city: "samarkand",
            address: "ул. Регистан, 8",
            phone: "+998 91 234 56 78",
            description: "Уютное кафе в центре Самарканда",
            dishes: 32,
            orders: 156,
            rating: 4.6,
            logo: "uzum_cafe.jpg"
        },
        {
            id: 3,
            name: "Uzum Fast Food",
            type: "fastfood",
            city: "bukhara",
            address: "ул. Бахоуддин Накшбанди, 12",
            phone: "+998 93 345 67 89",
            description: "Быстрое питание в центре Бухары",
            dishes: 28,
            orders: 189,
            rating: 4.5,
            logo: "uzum_fast.jpg"
        }
    ];
    renderRestaurants();
}

// Load couriers from API
async function loadCouriers() {
    try {
        const response = await fetch(`${API_BASE_URL}/couriers`);
        if (response.ok) {
            couriers = await response.json();
            renderCouriers();
        } else {
            console.error('Error loading couriers:', response.statusText);
            loadMockCouriers();
        }
    } catch (error) {
        console.error('Network error:', error);
        loadMockCouriers();
    }
}

// Load mock couriers for demo
function loadMockCouriers() {
    couriers = [
        {
            id: 1,
            name: 'Али Каримов',
            phone: '+998901234567',
            vehicle_type: 'bike',
            license_plate: null,
            is_active: true,
            rating: 4.8,
            total_deliveries: 156,
            current_status: 'available'
        },
        {
            id: 2,
            name: 'Ботир Мамажонов',
            phone: '+998912345678',
            vehicle_type: 'car',
            license_plate: 'A123BC',
            is_active: true,
            rating: 4.6,
            total_deliveries: 89,
            current_status: 'to_restaurant'
        },
        {
            id: 3,
            name: 'Гульнора Рахимова',
            phone: '+998933456789',
            vehicle_type: 'scooter',
            license_plate: null,
            is_active: true,
            rating: 4.9,
            total_deliveries: 234,
            current_status: 'waiting_pickup'
        }
    ];
    renderCouriers();
}

// Render restaurants
function renderRestaurants() {
    const container = document.getElementById('restaurantsContainer');
    const emptyState = document.getElementById('emptyState');
    
    if (restaurants.length === 0) {
        container.style.display = 'none';
        emptyState.style.display = 'block';
        return;
    }
    
    container.style.display = 'grid';
    emptyState.style.display = 'none';
    container.innerHTML = '';
    
    restaurants.forEach(restaurant => {
        const card = createRestaurantCard(restaurant);
        container.appendChild(card);
    });
}

// Create restaurant card
function createRestaurantCard(restaurant) {
    const card = document.createElement('div');
    card.className = 'restaurant-card';
    
    // Определяем иконку в зависимости от типа ресторана
    const getRestaurantIcon = (type) => {
        const icons = {
            'fastfood': '🍔',
            'national': '🍲',
            'pizza': '🍕',
            'sushi': '🍱',
            'cafe': '☕',
            'restaurant': '🍽️'
        };
        return icons[type] || '🍽️';
    };
    
    // Генерируем случайное время доставки
    const deliveryTime = `${20 + Math.floor(Math.random() * 20)}–${30 + Math.floor(Math.random() * 20)} мин`;
    
    // Определяем есть ли бесплатная доставка и скидки
    const hasFreeDelivery = restaurant.rating > 4.5;
    const hasDiscount = Math.random() > 0.5;
    
    card.innerHTML = `
        <div class="card-image-container">
            <div class="restaurant-logo">${getRestaurantIcon(restaurant.type)}</div>
            ${hasFreeDelivery ? '<span class="delivery-info">🚶 Доставка бесплатно</span>' : ''}
            ${hasDiscount ? `
                <div class="discount-info">
                    <span class="discount-badge">Скидки</span>
                    <span class="discount-details">на ряд блюд</span>
                </div>
            ` : ''}
            <span class="delivery-time">${deliveryTime}</span>
        </div>
        
        <div class="card-details">
            <div class="restaurant-info">
                <h3>${restaurant.name}</h3>
                <p>${getTypeLabel(restaurant.type)} • ${getCityLabel(restaurant.city)}</p>
                <div class="restaurant-stats">
                    <div class="stat-item">
                        <span class="stat-value">${restaurant.dishes || 0}</span>
                        <span class="stat-label">Блюд</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-value">${restaurant.orders || 0}</span>
                        <span class="stat-label">Заказов</span>
                    </div>
                </div>
            </div>
            <div class="rating">⭐ ${restaurant.rating || 0}</div>
        </div>
        
        <div class="restaurant-actions">
            <button class="btn-small btn-edit" onclick="editRestaurant(${restaurant.id})">Редактировать</button>
            <button class="btn-small btn-delete" onclick="deleteRestaurant(${restaurant.id})">Удалить</button>
        </div>
    `;
    return card;
}

// Update statistics
function updateStatistics() {
    const totalRestaurants = restaurants.length;
    const totalDishes = restaurants.reduce((sum, r) => sum + r.dishes, 0);
    const totalOrders = restaurants.reduce((sum, r) => sum + r.orders, 0);
    const avgRating = (restaurants.reduce((sum, r) => sum + r.rating, 0) / totalRestaurants).toFixed(1);
    
    document.getElementById('totalRestaurants').textContent = totalRestaurants;
    document.getElementById('totalDishes').textContent = totalDishes;
    document.getElementById('totalOrders').textContent = totalOrders;
    document.getElementById('avgRating').textContent = avgRating;
}

// Filter restaurants
function filterRestaurants() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const cityFilter = document.getElementById('cityFilter').value;
    
    const filteredRestaurants = restaurants.filter(restaurant => {
        const matchesSearch = !searchTerm || 
            restaurant.name.toLowerCase().includes(searchTerm) ||
            restaurant.city.toLowerCase().includes(searchTerm) ||
            restaurant.address.toLowerCase().includes(searchTerm);
        
        const matchesCity = !cityFilter || restaurant.city === cityFilter;
        
        return matchesSearch && matchesCity;
    });
    
    renderFilteredRestaurants(filteredRestaurants);
}

function renderFilteredRestaurants(filtered) {
    const container = document.getElementById('restaurantsContainer');
    const emptyState = document.getElementById('emptyState');
    
    if (filtered.length === 0) {
        container.style.display = 'none';
        emptyState.style.display = 'block';
        return;
    }
    
    container.style.display = 'grid';
    emptyState.style.display = 'none';
    container.innerHTML = '';
    
    filtered.forEach(restaurant => {
        const card = createRestaurantCard(restaurant);
        container.appendChild(card);
    });
}

// View toggle
function setView(view) {
    currentView = view;
    const container = document.getElementById('restaurantsContainer');
    const buttons = document.querySelectorAll('.view-btn');
    
    buttons.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.view === view) {
            btn.classList.add('active');
        }
    });
    
    if (view === 'list') {
        container.classList.add('list-view');
    } else {
        container.classList.remove('list-view');
    }
}

// Modal functions
function showAddRestaurantModal() {
    document.getElementById('addRestaurantModal').classList.add('show');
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

// Form handlers
function handleAddRestaurant(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    const newRestaurant = {
        id: restaurants.length + 1,
        name: formData.get('name'),
        type: formData.get('type'),
        city: formData.get('city'),
        address: formData.get('address'),
        phone: formData.get('phone'),
        description: formData.get('description'),
        dishes: 0,
        orders: 0,
        rating: 0,
        logo: null
    };
    
    restaurants.push(newRestaurant);
    renderRestaurants();
    updateStatistics();
    closeModal('addRestaurantModal');
    e.target.reset();
    showNotification('Ресторан успешно добавлен!');
}

// Restaurant actions
function editRestaurant(id) {
    const restaurant = restaurants.find(r => r.id === id);
    showNotification(`Редактирование ресторана: ${restaurant.name}`);
}

function deleteRestaurant(id) {
    restaurantToDelete = id;
    document.getElementById('deleteModal').classList.add('show');
}

function confirmDelete() {
    if (restaurantToDelete) {
        const restaurant = restaurants.find(r => r.id === restaurantToDelete);
        restaurants = restaurants.filter(r => r.id !== restaurantToDelete);
        renderRestaurants();
        updateStatistics();
        closeModal('deleteModal');
        showNotification(`Ресторан "${restaurant.name}" удален`);
        restaurantToDelete = null;
    }
}

// Utility functions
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
        fergana: 'Фергана'
    };
    return cities[city] || city;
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
        max-width: 300px;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease-out';
        setTimeout(() => {
            if (document.body.contains(notification)) {
                document.body.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// Debounce function for search
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Logout function
function logout() {
    if (confirm('Вы уверены, что хотите выйти из системы?')) {
        showNotification('Выход из системы...');
        setTimeout(() => {
            window.location.href = '#login';
        }, 1500);
    }
}

// Render couriers
function renderCouriers() {
    const container = document.getElementById('couriersContainer');
    const emptyState = document.getElementById('couriersEmptyState');
    
    if (!container) {
        console.error('Couriers container not found');
        return;
    }
    
    if (couriers.length === 0) {
        container.style.display = 'none';
        if (emptyState) {
            emptyState.style.display = 'block';
        }
        return;
    }
    
    container.style.display = 'grid';
    if (emptyState) {
        emptyState.style.display = 'none';
    }
    container.innerHTML = '';
    
    couriers.forEach(courier => {
        const card = createCourierCard(courier);
        container.appendChild(card);
    });
}

// Create courier card
function createCourierCard(courier) {
    const card = document.createElement('div');
    card.className = 'courier-card';
    
    const getStatusClass = (status) => {
        const statusClasses = {
            'available': 'status-available',
            'to_restaurant': 'status-to_restaurant',
            'waiting_pickup': 'status-waiting_pickup',
            'to_client': 'status-to_client',
            'waiting_delivery': 'status-waiting_delivery'
        };
        return statusClasses[status] || 'status-available';
    };
    
    const getStatusText = (status) => {
        const statusTexts = {
            'available': 'Доступен',
            'to_restaurant': 'В пути до заведения',
            'waiting_pickup': 'В ожидании выдачи',
            'to_client': 'В пути до клиента',
            'waiting_delivery': 'В ожидании приема доставки'
        };
        return statusTexts[status] || 'Доступен';
    };
    
    const getVehicleIcon = (type) => {
        const icons = {
            'car': '🚗',
            'bike': '🚴',
            'scooter': '🛵',
            'walking': '🚶'
        };
        return icons[type] || '🛵';
    };
    
    const getVehicleText = (type) => {
        const texts = {
            'car': 'Машина',
            'bike': 'Велосипед',
            'scooter': 'Самокат',
            'walking': 'Пешком'
        };
        return texts[type] || 'Самокат';
    };
    
    card.innerHTML = `
        <div class="courier-header">
            <div class="courier-avatar">👤</div>
            <div class="courier-info">
                <h3>${courier.name}</h3>
                <div class="courier-phone">📱 ${courier.phone}</div>
            </div>
        </div>
        
        <div class="courier-status ${getStatusClass(courier.current_status || 'available')}">
            ${getStatusText(courier.current_status || 'available')}
        </div>
        
        <div class="courier-details">
            <div class="detail-item">
                <span class="detail-label">Транспорт</span>
                <span class="detail-value">${getVehicleIcon(courier.vehicle_type)} ${getVehicleText(courier.vehicle_type)}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Номер</span>
                <span class="detail-value">${courier.license_plate || '—'}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Рейтинг</span>
                <span class="detail-value">⭐ ${courier.rating || 0}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Доставок</span>
                <span class="detail-value">${courier.total_deliveries || 0}</span>
            </div>
        </div>
        
        <div class="courier-stats">
            <div class="courier-stat">
                <span class="courier-stat-value">${courier.total_deliveries || 0}</span>
                <span class="courier-stat-label">Всего доставок</span>
            </div>
            <div class="courier-stat">
                <span class="courier-stat-value">${courier.rating || 0}</span>
                <span class="courier-stat-label">Рейтинг</span>
            </div>
        </div>
        
        <div class="courier-actions">
            <button class="btn-small btn-edit" onclick="editCourier(${courier.id})">Редактировать</button>
            <button class="btn-small btn-delete" onclick="deleteCourier(${courier.id})">Удалить</button>
        </div>
    `;
    return card;
}

// Filter couriers
function filterCouriers() {
    const statusFilter = document.getElementById('courierStatusFilter')?.value || '';
    const vehicleFilter = document.getElementById('courierVehicleFilter')?.value || '';
    
    const filteredCouriers = couriers.filter(courier => {
        const matchesStatus = !statusFilter || (courier.current_status || 'available') === statusFilter;
        const matchesVehicle = !vehicleFilter || courier.vehicle_type === vehicleFilter;
        
        return matchesStatus && matchesVehicle;
    });
    
    // Временно заменяем массив для рендеринга
    const originalCouriers = couriers;
    couriers = filteredCouriers;
    renderCouriers();
    couriers = originalCouriers;
}

// Handle add courier
async function handleAddCourier(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const courierData = {
        name: formData.get('name'),
        phone: formData.get('phone'),
        vehicle_type: formData.get('vehicle_type'),
        license_plate: formData.get('license_plate') || null,
        rating: parseFloat(formData.get('rating')) || 5.0,
        is_active: true
    };
    
    try {
        const response = await fetch(`${API_BASE_URL}/couriers`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(courierData)
        });
        
        if (response.ok) {
            const newCourier = await response.json();
            couriers.push(newCourier);
            renderCouriers();
            closeModal('addCourierModal');
            showNotification('Курьер успешно добавлен!');
            event.target.reset();
        } else {
            const error = await response.json();
            throw new Error(error.detail || 'Ошибка создания курьера');
        }
    } catch (error) {
        console.error('Error creating courier:', error);
        showNotification(error.message, 'error');
    }
}

// Show add courier modal
function showAddCourierModal() {
    document.getElementById('addCourierModal').style.display = 'block';
}

// Edit courier (placeholder)
function editCourier(id) {
    const courier = couriers.find(c => c.id === id);
    if (courier) {
        showNotification(`Редактирование курьера: ${courier.name}`, 'info');
    }
}

// Load categories from API
async function loadCategories() {
    try {
        const response = await fetch(`${API_BASE_URL}/categories`);
        if (response.ok) {
            categories = await response.json();
            renderCategories();
        } else {
            console.error('Error loading categories:', response.statusText);
            loadMockCategories();
        }
    } catch (error) {
        console.error('Network error:', error);
        loadMockCategories();
    }
}

// Load mock categories for demo
function loadMockCategories() {
    categories = [
        {
            id: 1,
            name: 'Бургеры',
            description: 'Американские бургеры и сэндвичи',
            icon: '🍔',
            is_active: true,
            restaurant_count: 12
        },
        {
            id: 2,
            name: 'Пицца',
            description: 'Итальянская пицца на любой вкус',
            icon: '🍕',
            is_active: true,
            restaurant_count: 8
        },
        {
            id: 3,
            name: 'Лаваш',
            description: 'Узбекские лаваши и шаурма',
            icon: '🌯',
            is_active: true,
            restaurant_count: 15
        },
        {
            id: 4,
            name: 'Национальная кухня',
            description: 'Традиционные узбекские блюда',
            icon: '🍲',
            is_active: true,
            restaurant_count: 20
        },
        {
            id: 5,
            name: 'Десерты',
            description: 'Сладости и выпечка',
            icon: '🍰',
            is_active: false,
            restaurant_count: 5
        }
    ];
    renderCategories();
}

// Render categories
function renderCategories() {
    const container = document.getElementById('categoriesContainer');
    const emptyState = document.getElementById('categoriesEmptyState');
    
    if (!container) {
        console.error('Categories container not found');
        return;
    }
    
    if (categories.length === 0) {
        container.style.display = 'none';
        if (emptyState) {
            emptyState.style.display = 'block';
        }
        return;
    }
    
    container.style.display = 'grid';
    if (emptyState) {
        emptyState.style.display = 'none';
    }
    container.innerHTML = '';
    
    categories.forEach(category => {
        const card = createCategoryCard(category);
        container.appendChild(card);
    });
}

// Create category card
function createCategoryCard(category) {
    const card = document.createElement('div');
    card.className = 'category-card';
    
    const statusClass = category.is_active ? 'status-active' : 'status-inactive';
    const statusText = category.is_active ? 'Активна' : 'Неактивна';
    
    card.innerHTML = `
        <div class="category-header">
            <div class="category-icon">${category.icon || '🏷️'}</div>
            <div class="category-info">
                <h3>${category.name}</h3>
                <p class="category-description">${category.description || 'Нет описания'}</p>
            </div>
        </div>
        
        <div class="category-stats">
            <div class="category-stat">
                <span class="category-stat-value">${category.restaurant_count || 0}</span>
                <span class="category-stat-label">Ресторанов</span>
            </div>
        </div>
        
        <div class="category-status ${statusClass}">
            ${statusText}
        </div>
        
        <div class="category-actions">
            <button class="btn-small btn-edit" onclick="editCategory(${category.id})">Редактировать</button>
            <button class="btn-small btn-delete" onclick="deleteCategory(${category.id})">Удалить</button>
        </div>
    `;
    return card;
}

// Filter categories
function filterCategories() {
    const statusFilter = document.getElementById('categoryStatusFilter')?.value || '';
    
    const filteredCategories = categories.filter(category => {
        if (statusFilter === '') return true;
        return category.is_active.toString() === statusFilter;
    });
    
    // Временно заменяем массив для рендеринга
    const originalCategories = categories;
    categories = filteredCategories;
    renderCategories();
    categories = originalCategories;
}

// Handle category icon preview
function handleCategoryIconPreview(event) {
    const file = event.target.files[0];
    const preview = document.getElementById('iconPreview');
    const previewImage = document.getElementById('previewImage');
    
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            previewImage.src = e.target.result;
            preview.style.display = 'block';
        };
        reader.readAsDataURL(file);
    } else {
        preview.style.display = 'none';
    }
}

// Handle add category
async function handleAddCategory(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const iconFile = formData.get('icon');
    
    // Create a new FormData for file upload
    const uploadFormData = new FormData();
    uploadFormData.append('name', formData.get('name'));
    uploadFormData.append('description', formData.get('description') || '');
    uploadFormData.append('is_active', formData.get('is_active'));
    
    // Only append icon if a file is selected
    if (iconFile && iconFile.size > 0) {
        uploadFormData.append('icon', iconFile);
    }
    
    const editingId = event.target.dataset.editingId;
    const isEditing = editingId !== undefined;
    
    try {
        let response;
        if (isEditing) {
            // Update existing category
            response = await fetch(`${API_BASE_URL}/categories/${editingId}`, {
                method: 'PUT',
                body: uploadFormData
            });
        } else {
            // Create new category
            response = await fetch(`${API_BASE_URL}/categories`, {
                method: 'POST',
                body: uploadFormData
            });
        }
        
        if (response.ok) {
            const updatedCategory = await response.json();
            
            if (isEditing) {
                // Update existing category in array
                const index = categories.findIndex(c => c.id === parseInt(editingId));
                if (index !== -1) {
                    categories[index] = updatedCategory;
                }
                showNotification('Категория успешно обновлена!');
            } else {
                // Add new category to array
                categories.push(updatedCategory);
                showNotification('Категория успешно добавлена!');
            }
            
            renderCategories();
            closeModal('addCategoryModal');
            event.target.reset();
            
            // Reset form state
            delete event.target.dataset.editingId;
            document.querySelector('#addCategoryModal h3').textContent = 'Добавить категорию';
            document.querySelector('#addCategoryForm .btn-primary').textContent = 'Добавить категорию';
        } else {
            const error = await response.json();
            throw new Error(error.detail || (isEditing ? 'Ошибка обновления категории' : 'Ошибка создания категории'));
        }
    } catch (error) {
        console.error('Error saving category:', error);
        showNotification(error.message, 'error');
    }
}

// Show add category modal
function showAddCategoryModal() {
    // Reset form
    const form = document.getElementById('addCategoryForm');
    form.reset();
    delete form.dataset.editingId;
    
    // Reset modal title and button
    document.querySelector('#addCategoryModal h3').textContent = 'Добавить категорию';
    document.querySelector('#addCategoryForm .btn-primary').textContent = 'Добавить категорию';
    
    // Show modal
    document.getElementById('addCategoryModal').style.display = 'block';
}

// Edit category
async function editCategory(id) {
    const category = categories.find(c => c.id === id);
    if (category) {
        // Fill the form with existing data
        document.getElementById('addCategoryForm').name.value = category.name;
        document.getElementById('addCategoryForm').description.value = category.description || '';
        document.getElementById('addCategoryForm').icon.value = category.icon || '';
        document.getElementById('addCategoryForm').is_active.value = category.is_active.toString();
        
        // Change modal title and button
        document.querySelector('#addCategoryModal h3').textContent = 'Редактировать категорию';
        document.querySelector('#addCategoryForm .btn-primary').textContent = 'Сохранить изменения';
        
        // Store editing category ID
        document.getElementById('addCategoryForm').dataset.editingId = id;
        
        // Show modal
        document.getElementById('addCategoryModal').style.display = 'block';
    }
}

// Delete category
async function deleteCategory(id) {
    const category = categories.find(c => c.id === id);
    if (category) {
        if (confirm(`Удалить категорию "${category.name}"?`)) {
            try {
                const response = await fetch(`${API_BASE_URL}/categories/${id}`, {
                    method: 'DELETE'
                });
                
                if (response.ok) {
                    categories = categories.filter(c => c.id !== id);
                    renderCategories();
                    showNotification('Категория успешно удалена');
                } else {
                    const error = await response.json();
                    throw new Error(error.detail || 'Ошибка удаления категории');
                }
            } catch (error) {
                console.error('Error deleting category:', error);
                showNotification(error.message, 'error');
            }
        }
    }
}

// Delete courier (placeholder)
function deleteCourier(id) {
    const courier = couriers.find(c => c.id === id);
    if (courier) {
        if (confirm(`Удалить курьера ${courier.name}?`)) {
            couriers = couriers.filter(c => c.id !== id);
            renderCouriers();
            showNotification('Курьер удален');
        }
    }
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
