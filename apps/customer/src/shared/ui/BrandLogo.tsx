import { useState } from 'react';
/** Owner-supplied wordmark; the circular mark is reserved for the drawer. */
export function BrandLogo({withIcon=false}:{withIcon?:boolean}={}){
 const [broken,setBroken]=useState(false);
 const wordmark=broken
  ? <span className="whitespace-nowrap text-[25px] font-black tracking-tight text-black">−BeMy<span className="text-[#eb4c00]">Pizza</span></span>
  : <img src={import.meta.env.BASE_URL+'media/brand/wordmark.webp?v=2'} alt="Be My Pizza"
      className="block h-[42px] w-[154px] object-contain sm:h-[44px] sm:w-[168px]"
      onError={()=>setBroken(true)} />;
 return withIcon?<span className="bmp-brand-lockup"><img className="bmp-brand-lockup-icon" src={import.meta.env.BASE_URL+'media/brand/logo.webp?v=2'} alt=""/>{wordmark}</span>:wordmark;
}
