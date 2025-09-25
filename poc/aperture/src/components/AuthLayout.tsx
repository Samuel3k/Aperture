import { Box } from "@mui/material";
import type { ISourceOptions } from "@tsparticles/engine";
import Particles, { initParticlesEngine } from "@tsparticles/react";
import { loadSlim } from "@tsparticles/slim";
import { FC, ReactNode, useEffect, useMemo, useState } from "react";

interface AuthLayoutProps {
  children: ReactNode;
}

export const AuthLayout: FC<AuthLayoutProps> = ({ children }) => {
  const [init, setInit] = useState(false);

  useEffect(() => {
    initParticlesEngine(async (engine) => {
      await loadSlim(engine);
    }).then(() => {
      setInit(true);
    });
  }, []);

  const particlesOptions = useMemo<ISourceOptions>(() => ({
    // Set particles as a background layer
    background: {
      color: {
        value: "transparent",
      },
    },
    // Full screen settings ensure it covers the entire layout
    fullScreen: {
      enable: true,
      zIndex: 1,
    },
    // Interactivity settings for mouse events
    interactivity: {
      events: {
        onHover: {
          enable: true,
          mode: "repulse", // Repel particles on mouse hover
        },
      },
      modes: {
        repulse: {
          distance: 150, // The distance from the mouse to repel particles
          duration: 0.4,
        },
      },
    },
    // Particle settings
    particles: {
      color: {
        value: "transparent",
      },
      stroke: {
        width: 1,
        color: {
          value: "#ffffff",
        },
      },
      border: {
        value: "#ffffff",
      },
      links: {
        enable: false, // Links between particles disabled
      },
      move: {
        direction: "none",
        enable: true,
        outModes: {
          default: "out",
        },
        random: true, // Random movement direction
        speed: 1,      // Movement speed
        straight: false,
      },
      number: {
        density: {
          enable: true,
        },
        value: 65, // Adjust for more or fewer particles
      },
      opacity: {
        value: { min: 0.1, max: 0.7 }, // Particles will have random opacity
        animation: {
          enable: true,
          speed: 1,
          sync: false,
        },
      },
      shape: {
        type: "triangle", // Triangular particles
      },
      rotate: {
        value: { min: 0, max: 360 }, // Random initial rotation
        direction: "random",         // Random rotation direction
        animation: {
          enable: true,
          speed: 10,                 // Adjust for faster/slower spin
          sync: false,
        },
      },
      size: {
        value: { min: 2, max: 9 }, // Particles will have random sizes
        animation: {
          enable: true,
          speed: 3,
          sync: false,
        },
      },
      life: {
        count: 0, // 0 = infinite respawn
          duration: {
          value: { min: 100, max: 200 },
        },
        delay: {
          value: 1,
        },
      },
    },
    detectRetina: true,
  }), []);

  return (
    <Box
      sx={{
        minHeight: "100vh",
        width: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#101010",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {init && (
        <Particles
          id="tsparticles"
          options={particlesOptions}
        />
      )}

      <Box sx={{ zIndex: 2 }}>
        {children}
      </Box>
    </Box>
  );
};
