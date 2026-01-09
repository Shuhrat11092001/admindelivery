// API Configuration
const API_BASE_URL = 'http://localhost:8000/api';

// Sample data (будет заменено данными из API)
let restaurants = [];
let dishCategories = [];
let currentView = 'grid';
let restaurantToDelete = null;

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    loadRestaurants();
    setupEventListeners();
});

// Setup event listeners
function setupEventListeners() {
    // Form submission
    const addRestaurantForm = document.getElementById('addRestaurantForm');
    if (addRestaurantForm) {
        addRestaurantForm.addEventListener('submit', handleAddRestaurant);
    }
    
    // Search functionality
    const searchInput = document.getElementById('restaurantSearch');
    if (searchInput) {
        searchInput.addEventListener('input', debounce(filterRestaurants, 300));
    }
    
    const cityFilter = document.getElementById('cityFilter');
    if (cityFilter) {
        cityFilter.addEventListener('change', filterRestaurants);
    }
    
    // Dish categories functionality
    const addDishCategoryForm = document.getElementById('addDishCategoryForm');
    if (addDishCategoryForm) {
        addDishCategoryForm.addEventListener('submit', handleAddDishCategory);
    }
    
    const restaurantForDishCategories = document.getElementById('restaurantForDishCategories');
    if (restaurantForDishCategories) {
        restaurantForDishCategories.addEventListener('change', loadDishCategories);
    }
    
    // Navigation functionality
    const navLinks = document.querySelectorAll('.sidebar-nav a');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const section = this.getAttribute('data-section');
            switchSection(section);
        });
    });
}

// Switch between sections
function switchSection(sectionName) {
    // Update active nav link
    const navLinks = document.querySelectorAll('.sidebar-nav a');
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('data-section') === sectionName) {
            link.classList.add('active');
        }
    });
    
    // Hide all sections
    const sections = document.querySelectorAll('.content-section');
    sections.forEach(section => {
        section.classList.remove('active');
    });
    
    // Show selected section
    const targetSection = document.getElementById(sectionName);
    if (targetSection) {
        targetSection.classList.add('active');
    }
    
    // Update header title
    const headerTitle = document.querySelector('.content-header h1');
    const headerActions = document.querySelector('.header-actions');
    
    switch(sectionName) {
        case 'restaurants':
            headerTitle.textContent = 'Управление заведениями';
            headerActions.innerHTML = `
                <button class="btn-primary" onclick="showAddRestaurantModal()">
                    + Добавить заведение
                </button>
            `;
            break;
        case 'dishes':
            headerTitle.textContent = 'Управление блюдами';
            headerActions.innerHTML = `
                <button class="btn-primary" onclick="showAddDishModal()">
                    + Добавить блюдо
                </button>
            `;
            break;
        case 'dish-categories':
            headerTitle.textContent = 'Управление категориями блюд';
            headerActions.innerHTML = `
                <button class="btn-primary" onclick="showAddDishCategoryModal()">
                    + Добавить категорию
                </button>
            `;
            break;
        case 'addresses':
            headerTitle.textContent = 'Управление адресами';
            headerActions.innerHTML = `
                <button class="btn-primary" onclick="showAddAddressModal()">
                    + Добавить адрес
                </button>
            `;
            break;
        case 'orders':
            headerTitle.textContent = 'Управление заказами';
            headerActions.innerHTML = '';
            break;
        case 'profile':
            headerTitle.textContent = 'Профиль администратора';
            headerActions.innerHTML = '';
            break;
    }
}

// API Functions
async function loadRestaurants() {
    try {
        const response = await fetch(`${API_BASE_URL}/restaurants`);
        if (response.ok) {
            restaurants = await response.json();
            renderRestaurants();
            updateStatistics();
        } else {
            console.error('Error loading restaurants:', response.statusText);
            showNotification('Ошибка загрузки ресторанов', 'error');
        }
    } catch (error) {
        console.error('Network error:', error);
        showNotification('Ошибка сети', 'error');
        // Загрузка демо-данных при ошибке
        loadDemoData();
    }
}

