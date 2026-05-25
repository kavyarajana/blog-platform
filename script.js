document.addEventListener('DOMContentLoaded', () => checkAuth());

// ============ AUTH ============
function showLogin() {
  document.getElementById('login-form').classList.remove('hidden');
  document.getElementById('register-form').classList.add('hidden');
}

function showRegister() {
  document.getElementById('login-form').classList.add('hidden');
  document.getElementById('register-form').classList.remove('hidden');
}

function register() {
  const username = document.getElementById('reg-username').value;
  const email = document.getElementById('reg-email').value;
  const password = document.getElementById('reg-password').value;

  if (!username || !email || !password) return alert('Fill all fields');

  let users = JSON.parse(localStorage.getItem('users')) || [];
  if (users.find(u => u.email === email)) return alert('User exists');

  users.push({ id: Date.now(), username, email, password });
  localStorage.setItem('users', JSON.stringify(users));
  alert('Registered! Please login');
  showLogin();
}

function login() {
  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;

  let users = JSON.parse(localStorage.getItem('users')) || [];
  const user = users.find(u => u.email === email && u.password === password);
  
  if (user) {
    localStorage.setItem('currentUser', JSON.stringify(user));
    checkAuth();
  } else {
    alert('Invalid credentials');
  }
}

function logout() {
  localStorage.removeItem('currentUser');
  checkAuth();
}

function checkAuth() {
  const user = JSON.parse(localStorage.getItem('currentUser'));
  const navLinks = document.getElementById('nav-links');
  
  if (user) {
    document.getElementById('auth-section').classList.add('hidden');
    document.getElementById('blog-section').classList.remove('hidden');
    document.getElementById('username-display').textContent = user.username;
    navLinks.innerHTML = `<button onclick="logout()">Logout</button>`;
    loadPosts();
  } else {
    document.getElementById('auth-section').classList.remove('hidden');
    document.getElementById('blog-section').classList.add('hidden');
    document.getElementById('single-post-section').classList.add('hidden');
    navLinks.innerHTML = '';
  }
}

// ============ POSTS CRUD ============
let editingPostId = null;

function createPost() {
  const user = JSON.parse(localStorage.getItem('currentUser'));
  if (!user) return alert('Login first');

  const title = document.getElementById('post-title').value;
  const content = document.getElementById('post-content').value;
  if (!title || !content) return alert('Fill title and content');

  let posts = JSON.parse(localStorage.getItem('posts')) || [];

  if (editingPostId) {
    posts = posts.map(p => p.id === editingPostId ? {...p, title, content} : p);
    editingPostId = null;
    document.querySelector('.create-post button').textContent = 'Publish Post';
  } else {
    posts.push({
      id: Date.now(),
      title, content,
      author: user.username,
      authorId: user.id,
      createdAt: new Date().toLocaleDateString()
    });
  }

  localStorage.setItem('posts', JSON.stringify(posts));
  document.getElementById('post-title').value = '';
  document.getElementById('post-content').value = '';
  loadPosts();
}

function loadPosts() {
  const posts = JSON.parse(localStorage.getItem('posts')) || [];
  const user = JSON.parse(localStorage.getItem('currentUser'));
  const container = document.getElementById('posts-container');

  if (posts.length === 0) {
    container.innerHTML = '<p>No posts yet. Create one!</p>';
    return;
  }

  container.innerHTML = posts.reverse().map(post => `
    <div class="post-card">
      <h3 onclick="viewPost(${post.id})">${post.title}</h3>
      <p class="post-meta">By ${post.author} | ${post.createdAt}</p>
      <p>${post.content.substring(0, 100)}...</p>
      <div class="post-actions">
        <button onclick="viewPost(${post.id})">Read More</button>
        ${user && user.id === post.authorId ? `
          <button class="edit-btn" onclick="editPost(${post.id})">Edit</button>
          <button class="delete-btn" onclick="deletePost(${post.id})">Delete</button>
        ` : ''}
      </div>
    </div>
  `).join('');
}

function editPost(id) {
  const posts = JSON.parse(localStorage.getItem('posts')) || [];
  const post = posts.find(p => p.id === id);
  if (post) {
    document.getElementById('post-title').value = post.title;
    document.getElementById('post-content').value = post.content;
    editingPostId = id;
    document.querySelector('.create-post button').textContent = 'Update Post';
    window.scrollTo(0, 0);
  }
}

function deletePost(id) {
  if (!confirm('Delete this post?')) return;
  let posts = JSON.parse(localStorage.getItem('posts')) || [];
  posts = posts.filter(p => p.id !== id);
  localStorage.setItem('posts', JSON.stringify(posts));
  loadPosts();
}

// ============ SINGLE POST + COMMENTS ============
let currentPostId = null;

function viewPost(id) {
  currentPostId = id;
  const posts = JSON.parse(localStorage.getItem('posts')) || [];
  const post = posts.find(p => p.id === id);
  
  document.getElementById('blog-section').classList.add('hidden');
  document.getElementById('single-post-section').classList.remove('hidden');
  
  document.getElementById('single-post-content').innerHTML = `
    <h2>${post.title}</h2>
    <p class="post-meta">By ${post.author} | ${post.createdAt}</p>
    <p style="margin-top: 1rem;">${post.content}</p>
  `;
  
  loadComments();
}

function showBlogSection() {
  document.getElementById('single-post-section').classList.add('hidden');
  document.getElementById('blog-section').classList.remove('hidden');
}

function addComment() {
  const user = JSON.parse(localStorage.getItem('currentUser'));
  if (!user) return alert('Login to comment');

  const text = document.getElementById('comment-text').value;
  if (!text) return alert('Write a comment');

  let comments = JSON.parse(localStorage.getItem('comments')) || [];
  comments.push({
    id: Date.now(),
    postId: currentPostId,
    text,
    author: user.username,
    createdAt: new Date().toLocaleDateString()
  });
  localStorage.setItem('comments', JSON.stringify(comments));
  document.getElementById('comment-text').value = '';
  loadComments();
}

function loadComments() {
  const comments = JSON.parse(localStorage.getItem('comments')) || [];
  const postComments = comments.filter(c => c.postId === currentPostId);
  const container = document.getElementById('comments-container');

  if (postComments.length === 0) {
    container.innerHTML = '<p>No comments yet</p>';
    return;
  }

  container.innerHTML = postComments.map(c => `
    <div class="comment">
      <p class="comment-author">${c.author} - ${c.createdAt}</p>
      <p>${c.text}</p>
    </div>
  `).join('');
}