// ==========================================
// 1. ИНИЦИАЛИЗАЦИЯ ДАННЫХ И ХРАНИЛИЩА
// ==========================================
let db = JSON.parse(localStorage.getItem('le_db')) || { users: [] };
let currentUserIndex = localStorage.getItem('le_active_user_idx');
let cardList = [];
let currentIdx = 0;

// Автоматический запуск при загрузке любой страницы сайта
window.onload = () => {
    if (currentUserIndex !== null) {
        currentUserIndex = parseInt(currentUserIndex);
        renderCards();
    }
    
    // Восстанавливаем сохраненный цвет акцента профиля
    const savedColor = localStorage.getItem('le_accent_color');
    if (savedColor) changeAccent(savedColor);

    // Восстанавливаем сохраненную тему (темную или светлую) из файлов Хрома
    const savedTheme = localStorage.getItem('le_theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-theme');
        document.body.classList.remove('light-theme');
    } else {
        document.body.classList.add('light-theme');
        document.body.classList.remove('dark-theme');
    }
};

// ==========================================
// 2. УПРАВЛЕНИЕ ДИЗАЙНОМ И ТЕМАМИ
// ==========================================

// Изменение главного цвета сайта
function changeAccent(color) {
    document.documentElement.style.setProperty('--accent', color);
    localStorage.setItem('le_accent_color', color);
}

// Переключение темной/светлой темы с сохранением в localStorage
function toggleTheme() {
    const isDark = document.body.classList.toggle('dark-theme');
    
    if (isDark) {
        document.body.classList.remove('light-theme');
        localStorage.setItem('le_theme', 'dark');
    } else {
        document.body.classList.add('light-theme');
        localStorage.setItem('le_theme', 'light');
    }
}

// Открытие и закрытие бокового меню навигации
function toggleMenu() {
    const isOpen = document.getElementById('site-structure').classList.toggle('open');
    document.getElementById('menu-overlay').style.display = isOpen ? 'block' : 'none';
}

// ==========================================
// 3. ОТРИСОВКА И СОЗДАНИЕ КАРТОЧЕК
// ==========================================

// Главная функция вывода карточек на экран
function renderCards() {
    if (currentUserIndex === null || !db.users[currentUserIndex]) return;
    const user = db.users[currentUserIndex];
    cardList = user.cards || [];
    
    // Проверяем, есть ли элементы авторизации на текущей странице
    const authForm = document.getElementById('auth-form');
    const profileInfo = document.getElementById('profile-info');
    const myName = document.getElementById('my-name');

    if (authForm) authForm.classList.add('hidden');
    if (profileInfo) profileInfo.classList.remove('hidden');
    if (myName) myName.innerText = `Привіт, ${user.name}!`;

    // Ищем контейнеры для карточек на страницах профиля и добавления
    const pBox = document.getElementById('my-cards');
    const aBox = document.getElementById('add-page-cards');
    
    // Рендерим сетку карточек в профиле
    if (pBox) {
        pBox.innerHTML = '';
        const addBtn = document.createElement('div');
        addBtn.className = 'flash-card add-card-trigger';
        addBtn.innerText = '+';
        // Кнопка "+" теперь перенаправляет на физическую страницу add.html
        addBtn.onclick = () => { window.location.href = 'add.html'; };
        pBox.appendChild(addBtn);
        
        cardList.forEach((c, i) => {
            pBox.appendChild(createCardUI(c, i));
        });
    }

    // Рендерим сетку превью на странице создания карточек
    if (aBox) {
        aBox.innerHTML = '';
        cardList.forEach((c, i) => {
            aBox.appendChild(createCardUI(c, i));
        });
    }
}

// Создание HTML-структуры одной маленькой карточки
function createCardUI(c, i) {
    const wrap = document.createElement('div');
    wrap.className = 'flash-card-wrapper';
    
    const card = document.createElement('div');
    card.className = 'flash-card';
    card.innerText = c.t;
    card.onclick = () => openModal(i);
    
    const del = document.createElement('button');
    del.className = 'delete-btn';
    del.innerHTML = '🗑️';
    del.onclick = (e) => { 
        e.stopPropagation(); // Чтобы при клике на корзину не открывалась сама карточка
        deleteCard(i); 
    };
    
    wrap.appendChild(card);
    wrap.appendChild(del);
    return wrap;
}

// Сохранение новой карточки в коллекцию пользователя
function saveCard() {
    const t = document.getElementById('term').value.trim();
    const d = document.getElementById('def').value.trim();
    if (!t || !d) return alert("Заповніть поля!");
    
    db.users[currentUserIndex].cards.push({ t, d });
    localStorage.setItem('le_db', JSON.stringify(db));
    
    // Очищаем поля ввода
    document.getElementById('term').value = '';
    document.getElementById('def').value = '';
    
    renderCards();
}

// Удаление карточки
function deleteCard(index) {
    if (!confirm("Видалити цю картку?")) return;
    db.users[currentUserIndex].cards.splice(index, 1);
    localStorage.setItem('le_db', JSON.stringify(db));
    renderCards();
}

// ==========================================
// 4. ЛОГИКА РАБОТЫ МОДАЛЬНОГО ОКНА (ПРОСМОТР)
// ==========================================

// Открыть модалку просмотра на определенной карточке
function openModal(index) {
    currentIdx = index;
    updateModalContent();
    document.getElementById('modal-overlay').style.display = 'flex';
}

