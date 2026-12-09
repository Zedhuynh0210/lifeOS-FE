import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface LandingStatsCallbacks {
  setTasksCount: (val: number) => void;
  setHabitsCount: (val: number) => void;
  setNotesCount: (val: number) => void;
  setLatencyCount: (val: number) => void;
}

export function initLandingAnimations(
  container: HTMLDivElement,
  callbacks: LandingStatsCallbacks
) {
  const activeListeners: Array<{
    el: HTMLElement;
    move: (e: MouseEvent) => void;
    leave: () => void;
  }> = [];

  const ctx = gsap.context(() => {
    gsap.from(".hero-tagline", {
      y: 20,
      opacity: 0,
      duration: 0.6,
      ease: "power3.out",
    });

    gsap.from(".word-reveal", {
      y: 40,
      opacity: 0,
      duration: 0.8,
      delay: 0.1,
      stagger: 0.08,
      ease: "power4.out",
    });

    gsap.from(".hero-subtitle", {
      y: 25,
      opacity: 0,
      duration: 0.8,
      delay: 0.2,
      ease: "power3.out",
    });

    gsap.from(".hero-ctas", {
      y: 15,
      opacity: 0,
      duration: 0.6,
      delay: 0.3,
      ease: "power3.out",
    });

    gsap.from(".hero-mockup", {
      y: 40,
      opacity: 0,
      scale: 0.98,
      duration: 1.0,
      delay: 0.4,
      ease: "power3.out",
    });

    gsap.from(".stat-card", {
      scrollTrigger: {
        trigger: ".stats-section",
        start: "top 85%",
        toggleActions: "play none none none",
      },
      y: 30,
      opacity: 0,
      duration: 0.6,
      stagger: 0.1,
      ease: "power3.out",
    });

    const statsVal = { tasks: 0, habits: 0, notes: 0, latency: 150 };
    gsap.to(statsVal, {
      scrollTrigger: {
        trigger: ".stats-section",
        start: "top 95%",
        toggleActions: "play none none none",
      },
      tasks: 1240580,
      habits: 852900,
      notes: 3400200,
      latency: 45,
      duration: 2.0,
      ease: "power2.out",
      onUpdate: () => {
        callbacks.setTasksCount(Math.floor(statsVal.tasks));
        callbacks.setHabitsCount(Math.floor(statsVal.habits));
        callbacks.setNotesCount(Math.floor(statsVal.notes));
        callbacks.setLatencyCount(Math.floor(statsVal.latency));
      },
    });

    const slidePairs = [
      { trigger: "#tasks", left: ".tasks-text", right: ".tasks-mockup" },
      { trigger: "#habits", left: ".habits-mockup", right: ".habits-text" },
      { trigger: "#notes", left: ".notes-text", right: ".notes-mockup" },
    ];

    slidePairs.forEach(({ trigger, left, right }) => {
      gsap.from(left, {
        scrollTrigger: {
          trigger,
          start: "top 85%",
          toggleActions: "play none none none",
        },
        x: -40,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
      });
      gsap.from(right, {
        scrollTrigger: {
          trigger,
          start: "top 85%",
          toggleActions: "play none none none",
        },
        x: 40,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
      });
    });

    const sectionHeaderTriggers = [
      { trigger: "#tasks", target: ".tasks-header-word" },
      { trigger: "#habits", target: ".habits-header-word" },
      { trigger: "#notes", target: ".notes-header-word" },
    ];

    sectionHeaderTriggers.forEach(({ trigger, target }) => {
      gsap.from(target, {
        scrollTrigger: {
          trigger,
          start: "top 80%",
          toggleActions: "play none none none",
        },
        y: 35,
        opacity: 0,
        duration: 0.8,
        stagger: 0.05,
        ease: "power4.out",
      });
    });

    const tilts = document.querySelectorAll(".tilt-3d");
    tilts.forEach((tilt) => {
      const el = tilt as HTMLElement;
      el.style.transformStyle = "preserve-3d";
      el.style.perspective = "1000px";

      const handleMouseMove = (e: MouseEvent) => {
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        gsap.to(el, {
          rotateX: ((centerY - y) / centerY) * 10,
          rotateY: ((x - centerX) / centerX) * -10,
          scale: 1.015,
          duration: 0.3,
          ease: "power2.out",
          overwrite: "auto",
        });
      };

      const handleMouseLeave = () => {
        gsap.to(el, {
          rotateX: 0,
          rotateY: 0,
          scale: 1,
          duration: 0.5,
          ease: "power2.out",
          overwrite: "auto",
        });
      };

      el.addEventListener("mousemove", handleMouseMove);
      el.addEventListener("mouseleave", handleMouseLeave);
      activeListeners.push({
        el,
        move: handleMouseMove,
        leave: handleMouseLeave,
      });
    });
  }, container);

  return () => {
    ctx.revert();
    activeListeners.forEach(({ el, move, leave }) => {
      el.removeEventListener("mousemove", move);
      el.removeEventListener("mouseleave", leave);
    });
  };
}
