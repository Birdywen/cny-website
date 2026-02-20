var SUPABASE_URL = 'https://gqzkywxxdtmwrcmvsrnr.supabase.co';
var SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imdxemt5d3h4ZHRtd3JjbXZzcm5yIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE0MzcxNzksImV4cCI6MjA4NzAxMzE3OX0.G_VEfkhrGC4ncEIV7xTBjKYBDJAjDCATC-ZPivaSnD0';

window._sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

function formatTime(ts) {
  var d = new Date(ts);
  return d.getFullYear() + '/' +
    String(d.getMonth()+1).padStart(2,'0') + '/' +
    String(d.getDate()).padStart(2,'0') + ' ' +
    String(d.getHours()).padStart(2,'0') + ':' +
    String(d.getMinutes()).padStart(2,'0');
}

function renderMessages(messages) {
  var list = document.getElementById('msgList');
  if (!messages || messages.length === 0) {
    list.innerHTML = '<div class="msg-empty">还没有留言，来第一个写下祝福吧 🏮<br>Be the first to leave a blessing!</div>';
    return;
  }
  list.innerHTML = messages.map(function(m) {
    var name = m.name ? m.name : '匿名 · Anonymous';
    return '<div class="msg-card">' +
      '<div class="msg-header">' +
      '<span class="msg-name">🏮 ' + name + '</span>' +
      '<span class="msg-time">' + formatTime(m.created_at) + '</span>' +
      '</div>' +
      '<div class="msg-text">' + m.message.replace(/</g, '&lt;').replace(/>/g, '&gt;') + '</div>' +
      '</div>';
  }).join('');
}

function loadMessages() {
  window._sb.from('messages').select('*').order('created_at', {ascending: false}).limit(50)
    .then(function(res) {
      if (res.error) {
        document.getElementById('msgList').innerHTML = '<div class="msg-empty">载入失败 Failed to load</div>';
      } else {
        renderMessages(res.data);
      }
    });
}

function submitMessage() {
  var name = document.getElementById('msgName').value.trim();
  var message = document.getElementById('msgText').value.trim();
  var feedback = document.getElementById('msgFeedback');
  var btn = document.getElementById('msgSubmit');
  if (!message) {
    feedback.className = 'msg-feedback error';
    feedback.textContent = '请写下您的祝福 Please enter your message';
    return;
  }
  btn.disabled = true;
  feedback.className = 'msg-feedback';
  feedback.textContent = '提交中...';
  window._sb.from('messages').insert([{name: name || null, message: message}])
    .then(function(res) {
      if (res.error) {
        feedback.className = 'msg-feedback error';
        feedback.textContent = '提交失败，请重试 Submission failed';
        btn.disabled = false;
      } else {
        feedback.className = 'msg-feedback success';
        feedback.textContent = '🎉 祝福已送出！Blessing sent!';
        document.getElementById('msgName').value = '';
        document.getElementById('msgText').value = '';
        document.getElementById('msgCount').textContent = '0';
        btn.disabled = false;
        loadMessages();
      }
    });
}

document.getElementById('msgText').addEventListener('input', function() {
  document.getElementById('msgCount').textContent = this.value.length;
});

document.getElementById('msgSubmit').addEventListener('click', submitMessage);

loadMessages();
