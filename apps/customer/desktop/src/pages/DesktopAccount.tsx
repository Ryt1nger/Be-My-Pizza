import { AuthPage } from '@/pages/AuthPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { SupportPage } from '@/pages/SupportPage';
import { PlaceholderPage } from '@/pages/PlaceholderPage';
import '@/pages/account-pages.css';
import '../styles/account.css';
import supportPizza from '../assets/support/pizza-support.webp';

// The original auth page owns phone formatting, country state, validation,
// provider notices and document scroll lock. Scroll the desktop wrapper instead.
export function DesktopAuth(){
 return <div className="d-auth-route"><AuthPage/></div>;
}

// Keep the original account rows and live store-derived counts. No fake session.
export function DesktopProfile(){
 return <div className="d-account d-profile-route"><ProfilePage/>
  <p className="d-account-note">Личные данные, сохранённые адреса, бонусы и настройки уведомлений пока недоступны. Сейчас доступен гостевой режим.</p>
 </div>;
}

export function DesktopSupport(){
 return <div className="d-account d-support-route">
  <aside className="d-account-note d-support-disclosure" aria-label="Ограничения демонстрационной версии">Демоверсия: онлайн-чат не подключён. Форма сообщения открывает почтовое приложение. Телефон и адрес почты требуют подтверждения перед использованием.</aside>
  <div className="d-support-art" aria-hidden="true"><img src={supportPizza} alt="" decoding="async"/></div>
  <SupportPage/>
 </div>;
}

export function DesktopPlaceholder({title,reference}:{title:string;reference:string}){
 return <div className="d-account d-placeholder-route"><PlaceholderPage title={title} reference={reference}/></div>;
}
