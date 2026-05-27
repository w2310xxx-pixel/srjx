// 相册自动轮换功能
let currentSet = 1;
const albumContainer = document.querySelector('.album-container');
let activeCard = null;

function togglePhotoSet() {
    // 如果有放大的卡片，先收起
    if (activeCard) {
        closeActiveCard();
    }

    if (currentSet === 1) {
        albumContainer.classList.add('show-set-2');
        currentSet = 2;
    } else {
        albumContainer.classList.remove('show-set-2');
        currentSet = 1;
    }
}

// 每5秒轮换一次
let rotateInterval;
let isPaused = false;

function startAlbumRotation() {
    if (rotateInterval) return;
    rotateInterval = setInterval(() => {
        if (!isPaused) {
            togglePhotoSet();
        }
    }, 5000);
}

function pauseRotation() {
    isPaused = true;
}

function resumeRotation() {
    isPaused = false;
}

function closeActiveCard() {
    if (activeCard) {
        const video = activeCard.querySelector('video');
        if (video) {
            video.muted = true;
        }
        activeCard.classList.remove('active');
        activeCard = null;
        resumeRotation();
    }
}

function onCardClick(e) {
    const card = e.currentTarget;

    if (card === activeCard) {
        closeActiveCard();
        return;
    }

    closeActiveCard();

    card.classList.add('active');
    activeCard = card;
    const video = card.querySelector('video');
    if (video) {
        video.currentTime = 0;
        video.muted = false;
        video.play().catch(() => {});
    }
    pauseRotation();
}

// 点击页面其他地方收起
function onDocumentClick(e) {
    if (activeCard && !activeCard.contains(e.target)) {
        closeActiveCard();
    }
}

// 为单个卡片设置点击效果
function setupCardClick(card) {
    // 确保指针事件启用
    card.style.pointerEvents = 'auto';

    // 移除旧的事件监听器
    card.removeEventListener('click', onCardClick);

    // 添加新的事件监听器
    card.addEventListener('click', onCardClick);
}

// 初始化所有卡片
function initAllCards() {
    const allCards = document.querySelectorAll('.photo-card');
    allCards.forEach((card) => {
        setupCardClick(card);
    });

    // 添加全局点击事件
    document.addEventListener('click', onDocumentClick);
}

// 监听页面就绪事件
window.addEventListener('birthday:start', () => {
    // 确保DOM准备好后再初始化
    setTimeout(() => {
        initAllCards();
        startAlbumRotation();
    }, 500);
});
