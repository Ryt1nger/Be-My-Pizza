import { Link } from 'react-router-dom';
const content:Record<string,{description:string;items?:string[];link?:string;action?:string}>={
  'Доставка и оплата':{description:'Выберите доставку или самовывоз при оформлении заказа. Сейчас можно выбрать блюда и сохранить состав заказа. Приём заказов ещё не подключён.',items:['Стоимость и доступность доставки по конкретному адресу будут подтверждаться при подключении системы заказов.','Доступные способы оплаты можно посмотреть при оформлении. До подключения оплаты деньги не списываются.'],link:'/menu',action:'Выбрать блюда'},
  'О нас':{description:'Be My Pizza — пиццерия в Орехово. Выберите пиццу, горячие закуски и напитки в нашем меню.',link:'/menu',action:'Посмотреть меню'},
  'Бонусная программа':{description:'Бонусная программа пока не подключена. Условия и правила начисления появятся после согласования.',link:'/promotions',action:'Посмотреть предложения'},
  'Условия использования':{description:'Официальные условия будут опубликованы после согласования с пиццерией. До подключения системы заказов ресторан не принимает заказы через этот сайт.'},
  'Политика конфиденциальности':{description:'Официальная политика будет опубликована перед запуском. До публикации политики не вводите реальные персональные данные.'},
  'Страница не найдена':{description:'Возможно, адрес изменился. Вернитесь на главную или выберите блюда.',link:'/',action:'На главную'}
};
export function PlaceholderPage({title}:{title:string;reference:string}){
 const page=content[title]??{description:'Информация появится после согласования.'};
 return <section className="bmp-account-page mx-auto mt-5 max-w-[680px] md:mt-10" aria-label={title}>
  <div className="rounded-[25px] border border-[#EDE9E3] bg-[#FFFCF9] px-6 py-10 text-center shadow-sm sm:px-10 sm:py-14">
    <h1 className="bmp-display text-[clamp(30px,8vw,43px)] text-[#092F23]">{title}</h1>
    <p className="mx-auto mt-3 max-w-[480px] text-[15px] leading-[1.55] text-[#626B63]">{page.description}</p>
    {page.items&&<ul className="mx-auto mt-5 max-w-[480px] list-disc space-y-3 pl-5 text-left text-sm text-muted">{page.items.map(item=><li key={item}>{item}</li>)}</ul>}
    {page.link&&<Link to={page.link} className="mt-6 inline-flex rounded-full bg-primary px-6 py-3 font-semibold text-white">{page.action}</Link>}
  </div>
 </section>;
}
