import {
  getUser,
  login,
  logout,
  handleAuthCallback,
  acceptInvite,
  requestPasswordRecovery,
  updateUser,
  AuthError
} from '@netlify/identity';

function $(id) {
  return document.getElementById(id);
}

function showScreen(screen) {
  $('login-screen').style.display = 'none';
  $('invite-screen').style.display = 'none';
  $('recovery-screen').style.display = 'none';
  document.querySelector('.app-container').style.display = 'none';

  if (screen === 'app') {
    document.querySelector('.app-container').style.display = 'flex';
  } else {
    $(screen + '-screen').style.display = 'flex';
  }
}

async function init() {
  try {
    var result = await handleAuthCallback();
    if (result) {
      switch (result.type) {
        case 'invite':
          showScreen('invite');
          $('invite-screen').dataset.token = result.token;
          return;
        case 'recovery':
          showScreen('recovery');
          return;
        case 'confirmation':
        case 'oauth':
        case 'email_change':
          showScreen('app');
          return;
      }
    }
  } catch (error) {
    console.error('Auth callback error:', error);
  }

  var user = await getUser();
  if (user) {
    showScreen('app');
  } else {
    showScreen('login');
  }
}

window.handleLogin = async function () {
  var email = $('login-email').value;
  var password = $('login-password').value;
  var errorEl = $('login-error');
  var btn = $('login-btn');

  errorEl.textContent = '';
  errorEl.style.color = '';
  btn.disabled = true;
  btn.textContent = 'جاري الدخول...';

  try {
    await login(email, password);
    showScreen('app');
  } catch (error) {
    if (error instanceof AuthError) {
      errorEl.textContent =
        error.status === 401
          ? 'البريد الإلكتروني أو كلمة المرور غير صحيحة'
          : error.message;
    } else {
      errorEl.textContent = 'حدث خطأ، حاول مرة أخرى';
    }
  } finally {
    btn.disabled = false;
    btn.textContent = 'دخول';
  }
};

window.handleInviteAccept = async function () {
  var password = $('invite-password').value;
  var token = $('invite-screen').dataset.token;
  var errorEl = $('invite-error');
  var btn = $('invite-btn');

  if (!password || password.length < 6) {
    errorEl.textContent = 'كلمة المرور يجب أن تكون 6 أحرف على الأقل';
    return;
  }

  errorEl.textContent = '';
  btn.disabled = true;
  btn.textContent = 'جاري التفعيل...';

  try {
    await acceptInvite(token, password);
    showScreen('app');
  } catch (error) {
    if (error instanceof AuthError) {
      errorEl.textContent = error.message;
    } else {
      errorEl.textContent = 'حدث خطأ، حاول مرة أخرى';
    }
  } finally {
    btn.disabled = false;
    btn.textContent = 'تفعيل الحساب';
  }
};

window.handleRecoverySubmit = async function () {
  var password = $('recovery-password').value;
  var errorEl = $('recovery-error');
  var btn = $('recovery-btn');

  if (!password || password.length < 6) {
    errorEl.textContent = 'كلمة المرور يجب أن تكون 6 أحرف على الأقل';
    return;
  }

  errorEl.textContent = '';
  btn.disabled = true;
  btn.textContent = 'جاري التحديث...';

  try {
    await updateUser({ password: password });
    showScreen('app');
  } catch (error) {
    if (error instanceof AuthError) {
      errorEl.textContent = error.message;
    } else {
      errorEl.textContent = 'حدث خطأ، حاول مرة أخرى';
    }
  } finally {
    btn.disabled = false;
    btn.textContent = 'تحديث كلمة المرور';
  }
};

window.handleForgotPassword = async function () {
  var email = $('login-email').value;
  var errorEl = $('login-error');

  if (!email) {
    errorEl.style.color = '';
    errorEl.textContent = 'أدخل بريدك الإلكتروني أولاً';
    return;
  }

  try {
    await requestPasswordRecovery(email);
    errorEl.style.color = '#4C8EFE';
    errorEl.textContent = 'تم إرسال رابط استعادة كلمة المرور إلى بريدك';
  } catch (error) {
    errorEl.style.color = '';
    errorEl.textContent = 'حدث خطأ، حاول مرة أخرى';
  }
};

window.handleLogout = async function () {
  await logout();
  showScreen('login');
};

init();
