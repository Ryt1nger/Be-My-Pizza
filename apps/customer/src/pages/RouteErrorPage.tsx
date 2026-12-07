import { Link } from 'react-router-dom';
export function RouteErrorPage(){
 return <main className="mx-auto max-w-lg px-5 py-12 text-center">
  <h1 className="bmp-display text-3xl text-ink">Не удалось открыть страницу</h1>
  <p className="my-4 text-muted">Попробуйте обновить страницу или вернуться к меню. Корзина сохранена на устройстве.</p>
  <div className="flex flex-wrap justify-center gap-3">
   <button type="button" className="rounded-xl bg-primary px-5 py-3 text-white" onClick={()=>window.location.reload()}>Обновить</button>
   <Link to="/menu" className="rounded-xl border border-line px-5 py-3">В меню</Link>
  </div>
 </main>;
}
