"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/lib/language-context";
import { fraunces } from "@/lib/fraunces";

export function HeroSection() {
  const { t, language } = useLanguage();
  const [isVisible, setIsVisible] = useState(false);
  // 22-10: palabra fija (sin rotación cada 2,5 s) y sin esfera three.js:
  // menos trabajo en el hilo principal y una portada más sobria (asesoría M3).
  const wordIndex = 0;

  useEffect(() => {
    const id = window.requestAnimationFrame(() => setIsVisible(true));
    return () => window.cancelAnimationFrame(id);
  }, []);

  return (
    <section className="relative py-24 lg:py-36 flex flex-col justify-center overflow-hidden">
      {/* Subtle grid lines */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-30">
        {[...Array(8)].map((_, i) => (
          <div
            key={`h-${i}`}
            className="absolute h-px bg-foreground/10"
            style={{
              top: `${12.5 * (i + 1)}%`,
              left: 0,
              right: 0,
            }}
          />
        ))}
        {[...Array(12)].map((_, i) => (
          <div
            key={`v-${i}`}
            className="absolute w-px bg-foreground/10"
            style={{
              left: `${8.33 * (i + 1)}%`,
              top: 0,
              bottom: 0,
            }}
          />
        ))}
      </div>
      
      <div className="relative z-10 max-w-[1400px] mx-auto px-6 lg:px-12 py-32 lg:py-40">
        {/* Eyebrow */}
        <div 
          className={`mb-8 transition-all duration-700 ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          }`}
        >
          <span className="inline-flex items-center gap-3 text-sm font-mono text-muted-foreground">
            <span className="w-8 h-px bg-foreground/30" />
            {t.hero.eyebrow}
          </span>
        </div>
        
        {/* Main headline */}
        <div className="mb-12">
          <h1 
            className={`text-[clamp(3rem,12vw,10rem)] font-display leading-[0.9] tracking-tight motion-safe:transition-all motion-safe:duration-1000 ${
              isVisible ? "opacity-100 translate-y-0" : "motion-safe:opacity-0 motion-safe:translate-y-8"
            }`}
          >
            <span className="block">{t.hero.headline1}</span>
            <span className="block">
              {t.hero.headline2}{" "}
              <span className={`${fraunces.variable} relative inline-block italic font-normal pr-[0.06em]`} style={{ fontFamily: "var(--font-fraunces)", fontFeatureSettings: '"ss01" 1', fontVariationSettings: '"opsz" 144, "SOFT" 50, "WONK" 1' }}>
                {/* Letras sueltas solo para la animación: el lector de pantalla lee la palabra entera. */}
                <span className="sr-only">{t.hero.words[wordIndex]}</span>
                <span
                  key={wordIndex}
                  aria-hidden="true"
                  className="inline-flex"
                >
                  {t.hero.words[wordIndex].split("").map((char, i) => (
                    <span
                      key={`${wordIndex}-${i}`}
                      className="inline-block animate-char-in"
                      style={{
                        animationDelay: `${i * 50}ms`,
                      }}
                    >
                      {char}
                    </span>
                  ))}
                </span>
                <span aria-hidden="true" className="absolute -bottom-2 left-0 right-0 h-3 bg-foreground/10" />
              </span>
            </span>
          </h1>
        </div>
        
        {/* Description */}
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-24 items-end">
          <p 
            className={`text-xl lg:text-2xl text-muted-foreground leading-relaxed max-w-xl transition-all duration-700 delay-200 ${
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`}
          >
            {t.hero.description}
          </p>
          
          {/* CTAs */}
          <div 
            className={`flex flex-col sm:flex-row items-start gap-4 transition-all duration-700 delay-300 ${
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`}
          >
            <Button
              asChild
              size="lg"
              className="bg-foreground hover:bg-foreground/90 text-background px-8 h-14 text-base rounded-full group"
            >
              <a href="#roster">
                {t.hero.ctaPrimary}
                <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
              </a>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-14 px-8 text-base rounded-full border-foreground/20 hover:bg-foreground/5"
            >
              <a href={`/${language}/manifiesto`}>{t.hero.ctaSecondary}</a>
            </Button>
          </div>
        </div>
        
      </div>
      
      {/* Scroll indicator */}
      
    </section>
  );
}
