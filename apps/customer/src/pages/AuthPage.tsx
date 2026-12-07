import { useEffect } from 'react';
import { supabase } from '@/features/account/authClient';
import { AccountAuthPage } from '@/features/account/AccountAuthPage';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock3, Gift, Heart } from 'lucide-react';
import './auth.css';

function GoogleMark() {
  return <svg className="bmp-auth-google-mark" viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#4285F4" d="M21.35 12.2c0-.7-.06-1.38-.18-2.04H12v3.88h5.24a4.5 4.5 0 0 1-1.94 2.94v2.46h3.14c1.83-1.69 2.91-4.19 2.91-7.24Z"/>
    <path fill="#34A853" d="M12 21.7c2.63 0 4.84-.87 6.44-2.36l-3.14-2.46c-.87.58-1.98.91-3.3.91-2.53 0-4.68-1.7-5.45-4H3.31v2.52A9.72 9.72 0 0 0 12 21.7Z"/>
    <path fill="#FBBC05" d="M6.55 13.79a5.83 5.83 0 0 1 0-3.59V7.67H3.31a9.71 9.71 0 0 0 0 8.65l3.24-2.53Z"/>
    <path fill="#EA4335" d="M12 6.2c1.43 0 2.72.49 3.73 1.45l2.79-2.8A9.37 9.37 0 0 0 12 2.3a9.72 9.72 0 0 0-8.69 5.37l3.24 2.53c.77-2.3 2.92-4 5.45-4Z"/>
  </svg>;
}

function AppleMark() {
  return <svg className="bmp-auth-apple-mark" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M17.05 12.54c-.03-3.14 2.57-4.67 2.68-4.75-1.47-2.15-3.75-2.44-4.56-2.47-1.92-.2-3.78 1.15-4.75 1.15-.98 0-2.46-1.15-4.07-1.11C4.25 5.39 2.31 6.58 1.23 8.45c-2.18 3.78-.56 9.33 1.56 12.4 1.04 1.5 2.27 3.19 3.88 3.13 1.57-.06 2.16-1.01 4.04-1.01 1.88 0 2.41 1.01 4.06.98 1.67-.03 2.73-1.52 3.73-3.04 1.21-1.73 1.71-3.42 1.74-3.5-.04-.01-3.3-1.26-3.33-5.27Zm-3.14-8.69C14.75 2.83 15.31 1.41 15.16 0c-1.21.05-2.68.82-3.55 1.84-.79.9-1.48 2.35-1.29 3.74 1.35.1 2.76-.7 3.59-1.73Z" transform="translate(2.2 0) scale(.85)"/>
  </svg>;
}

const benefits = [
  { title: 'Персональные акции', subtitle: 'Скидки, комбо и подарки', Icon: Gift },
  { title: 'Избранные блюда', subtitle: 'Сохраняйте любимое', Icon: Heart },
  { title: 'История заказов', subtitle: 'Быстрый повтор в один клик', Icon: Clock3 },
];

function UnavailableAuthPage() {
  // Lock document scrolling on this one-screen route even in browsers without :has().
  // Restore the previous values when navigating back to the catalog.
  useEffect(() => {
    const documentRoot = document.documentElement;
    const documentBody = document.body;
    const previousRootOverflow = documentRoot.style.overflow;
    const previousBodyOverflow = documentBody.style.overflow;
    documentRoot.style.overflow = 'hidden';
    documentBody.style.overflow = 'hidden';
    return () => {
      documentRoot.style.overflow = previousRootOverflow;
      documentBody.style.overflow = previousBodyOverflow;
    };
  }, []);

  return <main className="bmp-auth">
    <div className="bmp-auth-frame">
      <div className="bmp-auth-art" aria-hidden="true">
        <img src={import.meta.env.BASE_URL + 'media/hero/auth-hero.webp'}
          onError={event => {
            const fallback = import.meta.env.BASE_URL + 'media/hero/hero-user.webp';
            if (event.currentTarget.src !== new URL(fallback, window.location.href).href) {
              event.currentTarget.src = fallback;
            }
          }} alt=""/>
      </div>

      <div className="bmp-auth-content">
        <div className="bmp-auth-layout">
          <div className="bmp-auth-story">
        <Link to="/" className="bmp-auth-logo" aria-label="Be My Pizza — на главную">
          <img src={import.meta.env.BASE_URL + 'media/brand/wordmark.webp?v=2'} alt="Be My Pizza"/>
        </Link>
        <div className="bmp-auth-intro">
          <h1>Добро<br/>пожаловать<br/>в Be My Pizza!</h1>
          <p>Зарегистрируйтесь, чтобы<br/>заказывать ещё удобнее</p>
        </div>

        <div className="bmp-auth-benefits" aria-label="Преимущества личного кабинета">
          {benefits.map(({ title, subtitle, Icon }) =>
            <div className="bmp-auth-benefit" key={title}>
              <span className="bmp-auth-benefit-icon"><Icon aria-hidden="true" strokeWidth={1.9}/></span>
              <span className="bmp-auth-benefit-copy">
                <strong>{title}</strong>
                <span>{subtitle}</span>
              </span>
            </div>
          )}
        </div>

          </div>
          <div className="bmp-auth-actions">
        <div className="bmp-auth-form">
          <div className="bmp-auth-phone bmp-auth-unavailable-field" aria-hidden="true">
            <span className="bmp-auth-country"><span className="bmp-auth-dial">+7</span></span>
            <span className="bmp-auth-phone-placeholder">(999) 123-45-67</span>
          </div>
          <button className="bmp-auth-sms" type="button" disabled>
            Получить код в СМС <ArrowRight size={24} strokeWidth={1.9} aria-hidden="true"/>
          </button>
        </div>
        <div className="bmp-auth-separator"><span>Или зарегистрируйтесь через</span></div>
        <div className="bmp-auth-providers">
          <button className="bmp-auth-provider" type="button" disabled><AppleMark/><span>Apple ID</span></button>
          <button className="bmp-auth-provider" type="button" disabled><GoogleMark/><span>Google</span></button>
        </div>
        <p className="bmp-auth-unavailable" role="status">Регистрация пока недоступна.</p>
        <p className="bmp-auth-legal">
          Перед регистрацией ознакомьтесь с<br/>
          <Link to="/terms">Условиями использования</Link> и <Link to="/privacy">Политикой конфиденциальности</Link>
        </p>
        <Link to="/menu" className="bmp-auth-skip" aria-label="Продолжить без аккаунта">Пропустить</Link>
          </div>
        </div>
      </div>
    </div>
  </main>;
}

// Retain the approved entry screen when accounts are unavailable. Real auth is
// implemented separately; never pretend to send SMS or initiate OAuth.
export function AuthPage(){return supabase?<AccountAuthPage/>:<UnavailableAuthPage/>;}
