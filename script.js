// ===== 烟花特效 =====
var canvas = document.getElementById('fireworks');
var ctx = canvas.getContext('2d');
function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
resize();
window.addEventListener('resize', resize);

var COLORS = ['#E8A825','#C0392B','#F5D06A','#FFD700','#FF6B35','#FFA500','#E74C3C','#FFEC8B'];

function Particle(x, y, color) {
  this.x = x; this.y = y; this.color = color;
  this.r = Math.random() * 2.5 + 0.8;
  var a = Math.random() * Math.PI * 2;
  var s = Math.random() * 6 + 1.5;
  this.vx = Math.cos(a) * s; this.vy = Math.sin(a) * s;
  this.alpha = 1; this.decay = Math.random() * 0.016 + 0.007; this.gravity = 0.065;
}
Particle.prototype.update = function() {
  this.x += this.vx; this.y += this.vy;
  this.vy += this.gravity; this.vx *= 0.987; this.alpha -= this.decay;
};
Particle.prototype.draw = function() {
  ctx.save(); ctx.globalAlpha = Math.max(0, this.alpha);
  ctx.beginPath(); ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
  ctx.fillStyle = this.color; ctx.shadowBlur = 6; ctx.shadowColor = this.color;
  ctx.fill(); ctx.restore();
};

function Trail(x, y, tx, ty, color) {
  this.x = x; this.y = y; this.tx = tx; this.ty = ty; this.color = color;
  this.progress = 0; this.speed = 0.032; this.done = false;
}
Trail.prototype.update = function() {
  this.progress += this.speed;
  if (this.progress >= 1) { this.done = true; explode(this.tx, this.ty, this.color); }
};
Trail.prototype.draw = function() {
  var cx = this.x + (this.tx - this.x) * this.progress;
  var cy = this.y + (this.ty - this.y) * this.progress;
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, 2, 0, Math.PI * 2);
  ctx.fillStyle = this.color; ctx.shadowBlur = 14; ctx.shadowColor = this.color;
  ctx.fill(); ctx.restore();
};

var particles = []; var trails = [];
function explode(x, y, color) {
  var n = Math.floor(Math.random() * 65) + 45;
  for (var i = 0; i < n; i++) particles.push(new Particle(x, y, color));
}
function launch() {
  var tx = Math.random() * canvas.width * 0.8 + canvas.width * 0.1;
  var ty = Math.random() * canvas.height * 0.42 + 50;
  var color = COLORS[Math.floor(Math.random() * COLORS.length)];
  trails.push(new Trail(Math.random() * canvas.width * 0.6 + canvas.width * 0.2, canvas.height, tx, ty, color));
}
function animate() {
  requestAnimationFrame(animate);
  ctx.fillStyle = 'rgba(13,5,0,0.16)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  for (var i = trails.length - 1; i >= 0; i--) {
    trails[i].update(); trails[i].draw();
    if (trails[i].done) trails.splice(i, 1);
  }
  for (var j = particles.length - 1; j >= 0; j--) {
    particles[j].update(); particles[j].draw();
    if (particles[j].alpha <= 0) particles.splice(j, 1);
  }
}
animate();
setInterval(launch, 1000);
setInterval(launch, 1600);
setInterval(launch, 2400);

