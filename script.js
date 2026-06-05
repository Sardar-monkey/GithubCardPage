// DOM Elements
const usernameInput = document.getElementById('usernameInput');
const searchBtn = document.getElementById('searchBtn');
const loadingEl = document.getElementById('loading');
const errorEl = document.getElementById('error');
const profileEl = document.getElementById('profile');

// Profile fields
const avatar = document.getElementById('avatar');
const nameEl = document.getElementById('name');
const loginEl = document.getElementById('login');
const bioEl = document.getElementById('bio');
const publicRepos = document.getElementById('publicRepos');
const followers = document.getElementById('followers');
const following = document.getElementById('following');
const reposList = document.getElementById('reposList');

// State
let currentRequestId = 0;

// Event Listeners
searchBtn.addEventListener('click', handleSearch);
usernameInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        handleSearch();
    }
});

// Main search handler
async function handleSearch() {
    const username = usernameInput.value.trim();

    if (!username) {
        showError('Пожалуйста, введите GitHub-юзернейм.');
        return;
    }

    // Increment request ID to cancel previous requests
    currentRequestId++;
    const requestId = currentRequestId;

    // Show loading, hide previous results and errors
    showLoading();
    hideError();
    hideProfile();

    try {
        // Fetch user data
        const userResponse = await fetch(`https://api.github.com/users/${username}`);

        // Check if this request is still relevant (user didn't make another search)
        if (requestId !== currentRequestId) return;

        // Handle 404 - user not found
        if (userResponse.status === 404) {
            hideLoading();
            showError(`Пользователь "${username}" не найден на GitHub. Проверьте правильность написания юзернейма.`);
            return;
        }

        // Handle other errors (rate limiting, server errors, etc.)
        if (!userResponse.ok) {
            hideLoading();
            if (userResponse.status === 403) {
                showError('Превышен лимит запросов к GitHub API. Пожалуйста, подождите немного и попробуйте снова.');
            } else {
                showError(`Произошла ошибка при запросе к GitHub API (код: ${userResponse.status}). Попробуйте позже.`);
            }
            return;
        }

        // Parse user data
        const userData = await userResponse.json();

        // Check request relevance again
        if (requestId !== currentRequestId) return;

        // Display user profile
        displayProfile(userData);

        // Fetch repositories
        const reposResponse = await fetch(
            `https://api.github.com/users/${username}/repos?sort=updated&per_page=5`
        );

        // Check request relevance
        if (requestId !== currentRequestId) return;

        if (reposResponse.ok) {
            const reposData = await reposResponse.json();
            if (requestId !== currentRequestId) return;
            displayRepos(reposData);
        } else {
            reposList.innerHTML = '<p class="no-description">Не удалось загрузить репозитории.</p>';
        }

        hideLoading();
        showProfile();

    } catch (err) {
        // Check if this request is still relevant
        if (requestId !== currentRequestId) return;

        hideLoading();
        showError('Произошла ошибка при подключении к GitHub API. Проверьте подключение к интернету и попробуйте снова.');
        console.error('Fetch error:', err);
    }
}

// Display user profile
function displayProfile(userData) {
    avatar.src = userData.avatar_url;
    avatar.alt = `Аватар ${userData.login}`;
    nameEl.textContent = userData.name || 'Имя не указано';
    loginEl.textContent = `@${userData.login}`;
    bioEl.textContent = userData.bio || 'Биография отсутствует';
    publicRepos.textContent = userData.public_repos;
    followers.textContent = userData.followers;
    following.textContent = userData.following;
}

// Display repositories
function displayRepos(reposData) {
    reposList.innerHTML = '';

    if (reposData.length === 0) {
        reposList.innerHTML = '<p class="no-description">У пользователя нет публичных репозиториев.</p>';
        return;
    }

    reposData.forEach(repo => {
        const repoItem = document.createElement('div');
        repoItem.className = 'repo-item';

        const repoName = document.createElement('h4');
        const repoLink = document.createElement('a');
        repoLink.href = repo.html_url;
        repoLink.target = '_blank';
        repoLink.textContent = repo.name;
        repoName.appendChild(repoLink);

        const repoDesc = document.createElement('p');
        if (repo.description) {
            repoDesc.textContent = repo.description;
        } else {
            repoDesc.textContent = 'Описание отсутствует';
            repoDesc.className = 'no-description';
        }

        repoItem.appendChild(repoName);
        repoItem.appendChild(repoDesc);
        reposList.appendChild(repoItem);
    });
}

// UI Helpers
function showLoading() {
    loadingEl.classList.remove('hidden');
}

function hideLoading() {
    loadingEl.classList.add('hidden');
}

function showError(message) {
    errorEl.textContent = message;
    errorEl.classList.remove('hidden');
}

function hideError() {
    errorEl.classList.add('hidden');
    errorEl.textContent = '';
}

function showProfile() {
    profileEl.classList.remove('hidden');
}

function hideProfile() {
    profileEl.classList.add('hidden');
}
