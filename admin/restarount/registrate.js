document.getElementById('restaurantForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    // Reset errors
    document.querySelectorAll('.error').forEach(el => el.classList.remove('error'));
    document.querySelectorAll('.error-message').forEach(el => el.classList.remove('show'));
    
    // Get form values
    const formData = {
        fullName: document.getElementById('fullName').value.trim(),
        profile: document.getElementById('profile').value,
        restaurantName: document.getElementById('restaurantName').value.trim(),
        phone: document.getElementById('phone').value.trim(),
        city: document.getElementById('city').value,
        address: document.getElementById('address').value.trim(),
        email: document.getElementById('email').value.trim(),
        password: document.getElementById('password').value,
        confirmPassword: document.getElementById('confirmPassword').value,
        terms: document.getElementById('terms').checked
    };
    
    // Validation
    let isValid = true;
    
    if (!formData.fullName) {
        showError('fullName', 'Введите ФИО');
        isValid = false;
    }
    
    if (!formData.profile) {
        showError('profile', 'Выберите тип заведения');
        isValid = false;
    }
    
    if (!formData.restaurantName) {
        showError('restaurantName', 'Введите название заведения');
        isValid = false;
    }
    
    if (!formData.phone) {
        showError('phone', 'Введите номер телефона');
        isValid = false;
    } else if (!/^(\+998)\s\d{2}\s\d{3}\s\d{2}\s\d{2}$/.test(formData.phone)) {
        showError('phone', 'Введите номер в формате +998 XX XXX XX XX');
        isValid = false;
    }
    
    if (!formData.city) {
        showError('city', 'Выберите город');
        isValid = false;
    }
    
    if (!formData.address) {
        showError('address', 'Введите адрес');
        isValid = false;
    }
    
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        showError('email', 'Введите корректный email');
        isValid = false;
    }
    
    if (formData.password.length < 8) {
        showError('password', 'Пароль должен содержать минимум 8 символов');
        isValid = false;
    }
    
    if (formData.password !== formData.confirmPassword) {
        showError('confirmPassword', 'Пароли не совпадают');
        isValid = false;
    }
    
    if (!formData.terms) {
        alert('Необходимо принять условия использования');
        isValid = false;
    }
    
    if (isValid) {
        // Format phone number
        const formattedPhone = formatPhoneNumber(formData.phone);
        
        console.log('Данные формы:', {...formData, phone: formattedPhone});
        alert('Заявка на регистрацию отправлена! Мы свяжемся с вами в ближайшее время.');
        
        // Reset form
        this.reset();
    }
});

// Phone formatting
document.getElementById('phone').addEventListener('input', function(e) {
    let value = e.target.value.replace(/\D/g, '');
    
    if (value.length > 0) {
        if (value.startsWith('998')) {
            value = '+' + value;
        } else {
            value = '+998' + value;
        }
        
        // Format: +998 XX XXX XX XX
        if (value.length > 6) {
            value = value.slice(0, 6) + ' ' + value.slice(6);
        }
        if (value.length > 10) {
            value = value.slice(0, 10) + ' ' + value.slice(10);
        }
        if (value.length > 13) {
            value = value.slice(0, 13) + ' ' + value.slice(13);
        }
    }
    
    e.target.value = value;
});

function formatPhoneNumber(text) {
    let value = text.replace(/\D/g, '');
    if (value.length > 0) {
        if (value.startsWith('998')) {
            value = '+' + value;
        } else {
            value = '+998' + value;
        }
        
        if (value.length > 6) {
            value = value.slice(0, 6) + ' ' + value.slice(6);
        }
        if (value.length > 10) {
            value = value.slice(0, 10) + ' ' + value.slice(10);
        }
        if (value.length > 13) {
            value = value.slice(0, 13) + ' ' + value.slice(13);
        }
    }
    return value;
}

function showError(fieldId, message) {
    const field = document.getElementById(fieldId);
    field.classList.add('error');
    
    let errorDiv = field.parentNode.querySelector('.error-message');
    if (!errorDiv) {
        errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        field.parentNode.appendChild(errorDiv);
    }
    errorDiv.textContent = message;
    errorDiv.classList.add('show');
}