// ===== 滚动 Reveal =====
var revealObserver = new IntersectionObserver(function(entries) {
  entries.forEach(function(e) {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      revealObserver.unobserve(e.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

var delay = 0;
document.querySelectorAll('.reveal').forEach(function(el, i) {
  var parent = el.closest('.program-cards, .gallery-grid, .blessings-grid');
  if (parent) {
    var siblings = parent.querySelectorAll('.reveal');
    var idx = Array.prototype.indexOf.call(siblings, el);
    el.style.transitionDelay = (idx * 0.08) + 's';
  }
  revealObserver.observe(el);
});

// ===== 画廊灯箱 =====
document.querySelectorAll('.gallery-item').forEach(function(item) {
  item.addEventListener('click', function() {
    var img = item.querySelector('img');
    var cap = item.querySelector('.gallery-cap span');
    var overlay = document.createElement('div');
    overlay.style.cssText = [
      'position:fixed;inset:0;z-index:999;cursor:pointer;',
      'background:rgba(5,2,0,0.95);',
      'display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.2rem;',
      'opacity:0;transition:opacity 0.35s ease;'
    ].join('');
    var image = document.createElement('img');
    image.src = img.src;
    image.style.cssText = [
      'max-width:90vw;max-height:80vh;',
      'border-radius:4px;',
      'border:1px solid rgba(232,168,37,0.3);',
      'box-shadow:0 0 100px rgba(13,5,0,0.9), 0 0 40px rgba(192,57,43,0.15);',
      'transform:scale(0.95);transition:transform 0.4s cubic-bezier(0.4,0,0.2,1);'
    ].join('');
    var label = document.createElement('p');
    label.textContent = cap ? cap.textContent : '';
    label.style.cssText = 'color:#E8A825;font-size:0.9rem;letter-spacing:0.18em;font-weight:700;font-family:Noto Serif SC,serif;';
    var hint = document.createElement('p');
    hint.textContent = 'click to close';
    hint.style.cssText = 'color:rgba(255,255,255,0.2);font-size:0.7rem;letter-spacing:0.15em;font-family:Cinzel,serif;';
    overlay.appendChild(image);
    overlay.appendChild(label);
    overlay.appendChild(hint);
    document.body.appendChild(overlay);
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(function() {
      overlay.style.opacity = '1';
      image.style.transform = 'scale(1)';
    });
    overlay.addEventListener('click', function() {
      overlay.style.opacity = '0';
      setTimeout(function() {
        document.body.removeChild(overlay);
        document.body.style.overflow = '';
      }, 350);
    });
  });
});

// ===== 导航高亮 =====
var navLinks = document.querySelectorAll('.nav-links a');
window.addEventListener('scroll', function() {
  var current = '';
  document.querySelectorAll('section[id]').forEach(function(s) {
    if (window.scrollY >= s.offsetTop - 100) current = s.id;
  });
  navLinks.forEach(function(a) {
    var active = a.getAttribute('href') === '#' + current;
    a.style.color = active ? 'var(--gold)' : '';
    a.style.background = active ? 'rgba(232,168,37,0.1)' : '';
  });
}, { passive: true });

// ===== 图片加载失败占位 =====
document.querySelectorAll('img').forEach(function(img) {
  img.addEventListener('error', function() {
    img.style.background = 'linear-gradient(135deg,#1E0D02,#0D0500)';
    img.style.minHeight = '160px';
  });
});

// ===== 背景音乐控制 =====
var bgMusic = document.getElementById('bgMusic');
var musicBtn = document.getElementById('musicBtn');
var isPlaying = false;

// 点击按钮切换播放/暂停
musicBtn.addEventListener('click', function() {
  if (isPlaying) {
    bgMusic.pause();
    musicBtn.classList.remove('playing');
    isPlaying = false;
  } else {
    bgMusic.volume = 0.4;
    bgMusic.play().then(function() {
      musicBtn.classList.add('playing');
      isPlaying = true;
    }).catch(function() {});
  }
});

// 页面加载后尝试自动播放（很多浏览器会阻止，需用户先交互）
document.addEventListener('click', function autoPlay() {
  if (!isPlaying) {
    bgMusic.volume = 0.4;
    bgMusic.play().then(function() {
      musicBtn.classList.add('playing');
      isPlaying = true;
    }).catch(function() {});
  }
  document.removeEventListener('click', autoPlay);
}, { once: true });

// ===== 祝福提醒 Toast =====
(function() {
  var toast = document.getElementById('blessingToast');
  if (!toast) return;
  // 延迟3秒后滑入
  setTimeout(function() {
    toast.classList.add('show');
  }, 3000);
  // 点关闭按钮
  var closeBtn = toast.querySelector('.blessing-toast-close');
  if (closeBtn) {
    closeBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      toast.classList.remove('show');
      toast.classList.add('hide');
    });
  }
  // 点卡片跳转到留言板
  toast.addEventListener('click', function() {
    toast.classList.remove('show');
    toast.classList.add('hide');
    document.querySelector('.messages-section').scrollIntoView({behavior:'smooth'});
  });
  // 滚动到留言板区域时自动隐藏
  var msgSection = document.querySelector('.messages-section');
  if (msgSection) {
    var toastObserver = new IntersectionObserver(function(entries) {
      if (entries[0].isIntersecting) {
        toast.classList.remove('show');
        toast.classList.add('hide');
        toastObserver.disconnect();
      }
    }, { threshold: 0.1 });
    toastObserver.observe(msgSection);
  }
})();
