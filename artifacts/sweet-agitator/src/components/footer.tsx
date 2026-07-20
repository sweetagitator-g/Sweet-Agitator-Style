import { Link } from "wouter";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-background pt-16 pb-8 px-4 md:px-8 mt-24">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
        <div className="md:col-span-2">
          <Link href="/" className="text-3xl font-black tracking-tighter text-white inline-block mb-6">
            SWEET<span className="text-primary">AGITATOR</span>
          </Link>
          <p className="font-mono text-sm text-muted-foreground uppercase leading-relaxed max-w-md">
            Wear your conviction. Disrupt the quiet.
            Political satire as fashion. The circus is in session, and we refuse to look away.
          </p>
        </div>
        
        <div>
          <h4 className="font-bold text-lg mb-6">NAVIGATION</h4>
          <ul className="space-y-4 font-mono text-sm text-muted-foreground flex flex-col">
            <li><Link href="/collections" className="hover:text-primary transition-colors inline-block w-fit">SHOP ALL</Link></li>
            <li><Link href="/collections/the-drop" className="hover:text-primary transition-colors text-primary inline-block w-fit">LATEST DROP</Link></li>
            <li><Link href="/about" className="hover:text-primary transition-colors inline-block w-fit">MANIFESTO</Link></li>
            <li><Link href="/subscribe" className="hover:text-primary transition-colors inline-block w-fit">JOIN ALERT LIST</Link></li>
          </ul>
        </div>
        
        <div>
          <h4 className="font-bold text-lg mb-6">LEGAL // SUPPORT</h4>
          <ul className="space-y-4 font-mono text-sm text-muted-foreground">
            <li><button className="hover:text-primary transition-colors text-left">SHIPPING & RETURNS</button></li>
            <li><button className="hover:text-primary transition-colors text-left">TERMS OF SERVICE</button></li>
            <li><button className="hover:text-primary transition-colors text-left">PRIVACY POLICY</button></li>
            <li><a href="mailto:contact@sweetagitator.com" className="hover:text-primary transition-colors inline-block">CONTACT</a></li>
          </ul>
        </div>
      </div>
      
      <div className="max-w-7xl mx-auto mt-16 pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4">
        <p className="font-mono text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} SWEET AGITATOR. ALL RIGHTS RESERVED.
        </p>
        <div className="font-mono text-xs text-muted-foreground">
          BUILT ON REPLIT
        </div>
      </div>
    </footer>
  );
}
