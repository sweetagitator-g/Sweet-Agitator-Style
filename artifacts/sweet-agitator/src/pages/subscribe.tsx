import { useState } from "react";
import { useCreateSubscriber } from "@workspace/api-client-react";
import { Loader2, Check } from "lucide-react";

export default function Subscribe() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const subscribeMutation = useCreateSubscriber();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    subscribeMutation.mutate(
      { data: { email } },
      {
        onSuccess: () => {
          setSubmitted(true);
          setEmail("");
        },
        onError: (err) => {
          console.error("Failed to subscribe", err);
          // Still show success to user usually for privacy reasons, 
          // or handle specifically if it's a known error.
          setSubmitted(true); 
        }
      }
    );
  };

  return (
    <div className="w-full flex-1 flex flex-col items-center justify-center py-24 px-4 min-h-[70vh]">
      
      <div className="max-w-2xl w-full text-center relative z-10">
        
        {/* Decorative background element */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-[120%] bg-primary/5 -z-10 blur-3xl rounded-full"></div>

        <div className="font-mono text-primary font-bold text-sm tracking-widest uppercase mb-6">
          THE DROP ALERT
        </div>
        
        <h1 className="text-6xl md:text-8xl font-black uppercase tracking-tighter leading-[0.85] mb-8 text-shadow-red">
          FINITE <br/>SUPPLY.
        </h1>
        
        <p className="font-mono text-muted-foreground uppercase leading-relaxed mb-12 max-w-lg mx-auto">
          Reactive drops tied to current events. They hit fast, sell out, and never restock. Get on the list or get left behind.
        </p>

        {submitted ? (
          <div className="bg-card border border-primary p-12 flex flex-col items-center justify-center animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="w-16 h-16 bg-primary text-white flex items-center justify-center rounded-none mb-6">
              <Check size={32} />
            </div>
            <h2 className="text-3xl font-black uppercase tracking-tight mb-2">ACKNOWLEDGED.</h2>
            <p className="font-mono text-sm text-muted-foreground uppercase">Your comms link is established.</p>
            <button 
              onClick={() => setSubmitted(false)}
              className="mt-8 font-mono text-xs text-primary hover:text-white underline uppercase tracking-widest"
            >
              ADD ANOTHER TERMINAL
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-6 w-full max-w-md mx-auto">
            <div className="relative">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="YOUR@EMAIL.COM"
                required
                className="w-full bg-background border-2 border-white/20 px-6 py-5 font-mono text-xl text-white placeholder:text-white/20 focus:outline-none focus:border-primary uppercase rounded-none transition-colors"
                data-testid="input-email-subscribe"
              />
            </div>
            <button
              type="submit"
              disabled={subscribeMutation.isPending || !email}
              className="btn-glitch-primary py-5 text-2xl font-black uppercase tracking-widest flex justify-center items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
              data-testid="button-submit-subscribe"
            >
              {subscribeMutation.isPending ? (
                <><Loader2 className="animate-spin" size={24} /> CONNECTING...</>
              ) : (
                "ESTABLISH LINK"
              )}
            </button>
            <p className="font-mono text-[10px] text-muted-foreground uppercase tracking-widest mt-4">
              NO SPAM. ONLY CRITICAL TRANSMISSIONS. YOU CAN DISCONNECT AT ANY TIME.
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
