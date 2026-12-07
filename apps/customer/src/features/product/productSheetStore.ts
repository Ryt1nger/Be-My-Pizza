import { create } from 'zustand';

/** UI-only sheet state: all product cards open the same dialog in-place. */
type ProductSheetState={
  productId:string|null;
  editKey:string|null;
  openProduct:(productId:string)=>void;
  editProduct:(productId:string,key:string)=>void;
  closeProduct:()=>void;
};
export const useProductSheetStore=create<ProductSheetState>(set=>({
  productId:null,editKey:null,
  openProduct:productId=>set({productId,editKey:null}),
  editProduct:(productId,editKey)=>set({productId,editKey}),
  closeProduct:()=>set({productId:null,editKey:null})
}));