// Закрыть модалку
function closeModal() { 
    document.getElementById('modal-overlay').style.display = 'none'; 
}

// Обновление текста внутри большой карточки
function updateModalContent() {
    if (!cardList[currentIdx]) return;
    document.getElementById('modal-front').innerText = cardList[currentIdx].t;
    document.getElementById('modal-back').innerText = cardList[currentIdx].d;
    document.getElementById('main-big-card').classList.remove('flipped');
}

// Переворот большой карточки при клике
function flipModalCard() { 
    document.getElementById('main-big-card').classList.toggle('flipped'); 
}

// Перелистывание карточек "Вперед" / "Назад" с анимацией сдвига
function changeCardAnimated(direction) {
    if (cardList.length <= 1) return;
    const cardEl = document.getElementById('main-big-card');
    
    // Анимация улета карты в сторону
    cardEl.classList.add(direction === 'next' ? 'slide-out-left' : 'slide-out-right');
    
    setTimeout(() => {
        if (direction === 'next') {
            currentIdx = (currentIdx + 1) % cardList.length;
        } else {
            currentIdx = (currentIdx - 1 + cardList.length) % cardList.length;
        }
        
        updateModalContent();
        
        // Моментальный перенос карты на противоположную сторону (без анимации)
        cardEl.style.transition = 'none';
        cardEl.classList.remove('slide-out-left', 'slide-out-right');
        cardEl.classList.add(direction === 'next' ? 'slide-out-right' : 'slide-out-left');
        
        // Плавный выезд карты обратно в центр
        setTimeout(() => {
            cardEl.style.transition = '0.4s cubic-bezier(0.4, 0, 0.2, 1)';
            cardEl.classList.remove('slide-out-left', 'slide-out-right');
        }, 50);
        
    }, 300);
}

// ==========================================
// 5. АВТОРИЗАЦИЯ И ВЫХОД
// ==========================================

// Регистрация / вход нового пользователя
function register() {
    const name = document.getElementById('reg-name').value.trim();
    if (!name) return alert("Будь ласка, введіть ім'я!");
    
    db.users.push({ name: name, cards: [] });
    currentUserIndex = db.users.length - 1;
    
    localStorage.setItem('le_active_user_idx', currentUserIndex);
    localStorage.setItem('le_db', JSON.stringify(db));
    
    renderCards();
    // После успешного входа перенаправляем на страницу профиля
    window.location.href = 'profile.html';
}

// Выход из аккаунта
function logout() { 
    localStorage.removeItem('le_active_user_idx'); 
    window.location.href = 'index.html'; 
}

async function generateCardsWithAI() {
    const promptInput = document.getElementById('ai-prompt');
    const statusDiv = document.getElementById('ai-status');
    const btn = document.getElementById('ai-gen-btn');
    
    if (currentUserIndex === null) {
        return alert("Будь ласка, спочатку авторизуйтесь у профілі!");
    }
    
    const text = promptInput.value.trim();
    if (!text) return alert("Введіть текст або тему для генерації!");

    statusDiv.innerText = "⏳ ШІ думає та створює картки... Зачекайте...";
    btn.disabled = true;
    btn.style.opacity = "0.5";

    // Твой рабочий API-ключ
    const API_KEY = "AIzaSyCRGGP9pBYUX_x7gGIKX0-gYoEIeK7_Y2E"; 
    
    const systemInstruction = "Ти професійний помічник. Створи навчальні флеш-картки. Поверни відповідь СУВОРО у форматі JSON-масиву. Кожен об'єкт має мати два поля: \"t\" (термін) та \"d\" (визначення). Не пиши жодного тексту, окрім JSON. Мова: українська. Приклад: [{\"t\":\"Питання\",\"d\":\"Відповідь\"}]";

    try {
        // Используем стабильную endpoint v1
        const response = await fetch(`https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=${API_KEY}`, {
            method: "POST",
            headers: { 
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                contents: [{ parts: [{ text: `${systemInstruction}\n\nТема:\n${text}` }] }]
            })
        });

        if (!response.ok) {
            const errData = await response.json();
            console.error("Помилка від Google API:", errData);
            throw new Error(`Сервер повернув код ${response.status}`);
        }

        const data = await response.json();
        
        if (!data.candidates || !data.candidates[0].content.parts[0].text) {
            throw new Error("ШІ повернув порожню відповідь або невірну структуру.");
        }

        let aiResponseText = data.candidates[0].content.parts[0].text.trim();
        
        // Очищаем от возможных символов форматирования markdown
        aiResponseText = aiResponseText.replace(/```json/g, "").replace(/```/g, "").trim();

        const generatedCards = JSON.parse(aiResponseText);

        if (Array.isArray(generatedCards) && generatedCards.length > 0) {
            db.users[currentUserIndex].cards = db.users[currentUserIndex].cards.concat(generatedCards);
            localStorage.setItem('le_db', JSON.stringify(db));
            
            statusDiv.innerHTML = `<span style="color: #55efc4;">✅ Успішно створено ${generatedCards.length} карток!</span>`;
            promptInput.value = ""; 
        } else {
            throw new Error("Отриманий текст не є масивом карток.");
        }

    } catch (error) {
        console.error("Повна помилка:", error);
        statusDiv.innerHTML = `<span style="color: #ff4757;">❌ Помилка генерації. Відкрий консоль (F12), щоб подивитися деталі.</span>`;
    } finally {
        btn.disabled = false;
        btn.style.opacity = "1";
    }
}