async function createRestaurant(restaurantData) {
    try {
        const response = await fetch(`${API_BASE_URL}/restaurants`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(restaurantData)
        });
        
        if (response.ok) {
            const newRestaurant = await response.json();
            restaurants.push(newRestaurant);
            renderRestaurants();
            updateStatistics();
            showNotification('Ресторан успешно добавлен!');
            return newRestaurant;
        } else {
            const error = await response.json();
            throw new Error(error.detail || 'Ошибка создания ресторана');
        }
    } catch (error) {
        console.error('Error creating restaurant:', error);
        showNotification(error.message, 'error');
        throw error;
    }
}

async function updateRestaurant(id, restaurantData) {
    try {
        const response = await fetch(`${API_BASE_URL}/restaurants/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(restaurantData)
        });
        
        if (response.ok) {
            const updatedRestaurant = await response.json();
            const index = restaurants.findIndex(r => r.id === id);
            if (index !== -1) {
                restaurants[index] = updatedRestaurant;
                renderRestaurants();
                updateStatistics();
                showNotification('Ресторан успешно обновлен!');
            }
            return updatedRestaurant;
        } else {
            const error = await response.json();
            throw new Error(error.detail || 'Ошибка обновления ресторана');
        }
    } catch (error) {
        console.error('Error updating restaurant:', error);
        showNotification(error.message, 'error');
        throw error;
    }
}

async function deleteRestaurantFromAPI(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/restaurants/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            restaurants = restaurants.filter(r => r.id !== id);
            renderRestaurants();
            updateStatistics();
            showNotification('Ресторан удален');
            return true;
        } else {
            const error = await response.json();
            throw new Error(error.detail || 'Ошибка удаления ресторана');
        }
    } catch (error) {
        console.error('Error deleting restaurant:', error);
        showNotification(error.message, 'error');
        throw error;
    }
}

// Demo data for fallback
function loadDemoData() {
    restaurants = [
        {
            id: 1,
            name: "EVOS",
            type: "fastfood",
            city: "Ташкент",
            address: "ул. Амира Темура, 15",
            phone: "+998 90 123 45 67",
            description: "Популярная сеть быстрого питания",
            dishes_count: 25,
            orders_count: 1234,
            rating: 4.6,
            logo_url: null,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        },
        {
            id: 2,
            name: "KFC",
            type: "fastfood",
            city: "Ташкент",
            address: "ул. Буюк Ипак Йули, 32",
            phone: "+998 91 234 56 78",
            description: "Кентукки Фрайд Чикен",
            dishes_count: 18,
            orders_count: 987,
            rating: 4.5,
            logo_url: null,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        }
    ];
    renderRestaurants();
    updateStatistics();
}

// Render restaurants
function renderRestaurants() {
    const container = document.getElementById('restaurantsGrid');
    const emptyState = document.getElementById('emptyState');
    
    if (!container) {
        console.error('Restaurants container not found');
        return;
    }
    
    if (restaurants.length === 0) {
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
                <p>${restaurant.type} • ${restaurant.city}</p>
                <div class="restaurant-stats">
                    <div class="stat-item">
                        <span class="stat-value">${restaurant.dishes_count || 0}</span>
                        <span class="stat-label">Блюд</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-value">${restaurant.orders_count || 0}</span>
                        <span class="stat-label">Заказов</span>
                    </div>
                </div>
            </div>
            <div class="rating">⭐ ${restaurant.rating || 0}</div>
        </div>
        
        <div class="restaurant-actions">
            <button class="btn-small edit" onclick="editRestaurant(${restaurant.id})">Редактировать</button>
            <button class="btn-small delete" onclick="deleteRestaurant(${restaurant.id})">Удалить</button>
        </div>
    `;
    return card;
}

// Update statistics
function updateStatistics() {
    const totalRestaurants = restaurants.length;
    const totalDishes = restaurants.reduce((sum, r) => sum + (r.dishes_count || 0), 0);
    const totalOrders = restaurants.reduce((sum, r) => sum + (r.orders_count || 0), 0);
    const avgRating = totalRestaurants > 0 
        ? (restaurants.reduce((sum, r) => sum + (r.rating || 0), 0) / totalRestaurants).toFixed(1)
        : 0;
    
    const totalRestaurantsEl = document.getElementById('totalRestaurants');
    const totalDishesEl = document.getElementById('totalDishes');
    const totalOrdersEl = document.getElementById('totalOrders');
    const avgRatingEl = document.getElementById('avgRating');
    
    if (totalRestaurantsEl) totalRestaurantsEl.textContent = totalRestaurants;
    if (totalDishesEl) totalDishesEl.textContent = totalDishes;
    if (totalOrdersEl) totalOrdersEl.textContent = totalOrders;
    if (avgRatingEl) avgRatingEl.textContent = avgRating;
}

// Filter restaurants
function filterRestaurants() {
    const searchTerm = document.getElementById('restaurantSearch')?.value.toLowerCase() || '';
    const cityFilter = document.getElementById('cityFilter')?.value || '';
    
    const filteredRestaurants = restaurants.filter(restaurant => {
        const matchesSearch = !searchTerm || 
            restaurant.name.toLowerCase().includes(searchTerm) ||
            restaurant.city.toLowerCase().includes(searchTerm) ||
            restaurant.address.toLowerCase().includes(searchTerm);
        
        const matchesCity = !cityFilter || restaurant.city === cityFilter;
        
        return matchesSearch && matchesCity;
    });
    
    // Временно заменяем массив для рендеринга
    const originalRestaurants = restaurants;
    restaurants = filteredRestaurants;
    renderRestaurants();
    restaurants = originalRestaurants;
}

function renderFilteredRestaurants(filtered) {
    const container = document.getElementById('restaurantsGrid');
    const emptyState = document.getElementById('emptyState');
    
    if (!container) {
        console.error('Restaurants container not found');
        return;
    }
    
    if (filtered.length === 0) {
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
async function handleAddRestaurant(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    const restaurantData = {
        name: formData.get('name'),
        type: formData.get('type'),
        city: formData.get('city'),
        address: formData.get('address'),
        phone: formData.get('phone'),
        description: formData.get('description'),
        logo_url: null // В реальном приложении здесь будет загрузка файла
    };
    
    try {
        await createRestaurant(restaurantData);
        closeModal('addRestaurantModal');
        e.target.reset();
    } catch (error) {
        // Ошибка уже обработана в createRestaurant
    }
}

// Restaurant actions
function editRestaurant(id) {
    const restaurant = restaurants.find(r => r.id === id);
    showNotification(`Редактирование ресторана: ${restaurant.name}`);
    // Здесь можно добавить модальное окно редактирования
}

function deleteRestaurant(id) {
    restaurantToDelete = id;
    document.getElementById('deleteModal').classList.add('show');
}

async function confirmDelete() {
    if (restaurantToDelete) {
        try {
            await deleteRestaurantFromAPI(restaurantToDelete);
            closeModal('deleteModal');
            restaurantToDelete = null;
        } catch (error) {
            // Ошибка уже обработана в deleteRestaurantFromAPI
        }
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

// Dish Categories Functions
async function loadDishCategories() {
    const restaurantId = document.getElementById('restaurantForDishCategories')?.value;
    
    if (!restaurantId) {
        renderDishCategories([]);
        return;
    }
    
    try {
        // Mock data for demo - в реальном приложении здесь будет API запрос
        const mockCategories = [
            {
                id: 1,
                name: 'Горячие блюда',
                description: 'Основные горячие блюда',
                icon: '🍲',
                sort_order: 1,
                is_active: true,
                dish_count: 15
            },
            {
                id: 2,
                name: 'Салаты',
                description: 'Свежие салаты и закуски',
                icon: '🥗',
                sort_order: 2,
                is_active: true,
                dish_count: 8
            },
            {
                id: 3,
                name: 'Напитки',
                description: 'Холодные и горячие напитки',
                icon: '🥤',
                sort_order: 3,
                is_active: true,
                dish_count: 12
            },
            {
                id: 4,
                name: 'Десерты',
                description: 'Сладости и выпечка',
                icon: '🍰',
                sort_order: 4,
                is_active: false,
                dish_count: 6
            }
        ];
        
        dishCategories = mockCategories;
        renderDishCategories(dishCategories);
        
    } catch (error) {
        console.error('Error loading dish categories:', error);
        showNotification('Ошибка загрузки категорий блюд', 'error');
    }
}

function renderDishCategories(categories) {
    const container = document.getElementById('dishCategoriesGrid');
    
    if (!container) return;
    
    if (categories.length === 0) {
        container.innerHTML = `
            <div class="empty-state" style="grid-column: 1 / -1;">
                <div class="empty-icon">🍽️</div>
                <h3>Категории блюд не найдены</h3>
                <p>Выберите заведение или добавьте первую категорию</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = '';
    
    // Сортируем по sort_order
    categories.sort((a, b) => a.sort_order - b.sort_order);
    
    categories.forEach(category => {
        const card = createDishCategoryCard(category);
        container.appendChild(card);
    });
}

function createDishCategoryCard(category) {
    const card = document.createElement('div');
    card.className = 'dish-category-card';
    
    const statusClass = category.is_active ? 'active' : 'inactive';
    const statusText = category.is_active ? 'Активна' : 'Неактивна';
    
    card.innerHTML = `
        <div class="dish-category-header">
            <div class="dish-category-icon">${category.icon || '🍽️'}</div>
            <div class="dish-category-info">
                <h3>${category.name}</h3>
                <p class="dish-category-description">${category.description || 'Нет описания'}</p>
            </div>
        </div>
        
        <div class="dish-category-stats">
            <div class="dish-category-stat">
                <span class="dish-category-stat-value">${category.dish_count || 0}</span>
                <span class="dish-category-stat-label">Блюд</span>
            </div>
        </div>
        
        <div class="dish-category-meta">
            <span class="dish-category-status ${statusClass}">${statusText}</span>
            <span class="dish-category-order">Порядок: ${category.sort_order}</span>
        </div>
        
        <div class="dish-category-actions">
            <button class="btn-small btn-secondary" onclick="editDishCategory(${category.id})">Редактировать</button>
            <button class="btn-small btn-danger" onclick="deleteDishCategory(${category.id})">Удалить</button>
        </div>
    `;
    
    return card;
}

async function handleAddDishCategory(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const categoryData = {
        name: formData.get('name'),
        description: formData.get('description') || null,
        icon: formData.get('icon') || null,
        sort_order: parseInt(formData.get('sort_order')) || 0,
        is_active: formData.get('is_active') === 'true'
    };
    
    try {
        // Mock API call
        console.log('Adding dish category:', categoryData);
        
        // Добавляем в локальный массив для демонстрации
        const newCategory = {
            id: Date.now(),
            ...categoryData,
            dish_count: 0
        };
        
        dishCategories.push(newCategory);
        renderDishCategories(dishCategories);
        
        closeModal('addDishCategoryModal');
        showNotification('Категория блюд успешно добавлена!');
        event.target.reset();
        
    } catch (error) {
        console.error('Error adding dish category:', error);
        showNotification('Ошибка добавления категории', 'error');
    }
}

function showAddDishCategoryModal() {
    document.getElementById('addDishCategoryModal').classList.add('show');
}

function showAddDishModal() {
    document.getElementById('addDishModal').classList.add('show');
}

function showAddAddressModal() {
    document.getElementById('addAddressModal').classList.add('show');
}

function editDishCategory(id) {
    const category = dishCategories.find(c => c.id === id);
    if (category) {
        showNotification(`Редактирование категории: ${category.name}`, 'info');
        // Здесь можно добавить логику редактирования
    }
}

function deleteDishCategory(id) {
    const category = dishCategories.find(c => c.id === id);
    if (category) {
        if (confirm(`Удалить категорию "${category.name}"? Все блюда в этой категории также будут удалены.`)) {
            dishCategories = dishCategories.filter(c => c.id !== id);
            renderDishCategories(dishCategories);
            showNotification('Категория удалена');
        }
    }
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
