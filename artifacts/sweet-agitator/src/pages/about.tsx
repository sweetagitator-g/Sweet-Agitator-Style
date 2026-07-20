export default function About() {
  return (
    <div className="w-full flex-1 bg-white text-background pt-24 pb-32">
      <div className="max-w-[1200px] mx-auto px-4 md:px-8">
        
        <header className="mb-24 md:mb-32 text-center md:text-left border-b-8 border-background pb-12">
          <div className="font-mono font-bold text-sm tracking-widest uppercase mb-6 text-primary flex items-center justify-center md:justify-start gap-4">
            <span className="w-8 h-px bg-primary"></span>
            MANIFESTO 001
          </div>
          <h1 className="text-6xl md:text-8xl lg:text-9xl font-black uppercase tracking-tighter leading-[0.85]">
            Wear Your <br />
            <span className="text-primary">Conviction.</span>
          </h1>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-16 md:gap-24">
          <div className="md:col-span-4 font-mono text-sm md:text-base font-bold uppercase tracking-widest space-y-8 sticky top-32 self-start">
            <p className="border-l-4 border-primary pl-4">
              "THE CIRCUS IS IN SESSION. AND WE REFUSE TO LOOK AWAY."
            </p>
            
            <div className="w-full h-px bg-background/20 my-8"></div>
            
            <ul className="space-y-4 text-background/70">
              <li>01. NO KINGS IN AMERICA</li>
              <li>02. ANGER IS A VIRTUE</li>
              <li>03. AESTHETICS OVER APATHY</li>
              <li>04. FINITE DROPS, INFINITE IMPACT</li>
            </ul>
          </div>
          
          <div className="md:col-span-8 prose prose-lg prose-headings:font-black prose-headings:uppercase prose-headings:tracking-tighter prose-p:font-mono prose-p:uppercase prose-p:leading-relaxed max-w-none text-background">
            <h2>The Royal Circus</h2>
            
            <p>
              American democracy has become a clown show. The institutions built to protect us are actively dismantling our rights, draped in robes and citing precedent while burning the house down.
            </p>
            
            <p>
              Sweet Agitator was born from the specific, sharp anger of watching the Supreme Court dismantle decades of progress in a single term. The central metaphor is simple: The Royal Circus. The justices are performers. The rulings are acts. And the joke is on us—unless we refuse to be quiet about it.
            </p>
            
            <h2>Satire as Armor</h2>
            
            <p>
              We believe in political satire as fashion. This isn't just about printing a slogan on a cheap blank. It's about translating raw political energy through a precision design eye. It's for the protest photographer, the civil rights lawyer, the exhausted organizer. It's for anyone who refuses to accept the status quo.
            </p>
            
            <p>
              Every piece has a name. Every graphic has a target. Every drop has a purpose.
            </p>
            
            <h2>The Drop Protocol</h2>
            
            <p>
              Our collections are divided into two streams: Core Essentials (#NOKINGS) and The Drop. 
            </p>
            
            <p>
              The Drop is reactive. When news breaks, when rulings fall, we respond. These pieces are time-sensitive and finite. Once they sell out, they retire to the Archive permanently. No restocks. They capture a specific moment of anger and turn it into something you can wear.
            </p>
            
            <div className="bg-background text-white p-12 mt-16 font-sans">
              <h3 className="text-4xl text-primary font-black mb-4">DISRUPT THE QUIET.</h3>
              <p className="font-mono text-sm text-white/70 mb-0">
                Silence is complicity. Apathy is the enemy. Put it on your chest and walk out the door.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
