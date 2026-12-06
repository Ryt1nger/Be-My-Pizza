import { Link } from 'react-router-dom';
import { useDemoProfile } from '@/features/account/demoProfile';
import { useCheckoutDraft } from '@/features/orders/checkoutDraft';
import {
  ArrowRight, ChevronRight, Heart, Headset,
  MapPin, ReceiptText, UserRound
} from 'lucide-react';
import { useFavoritesStore } from '@/features/favorites/favoritesStore';
import { useOrdersStore, orderCountLabel } from '@/features/orders/ordersStore';
import './account-pages.css';

type RowProps={
  to:string;
  title:string;
  detail?:string;
  Icon:typeof MapPin;
};

function ProfileRow({to,title,detail,Icon}:RowProps){
  return <Link to={to} className="bmp-account-row">
    <span className="bmp-account-row-icon">
      <Icon size={27} strokeWidth={1.8} aria-hidden="true"/>
    </span>
    <span className="bmp-account-row-copy">
      <span className="bmp-account-row-title">{title}</span>
      {detail&&<span className="bmp-account-row-detail">{detail}</span>}
    </span>
    <ChevronRight className="bmp-account-row-chevron" size={25}
      strokeWidth={1.9} aria-hidden="true"/>
  </Link>;
}

export function ProfilePage(){
  const favoriteCount=useFavoritesStore(state=>state.ids.length);
  const orderCount=useOrdersStore(state=>state.orders.length);
  const demo=useDemoProfile();
  const useAddress=()=>useCheckoutDraft.getState().patch({address:demo.address});
  // No authenticated session or SMS/OAuth provider is connected yet.
  // Never invent a user name, phone number, addresses, points, or order history.
  return <section className="bmp-account-page bmp-profile-page"
    aria-labelledby="bmp-profile-title">
    <header className="bmp-page-heading">
      <h1 id="bmp-profile-title">Профиль</h1>
      <p>Ваш аккаунт и настройки</p>
    </header>

    {demo.active?<div className="bmp-profile-guest">
      <span className="bmp-profile-avatar" aria-hidden="true"><UserRound size={43} strokeWidth={1.65}/></span>
      <div className="bmp-profile-guest-copy"><h2>Демо-профиль</h2><p>Тестовый режим на этом устройстве. Это не авторизация и не настоящий аккаунт.</p></div>
      <div className="col-span-full grid gap-3">
        <label className="grid gap-1 text-sm font-medium">Тестовое имя
          <input className="min-w-0 rounded-xl border border-line bg-white px-3 py-2" value={demo.name} maxLength={60} onChange={event=>demo.patch({name:event.target.value})} autoComplete="off" placeholder="Тестовое имя"/>
        </label>
        <label className="grid gap-1 text-sm font-medium">Тестовый адрес
          <input className="min-w-0 rounded-xl border border-line bg-white px-3 py-2" value={demo.address} maxLength={150} onChange={event=>demo.patch({address:event.target.value})} autoComplete="off" placeholder="Тестовая улица, 1"/>
        </label>
        <button type="button" className="rounded-xl bg-primary px-4 py-3 text-white font-semibold disabled:opacity-50" disabled={!demo.address.trim()} onClick={useAddress}>Использовать адрес при оформлении</button>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={demo.notifications} onChange={event=>demo.patch({notifications:event.target.checked})}/> Уведомления о заказах (тестовая настройка)</label>
        <p className="text-xs text-muted">Используйте вымышленные данные. Уведомления не отправляются, настройки не синхронизируются с сервером.</p>
        <button type="button" className="bmp-profile-logout" onClick={()=>demo.exit()}>Выйти из демо-профиля</button>
      </div>
    </div>:<><div className="bmp-profile-guest">
      <span className="bmp-profile-avatar" aria-hidden="true">
        <UserRound size={43} strokeWidth={1.65}/>
      </span>
      <div className="bmp-profile-guest-copy">
        <h2>Войдите в свой профиль</h2>
        <p>Чтобы сохранять адреса, видеть заказы и пользоваться бонусами.</p>
      </div>
      <Link to="/auth" className="bmp-profile-login">
        Войти или зарегистрироваться
        <ArrowRight size={20} strokeWidth={2.1} aria-hidden="true"/>
      </Link>
    </div>
    <button type="button" className="mt-3 w-full rounded-xl border border-line px-4 py-3 text-sm font-semibold text-primary" onClick={()=>demo.enter()}>Попробовать демо-профиль</button></>}

    <h2 className="bmp-profile-section-title">Разделы</h2>
    <div className="bmp-profile-links">
      <ProfileRow to={demo.active?'/profile':'/auth'} title="Мои адреса" detail={demo.active?(demo.address?'Тестовый адрес сохранён':'Добавьте адрес выше'):'Доступно после входа'} Icon={MapPin}/>
      <ProfileRow to="/favorites" title="Избранное" detail={favoriteCount+' товаров'} Icon={Heart}/>
      <ProfileRow to="/orders" title="Мои заказы" detail={orderCount===0?'История заказов':orderCountLabel(orderCount)} Icon={ReceiptText}/>
      <ProfileRow to="/delivery" title="Доставка и оплата" Icon={MapPin}/>
      <ProfileRow to="/support" title="Поддержка" Icon={Headset}/>
    </div>
  </section>;
}
