export function Marquee() {
  const text = "MADE TO ORDER · NO RESTOCKS · ACTIVIST STREETWEAR · FINITE DROPS · REFUSE TO LOOK AWAY · THE CIRCUS IS IN SESSION · NOKINGS · CONVICTION YOU CAN WEAR · ";
  
  return (
    <div className="w-full bg-primary text-white py-2 overflow-hidden flex border-y border-white">
      <div className="flex animate-marquee whitespace-nowrap font-mono text-sm font-bold tracking-widest uppercase items-center">
        <span>{text}</span>
        <span>{text}</span>
        <span>{text}</span>
        <span>{text}</span>
      </div>
    </div>
  );
}

export function AnnouncementBar() {
  return (
    <div className="w-full bg-white text-black py-1.5 px-4 text-center font-mono text-xs font-bold tracking-wider uppercase border-b border-black">
      Made to order. Printed with purpose. Ships in 5–8 days.  ✦  Free shipping on orders over $60
    </div>
  );
}
