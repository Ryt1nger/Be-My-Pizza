const path=require('node:path');
module.exports={
 content:[path.join(__dirname,'index.html'),path.join(__dirname,'src/**/*.{ts,tsx}'),path.join(__dirname,'../src/**/*.{ts,tsx}')],
 theme:{extend:{colors:{background:'var(--bmp-background)',surface:'var(--bmp-surface)',ink:'var(--bmp-ink)',primary:'var(--bmp-primary)',accent:'var(--bmp-accent)',muted:'var(--bmp-muted)',line:'var(--bmp-border)'}}},plugins:[]
};
